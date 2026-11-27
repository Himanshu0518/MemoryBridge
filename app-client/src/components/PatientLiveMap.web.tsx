import { useEffect, useMemo, useRef, useState } from "react";
import type { PatientLiveMapProps } from "./PatientLiveMap";
import type { TrackingLocation } from "@/types";
import type { Map as LeafletMap } from "leaflet";

type LeafletModule = typeof import("leaflet");

type Point = { latitude: number; longitude: number };

const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION =
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const LEAFLET_CSS_URL = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
const LEAFLET_CSS_ID = "mb-leaflet-css";

function ensureLeafletCss() {
    if (typeof document === "undefined" || document.getElementById(LEAFLET_CSS_ID)) {
        return;
    }
    const link = document.createElement("link");
    link.id = LEAFLET_CSS_ID;
    link.rel = "stylesheet";
    link.href = LEAFLET_CSS_URL;
    link.crossOrigin = "";
    document.head.appendChild(link);
}

/**
 * Web live tracking map. react-native-maps is native-only, so web uses the same
 * Leaflet + OpenStreetMap approach as the `client` app: safe-zone circle around
 * home, GPS trail, home marker and the patient's latest position.
 *
 * Leaflet touches `window` at import time, so it is loaded dynamically after
 * mount to keep Expo's static rendering (Node) working.
 */
export default function PatientLiveMap({
    locations,
    homeLat,
    homeLng,
    safeRadius,
}: PatientLiveMapProps) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<LeafletMap | null>(null);
    const leafletRef = useRef<LeafletModule | null>(null);
    const [ready, setReady] = useState(false);

    const points = useMemo<Point[]>(
        () =>
            locations.map((loc: TrackingLocation) => ({
                latitude: loc.latitude,
                longitude: loc.longitude,
            })),
        [locations]
    );

    const home = useMemo<Point | null>(
        () =>
            homeLat !== null && homeLng !== null
                ? { latitude: homeLat, longitude: homeLng }
                : null,
        [homeLat, homeLng]
    );

    const latest = points.length > 0 ? points[points.length - 1] : null;
    const center = latest ?? home;
    const hasCenter = center !== null;

    // Create the map once a center is available, then invalidate its size so
    // tiles render inside the rounded container.
    useEffect(() => {
        if (!center || mapRef.current) return;

        ensureLeafletCss();

        let cancelled = false;
        let map: LeafletMap | null = null;

        import("leaflet").then((mod) => {
            const L = ((mod as unknown as { default?: LeafletModule }).default ??
                mod) as LeafletModule;
            if (cancelled || !containerRef.current) return;

            leafletRef.current = L;
            map = L.map(containerRef.current, { zoomControl: true });
            map.setView([center.latitude, center.longitude], 16);
            L.tileLayer(TILE_URL, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(map);

            mapRef.current = map;
            setReady(true);
            setTimeout(() => map?.invalidateSize(), 0);
        });

        return () => {
            cancelled = true;
            map?.remove();
            map = null;
            mapRef.current = null;
            leafletRef.current = null;
            setReady(false);
        };
        // Only re-create when the map first gets something to show; updates are
        // handled by the layer effect below.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hasCenter]);


    // Draw / refresh the safe zone, trail and markers every time tracking data
    // changes (the tracking query polls, so this runs on each update).
    useEffect(() => {
        const L = leafletRef.current;
        const map = mapRef.current;
        if (!ready || !L || !map) return;

        const group = L.layerGroup().addTo(map);
        const coords: [number, number][] = [];

        if (home) {
            L.circle([home.latitude, home.longitude], {
                radius: safeRadius,
                color: "#10B981",
                weight: 2,
                fillColor: "#10B981",
                fillOpacity: 0.12,
            }).addTo(group);
            L.circleMarker([home.latitude, home.longitude], {
                radius: 8,
                color: "#FFFFFF",
                weight: 3,
                fillColor: "#10B981",
                fillOpacity: 1,
            })
                .addTo(group)
                .bindPopup(`Home location (safe zone: ${safeRadius}m)`);
            coords.push([home.latitude, home.longitude]);
        }

        if (points.length > 1) {
            L.polyline(
                points.map((p) => [p.latitude, p.longitude] as [number, number]),
                { color: "#2563EB", weight: 4 }
            ).addTo(group);
        }

        points.forEach((p) => coords.push([p.latitude, p.longitude]));

        if (latest) {
            const lastPing = locations[locations.length - 1];
            L.circleMarker([latest.latitude, latest.longitude], {
                radius: 8,
                color: "#FFFFFF",
                weight: 3,
                fillColor: "#2563EB",
                fillOpacity: 1,
            })
                .addTo(group)
                .bindPopup(
                    `<b>Patient location</b><br/>${new Date(lastPing.timestamp).toLocaleString()}`
                );
        }

        if (coords.length === 1) {
            map.setView(coords[0], 16);
        } else if (coords.length > 1) {
            map.fitBounds(L.latLngBounds(coords), { padding: [40, 40], maxZoom: 17 });
        }

        return () => {
            group.remove();
        };
    }, [ready, points, home, latest, safeRadius, locations]);

    if (!center) return null;

    return (
        <div
            style={{
                position: "relative",
                height: 300,
                width: "100%",
                borderRadius: 18,
                overflow: "hidden",
                backgroundColor: "#EAF2FB",
                border: "1px solid #E2E8F0",
                zIndex: 0,
            }}
        >
            <div
                ref={containerRef}
                aria-label="Patient live map"
                style={{ position: "absolute", inset: 0, zIndex: 0 }}
            />
            <div
                style={{
                    position: "absolute",
                    left: 10,
                    bottom: 10,
                    zIndex: 500,
                    background: "rgba(255,255,255,0.92)",
                    borderRadius: 10,
                    padding: "4px 10px",
                    fontSize: 11,
                    color: "#0C0F1A",
                    pointerEvents: "none",
                }}
            >
                Trail: {points.length} point{points.length === 1 ? "" : "s"} · Safe zone{" "}
                {safeRadius}m
            </div>
        </div>
    );
}
