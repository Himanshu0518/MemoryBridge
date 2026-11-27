import React, { useEffect, useMemo, useState } from "react";
import {
    View,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    Modal,
    Pressable,
    StyleSheet,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import {
    ArrowLeftIcon,
    ArrowPathIcon,
    MapPinIcon,
    UserGroupIcon,
    ClockIcon,
    SignalIcon,
    HomeIcon,
    SpeakerWaveIcon,
    StopIcon,
    BoltIcon,
    ExclamationTriangleIcon,
    ShieldExclamationIcon,
    CheckCircleIcon,
} from "react-native-heroicons/outline";
import { Text } from "@/components/ui/text";
import PatientLiveMap from "@/components/PatientLiveMap";
import { alarm } from "@/lib/alarm";
import {
    distanceMeters,
    latestSpeedMps,
    formatDistance,
    formatLocationTime,
} from "@/lib/geo";
import {
    useGetPatientsQuery,
    useGetPatientQuery,
    useGetLocationsQuery,
    useTestGeofenceAlertMutation,
    useTriggerSosAlertMutation,
    useTriggerFallAlertMutation,
} from "@/services/patientApi";

type CrisisType = "sos" | "fall";

// ─── Confirm dialog for emergency broadcasts ──────────────────────────────────
function ConfirmCrisisModal({
    type,
    onCancel,
    onConfirm,
}: {
    type: CrisisType;
    onCancel: () => void;
    onConfirm: () => void;
}) {
    const isSos = type === "sos";
    return (
        <Modal transparent animationType="fade" onRequestClose={onCancel}>
            <View className="flex-1 items-center justify-center bg-black/50 p-6">
                <Pressable className="absolute inset-0" onPress={onCancel} />
                <View className="w-full overflow-hidden rounded-2xl bg-white" style={styles.modalShadow}>
                    <View
                        className="flex-row items-center gap-3 px-6 py-4"
                        style={{ backgroundColor: isSos ? "#E11D48" : "#D97706" }}
                    >
                        <ShieldExclamationIcon size={22} color="#FFFFFF" strokeWidth={2} />
                        <View className="flex-1">
                            <Text className="text-base font-bold text-white">
                                {isSos ? "Trigger emergency SOS?" : "Send fall alert?"}
                            </Text>
                            <Text className="text-xs text-white/80">
                                Alerts go to caregiver & family via Email, SMS and WhatsApp.
                            </Text>
                        </View>
                    </View>
                    <View className="flex-row gap-2 px-6 py-5">
                        <TouchableOpacity
                            onPress={onCancel}
                            className="flex-1 items-center rounded-xl border border-border py-3"
                        >
                            <Text className="text-sm font-semibold text-muted-foreground">Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={onConfirm}
                            className="flex-1 items-center rounded-xl py-3"
                            style={{ backgroundColor: isSos ? "#E11D48" : "#D97706" }}
                        >
                            <Text className="text-sm font-semibold text-white">
                                {isSos ? "Send SOS now" : "Send fall alert"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

function HudStat({
    label,
    value,
    accent,
}: {
    label: string;
    value: string;
    accent?: string;
}) {
    return (
        <View className="flex-1 rounded-xl border border-border bg-white px-3 py-2.5">
            <Text className="text-lg font-semibold" style={accent ? { color: accent } : undefined}>
                {value}
            </Text>
            <Text className="mt-0.5 text-xs text-muted-foreground">{label}</Text>
        </View>
    );
}

// ─── Live tracking panel for one patient ──────────────────────────────────────
function PatientTrackingPanel({
    patientId,
    patientName,
}: {
    patientId: number;
    patientName: string;
}) {
    const { data: patientResp, isLoading: loadingPatient } = useGetPatientQuery(patientId);
    const {
        data: locations = [],
        isLoading: loadingLocations,
        isFetching,
        refetch,
    } = useGetLocationsQuery(patientId, { pollingInterval: 5000 });

    const [testAlert, { isLoading: sendingAlert }] = useTestGeofenceAlertMutation();
    const [triggerSos, { isLoading: sendingSos }] = useTriggerSosAlertMutation();
    const [triggerFall, { isLoading: sendingFall }] = useTriggerFallAlertMutation();

    const [buzzerActive, setBuzzerActive] = useState<boolean>(alarm.isActive());
    const [feedback, setFeedback] = useState<string | null>(null);
    const [confirmType, setConfirmType] = useState<CrisisType | null>(null);

    useEffect(() => alarm.onChange(setBuzzerActive), []);

    const patient = patientResp?.data;
    const homeLat = patient?.home_latitude ? parseFloat(patient.home_latitude) : null;
    const homeLng = patient?.home_longitude ? parseFloat(patient.home_longitude) : null;
    const safeRadius = patient?.safe_radius_meters ?? 100;

    const latest = locations.length > 0 ? locations[locations.length - 1] : null;

    const { speed, distanceFromHome, isOutside } = useMemo(() => {
        if (!latest) {
            return { speed: 0, distanceFromHome: null as number | null, isOutside: false };
        }
        const dist =
            homeLat !== null && homeLng !== null
                ? distanceMeters(homeLat, homeLng, latest.latitude, latest.longitude)
                : null;
        return {
            speed: latestSpeedMps(locations),
            distanceFromHome: dist,
            isOutside: dist !== null && dist > safeRadius,
        };
    }, [locations, latest, homeLat, homeLng, safeRadius]);

    const handleToggleBuzzer = async () => {
        if (alarm.isActive()) {
            alarm.stop();
            setFeedback("Buzzer alarm silenced.");
            setTimeout(() => setFeedback(null), 4000);
            return;
        }
        alarm.start();
        setFeedback("Buzzer sounding! Dispatching alert emails to caregiver and family…");
        try {
            const res = await testAlert(patientId).unwrap();
            const count = res.recipients?.length ?? 0;
            setFeedback(
                count > 0
                    ? `Buzzer active! Alert email sent to ${count} recipient(s) (caregiver & family).`
                    : "Buzzer active! (No caregiver or family emails found for this patient)."
            );
        } catch {
            setFeedback("Buzzer active! (Could not deliver alert emails: check server configuration)");
        }
    };

    const handleCrisis = async () => {
        if (!confirmType) return;
        const type = confirmType;
        setConfirmType(null);
        alarm.start();
        const payload = {
            patient_id: patientId,
            latitude: latest?.latitude,
            longitude: latest?.longitude,
        };
        try {
            const res =
                type === "sos"
                    ? await triggerSos(payload).unwrap()
                    : await triggerFall(payload).unwrap();
            setFeedback(res.message);
        } catch {
            setFeedback(
                type === "sos"
                    ? "SOS triggered! Continuous buzzer sounding."
                    : "Fall alert triggered! Continuous buzzer sounding."
            );
        }
    };

    const recentTrail = [...locations].slice(-5).reverse();

    return (
        <View className="gap-3">
            {/* Live status */}
            <View
                className="flex-row items-center justify-between rounded-2xl border px-4 py-3"
                style={{
                    borderColor: isOutside ? "#FBBF2466" : "#34D39955",
                    backgroundColor: isOutside ? "#FFFBEB" : "#ECFDF5",
                }}
            >
                <View className="min-w-0 flex-1">
                    <View className="flex-row items-center gap-1.5">
                        <View
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: isOutside ? "#F59E0B" : "#10B981" }}
                        />
                        <Text
                            className="text-sm font-bold"
                            style={{ color: isOutside ? "#B45309" : "#047857" }}
                        >
                            {isOutside ? "Travelling outside safe zone" : "Safe at home"}
                        </Text>
                    </View>
                    <Text className="mt-0.5 text-xs" style={{ color: isOutside ? "#B45309" : "#047857" }}>
                        {latest
                            ? `Last ping ${formatLocationTime(latest.timestamp)} · Safe radius ${safeRadius}m`
                            : "Waiting for the first location ping from patient mode."}
                    </Text>
                </View>
                {buzzerActive ? (
                    <TouchableOpacity
                        onPress={handleToggleBuzzer}
                        className="ml-2 flex-row items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2"
                    >
                        <StopIcon size={14} color="#FFFFFF" strokeWidth={2.5} />
                        <Text className="text-xs font-bold text-white">Stop</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        onPress={handleToggleBuzzer}
                        disabled={sendingAlert}
                        className="ml-2 flex-row items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2"
                    >
                        {sendingAlert ? (
                            <ActivityIndicator size="small" color="#208AEF" />
                        ) : (
                            <SpeakerWaveIcon size={14} color="#208AEF" strokeWidth={2} />
                        )}
                        <Text className="text-xs font-semibold text-foreground">Buzzer</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Map */}
            {loadingLocations || loadingPatient ? (
                <View className="h-[300px] items-center justify-center rounded-2xl border border-border bg-white">
                    <ActivityIndicator size="large" color="#208AEF" />
                </View>
            ) : locations.length === 0 && homeLat === null ? (
                <View className="items-center gap-2 rounded-2xl border border-dashed border-border py-12">
                    <MapPinIcon size={30} color="#6B7897" strokeWidth={1.5} />
                    <Text className="font-medium text-foreground">No tracking history</Text>
                    <Text className="px-10 text-center text-sm text-muted-foreground">
                        Sets a home location for {patientName} and start patient mode on the device to
                        begin live tracking.
                    </Text>
                </View>
            ) : (
                <PatientLiveMap
                    locations={locations}
                    homeLat={homeLat}
                    homeLng={homeLng}
                    safeRadius={safeRadius}
                />
            )}

            {/* HUD */}
            <View className="flex-row gap-2">
                <HudStat label="Speed (m/s)" value={speed.toFixed(1)} />
                <HudStat
                    label="Distance from home"
                    value={distanceFromHome === null ? "—" : formatDistance(distanceFromHome)}
                    accent={isOutside ? "#D97706" : "#059669"}
                />
            </View>

            {/* Emergency + alert controls */}
            <View className="flex-row gap-2">
                <TouchableOpacity
                    onPress={() => setConfirmType("sos")}
                    disabled={sendingSos}
                    className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-3"
                >
                    {sendingSos ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                        <BoltIcon size={16} color="#FFFFFF" strokeWidth={2} />
                    )}
                    <Text className="text-sm font-bold text-white">SOS alert</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => setConfirmType("fall")}
                    disabled={sendingFall}
                    className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 py-3"
                >
                    {sendingFall ? (
                        <ActivityIndicator size="small" color="#D97706" />
                    ) : (
                        <ExclamationTriangleIcon size={16} color="#D97706" strokeWidth={2} />
                    )}
                    <Text className="text-sm font-bold text-amber-700">Fall alert</Text>
                </TouchableOpacity>
            </View>

            {feedback && (
                <View className="flex-row items-center gap-2 rounded-xl border border-border bg-white px-4 py-3">
                    <CheckCircleIcon size={14} color="#059669" strokeWidth={2} />
                    <Text className="flex-1 text-xs text-foreground">{feedback}</Text>
                </View>
            )}

            {/* Recent trail */}
            {recentTrail.length > 0 && (
                <View className="rounded-2xl border border-border bg-white p-4">
                    <Text className="mb-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        Recent trail ({locations.length})
                    </Text>
                    {recentTrail.map((loc) => (
                        <View
                            key={loc.id}
                            className="mb-1 flex-row items-center justify-between gap-2"
                        >
                            <Text className="flex-1 text-xs text-muted-foreground" numberOfLines={1}>
                                {loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)}
                                {loc.geofence_alert ? "  · outside zone" : ""}
                            </Text>
                            <Text className="text-[10px] text-muted-foreground/70">
                                {formatLocationTime(loc.timestamp)}
                            </Text>
                        </View>
                    ))}
                    <TouchableOpacity
                        onPress={() => refetch()}
                        disabled={isFetching}
                        className="mt-2 flex-row items-center justify-center gap-1.5 rounded-lg border border-border py-2"
                    >
                        <ArrowPathIcon size={13} color="#6B7897" strokeWidth={2} />
                        <Text className="text-xs font-semibold text-muted-foreground">
                            {isFetching ? "Refreshing…" : "Refresh now"}
                        </Text>
                    </TouchableOpacity>
                </View>
            )}

            <Text className="px-2 text-center text-xs leading-5 text-muted-foreground">
                Live updates every 5 seconds while patient mode is active on the device.
            </Text>

            {confirmType && (
                <ConfirmCrisisModal
                    type={confirmType}
                    onCancel={() => setConfirmType(null)}
                    onConfirm={handleCrisis}
                />
            )}
        </View>
    );
}

