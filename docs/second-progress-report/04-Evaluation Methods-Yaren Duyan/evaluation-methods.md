# 4 Evaluation Methods

> Guidance (delete when writing): State the evaluation method clearly. The project uses a **combination**:
> - **Test bed:** campus demo area (~15 m × 17 m), fixed PoE camera, ESP32 receiver, mock drone.
> - **Computer simulation:** Monte Carlo synthetic tracks over the Eindhoven grid (`docs/computational-model/computational-model.md` section 5); a 3D view (Gazebo or three.js) is still an open decision.
> - **Analytical models:** camera range (pixels on target), constant-velocity Kalman filter, weighted threat score, risk field.
> - **Emulator:** replaying recorded video and Wi-Fi logs through the pipeline (desk integration).
>
> Give one table: module, method, metric, data, acceptance threshold (first report Table 5.2 as the starting point). Thresholds still missing: tracking error, Wi-Fi detection rate, false alarm rate.
