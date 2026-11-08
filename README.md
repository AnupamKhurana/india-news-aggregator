# 📰 Bharat News Radar — Real-Time Indian News Aggregator

[![Flask](https://img.shields.io/badge/Flask-2.x-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![Python](https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Feedparser](https://img.shields.io/badge/RSS_Parser-Feedparser-FF6600?style=for-the-badge)](https://feedparser.readthedocs.io/)
[![BeautifulSoup](https://img.shields.io/badge/HTML_Parser-BeautifulSoup4-00599C?style=for-the-badge)](https://www.crummy.com/software/BeautifulSoup/)
[![Linux Desktop](https://img.shields.io/badge/Desktop-Linux_Ready-FCC624?style=for-the-badge&logo=linux&logoColor=black)](indianews.desktop)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

A high-performance, real-time news aggregation platform and Linux desktop web app built with **Python & Flask**. Concurrently fetches, parses, deduplicates, and displays breaking headlines and top stories from over **25+ premier Indian national, financial, regional, and tech publications**.

---

## ✨ Key Features & Capabilities

- ⚡ **Multi-Threaded Concurrent Crawling**: Uses worker thread pools to fetch and parse 25+ RSS XML endpoints in parallel, delivering sub-second page refreshes.
- 🇮🇳 **25+ Leading Indian Publications**: Curated feeds across National News, Business & Finance, Technology, and World Affairs.
- 🎯 **Instant Source & Topic Filtering**: Effortlessly filter stories by outlet (e.g. *The Hindu*, *Indian Express*, *Livemint*, *NDTV*) or view an integrated chronological stream.
- 📱 **Responsive & Clean UI**: Distraction-free, zero-bloat reading interface with dark/light visual clarity, snippet summaries, and direct publication source links.
- 🖥️ **Linux Desktop Native Integration**: Includes pre-configured `indianews.desktop` launcher and runner script for seamless integration with GNOME, KDE Plasma, and XFCE application menus.

---

## 🗞️ News Sources Included

| Category | Outlets Included |
| :--- | :--- |
| **National & Politics** | *The Hindu, Times of India, Indian Express, NDTV News, Hindustan Times, India Today, News18, Zee News, Deccan Herald, The Wire* |
| **Business & Markets** | *Economic Times, Moneycontrol, Livemint, Business Standard, Financial Express* |
| **Technology & Science**| *Gadgets 360, Inc42, YourStory, Entrackr* |

---

## 🛠️ Architecture & Tech Stack

```
  [ 25+ Indian RSS Feeds ] (The Hindu, Mint, TOI, NDTV, ET)
              │
              ▼ (Concurrent ThreadPoolExecutor)
    [ feedparser + BeautifulSoup4 Cleaners ]
              │
              ▼ (Deduplication & Timestamp Normalization)
     [ Flask Application Engine (app.py) ]
              │
              ▼ (Jinja2 + Reactive CSS/JS)
    [ Browser UI / Linux Native Desktop App ]
```

---

## 📂 Project Structure

```text
india-news-aggregator/
├── app.py                 # Core Flask backend, RSS feed crawlers & threading
├── requirements.txt       # Dependencies
├── run_news_app.sh        # Shell launcher script
├── indianews.desktop      # Linux desktop environment shortcut
├── static/                # CSS styling, layout themes, and browser JS
├── templates/             # Jinja2 dashboard templates
└── README.md              # Documentation
```

---

## 🚀 Quick Start Guide

### 1. Clone the Repository
```bash
git clone https://github.com/AnupamKhurana/india-news-aggregator.git
cd india-news-aggregator
```

### 2. Set Up Virtual Environment & Dependencies
```bash
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Launch Application
```bash
python app.py
```
Open your browser and navigate to: **`http://localhost:5000`**

---

## 🐧 Linux Desktop Integration

To launch the news reader directly from your Linux Application Launcher / Application Menu:

1. Copy the desktop entry to your local applications directory:
   ```bash
   cp indianews.desktop ~/.local/share/applications/
   ```
2. Make the launcher script executable:
   ```bash
   chmod +x run_news_app.sh
   ```
3. Update the path inside `~/.local/share/applications/indianews.desktop` to point to your repository path.

---

## 🤝 Contributing

Contributions are welcome! If you'd like to suggest additional RSS feeds, add categories, or improve responsiveness:
1. Fork this repository
2. Add your RSS feed URL into the sources list in `app.py`
3. Submit a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.