// ─── Tracking screen ──────────────────────────────────────────────────────────
export default function Tracking() {
    const router = useRouter();
    const params = useLocalSearchParams<{ patientId?: string }>();
    const { data, isLoading, refetch: refetchPatients } = useGetPatientsQuery();
    const patients = useMemo(() => data?.data ?? [], [data]);

    const [selectedId, setSelectedId] = useState<number | null>(
        params.patientId ? Number(params.patientId) : null
    );

    // Default to the first patient without an effect-driven state update.
    const activeId = selectedId ?? patients[0]?.id ?? null;
    const selected = patients.find((p) => p.id === activeId) ?? null;

    return (
        <View style={styles.flex} className="bg-background">
            <ScrollView
                contentContainerStyle={styles.scroll}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={false}
                        onRefresh={() => {
                            refetchPatients();
                        }}
                    />
                }
            >
                {/* Header */}
                <View className="flex-row items-center gap-3 px-6 pb-4 pt-16">
                    <TouchableOpacity onPress={() => router.back()} className="rounded-full bg-muted p-2">
                        <ArrowLeftIcon size={18} color="#6B7897" strokeWidth={2} />
                    </TouchableOpacity>
                    <View className="flex-1">
                        <Text className="text-2xl font-bold text-foreground">Live Tracking</Text>
                        <Text className="text-sm text-muted-foreground">
                            Geofence map, SOS and buzzer controls
                        </Text>
                    </View>
                </View>

                {isLoading && (
                    <View className="items-center justify-center py-16">
                        <ActivityIndicator size="large" color="#208AEF" />
                    </View>
                )}

                {!isLoading && patients.length === 0 && (
                    <View className="mx-6 items-center gap-3 rounded-2xl border border-dashed border-border py-12">
                        <UserGroupIcon size={32} color="#6B7897" strokeWidth={1.5} />
                        <Text className="text-sm text-muted-foreground">No patients yet.</Text>
                        <TouchableOpacity
                            onPress={() => router.push("/(tabs)/Patients")}
                            className="rounded-xl bg-primary px-4 py-2.5"
                        >
                            <Text className="text-sm font-semibold text-white">Go to Patients</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Patient selector */}
                {patients.length > 0 && (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.chips}
                    >
                        {patients.map((p) => {
                            const active = p.id === activeId;
                            return (
                                <TouchableOpacity
                                    key={p.id}
                                    onPress={() => setSelectedId(p.id)}
                                    className="rounded-full border px-3.5 py-2"
                                    style={{
                                        borderColor: active ? "#208AEF" : "#E2E8F0",
                                        backgroundColor: active ? "#208AEF" : "#FFFFFF",
                                    }}
                                >
                                    <Text
                                        className="text-xs font-semibold"
                                        style={{ color: active ? "#FFFFFF" : "#6B7897" }}
                                    >
                                        {p.name}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                )}

                {selected && (
                    <View className="px-6">
                        <View className="mb-3 flex-row items-center gap-1.5">
                            <SignalIcon size={13} color="#10B981" strokeWidth={2.5} />
                            <Text className="text-xs font-semibold text-emerald-600">LIVE</Text>
                            {homeLatLine(selected) ? (
                                <View className="ml-auto flex-row items-center gap-1">
                                    <HomeIcon size={12} color="#6B7897" strokeWidth={2} />
                                    <Text className="text-[11px] text-muted-foreground">
                                        {homeLatLine(selected)}
                                    </Text>
                                </View>
                            ) : (
                                <Text className="ml-auto text-[11px] text-amber-600">
                                    No home set
                                </Text>
                            )}
                        </View>
                        <PatientTrackingPanel
                            key={selected.id}
                            patientId={selected.id}
                            patientName={selected.name}
                        />
                    </View>
                )}

                {!selected && patients.length > 0 && (
                    <View className="mx-6 flex-row items-center gap-2 rounded-xl border border-border bg-white px-4 py-3">
                        <ClockIcon size={14} color="#6B7897" strokeWidth={2} />
                        <Text className="flex-1 text-xs text-muted-foreground">
                            Select a patient to view their live map.
                        </Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

function homeLatLine(patient: { home_latitude: string | null; home_longitude: string | null }) {
    if (!patient.home_latitude || !patient.home_longitude) return null;
    const lat = parseFloat(patient.home_latitude);
    const lng = parseFloat(patient.home_longitude);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    scroll: { flexGrow: 1, paddingBottom: 28 },
    chips: { paddingHorizontal: 24, paddingBottom: 14, gap: 8 },
    modalShadow: {
        shadowColor: "#0C0F1A",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 30,
        elevation: 12,
    },
});
