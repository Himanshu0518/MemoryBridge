/** Distance/speed helpers shared by the tracking UI (ports client/web math). */

const EARTH_RADIUS_METERS = 6371000;

/** Great-circle distance between two coordinates in meters. */
export function distanceMeters(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number {
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a =
        Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
        Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    return EARTH_RADIUS_METERS * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/** Server timestamps are UTC without a timezone suffix — normalise before parsing. */
export function parseServerDate(iso: string): Date {
    return new Date(iso.endsWith("Z") || iso.includes("+") ? iso : iso + "Z");
}

/** Speed in metres/second between the last two location pings. */
export function latestSpeedMps(
    points: { latitude: number; longitude: number; timestamp: string }[]
): number {
    if (points.length < 2) return 0;
    const latest = points[points.length - 1];
    const prev = points[points.length - 2];
    const seconds =
        (parseServerDate(latest.timestamp).getTime() -
            parseServerDate(prev.timestamp).getTime()) /
        1000;
    if (seconds <= 0) return 0;
    return (
        distanceMeters(prev.latitude, prev.longitude, latest.latitude, latest.longitude) / seconds
    );
}

export function formatDistance(meters: number): string {
    return meters < 1000 ? `${Math.round(meters)}m` : `${(meters / 1000).toFixed(2)}km`;
}

export function formatLocationTime(iso: string): string {
    const d = parseServerDate(iso);
    return `${d.getDate()}/${d.getMonth() + 1} ${String(d.getHours()).padStart(2, "0")}:${String(
        d.getMinutes()
    ).padStart(2, "0")}`;
}
