"""ESC 491 Second Progress Report, Section 3: system component diagram.
Hand-placed grid layout with orthogonal connectors, same palette and font as
the first report's activity diagram. Writes component-diagram.svg; convert to
PNG with: rsvg-convert -z 2 component-diagram.svg -o component-diagram.png"""
from PIL import ImageFont

FONT = "Inter, DejaVu Sans, sans-serif"
INK, GREY = "#1b1f27", "#555b66"
BLUE = ("#dce9f5", "#2f6aa3")
ORANGE = ("#f9e6d6", "#b5651d")
EXT = ("#eeeeee", "#555b66")
F_B = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-SemiBold.otf", 22)

W, H = 1760, 1080
BH = 92  # box height
out = []
add = out.append


def esc(t):
    return t.replace("&", "&amp;").replace("<", "&lt;")


def box(cx, y, w, title, sub=None, col=BLUE, pw=2, rx=14):
    x = cx - w / 2
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{BH}" rx="{rx}" '
        f'fill="{col[0]}" stroke="{col[1]}" stroke-width="{pw}"/>')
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


def line(pts, both=False):
    d = " ".join(f"{x},{y}" for x, y in pts)
    s = ' marker-start="url(#a)"' if both else ""
    add(f'<polyline points="{d}" fill="none" stroke="{GREY}" stroke-width="2"'
        f' marker-end="url(#a)"{s}/>')


def label(x, y, t, anchor="start"):
    add(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="17" '
        f'font-family="DejaVu Sans Mono, monospace" fill="{INK}">{esc(t)}</text>')


# Columns and rows
L, C, R = 530, 900, 1270
XL, XR = 160, 1630            # external data columns
Y0, Y1, Y2, Y3, Y4, Y5 = 30, 210, 380, 570, 760, 960
SW = 360                       # software box width

# Laptop boundary (drawn first, behind the boxes)
add(f'<rect x="{L - SW/2 - 25}" y="{Y1 - 30}" width="{R - L + SW + 50}" '
    f'height="{Y4 + BH - Y1 + 75}" rx="18" fill="none" stroke="{GREY}" '
    f'stroke-width="1.6" stroke-dasharray="9 7"/>')
add(f'<text x="{L - SW/2 - 5}" y="{Y4 + BH + 32}" font-size="18" fill="{GREY}">'
    f'Laptop: every component is a ROS 2 node (planned)</text>')

cam = box(L, Y0, 330, "IP camera\n(PoE, 2560×1440, 20 fps)", col=EXT)
esp = box(R, Y0, 330, "ESP32 receiver\n(2.4 GHz Wi-Fi)", col=EXT)
vis = box(L, Y1, SW, "Visual detection and tracking", "Aydan Doğan")
wif = box(R, Y1, SW, "Wireless confirmation", "Adil Mert İş")
fus = box(C, Y2, SW, "Fusion and threat assessment", "Mert Gökalp")
rsk = box(L, Y3, SW, "Risk grid and routing", "Yaren Duyan")
kb = box(R, Y3, SW, "Knowledge base (RAG)", "Yağız Akkaya")
geo = box(XL, Y3, 230, "Open geodata\n(Eindhoven)", col=EXT)
cor = box(XR, Y3, 230, "Doctrine\ncorpus", col=EXT)
c2 = box(C, Y4, 440, "Decision support and C2 interface", "Mert Gökalp")
llm = box(XR, Y4, 230, "Language-\nmodel API", col=EXT)
opr = box(C, Y5, 200, "Operator", col=("#ffffff", GREY), rx=4)

# Sensors to sensing components
line([(cam["cx"], cam["b"]), (vis["cx"], vis["t"])]); label(L + 12, (cam["b"] + vis["t"]) / 2 + 6, "RTSP video")
line([(esp["cx"], esp["b"]), (wif["cx"], wif["t"])]); label(R + 12, (esp["b"] + wif["t"]) / 2 + 6, "USB serial")

# Sensing components to fusion
ym = (vis["b"] + fus["t"]) / 2
line([(L, vis["b"]), (L, ym), (C - 70, ym), (C - 70, fus["t"])]); label((L + C - 70) / 2, ym - 10, "/detections", "middle")
line([(R, wif["b"]), (R, ym), (C + 70, ym), (C + 70, fus["t"])]); label((R + C + 70) / 2, ym - 10, "/wifi_rssi", "middle")

# Fusion outputs
ym2 = (fus["b"] + rsk["t"]) / 2
line([(C - 70, fus["b"]), (C - 70, ym2), (L, ym2), (L, rsk["t"])]); label((L + C - 70) / 2, ym2 - 10, "/tracks", "middle")
line([(C + 70, fus["b"]), (C + 70, ym2), (R, ym2), (R, kb["t"])]); label((R + C + 70) / 2, ym2 - 10, "/threat (level change)", "middle")
line([(C, fus["b"]), (C, c2["t"])]); label(C - 12, (rsk["t"] + rsk["b"]) / 2 + 6, "/tracks, /threat", "end")

# External data into risk and knowledge base
line([(geo["r"], geo["cy"]), (rsk["l"], rsk["cy"])])
line([(cor["l"], cor["cy"]), (kb["r"], kb["cy"])])

# Risk and knowledge base to C2; knowledge base to language model
line([(L, rsk["b"]), (L, c2["cy"]), (c2["l"], c2["cy"])]); label(L + 12, (rsk["b"] + c2["t"]) / 2 + 6, "/risk_grid, /route")
line([(R - 60, kb["b"]), (R - 60, c2["cy"]), (c2["r"], c2["cy"])]); label(R - 72, (kb["b"] + c2["t"]) / 2 + 6, "/recommendation", "end")
line([(R + 110, kb["b"]), (R + 110, llm["cy"]), (llm["l"], llm["cy"])], both=True); label(R + 122, (kb["b"] + c2["t"]) / 2 + 6, "HTTPS")

# C2 and operator
line([(C, c2["b"]), (C, opr["t"])], both=True); label(C + 14, opr["t"] - 14, "map, alert / decision")

svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" '
       f'viewBox="0 0 {W} {H}" font-family="{FONT}">'
       '<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" '
       'markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" '
       f'fill="{GREY}"/></marker></defs><rect width="{W}" height="{H}" fill="#ffffff"/>'
       + "".join(out) + "</svg>")
open("component-diagram.svg", "w").write(svg)
