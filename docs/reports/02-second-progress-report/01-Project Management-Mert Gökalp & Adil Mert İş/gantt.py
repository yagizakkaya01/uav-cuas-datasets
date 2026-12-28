"""Gantt chart for Section 1.7 (ESC 491, Fall 2026).
Week 1 starts on Mon 28 Sep 2026. Solid bars: dates recorded in the repository
(see gantt-sources.md). Light dashed bars: approximate periods, reconstructed from
the date a piece of work appeared in the repository (end) and an estimated start."""
from datetime import date, timedelta
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.dates as md
from matplotlib.patches import Patch
from matplotlib.lines import Line2D

W1, TODAY = date(2026, 9, 28), date(2026, 12, 27)
D = lambda m, d, y=2026: date(y, m, d)
COL = {"Team": "#5b6270", "Mert Gökalp": "#2f6aa3", "Adil Mert İş": "#b5651d",
       "Aydan Doğan": "#3d7d46", "Yaren Duyan": "#8a4ea0", "Yağız Akkaya": "#a07d12"}

# group, task, start, end, kind (doc|approx|wait|plan), milestone date or None
R = [
 ("Team", "Proposal revision", D(9,28), D(10,1), "doc", D(10,1)),
 ("Team", "Task distribution and plan", D(10,1), D(10,15), "approx", D(10,15)),
 ("Team", "Literature and data-source research", D(10,5), D(11,14), "approx", None),
 ("Team", "Pilot-region proposals and data tests", D(10,18), D(11,8), "doc", None),
 ("Team", "Hardware order and delivery", D(11,6), TODAY, "wait", None),
 ("Team", "First progress report", D(11,1), D(11,15), "approx", D(11,15)),
 ("Team", "Pilot-region comparison and decision", D(10,26), D(12,3), "approx", D(12,3)),
 ("Team", "Second progress report", D(12,3), D(12,27), "doc", D(12,27)),
 ("Team", "Final report and presentation", D(12,28), D(1,7,2027), "plan", [D(1,2,2027), D(1,7,2027)]),
 ("Mert Gökalp", "Report 1: Project overview and integration", D(11,4), D(11,12), "approx", None),
 ("Mert Gökalp", "Tracking, CoT/ATAK and ROS 2 research", D(11,18), D(12,3), "approx", None),
 ("Mert Gökalp", "Pilot-region data extraction, Eindhoven sources", D(11,26), D(12,7), "approx", None),
 ("Mert Gökalp", "Fusion design and module interfaces", D(12,7), D(12,12), "approx", None),
 ("Mert Gökalp", "Report 2: Project management 1.1, 1.5–1.8", D(12,7), D(12,13), "doc", None),
 ("Adil Mert İş", "Report 1: Requirements (RF receiver, NFRs)", D(11,2), D(11,12), "approx", None),
 ("Adil Mert İş", "Wi-Fi receiver, ROS 2 and rosbag research", D(11,23), D(12,6), "approx", None),
 ("Adil Mert İş", "Report 2: Project management 1.2–1.4", D(12,8), D(12,11), "approx", None),
 ("Aydan Doğan", "Report 1: System design diagrams", D(10,26), D(11,7), "approx", None),
 ("Aydan Doğan", "ByteTrack, TensorRT, DeepStream research", D(11,16), D(11,28), "approx", None),
 ("Aydan Doğan", "Drone detection dataset research (YOLO)", D(11,28), D(12,8), "approx", None),
 ("Aydan Doğan", "Report 2: Modular design (Section 3)", D(12,3), D(12,8), "approx", None),
 ("Yaren Duyan", "Report 1: Literature review contributions", D(10,19), D(11,14), "approx", None),
 ("Yaren Duyan", "Gazebo, PX4 and ROS 2 research", D(11,20), D(12,3), "approx", None),
 ("Yaren Duyan", "Gazebo world builder (first version)", D(11,25), D(12,2), "approx", None),
 ("Yaren Duyan", "Three.js 3D prototypes of Eindhoven", D(12,6), D(12,10), "doc", None),
 ("Yaren Duyan", "ROS 2, Gazebo, PX4 environment tests (software only)", D(12,6), D(12,8), "approx", None),
 ("Yaren Duyan", "Report 2: Evaluation methods (Section 4)", D(12,6), D(12,10), "doc", None),
 ("Yaren Duyan", "Initial Gazebo map (for the ESC 491 Final Report)", D(12,28), D(1,2,2027), "plan", None),
 ("Yağız Akkaya", "Doctrine corpus and knowledge base", D(10,1), D(10,30), "approx", None),
 ("Yağız Akkaya", "Eindhoven proposal and data test", D(10,18), D(11,8), "approx", None),
 ("Yağız Akkaya", "Hardware scope and list (with supervisors)", D(10,28), D(11,6), "doc", D(11,6)),
 ("Yağız Akkaya", "Report 1: Literature review", D(10,26), D(11,14), "approx", None),
 ("Yağız Akkaya", "Report 1: Computational model, editing", D(11,2), D(11,15), "approx", None),
 ("Yağız Akkaya", "Report 2: Standards (Section 2)", D(12,3), D(12,8), "approx", None),
 ("Yağız Akkaya", "Positioning method decision (RSSI + camera)", D(12,7), D(12,8), "approx", D(12,8)),
]

