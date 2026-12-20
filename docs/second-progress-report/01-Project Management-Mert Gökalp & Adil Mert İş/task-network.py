"""Task allocation chart (Section 1.8): tasks, owners, durations, dependencies.
Durations of finished tasks come from dates recorded in the repository;
durations of open tasks are estimates (est.) to be confirmed by the team."""
import subprocess

P = {  # person -> (fill, border)
    "Mert Gökalp":  ("#dce9f5", "#2f6aa3"),
    "Adil Mert İş": ("#f9e6d6", "#b5651d"),
    "Aydan Doğan":  ("#e3f1e4", "#3d7d46"),
    "Yaren Duyan":  ("#efe1f3", "#8a4ea0"),
    "Yağız Akkaya": ("#fbf1c7", "#a07d12"),
    "All":          ("#eceef1", "#5b6270"),
}
# id, task, owners, duration, done?, depends on
T = [
 ("A", "Proposal revision", ["All"], "0.5 wk", True, []),
 ("B", "Task distribution and plan", ["All"], "2 wk", True, ["A"]),
 ("C", "Hardware scope and list\n(with the supervisors)", ["Yağız Akkaya"], "1.5 wk", True, ["B"]),
 ("D", "Pilot-region proposals\nand data tests", ["All"], "3 wk", True, ["B"]),
 ("E", "Computational model\nand design review", ["Yağız Akkaya"], "0.5 wk", True, ["B"]),
 ("W", "Literature research", ["All"], "6 wk", True, ["B"]),
 ("Z", "Drone detection dataset\nresearch (YOLO)", ["Aydan Doğan"], "1.5 wk", True, ["W"]),
 ("F", "First progress report", ["All"], "2 wk", True, ["C", "D", "E", "W"]),
 ("G", "Pilot-region comparison\nand decision (Eindhoven)", ["All"], "5.5 wk", True, ["B"]),
 ("H", "Hardware delivery\n(expected in ESC 492)", ["All"], "date open", False, ["C"]),
 ("X", "3D mapping prototype\nof Eindhoven (Three.js)", ["Yaren Duyan"], "1 wk", True, ["G"]),
 ("I", "Interface definitions", ["Mert Gökalp", "Adil Mert İş"], "1 wk est.", False, ["G", "E"]),
 ("J", "Second progress report", ["All"], "2.5 wk", False, ["F", "G"]),
 ("K", "Final report and\npresentation (ESC 491)", ["All"], "2.5 wk", False, ["J"]),
 ("L", "Camera detection and\ntracking (YOLO)", ["Aydan Doğan"], "3 wk est.", False, ["I", "Z"]),
 ("M", "ESP32 receiver and\nRSSI range model", ["Adil Mert İş"], "3 wk est.", False, ["I"]),
 ("N", "Risk grid, routing and\n3D world model", ["Yaren Duyan"], "3 wk est.", False, ["I", "X"]),
 ("O", "Decision engine and\ndoctrine RAG", ["Yağız Akkaya"], "3 wk est.", False, ["I"]),
 ("P", "Fusion (Kalman) and\nthreat score", ["Mert Gökalp"], "2 wk est.", False, ["L", "M"]),
 ("Q", "C2 interface and ROS 2\nintegration (desk run)", ["Mert Gökalp"], "3 wk est.", False, ["P", "N", "O"]),
 ("R", "Camera and RSSI\ncalibration on site", ["Aydan Doğan", "Adil Mert İş"], "1 wk est.", False, ["H", "L", "M"]),
 ("S", "Campus demo / testbed\nwith the mock drone", ["All"], "2 wk est.", False, ["Q", "R"]),
 ("T", "Adapt the Eindhoven model\nto Gazebo (PX4, ROS 2)", ["Yaren Duyan"], "3 wk est.", False, ["X"]),
 ("U", "Monte Carlo simulation\nevaluation", ["Yağız Akkaya", "Yaren Duyan"], "2 wk est.", False, ["Q", "T"]),
 ("Y", "Dataset and source\ncatalogue", ["All"], "2 wk est.", False, ["Z", "L"]),
 ("V", "Final report and\npresentation (ESC 492)", ["All"], "2 wk est.", False, ["S", "U", "Y"]),
]
esc491 = {"A","B","C","D","E","F","G","I","J","K","W","X","Z"}


