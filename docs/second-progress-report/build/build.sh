#!/bin/sh
# Rebuilds ESC491-Second-Progress-Report.pdf from the combined Markdown file.
# Needs pandoc and WeasyPrint (pip install weasyprint). Run from any directory.
set -e
cd "$(dirname "$0")/.."
pandoc ESC491-Second-Progress-Report.md -f gfm -t html5 -s \
  --metadata title="ESC 491 Second Progress Report" -c build/report.css -o build/report.html
sed -i 's#<header id="title-block-header">.*</header>##; /<header id="title-block-header">/,/<\/header>/d' build/report.html
weasyprint -u . build/report.html ESC491-Second-Progress-Report.pdf
rm build/report.html
