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
 ("U", "Monte Carlo simulation\nevaluation", ["Yağız Akkaya", "Yaren Duyan"], "2 wk est.", False, ["Q"]),
 ("Y", "Dataset and source\ncatalogue", ["All"], "2 wk est.", False, ["Z", "L"]),
 ("V", "Final report and\npresentation (ESC 492)", ["All"], "2 wk est.", False, ["S", "U", "Y"]),
]
esc491 = {"A","B","C","D","E","F","G","I","J","K","W","X","Z"}

def node(i, task, owners, dur, done):
    fill = ":".join(P[o][0] for o in owners)
    border = P[owners[0]][1]
    style = "rounded,filled" + (",striped" if len(owners) > 1 else "")
    if len(owners) > 1:  # striped needs plain box
        style = "filled,striped"
    who = " + ".join(o.split()[0] if o != "All" else "All" for o in owners)
    tick = "  ✓" if done else ""
    lab = f"{i}  {task}\\n{who}\\n{dur}{tick}"
    pen = "1.4" if done else "2.2"
    return f'  {i} [label="{lab}", fillcolor="{fill}", color="{border}", style="{style}", penwidth={pen}];'

lines = ['digraph G {',
 '  graph [rankdir=LR, fontname="DejaVu Sans", nodesep=0.28, ranksep=0.5, pad=0.3, bgcolor=white, newrank=true];',
 '  node [shape=box, fontname="DejaVu Sans", fontsize=12, margin="0.14,0.07"];',
 '  edge [color="#3b4250", arrowsize=0.7];']
lines.append('  subgraph cluster_491 { label="ESC 491 (Fall 2026)"; labeljust=l; fontname="DejaVu Sans Bold"; fontsize=14; style="rounded,dashed"; color="#8fa1b6";')
for t in T:
    if t[0] in esc491: lines.append("  " + node(*t[:5]))
lines.append('  }')
lines.append('  subgraph cluster_492 { label="ESC 492 (Spring 2027)"; labeljust=l; fontname="DejaVu Sans Bold"; fontsize=14; style="rounded,dashed"; color="#8fa1b6";')
for t in T:
    if t[0] not in esc491: lines.append("  " + node(*t[:5]))
lines.append('  }')
for t in T:
    for d in t[5]:
        lines.append(f'  {d} -> {t[0]};')
# legend
leg = "".join(f'<TR><TD BGCOLOR="{f}" WIDTH="22" BORDER="1" COLOR="{b}"></TD><TD ALIGN="LEFT">{n}</TD></TR>' for n,(f,b) in P.items())
leg += '<TR><TD COLSPAN="2" ALIGN="LEFT"><BR/>✓ done (actual duration)<BR/>est. = estimate, to be confirmed<BR/>arrow = must finish first</TD></TR>'
lines.append(f'  legend [shape=plaintext, label=<<TABLE BORDER="0" CELLSPACING="3" CELLPADDING="3"><TR><TD COLSPAN="2" ALIGN="LEFT"><B>Owner</B></TD></TR>{leg}</TABLE>>];')
lines.append('  {rank=same; A legend}')
lines.append('}')
open("task-network.dot","w").write("\n".join(lines))
for fmt in ("png","svg"):
    subprocess.run(["dot", f"-T{fmt}", "-Gdpi=150", "task-network.dot", "-o", f"task-network.{fmt}"], check=True)
