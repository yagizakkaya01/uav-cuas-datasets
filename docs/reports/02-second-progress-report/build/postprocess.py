"""Layout fixes applied to the HTML before WeasyPrint renders the PDF.

- table and figure captions are tagged so they stay on the same page as their table or figure
- short tables are kept on one page; long tables may continue on the next page
- the table of contents gets page numbers
- wide charts (Figures 1.8a and 1.8b) are placed on landscape pages, and the
  activity diagram and the Gantt chart get a page of their own so they can be shown larger
"""
import re, sys

path = sys.argv[1]
h = open(path, encoding="utf-8").read()

# captions
h = h.replace("<p><strong>Table", '<p class="cap tcap"><strong>Table')
h = h.replace("<p><strong>Figure", '<p class="cap fcap"><strong>Figure')

# image paragraphs
h = re.sub(r"<p>(<img [^>]*>)</p>", r'<p class="imgp">\1</p>', h)

# figures that get their own page: image paragraph + caption paragraph
BIG = {"project-activity.png": "fullpage tall", "gantt.png": "fullpage",
       "task-network-esc491.png": "land", "task-network-esc492.png": "land"}
for name, cls in BIG.items():
    pat = re.compile(r'(<p class="imgp"><img src="figures/' + re.escape(name) + r'"[^>]*></p>\s*<p class="cap fcap">.*?</p>)', re.S)
    h, n = pat.subn(lambda m: f'<div class="{cls}">{m.group(1)}</div>', h, count=1)
    if n != 1:
        sys.exit(f"postprocess: figure {name} not found")

# short tables stay on one page
def table(m):
    t = m.group(0)
    return t.replace("<table>", '<table class="short">', 1) if t.count("<tr") <= 14 else t
h = re.sub(r"<table>.*?</table>", table, h, flags=re.S)

# table of contents with page numbers
h, n = re.subn(r'(<h2 id="table-of-contents">.*?</h2>\s*<ul>.*?</ul>)(\s*<h1)', r'<nav class="toc">\1</nav>\2', h, count=1, flags=re.S)
if n != 1:
    sys.exit("postprocess: table of contents not found")

# the conclusion is set slightly tighter so that it ends on its own page
h, n = re.subn(r'(<h1 id="5-conclusion">.*?)(<h1 id="references">)', r'<div class="concl">\1</div>\2', h, count=1, flags=re.S)
if n != 1:
    sys.exit("postprocess: conclusion not found")

open(path, "w", encoding="utf-8").write(h)