def label(i, task, owners, dur, done):
    who = " + ".join(o.split()[0] if o != "All" else "All" for o in owners)
    tick = "  ✓" if done else ""
    return f"{i}  {task}\n{who}\n{dur}{tick}".replace("\n", "\\n")

def node(i, task, owners, dur, done):
    fill = ":".join(P[o][0] for o in owners)
    border = P[owners[0]][1]
    style = "filled,striped" if len(owners) > 1 else "rounded,filled"
    pen = "1.4" if done else "2.4"
    return f'  {i} [label="{label(i, task, owners, dur, done)}", fillcolor="{fill}", color="{border}", style="{style}", penwidth={pen}];'

def ext(i, text):
    return f'  {i} [label="{text}", shape=box, style="rounded,dashed", color="#8a93a3", fontcolor="#4a5262", fontsize=13];'

LEGEND = ('<<TABLE BORDER="0" CELLSPACING="0" CELLPADDING="2">'
          '<TR><TD><TABLE BORDER="0" CELLSPACING="6" CELLPADDING="4"><TR>'
          + "".join(f'<TD BGCOLOR="{f}" WIDTH="26" HEIGHT="18" FIXEDSIZE="TRUE" BORDER="1" COLOR="{b}"></TD><TD ALIGN="LEFT">{n}</TD>' for n, (f, b) in P.items())
          + '</TR></TABLE></TD></TR>'
          '<TR><TD>✓ done (actual duration)     est. = estimate, to be confirmed     '
            'arrow = must finish first     two colours = shared task     thick border = open task</TD></TR></TABLE>>')

def render(name, title, ids, externals, edges_extra=()):
    Tm = {t[0]: t for t in T}
    L = ['digraph G {',
         f'  graph [rankdir=LR, fontname="DejaVu Sans", nodesep=0.35, ranksep=0.65, pad=0.35, bgcolor=white, newrank=true, labelloc=b, fontsize=15, label={LEGEND}];',
         '  node [shape=box, fontname="DejaVu Sans", fontsize=16, margin="0.18,0.1"];',
         '  edge [color="#3b4250", arrowsize=0.8, penwidth=1.2];']
    for i, txt in externals.items():
        L.append(ext(i, txt))
    for i in ids:
        L.append(node(*Tm[i][:5]))
    for i in ids:
        for d in Tm[i][5]:
            if d in ids or d in externals:
                L.append(f'  {d} -> {i};')
    for a, b in edges_extra:
        L.append(f'  {a} -> {b} [style=dashed, color="#8a93a3"];')
    L.append('}')
    open(f"{name}.dot", "w").write("\n".join(L))
    for fmt in ("png", "svg"):
        subprocess.run(["dot", f"-T{fmt}", "-Gdpi=150", f"{name}.dot", "-o", f"{name}.{fmt}"], check=True)

ESC491 = ["A", "B", "C", "D", "E", "W", "Z", "F", "G", "X", "I", "J", "K"]
ESC492 = ["H", "L", "M", "N", "O", "T", "P", "Q", "R", "S", "U", "Y", "V"]
# Figure 1.8a: ESC 491, with one box pointing on to ESC 492
render("task-network-esc491", "ESC 491", ESC491,
       {"NEXT": "Continues in ESC 492\\n(Figure 1.8b)"},
       edges_extra=[("C", "NEXT"), ("Z", "NEXT"), ("X", "NEXT"), ("I", "NEXT")])
# Figure 1.8b: ESC 492, with the ESC 491 tasks it builds on as dashed boxes
render("task-network-esc492", "ESC 492", ESC492,
       {"C": "C  Hardware scope and list\\n(ESC 491, Yağız)",
        "I": "I  Interface definitions\\n(ESC 491, Mert + Adil)",
        "X": "X  3D mapping prototype\\n(ESC 491, Yaren)",
        "Z": "Z  Drone detection dataset\\nresearch (ESC 491, Aydan)"})
