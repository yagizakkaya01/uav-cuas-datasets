"""ESC 491 Second Progress Report, Section 3: internal modules of the visual
detection and tracking component. Same style as component-diagram.py.
Writes module-diagram.svg; convert with:
rsvg-convert -z 2 module-diagram.svg -o module-diagram.png"""

FONT = "Inter, DejaVu Sans, sans-serif"
INK, GREY = "#1b1f27", "#555b66"
BLUE = ("#dce9f5", "#2f6aa3")
PURPLE = ("#efe1f3", "#8a4ea0")
EXT = ("#eeeeee", "#555b66")

W, H = 1960, 500
BH = 92
out = []
add = out.append


def esc(t):
    return t.replace("&", "&amp;").replace("<", "&lt;")


def box(cx, y, w, title, sub=None, col=BLUE, rx=14):
    add(f'<rect x="{cx - w/2}" y="{y}" width="{w}" height="{BH}" rx="{rx}" '
        f'fill="{col[0]}" stroke="{col[1]}" stroke-width="2"/>')
    if sub:
        add(f'<text x="{cx}" y="{y + 40}" text-anchor="middle" font-size="22" '
            f'font-weight="600" fill="{INK}">{esc(title)}</text>')
        add(f'<text x="{cx}" y="{y + 68}" text-anchor="middle" font-size="18" '
            f'fill="{GREY}">{esc(sub)}</text>')
    else:
        lines = title.split("\n")
        y0 = y + BH / 2 - (len(lines) - 1) * 14 + 7
        for i, ln in enumerate(lines):
            add(f'<text x="{cx}" y="{y0 + i * 28}" text-anchor="middle" '
                f'font-size="20" fill="{INK}">{esc(ln)}</text>')
    return dict(l=cx - w / 2, r=cx + w / 2, t=y, b=y + BH, cx=cx, cy=y + BH / 2)


def line(pts, dash=False):
    d = " ".join(f"{x},{y}" for x, y in pts)
    da = ' stroke-dasharray="8 6"' if dash else ""
    add(f'<polyline points="{d}" fill="none" stroke="{GREY}" stroke-width="2"'
        f'{da} marker-end="url(#a)"/>')


def label(x, y, t, anchor="middle"):
    add(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="17" '
        f'font-family="DejaVu Sans Mono, monospace" fill="{INK}">{esc(t)}</text>')


Y1, Y2 = 90, 340
BW = 210
xs = [105, 418, 756, 1094, 1432, 1820]      # camera, 4 modules, fusion

# Component boundary (runtime modules only)
add(f'<rect x="{xs[1] - BW/2 - 25}" y="{Y1 - 55}" width="{xs[4] - xs[1] + BW + 50}" '
    f'height="{BH + 85}" rx="18" fill="none" stroke="{GREY}" stroke-width="1.6" '
    f'stroke-dasharray="9 7"/>')
add(f'<text x="{xs[1] - BW/2 - 5}" y="{Y1 - 22}" font-size="18" fill="{GREY}">'
    f'Visual detection and tracking: runtime (one ROS 2 node, planned)</text>')

cam = box(xs[0], Y1, 150, "IP camera", col=EXT)
src = box(xs[1], Y1, BW, "Frame source", "decode, timestamp")
det = box(xs[2], Y1, BW, "Detector", "YOLO on TensorRT")
trk = box(xs[3], Y1, BW, "Tracker", "ByteTrack")
pub = box(xs[4], Y1, BW, "Publisher", "ROS 2 message")
fus = box(xs[5], Y1, 210, "Fusion and threat\nassessment", col=EXT)

dat = box(xs[1], Y2, BW, "Labelled drone\nand bird images", col=EXT)
bld = box(xs[2], Y2, BW, "Model build", "train, export (offline)", col=PURPLE)

for a, b, t in [(cam, src, "RTSP"), (src, det, "frame"), (det, trk, "boxes"),
                (trk, pub, "tracks"), (pub, fus, "")]:
    line([(a["r"], a["cy"]), (b["l"], b["cy"])])
    label((a["r"] + b["l"]) / 2, a["cy"] - 12, t)
label(pub["r"] + 36, pub["cy"] - 12, "/detections", "start")

line([(dat["r"], dat["cy"]), (bld["l"], bld["cy"])])
line([(bld["cx"], bld["t"]), (det["cx"], det["b"])], dash=True)
label(bld["cx"] + 14, (bld["t"] + det["b"]) / 2 + 6, ".engine file", "start")

svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" '
       f'viewBox="0 0 {W} {H}" font-family="{FONT}">'
       '<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" '
       'markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" '
       f'fill="{GREY}"/></marker></defs><rect width="{W}" height="{H}" fill="#ffffff"/>'
       + "".join(out) + "</svg>")
open("module-diagram.svg", "w").write(svg)
