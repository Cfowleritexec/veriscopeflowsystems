#!/usr/bin/env bash
# Cloudflare Pages build: refresh the AI news, then copy only the public files into _site.
set -euo pipefail
cd "$(dirname "$0")"

# If a news feed is down, publish with the news block already saved in index.html.
python3 build_news.py || echo "AI news refresh failed; keeping the saved news block."

rm -rf _site
mkdir _site
cp index.html 404.html robots.txt sitemap.xml site.webmanifest news.css FIS_Landing_Page.html _headers _site/
cp -R assets discovery ai-solutions education intake workshop share privacy terms _site/
