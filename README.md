# India News Aggregator

A modern, fast, and responsive news aggregator built with Flask and Python. This application fetches real-time RSS feeds from over 25+ major Indian news sources, including The Hindu, Times of India, NDTV, and more.

## Features

- **25+ News Sources:** Aggregates top stories from leading Indian news outlets.
- **Fast and Responsive:** Uses asynchronous requests and threading to fetch feeds efficiently.
- **Modern UI:** Clean and intuitive web interface.
- **Category Filter:** View news from specific sources or all at once.
- **Auto-Refresh:** Keeps the latest news at your fingertips.
- **Desktop Ready:** Includes a `.desktop` entry and launcher script for Linux systems.

## Tech Stack

- **Backend:** Flask, BeautifulSoup4, Feedparser, Requests
- **Frontend:** Vanilla JS, CSS (Responsive Design)
- **Deployment:** Python, Gunicorn (optional)

## Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/india-news-aggregator.git
   cd india-news-aggregator
   ```

2. **Create a virtual environment and install dependencies:**
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Run the application:**
   ```bash
   python app.py
   ```
   Or use the provided launcher:
   ```bash
   ./run_news_app.sh
   ```

## News Sources Included

- Times of India
- The Hindu
- NDTV News
- Indian Express
- India Today
- News18
- Hindustan Times
- Zee News
- Economic Times
- Moneycontrol
- ... and many more.

## Desktop Integration (Linux)

To add the application to your Linux application menu:
1. Copy `indianews.desktop` to `~/.local/share/applications/`.
2. Ensure `run_news_app.sh` is executable: `chmod +x run_news_app.sh`.
3. Update the path in `indianews.desktop` to point to your project directory.

## License

MIT License
