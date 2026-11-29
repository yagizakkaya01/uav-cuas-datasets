"""6. Dutch drone no-fly zones - availability check only.

PDOK withdrew the "Luchtvaartgebieden / drone no-fly zones" service on 30 June 2026 at LVNL's request.
This script confirms that the old endpoint is gone while a control endpoint on the same server answers,
so a failure is not just a network problem. For current drone zones, use the official GoDrone app
(https://www.godrone.nl) by hand; openAIP (05_openaip.py) covers the manned-aviation airspace.

Output: a line in results/status-log.json
"""
from common import get, log

OLD = "https://service.pdok.nl/lvnl/drone-no-flyzones/wfs/v1_0?request=GetCapabilities&service=WFS"
CONTROL = "https://service.pdok.nl/hwh/luchtfotorgb/wmts/v1_0?request=GetCapabilities&service=WMTS"


def main():
    old, ctl = get(OLD), get(CONTROL)
    gone = old.status_code == 404 and ctl.status_code == 200
    log("06_nofly", gone,
        f"old no-fly service HTTP {old.status_code} (expected 404), control HTTP {ctl.status_code} (expected 200)"
        + ("" if gone else " - status changed, check PDOK news"),
        old_status=old.status_code, control_status=ctl.status_code)


if __name__ == "__main__":
    main()
