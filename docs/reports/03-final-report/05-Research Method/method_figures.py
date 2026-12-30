"""ESC 491 Final Report, Section 5 figures. Same style as the second report.
Writes research-process.svg and detection-path.svg; convert with:
rsvg-convert -z 2 NAME.svg -o NAME.png"""

FONT = "Inter, DejaVu Sans, sans-serif"
INK, GREY = "#1b1f27", "#555b66"
BLUE = ("#dce9f5", "#2f6aa3")
PURPLE = ("#efe1f3", "#8a4ea0")
EXT = ("#eeeeee", "#555b66")


def esc(t):
    return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


class Fig:
    def __init__(self, w, h):
        self.w, self.h, self.o = w, h, []

    def text(self, x, y, t, size=20, col=INK, weight=400, anchor="middle"):
        self.o.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" '
                      f'font-weight="{weight}" fill="{col}">{esc(t)}</text>')

    def box(self, x, y, w, h, title, subs=(), col=BLUE):
        self.o.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" '
                      f'fill="{col[0]}" stroke="{col[1]}" stroke-width="2"/>')
        n = len(subs)
        y0 = y + h / 2 - n * 13 + 8
        self.text(x + w / 2, y0, title, 22, INK, 600)
        for i, s in enumerate(subs):
            self.text(x + w / 2, y0 + 28 + i * 25, s, 19, GREY)
        return dict(l=x, r=x + w, t=y, b=y + h, cx=x + w / 2, cy=y + h / 2)

    def line(self, pts, dash=False):
        d = " ".join(f"{a},{b}" for a, b in pts)
        da = ' stroke-dasharray="8 6"' if dash else ""
        self.o.append(f'<polyline points="{d}" fill="none" stroke="{GREY}" '
                      f'stroke-width="2"{da} marker-end="url(#a)"/>')

    def save(self, name):
        open(name, "w").write(
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" '
            f'viewBox="0 0 {self.w} {self.h}" font-family="{FONT}"><defs><marker id="a" '
            'viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" '
            f'orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="{GREY}"/></marker></defs>'
            f'<rect width="{self.w}" height="{self.h}" fill="#ffffff"/>'
            + "".join(self.o) + "</svg>")


# Figure 5.1: research process
f = Fig(1300, 560)
BW, BH, X = 350, 130, [20, 475, 930]
T, B = 20, 330
a1 = f.box(X[0], T, BW, BH, "1. Identify the problem", ["literature, incident data", "(Sections 2, 3)"])
a2 = f.box(X[1], T, BW, BH, "2. Define the objectives", ["requirements", "(Section 4)"])
a3 = f.box(X[2], T, BW, BH, "3. Design and develop", ["design and first prototypes,", "then the full system"], PURPLE)
a4 = f.box(X[2], B, BW, BH, "4. Demonstrate", ["desk runs on recordings,", "then the campus demo"], EXT)
a5 = f.box(X[1], B, BW, BH, "5. Evaluate", ["metrics and criteria", "(Section 7)"], EXT)
a6 = f.box(X[0], B, BW, BH, "6. Communicate", ["reports, repository,", "presentations"], PURPLE)
f.line([(a1["r"], a1["cy"]), (a2["l"], a2["cy"])])
f.line([(a2["r"], a2["cy"]), (a3["l"], a3["cy"])])
f.line([(a3["cx"] + 60, a3["b"]), (a4["cx"] + 60, a4["t"])])
f.line([(a4["l"], a4["cy"]), (a5["r"], a5["cy"])])
f.line([(a5["l"], a5["cy"]), (a6["r"], a6["cy"])])
f.line([(a5["cx"] - 60, a5["t"]), (a2["cx"] - 60, a2["b"])], True)
f.text(a5["cx"] - 74, 246, "revise requirements", 19, INK, anchor="end")
f.line([(a5["cx"] + 100, a5["t"]), (a5["cx"] + 100, 240), (a3["l"] + 60, 240), (a3["l"] + 60, a3["b"])], True)
f.text(a5["cx"] + 116, 268, "improve the design", 19, INK, anchor="start")
for x, c, t in [(150, BLUE, "ESC 491"), (450, PURPLE, "ESC 491 and ESC 492"), (870, EXT, "ESC 492 (planned)")]:
    f.o.append(f'<rect x="{x}" y="512" width="30" height="22" rx="5" fill="{c[0]}" stroke="{c[1]}" stroke-width="2"/>')
    f.text(x + 42, 530, t, 19, INK, anchor="start")
f.save("research-process.svg")

# Figure 5.2: detection path
f = Fig(1300, 330)
BW, BH, GAP = 188, 104, 88
xs = [4 + i * (BW + GAP) for i in range(5)]
n = [f.box(xs[0], 30, BW, BH, "Frame source", ["camera or", "recording"], EXT),
     f.box(xs[1], 30, BW, BH, "Motion step", ["frame", "differencing"]),
     f.box(xs[2], 30, BW, BH, "Detector", ["YOLO:", "drone or bird"]),
     f.box(xs[3], 30, BW, BH, "Tracker", ["ByteTrack"]),
     f.box(xs[4], 30, BW, BH, "Publisher", ["ROS 2", "message"])]
for i, t in enumerate(["frame", "regions", "boxes", "tracks"]):
    f.line([(n[i]["r"], n[i]["cy"]), (n[i + 1]["l"], n[i + 1]["cy"])])
    f.text((n[i]["r"] + n[i + 1]["l"]) / 2 - 2, n[i]["cy"] - 12, t, 18)
f.line([(n[1]["cx"], n[1]["b"]), (n[1]["cx"], 250), (n[3]["cx"], 250), (n[3]["cx"], n[3]["b"])], True)
f.text(n[2]["cx"], 236, "no region above the threshold:", 19)
f.text(n[2]["cx"], 280, "YOLO is skipped for this frame", 19)
f.save("detection-path.svg")
