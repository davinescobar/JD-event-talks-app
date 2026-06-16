# BigQuery Release Notes Reader 🚀

A modern, fast, and sleek web application that fetches the latest release notes from Google Cloud BigQuery and presents them in a beautiful, dark-themed UI.

## ✨ Features
- **Live Feed Parsing**: Consumes the official Google Cloud BigQuery Atom XML feed and converts it to easily readable JSON.
- **Glassmorphism UI**: Premium dark mode aesthetic with micro-animations and responsive design.
- **One-Click Share**: Built-in Twitter integration to quickly tweet about any specific update with pre-filled intents.
- **Asynchronous Loading**: Refresh button with smooth spinner animations for seamless updates without reloading the page.
- **Proxy Server Architecture**: Bypasses CORS issues natively using a Flask backend.

## 🛠️ Tech Stack
* **Backend**: Python 3, Flask, XML ElementTree
* **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6)
* **Icons & Fonts**: FontAwesome, Google Fonts (Inter)

## 📦 Installation & Usage

### 1. Clone the repository
```bash
git clone https://github.com/davinescobar/JD-event-talks-app.git
cd JD-event-talks-app
```

### 2. Set up the virtual environment
We highly recommend using a virtual environment to manage dependencies:
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Run the application
```bash
python app.py
```
*The server will start on `http://127.0.0.1:5000`.*

### 5. Open your browser
Navigate to `http://127.0.0.1:5000` to view and interact with the application.

---
*Built as a functional and aesthetic tool to stay up to date with BigQuery updates.*
