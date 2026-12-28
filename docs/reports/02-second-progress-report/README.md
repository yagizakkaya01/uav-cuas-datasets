# ESC 491 – Second Progress Report (Design, Second Report)

> **Note for everyone:** If you have any question about the doctrine knowledge base / RAG (corpus, retrieval, citations, LLM explanations) while working on the report, ask **Yağız Akkaya**.

The report is written in parts, in the same way as the first report. Each part
has its own folder, named `<number>-<Section>-<Owner>`, and only its owners edit
the files in it, so the pull requests merge without conflicts. When all parts
are merged, they are combined into one report in the order below.

## Division of work

| # | Section (guideline weight) | Owner | Branch |
|---|---|---|---|
| 1 | Project Management (35%) | Mert Gökalp and Adil Mert İş | `report/mert-gokalp`, `report/adil-mert-is` |
| 2 | Standards in Engineering (20%) | Yağız Akkaya | `report/yagiz-akkaya` |
| 3 | Modular Design (20%) | Aydan Doğan | `report/aydan-dogan` |
| 4 | Evaluation Methods (25%) | Yaren Duyan | `report/yaren-duyan` |

Section 1 has one file per sub-item (`1.1` … `1.8`). Mert and Adil Mert agree
between themselves who writes which files; each person edits only their own
files, so the two branches do not conflict.

The cover page (project title and group members) is added when the parts are
combined.

## Decisions already taken (3 December 2026)

- **Pilot region:** Eindhoven (EHEH).
- **Project management type:** hybrid (sequential phases P1–P5, iterative work
  inside each phase with weekly meetings and pull-request reviews).
- **Wi-Fi:** the ESP32 receiver reads the Wi-Fi signal of the ESP32 transmitter
  on the mock drone; see `docs/computational-model/computational-model.md`,
  section 9.3.
- **Position method (8 Dec 2026):** range from the calibrated ESP32 RSSI and
  azimuth / elevation from the camera, with no assumed drone size or flight
  height; see `docs/computational-model/computational-model.md`, M2.
- **Still open:** routing
  algorithm (A\*, Dijkstra or D\* Lite), weight of the Wi-Fi feature in the
  threat score, thresholds for tracking error / Wi-Fi detection / false alarm
  rate, 3D view with Gazebo or three.js.

## Workflow

1. Update your branch from `main`, then switch to it:
   `git fetch origin && git checkout report/<your-name> && git merge origin/main`
2. Write only inside your own folder (and, in Section 1, your own files).
   Replace the guidance notes with your text.
3. Put figures in the same folder and reference them with a relative path.
4. Commit, push to your branch and open a pull request into `main`.

## Writing rules

- English only.
- Refer to team members by name; no role labels.
- Cite every source (author, year, title, link) in IEEE style.
- `docs/team-plan.md` stays as the first plan (15 October); the current
  schedule is given in this report's Gantt chart.
- Useful material: `docs/team-plan.md`, `docs/hardware/`,
  `docs/computational-model/`, `docs/design-review/`, `docs/research/`,
  `docs/reports/01-first-progress-report/` (first report), `docs/diagrams/`, `layers/`.