fig, ax = plt.subplots(figsize=(15, 14.4), dpi=150)
n = len(R); ys = list(range(n))[::-1]; h = 0.62
for y, (g, t, a, b, kind, ms) in zip(ys, R):
    c = COL[g]; w = (b - a).days + 1
    if kind == "doc":
        ax.barh(y, w, left=a, height=h, color=c, edgecolor=c, zorder=2)
    elif kind == "approx":
        ax.barh(y, w, left=a, height=h, color=c, alpha=0.38, edgecolor=c, ls="--", lw=1.0, zorder=2)
    elif kind == "wait":
        ax.barh(y, w, left=a, height=h, color="white", edgecolor=c, hatch="////", lw=1.0, zorder=2)
        ax.text(a + (b - a) / 2, y, "ordered, waiting for delivery", ha="center", va="center", fontsize=8.5, color="#3b4250",
                bbox=dict(facecolor="white", edgecolor="none", pad=1.5), zorder=3)
    elif kind == "plan":
        ax.barh(y, w, left=a, height=h, color="white", edgecolor=c, lw=1.2, ls=":", zorder=2)
    for m in (ms if isinstance(ms, list) else [ms] if ms else []):
        ax.plot(m, y, marker="D", color="#1b1f27", ms=6.5, zorder=3)
# labels and groups
ax.set_yticks(ys); ax.set_yticklabels([r[1] for r in R], fontsize=9.5)
prev = None
for i, (y, r) in enumerate(zip(ys, R)):
    if r[0] != prev:
        if i: ax.axhline(y + 0.5, color="#9aa3af", lw=0.8)
        idx = [j for j, rr in enumerate(R) if rr[0] == r[0]]
        mid = (ys[idx[0]] + ys[idx[-1]]) / 2
        ax.text(-0.355, mid, r[0], transform=ax.get_yaxis_transform(), ha="right", va="center",
                fontsize=10.5, fontweight="bold", color=COL[r[0]])
        prev = r[0]
ax.axvline(TODAY, color="#b0404a", lw=1.3, ls="--", zorder=4)
ax.text(TODAY + timedelta(days=1), -0.75, "status on 27 Dec", color="#b0404a", fontsize=8.5, va="bottom")
ax.set_xlim(D(9,28), D(1,11,2027)); ax.set_ylim(-0.8, n - 0.3)
ax.xaxis.set_major_locator(md.WeekdayLocator(byweekday=md.MO))
ax.xaxis.set_major_formatter(md.DateFormatter("%d %b"))
plt.setp(ax.get_xticklabels(), rotation=90, fontsize=8.5)
ax.grid(axis="x", color="#e3e6ea", lw=0.7); ax.set_axisbelow(True)
for s in ("top", "right"): ax.spines[s].set_visible(False)
sec = ax.secondary_xaxis("top")
sec.set_xticks([W1 + timedelta(weeks=k, days=3) for k in range(15)])
sec.set_xticklabels([f"W{k+1}" for k in range(15)], fontsize=8.5); sec.tick_params(length=0)
leg = [Patch(facecolor="#5b6270", label="Dates recorded in the repository"),
       Patch(facecolor="#5b6270", alpha=0.38, edgecolor="#5b6270", ls="--", label="Approximate period"),
       Patch(facecolor="white", edgecolor="#5b6270", hatch="////", label="Waiting"),
       Patch(facecolor="white", edgecolor="#5b6270", ls=":", label="Planned"),
       Line2D([], [], marker="D", color="#1b1f27", ls="", label="Milestone / deadline")]
ax.legend(handles=leg, loc="lower center", bbox_to_anchor=(0.45, -0.13), ncol=5, frameon=False, fontsize=9.5)
fig.subplots_adjust(left=0.36, right=0.98, top=0.96, bottom=0.11)
fig.savefig("gantt.png"); fig.savefig("gantt.svg")
