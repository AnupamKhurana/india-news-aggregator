/**
 * IndiaNews - Optimized Frontend Engine
 */

class NewsApp {
    constructor() {
        this.cache = { feeds: [], expiry: 0 };
        this.currentSource = 'all';
        this.searchTerm = '';
        this.currentLink = '';
        this.isReaderMode = false;

        this.init();
    }

    async init() {
        this.bindElements();
        this.setTheme(localStorage.getItem('theme') || 'light');
        this.setView(localStorage.getItem('news-view') || 'card');
        this.addEventListeners();
        
        await this.loadFeeds();
        this.hideSplash();
    }

    bindElements() {
        this.searchBox = document.getElementById('search-box');
        this.themeToggle = document.getElementById('theme-toggle');
        this.refreshBtn = document.getElementById('refresh-btn');
        this.newsGrid = document.getElementById('news-grid');
        this.tabsContainer = document.getElementById('feed-tabs');
        this.viewCardBtn = document.getElementById('view-card');
        this.viewListBtn = document.getElementById('view-list');
        
        // Reader elements
        this.mainView = document.getElementById('main-view');
        this.readerView = document.getElementById('reader-view');
        this.readerIframe = document.getElementById('reader-iframe');
        this.readerLoader = document.getElementById('reader-loader');
        this.readerProgress = document.getElementById('reader-progress');
        this.closeReaderBtn = document.getElementById('close-reader');
        this.refreshReaderBtn = document.getElementById('refresh-reader');
        this.copyLinkBtn = document.getElementById('copy-link');
        this.externalBtn = document.getElementById('open-external');
        this.toggleReaderBtn = document.getElementById('toggle-reader-mode');
        this.readerTitle = document.getElementById('reader-title-text');
        this.readerSource = document.getElementById('reader-source-label');
        this.readerUrl = document.getElementById('reader-url-display');
    }

