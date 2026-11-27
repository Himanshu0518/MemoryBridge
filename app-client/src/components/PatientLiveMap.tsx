import React, { useEffect, useMemo, useRef } from "react";
import { StyleSheet, View } from "react-native";
import MapView, { Circle, Marker, Polyline } from "react-native-maps";
import type { TrackingLocation } from "@/types";

export interface PatientLiveMapProps {
    locations: TrackingLocation[];
    homeLat: number | null;
    homeLng: number | null;
    safeRadius: number;
}

/**
 * Native live tracking map: safe-zone circle around home, GPS trail polyline,
 * home marker and the patient's latest position.
 */
export default function PatientLiveMap({
    locations,
    homeLat,
    homeLng,
    safeRadius,
}: PatientLiveMapProps) {
    const mapRef = useRef<MapView | null>(null);

    const points = useMemo(
        () =>
            locations.map((loc) => ({
                latitude: loc.latitude,
                longitude: loc.longitude,
            })),
        [locations]
    );

    const home = useMemo(
        () =>
            homeLat !== null && homeLng !== null
                ? { latitude: homeLat, longitude: homeLng }
                : null,
        [homeLat, homeLng]
    );
    const latest = points.length > 0 ? points[points.length - 1] : null;
    const center = latest ?? home;

    useEffect(() => {
        if (!mapRef.current) return;
        const coords = [...points];
        if (home) coords.push(home);
        if (coords.length === 0) return;
        if (coords.length === 1) {
            mapRef.current.animateToRegion(
                { ...coords[0], latitudeDelta: 0.01, longitudeDelta: 0.01 },
                300
            );
            return;
        }
        mapRef.current.fitToCoordinates(coords, {
            edgePadding: { top: 60, right: 60, bottom: 60, left: 60 },
            animated: true,
        });
    }, [points, home]);

    if (!center) return null;

    return (
        <View style={styles.container}>
            <MapView
                ref={mapRef}
                style={StyleSheet.absoluteFill}
                initialRegion={{
                    latitude: center.latitude,
                    longitude: center.longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                }}
                showsUserLocation={false}
                toolbarEnabled={false}
            >
                {home && (
                    <>
                        <Circle
                            center={home}
                            radius={safeRadius}
                            strokeColor="#10B981"
                            fillColor="rgba(16,185,129,0.12)"
                            strokeWidth={2}
                        />
                        <Marker coordinate={home} title="Home" description={`Safe zone ${safeRadius}m`} />
                    </>
                )}
                {points.length > 1 && (
                    <Polyline coordinates={points} strokeColor="#2563EB" strokeWidth={4} />
                )}
                {latest && (
                    <Marker
                        coordinate={latest}
                        title="Patient location"
                        description={new Date(locations[locations.length - 1].timestamp).toLocaleString()}
                        pinColor="#2563EB"
                    />
                )}
            </MapView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        height: 300,
        width: "100%",
        borderRadius: 18,
        overflow: "hidden",
        backgroundColor: "#EAF2FB",
    },
});
