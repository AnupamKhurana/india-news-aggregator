/**
 * IndiaNews - TypeScript Version (Reference)
 * To use this, compile it to JS using 'tsc static/js/main.ts --target es6 --outDir static/js'
 */

interface NewsItem {
    title: string;
    summary: string;
    source: string;
    element: HTMLElement;
}

type Theme = 'light' | 'dark';

class NewsAppTS {
    private searchBox: HTMLInputElement;
    private themeToggle: HTMLButtonElement;
    private tabs: NodeListOf<HTMLButtonElement>;
    private articles: NodeListOf<HTMLElement>;
    private sunIcon: HTMLElement;
    private moonIcon: HTMLElement;
    
    private currentSource: string = 'all';
    private searchTerm: string = '';

    constructor() {
        this.searchBox = document.getElementById('search-box') as HTMLInputElement;
        this.themeToggle = document.getElementById('theme-toggle') as HTMLButtonElement;
        this.tabs = document.querySelectorAll('.tab') as NodeListOf<HTMLButtonElement>;
        this.articles = document.querySelectorAll('.news-card') as NodeListOf<HTMLElement>;
        this.sunIcon = document.getElementById('sun-icon') as HTMLElement;
        this.moonIcon = document.getElementById('moon-icon') as HTMLElement;
        
        this.init();
    }

    private init(): void {
        const savedTheme = (localStorage.getItem('theme') as Theme) || 'light';
        this.setTheme(savedTheme);

        this.searchBox.addEventListener('input', (e: Event) => {
            const target = e.target as HTMLInputElement;
            this.searchTerm = target.value.toLowerCase();
            this.filterArticles();
        });

        this.themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme') as Theme;
            const newTheme: Theme = currentTheme === 'dark' ? 'light' : 'dark';
            this.setTheme(newTheme);
        });

        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                this.tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentSource = tab.dataset.source || 'all';
                this.filterArticles();
            });
        });
    }

    private setTheme(theme: Theme): void {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        if (theme === 'dark') {
            this.sunIcon.style.display = 'block';
            this.moonIcon.style.display = 'none';
        } else {
            this.sunIcon.style.display = 'none';
            this.moonIcon.style.display = 'block';
        }
    }

    private filterArticles(): void {
        this.articles.forEach(article => {
            const titleElem = article.querySelector('h3');
            const summaryElem = article.querySelector('p');
            
            if (!titleElem || !summaryElem) return;

            const title = titleElem.textContent?.toLowerCase() || '';
            const summary = summaryElem.textContent?.toLowerCase() || '';
            const source = article.dataset.source || '';

            const matchesSearch = title.includes(this.searchTerm) || summary.includes(this.searchTerm);
            const matchesSource = this.currentSource === 'all' || source === this.currentSource;

            if (matchesSearch && matchesSource) {
                article.style.display = 'flex';
                article.style.animation = 'fadeIn 0.3s ease forwards';
            } else {
                article.style.display = 'none';
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new NewsAppTS();
});
