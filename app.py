from flask import Flask, render_template, jsonify
import requests
import xml.etree.ElementTree as ET

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/notes")
def get_notes():
    try:
        response = requests.get(FEED_URL)
        response.raise_for_status()
        
        # Parse XML
        root = ET.fromstring(response.content)
        # The feed is an Atom feed: xmlns="http://www.w3.org/2005/Atom"
        namespace = {'atom': 'http://www.w3.org/2005/Atom'}
        
        entries = []
        for entry in root.findall('atom:entry', namespace):
            title = entry.find('atom:title', namespace).text
            link = entry.find('atom:link', namespace).attrib['href']
            published = entry.find('atom:published', namespace).text
            content = entry.find('atom:content', namespace).text
            
            entries.append({
                "title": title,
                "link": link,
                "published": published,
                "content": content
            })
            
        return jsonify({"status": "success", "data": entries})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
