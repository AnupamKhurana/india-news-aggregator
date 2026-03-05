#!/bin/bash

# Get the directory where the script is located
PROJECT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
VENV_PYTHON="$PROJECT_DIR/.venv/bin/python"
PORT=5000
URL="http://127.0.0.1:$PORT"

# Function to check if server is ready
wait_for_server() {
    echo "Starting IndiaNews Services..."
    while ! curl -s -o /dev/null -w "%{http_code}" "$URL/" | grep -q "200"; do
      sleep 0.5
    done
    echo "App Ready!"
}

# 1. Kill any existing instances to prevent conflicts
fuser -k $PORT/tcp > /dev/null 2>&1 || true

# 2. Start Flask server in the background
cd "$PROJECT_DIR"
"$VENV_PYTHON" app.py > /dev/null 2>&1 &
SERVER_PID=$!

# 3. Wait for the server to initialize
wait_for_server

# 4. Launch in Standalone App Mode
# This creates a native window feel with no address bar/tabs
if command -v google-chrome >/dev/null 2>&1; then
    google-chrome --app="$URL" --user-data-dir="$PROJECT_DIR/.native-app-profile" --window-size=1420,900
elif command -v chromium-browser >/dev/null 2>&1; then
    chromium-browser --app="$URL" --user-data-dir="$PROJECT_DIR/.native-app-profile" --window-size=1420,900
else
    # Fallback for other environments
    firefox --new-window "$URL"
fi

# 5. Clean up server when window is closed
kill $SERVER_PID