    addEventListeners() {
        this.searchBox?.addEventListener('input', (e) => {
            this.searchTerm = e.target.value.toLowerCase();
            this.renderArticles();
        });

        this.themeToggle?.addEventListener('click', () => {
            const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            this.setTheme(newTheme);
        });

        this.viewCardBtn?.addEventListener('click', () => this.setView('card'));
        this.viewListBtn?.addEventListener('click', () => this.setView('list'));
        this.refreshBtn?.addEventListener('click', () => this.loadFeeds(true));
        this.closeReaderBtn?.addEventListener('click', () => this.closeReader());
        
        this.refreshReaderBtn?.addEventListener('click', () => {
            if (this.currentLink) this.loadReaderPage(this.currentLink);
        });

        this.copyLinkBtn?.addEventListener('click', () => {
            if (this.currentLink) {
                navigator.clipboard.writeText(this.currentLink);
                const originalHTML = this.copyLinkBtn.innerHTML;
                this.copyLinkBtn.innerHTML = '✅';
                setTimeout(() => this.copyLinkBtn.innerHTML = originalHTML, 2000);
            }
        });

        this.externalBtn?.addEventListener('click', () => {
            if (this.currentLink) window.open(this.currentLink, '_blank');
        });

        this.toggleReaderBtn?.addEventListener('click', () => {
            this.isReaderMode = !this.isReaderMode;
            this.toggleReaderBtn.classList.toggle('active', this.isReaderMode);
            this.loadReaderPage(this.currentLink);
        });

        this.tabsContainer?.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.tabsContainer.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentSource = tab.dataset.source;
                this.renderArticles();
            });
        });
    }

    async loadFeeds(force = false) {
        if (this.refreshBtn) {
            this.refreshBtn.disabled = true;
            this.refreshBtn.querySelector('svg')?.classList.add('spinning');
        }

        // Reset local data and UI status
        this.cache.feeds = [];
        const tabs = Array.from(this.tabsContainer.querySelectorAll('.tab[data-source]'))
            .filter(t => t.dataset.source !== 'all');
        
        tabs.forEach(tab => {
            const statusEl = tab.querySelector('.fetch-status');
            if (statusEl) statusEl.textContent = '⏳';
        });

        // Fetch each source concurrently
        const fetchPromises = tabs.map(async (tab) => {
            const sourceName = tab.dataset.source;
            try {
                const response = await fetch(`/api/feed?name=${encodeURIComponent(sourceName)}`);
                const data = await response.json();
                
                // Update local cache
                this.cache.feeds.push(data);
                
                // Update specific tab UI immediately
                const statusEl = tab.querySelector('.fetch-status');
                if (statusEl) {
                    statusEl.textContent = data.status === 'success' ? '✅' : '❌';
                    statusEl.title = data.status === 'success' ? 'Loaded successfully' : 'Failed to fetch';
                }
                
                // Re-render grid to show new articles as they arrive
                this.renderArticles();
            } catch (e) {
                console.error(`Failed to fetch ${sourceName}`, e);
                tab.querySelector('.fetch-status').textContent = '❌';
            }
        });

        await Promise.all(fetchPromises);

        if (this.refreshBtn) {
            this.refreshBtn.disabled = false;
            this.refreshBtn.querySelector('svg')?.classList.remove('spinning');
        }
    }

    renderArticles() {
        if (!this.newsGrid) return;
        
        let html = '';
        this.cache.feeds.forEach(feed => {
            if (this.currentSource !== 'all' && feed.title !== this.currentSource) return;
            
            feed.entries.forEach(entry => {
                if (this.searchTerm && !entry.title.toLowerCase().includes(this.searchTerm)) return;
                
                html += `
                <article class="news-card" onclick="window.app.openReader(this)"
                         data-source="${feed.title}" data-link="${entry.link}" 
                         data-title="${entry.title.replace(/"/g, '&quot;')}" 
                         data-image="${entry.image || ''}">
                    <div class="image-container">
                        <span class="source-badge">
                            <img src="https://www.google.com/s2/favicons?domain=${feed.domain}&sz=32" class="badge-icon" onerror="this.style.display='none'">
                            ${feed.title}
                        </span>
                        ${entry.image ? 
                            `<img src="${entry.image}" alt="" class="card-image" loading="lazy" onerror="this.outerHTML='<div class=\'card-image placeholder-image\'></div>'">` : 
                            `<div class="card-image placeholder-image"></div>`
                        }
                    </div>
                    <div class="card-content">
                        <h3>${entry.title}</h3>
                        <p>${entry.summary}</p>
                        <div class="card-footer">
                            <span class="date">${entry.published}</span>
                            <span class="read-more">Read Full →</span>
                        </div>
                    </div>
                </article>`;
            });
        });

        this.newsGrid.innerHTML = html || '<div class="no-results">No matches found.</div>';
    }

    openReader(element) {
        const { link, title, source } = element.dataset;
        this.currentLink = link;
        this.readerTitle.textContent = title;
        this.readerSource.textContent = source;
        
        // Auto-enable reader mode for sources that block standard proxy/iframes
        const autoReaderSources = ['Al Jazeera', 'DNA India'];
        const shouldAutoReader = autoReaderSources.some(src => source.includes(src));

        if (shouldAutoReader) {
            this.isReaderMode = true;
            this.toggleReaderBtn?.classList.add('active');
        } else {
            // Keep current user preference for other sources
            this.toggleReaderBtn?.classList.toggle('active', this.isReaderMode);
        }

        try {
            this.readerUrl.textContent = new URL(link).hostname;
        } catch(e) { this.readerUrl.textContent = link; }

        this.loadReaderPage(link);
        this.mainView.style.display = 'none';
        this.readerView.style.display = 'flex';
    }

    loadReaderPage(url) {
        this.readerLoader.style.display = 'flex';
        this.readerProgress.style.width = '0%';
        
        let proxyUrl = `/proxy?url=${encodeURIComponent(url)}`;
        if (this.isReaderMode) proxyUrl += '&mode=reader';
        this.readerIframe.src = proxyUrl;
        
        let prog = 0;
        const interval = setInterval(() => {
            prog += Math.random() * 20;
            if (prog >= 90) { prog = 90; clearInterval(interval); }
            this.readerProgress.style.width = `${prog}%`;
        }, 200);

        this.readerIframe.onload = () => {
            clearInterval(interval);
            this.readerProgress.style.width = '100%';
            setTimeout(() => {
                this.readerLoader.style.display = 'none';
                this.readerProgress.style.width = '0%';
            }, 300);
        };
    }

    closeReader() {
        this.readerIframe.src = 'about:blank';
        this.readerView.style.display = 'none';
        this.mainView.style.display = 'flex';
    }

    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }

    setView(view) {
        if (view === 'list') {
            this.newsGrid?.classList.add('list-view');
            this.viewListBtn?.classList.add('active');
            this.viewCardBtn?.classList.remove('active');
        } else {
            this.newsGrid?.classList.remove('list-view');
            this.viewCardBtn?.classList.add('active');
            this.viewListBtn?.classList.remove('active');
        }
        localStorage.setItem('news-view', view);
    }

    hideSplash() {
        const splash = document.getElementById('app-splash');
        if (splash) {
            splash.classList.add('fade-out');
            setTimeout(() => splash.remove(), 600);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new NewsApp();
});
