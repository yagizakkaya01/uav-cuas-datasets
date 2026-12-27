// Solar position (low-precision almanac algorithm, US Naval Observatory /
// Astronomical Almanac approximation; error well below 1 degree for 1950-2050).
// Returns elevation and azimuth (clockwise from north) in degrees.

const RAD = Math.PI / 180;

export function sunPosition(dateUtc, latDeg, lonDeg) {
    const jd = dateUtc.getTime() / 86400000 + 2440587.5;
    const d = jd - 2451545.0;
    const g = (357.529 + 0.98560028 * d) * RAD;
    const q = 280.459 + 0.98564736 * d;
    const L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * RAD;
    const e = (23.439 - 0.00000036 * d) * RAD;
    const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
    const dec = Math.asin(Math.sin(e) * Math.sin(L));
    const gmstH = 18.697374558 + 24.06570982441908 * d;
    const ha = ((gmstH * 15 + lonDeg) * RAD) - ra;
    const lat = latDeg * RAD;
    const elev = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha));
    const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(ha));
    return { elevation: elev / RAD, azimuth: ((az / RAD) + 360) % 360 };
}

// UTC offset (minutes) of a time zone at a given instant, via Intl.
export function zoneOffsetMinutes(dateUtc, timeZone) {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(dateUtc).reduce(function (o, p) { o[p.type] = p.value; return o; }, {});
    const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
    return Math.round((asUtc - dateUtc.getTime()) / 60000);
}

// Local wall-clock time in a zone -> UTC Date.
export function zonedToUtc(year, month, day, hourDecimal, timeZone) {
    const naive = Date.UTC(year, month - 1, day, 0, 0, 0) + hourDecimal * 3600000;
    let guess = new Date(naive);
    for (let i = 0; i < 2; i++) {
        guess = new Date(naive - zoneOffsetMinutes(guess, timeZone) * 60000);
    }
    return guess;
}
