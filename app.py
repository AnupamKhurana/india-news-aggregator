from flask import Flask, render_template, jsonify, request, Response
import feedparser
import requests
from concurrent.futures import ThreadPoolExecutor
import re
import time
from bs4 import BeautifulSoup
from urllib.parse import urlparse

app = Flask(__name__)

# Global session for connection pooling
session = requests.Session()

# Verified Direct Feeds for 2026
FEEDS = {
    'Times of India': 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms',
    'The Hindu': 'https://www.thehindu.com/feeder/default.rss',
    'NDTV News': 'https://feeds.feedburner.com/ndtvnews-top-stories',
    'Indian Express': 'https://indianexpress.com/feed/',
    'India Today': 'https://www.indiatoday.in/rss/home',
    'News18': 'https://www.news18.com/rss/india.xml',
    'Hindustan Times': 'https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml',
    'Zee News': 'https://zeenews.india.com/rss/india-news.xml',
    'Economic Times': 'https://economictimes.indiatimes.com/rssfeedstopstories.cms',
    'Moneycontrol': 'https://www.moneycontrol.com/rss/latestnews.xml',
    'Livemint': 'https://www.livemint.com/rss/news',
    'Financial Express': 'https://www.financialexpress.com/economy/feed/',
    'Firstpost India': 'https://www.firstpost.com/commonfeeds/v1/mfp/rss/india.xml',
    'Firstpost Business': 'https://www.firstpost.com/commonfeeds/v1/mfp/rss/business.xml',
    'BBC India': 'https://feeds.bbci.co.uk/news/world/asia/india/rss.xml',
    'Al Jazeera India': 'https://www.aljazeera.com/xml/rss/all.xml',
    'The Quint': 'https://www.thequint.com/stories.rss',
    'Republic World': 'https://www.republicworld.com/rss/india.xml',
    'Scroll.in': 'https://feeds.feedburner.com/ScrollinArticles.rss',
    'DNA India': 'https://www.dnaindia.com/feeds/india.xml',
    'ABP News': 'https://www.abplive.com/home/feed',
    'Business Line': 'https://www.thehindubusinessline.com/news/national/?service=rss',
    'Swarajya': 'https://swarajyamag.com/feed/',
    'The Print': 'https://theprint.in/category/india/feed/',
    'OpIndia': 'https://www.opindia.com/feed/',
    'Deccan Herald': 'https://www.deccanherald.com/stories.rss'
}

HEADERS = {
    'User-Agent': 'curl/8.5.0',
    'Accept': '*/*',
}

# Simple in-memory cache
cache = {
    'data': None,
    'expiry': 0
}
CACHE_DURATION = 300 # 5 minutes

def extract_metadata(url):
    """Fetches missing images and summaries from article meta tags."""
    try:
        # Use full browser headers for the crawl
        proxy_headers = BROWSER_HEADERS.copy()
        proxy_headers['Referer'] = f"https://{urlparse(url).netloc}/"
        
        resp = session.get(url, headers=proxy_headers, timeout=5)
        if resp.status_code != 200: return None, ""
        
        soup = BeautifulSoup(resp.text, 'html.parser')
        
        # Image
        og_img = soup.find('meta', property='og:image') or soup.find('meta', name='twitter:image')
        img = og_img.get('content') if og_img else None
        
        # Summary/Description
        og_desc = soup.find('meta', property='og:description') or soup.find('meta', name='description')
        desc = og_desc.get('content') if og_desc else ""
        
        return img, desc
    except: return None, ""

def fetch_feed(name, url):
    domain = urlparse(url).netloc
    try:
        resp = session.get(url, headers=HEADERS, timeout=10, allow_redirects=True)
        if resp.status_code != 200: return {'title': name, 'entries': [], 'domain': domain, 'status': 'error'}
        
        feed = feedparser.parse(resp.content)
        entries = []
        raw_entries = feed.entries[:10]
        
        for entry in raw_entries:
            img = None
            if 'media_content' in entry: img = entry.media_content[0].get('url')
            elif 'media_thumbnail' in entry: img = entry.media_thumbnail[-1].get('url')
            elif 'enclosures' in entry and entry.enclosures: img = entry.enclosures[0].get('url')
            
            # Clean RSS summary
            summary_raw = entry.get('summary', '')
            desc_raw = entry.get('description', '')
            rss_content = summary_raw if len(summary_raw) > len(desc_raw) else desc_raw
            summary = re.sub(r'<[^>]+>', '', rss_content).strip()
            
            # Fallback to meta crawl if RSS is empty
            fallback_sources = ['Economic Times', 'Moneycontrol', 'Financial Express', 'Deccan Herald', 'Indian Express', 'ABP News', 'Business Line', 'Swarajya', 'The Print', 'OpIndia']
            if (not img or not summary) and name in fallback_sources:
                meta_img, meta_desc = extract_metadata(entry.get('link'))
                if not img: img = meta_img
                if not summary: summary = meta_desc

            entries.append({
                'title': entry.get('title', 'No Title'),
                'link': entry.get('link', '#'),
                'summary': (summary[:160] + '...') if len(summary) > 160 else summary,
                'published': entry.get('published', 'Recently'),
                'image': img
            })
        
        return {'title': name, 'entries': entries, 'domain': domain, 'status': 'success' if entries else 'error'}
    except:
        return {'title': name, 'entries': [], 'domain': domain, 'status': 'error'}

@app.route('/')
def index():
    # Render immediate UI; feeds loaded via JS for speed
    feed_list = [{'title': k, 'domain': urlparse(v).netloc} for k, v in FEEDS.items()]
    feed_list.sort(key=lambda x: x['title'].lower())
    return render_template('index.html', feeds=feed_list)

@app.route('/api/feed')
def get_single_feed():
    name = request.args.get('name')
    if name not in FEEDS:
        return jsonify({'error': 'Source not found'}), 404
    
    # No server-side cache for individual feeds to ensure fresh data on per-source refresh
    result = fetch_feed(name, FEEDS[name])
    return jsonify(result)

@app.route('/api/feeds')
def get_feeds():
    global cache
    now = time.time()
    force_refresh = request.args.get('cache') == '0'
    
    if not force_refresh and cache['data'] and now < cache['expiry']:
        return jsonify(cache['data'])
    
    with ThreadPoolExecutor(max_workers=15) as executor:
        results = list(executor.map(lambda x: fetch_feed(*x), FEEDS.items()))
    
    ordered = []
    for name in FEEDS.keys():
        res = next((r for r in results if r['title'] == name), None)
        if res: ordered.append(res)
    
    cache['data'] = ordered
    cache['expiry'] = now + CACHE_DURATION
    return jsonify(ordered)

# Modern browser UA for proxying to bypass anti-bot
BROWSER_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Cache-Control': 'max-age=0',
}

def extract_reader_content(html, url):
    soup = BeautifulSoup(html, 'html.parser')
    
    # Remove clutter
    for tag in soup.find_all(['script', 'style', 'iframe', 'ins', 'ads', 'nav', 'header', 'footer', 'aside', 'svg']):
        tag.decompose()
        
    # Content selectors ordered by reliability
    selectors = [
        'article', 
        '.article-content', 
        '#main-content-area', 
        '.main-content', 
        '.story-section',
        'main',
        '.content-area'
    ]
    
    main_content = None
    for selector in selectors:
        main_content = soup.select_one(selector)
        if main_content: break
        
    if not main_content:
        main_content = soup.find('body')

    title = soup.title.string if soup.title else "News Article"
    
    return f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <base href="{url}">
        <style>
            body {{ font-family: system-ui, -apple-system, sans-serif; line-height: 1.6; color: #1e293b; max-width: 800px; margin: 0 auto; padding: 2rem; background: #fff; }}
            img {{ max-width: 100%; height: auto; border-radius: 8px; margin: 1rem 0; }}
            h1 {{ font-size: 2.25rem; font-weight: 800; letter-spacing: -0.025em; margin-bottom: 1.5rem; line-height: 1.2; color: #0f172a; }}
            p {{ margin-bottom: 1.25rem; }}
            a {{ color: #2563eb; text-decoration: none; }}
            a:hover {{ text-decoration: underline; }}
        </style>
    </head>
    <body>
        <h1>{title}</h1>
        {main_content.decode_contents() if main_content else "Content could not be extracted."}
    </body>
    </html>
    """

@app.route('/proxy')
def proxy():
    url = request.args.get('url')
    mode = request.args.get('mode')
    if not url: return "No URL", 400
    
    try:
        # Use identical browser headers for the proxy fetch
        proxy_headers = BROWSER_HEADERS.copy()
        proxy_headers['Referer'] = f"https://{urlparse(url).netloc}/"

        resp = session.get(url, headers=proxy_headers, timeout=15, allow_redirects=True)
        
        if mode == 'reader':
            content = extract_reader_content(resp.text, resp.url)
            return Response(content, 200, mimetype='text/html')

        content = resp.text
        # Ensure base tag is injected
        base_tag = f'<base href="{resp.url}">'
        if re.search(r'<head', content, re.I):
            content = re.sub(r'(<head[^>]*>)', r'\1' + base_tag, content, count=1, flags=re.I)
        else:
            content = base_tag + content
        
        response = Response(content, resp.status_code, mimetype=resp.headers.get('Content-Type', 'text/html'))
        for h in ['X-Frame-Options', 'Content-Security-Policy', 'Frame-Options']: 
            response.headers.pop(h, None)
        return response
    except Exception as e:
        return f"Error: {str(e)}", 500

if __name__ == '__main__':
    app.run(debug=False, port=5000)
