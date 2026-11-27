import React, { useMemo, useState } from "react";
import {
    View,
    ScrollView,
    TouchableOpacity,
    Modal,
    TextInput,
    ActivityIndicator,
    Pressable,
    StyleSheet,
} from "react-native";
import {
    PlusIcon,
    PencilSquareIcon,
    TrashIcon,
    ClockIcon,
    CheckCircleIcon,
    BeakerIcon,
    CakeIcon,
    FireIcon,
    SparklesIcon,
    CalendarDaysIcon,
    XMarkIcon,
} from "react-native-heroicons/outline";
import { Text } from "@/components/ui/text";
import {
    useGetRoutinesQuery,
    useCreateRoutineMutation,
    useUpdateRoutineMutation,
    useDeleteRoutineMutation,
    useCompleteRoutineMutation,
} from "@/services/patientApi";
import type { RoutineCategory, RoutineItem } from "@/types";
import {
    isRoutineExpiredAfterDay1,
    wasCompletedToday,
    formatRoutineTime,
} from "@/types";

const CATEGORY_META: Record<
    RoutineCategory,
    { label: string; color: string; bg: string; Icon: typeof BeakerIcon }
> = {
    medication: { label: "Medication", color: "#7C3AED", bg: "#F5F3FF", Icon: BeakerIcon },
    meal: { label: "Meal", color: "#D97706", bg: "#FFFBEB", Icon: CakeIcon },
    activity: { label: "Activity", color: "#2563EB", bg: "#EFF6FF", Icon: FireIcon },
    general: { label: "Routine", color: "#059669", bg: "#ECFDF5", Icon: SparklesIcon },
};

const CATEGORIES = Object.keys(CATEGORY_META) as RoutineCategory[];

function extractError(err: unknown, fallback: string): string {
    if (err && typeof err === "object" && "data" in err) {
        const data = (err as { data: Record<string, unknown> }).data;
        if (data?.message) return String(data.message);
        if (typeof data?.detail === "string") return data.detail;
        if (Array.isArray(data?.detail) && data.detail[0]?.msg) return String(data.detail[0].msg);
    }
    return fallback;
}

// ─── Add / edit routine modal ─────────────────────────────────────────────────
function RoutineFormModal({
    patientId,
    routine,
    onClose,
}: {
    patientId: number;
    routine?: RoutineItem;
    onClose: () => void;
}) {
    const [createRoutine, { isLoading: creating }] = useCreateRoutineMutation();
    const [updateRoutine, { isLoading: updating }] = useUpdateRoutineMutation();
    const saving = creating || updating;

    const [title, setTitle] = useState(routine?.title ?? "");
    const [category, setCategory] = useState<RoutineCategory>(routine?.category ?? "medication");
    const [time, setTime] = useState(routine?.time ?? "08:00");
    const [dosage, setDosage] = useState(routine?.dosage ?? "");
    const [instructions, setInstructions] = useState(routine?.instructions ?? "");
    const [daysOfWeek, setDaysOfWeek] = useState(routine?.days_of_week ?? "daily");
    const [error, setError] = useState("");

    const onSubmit = async () => {
        setError("");
        if (title.trim().length < 1) {
            setError("Please enter a title");
            return;
        }
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time.trim())) {
            setError("Time must be in 24-hour HH:MM format, e.g. 08:30");
            return;
        }
        const payload = {
            title: title.trim(),
            category,
            time: time.trim(),
            dosage: dosage.trim() || undefined,
            instructions: instructions.trim() || undefined,
            days_of_week: daysOfWeek,
        };
        try {
            if (routine) {
                await updateRoutine({
                    patient_id: patientId,
                    routine_id: routine.id,
                    ...payload,
                }).unwrap();
            } else {
                await createRoutine({ patient_id: patientId, ...payload }).unwrap();
            }
            onClose();
        } catch (err: unknown) {
            setError(extractError(err, "Failed to save routine."));
        }
    };

    return (
        <Modal transparent animationType="fade" onRequestClose={onClose}>
            <View className="flex-1 items-center justify-center bg-black/50 p-4">
                <Pressable className="absolute inset-0" onPress={onClose} />
                <View className="w-full overflow-hidden rounded-2xl bg-white" style={styles.modalShadow}>
                    <View className="flex-row items-center justify-between border-b border-border px-6 py-4">
                        <View className="flex-1">
                            <Text className="text-base font-semibold text-foreground">
                                {routine ? "Edit routine" : "New routine or medication"}
                            </Text>
                            <Text className="mt-0.5 text-xs text-muted-foreground">
                                Patient mode speaks and chimes a reminder at this time.
                            </Text>
                        </View>
                        <TouchableOpacity onPress={onClose} className="rounded-full bg-muted p-1.5">
                            <XMarkIcon size={16} color="#6B7897" strokeWidth={2} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        style={{ maxHeight: 520, flexGrow: 0 }}
                        contentContainerStyle={{ gap: 14, padding: 20 }}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Category */}
                        <View className="flex-row gap-2">
                            {CATEGORIES.map((cat) => {
                                const meta = CATEGORY_META[cat];
                                const selected = category === cat;
                                return (
                                    <TouchableOpacity
                                        key={cat}
                                        onPress={() => setCategory(cat)}
                                        className="flex-1 items-center gap-1 rounded-xl border py-2"
                                        style={{
                                            borderColor: selected ? meta.color : "#E2E8F0",
                                            backgroundColor: selected ? meta.bg : "#FFFFFF",
                                        }}
                                    >
                                        <meta.Icon
                                            size={16}
                                            color={selected ? meta.color : "#94A3B8"}
                                            strokeWidth={2}
                                        />
                                        <Text
                                            className="text-[10px] font-semibold"
                                            style={{ color: selected ? meta.color : "#6B7897" }}
                                        >
                                            {meta.label}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        <View>
                            <Text className="mb-1.5 text-sm font-medium text-foreground">
                                {category === "medication" ? "Medicine name" : "Title"}{" "}
                                <Text className="text-destructive">*</Text>
                            </Text>
                            <TextInput
                                style={styles.textInput}
                                placeholder={
                                    category === "medication"
                                        ? "e.g. Donepezil (Aricept)"
                                        : category === "meal"
                                          ? "e.g. Nutritious breakfast"
                                          : "e.g. Morning garden walk"
                                }
                                value={title}
                                onChangeText={setTitle}
                            />
                        </View>

                        <View className="flex-row gap-3">
                            <View className="flex-1">
                                <Text className="mb-1.5 text-sm font-medium text-foreground">
                                    Time (HH:MM) <Text className="text-destructive">*</Text>
                                </Text>
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="08:30"
                                    value={time}
                                    onChangeText={setTime}
                                    keyboardType="numbers-and-punctuation"
                                    maxLength={5}
                                    autoCapitalize="none"
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="mb-1.5 text-sm font-medium text-foreground">
                                    {category === "medication" ? "Dosage" : "Frequency"}
                                </Text>
                                <TextInput
                                    style={styles.textInput}
                                    placeholder={category === "medication" ? "5mg · 1 tablet" : "20 mins"}
                                    value={dosage}
                                    onChangeText={setDosage}
                                />
                            </View>
                        </View>

                        <View>
                            <Text className="mb-1.5 text-sm font-medium text-foreground">
                                Instructions
                            </Text>
                            <TextInput
                                style={[styles.textInput, styles.multiline]}
                                placeholder="Take after breakfast with water"
                                value={instructions}
                                onChangeText={setInstructions}
                                multiline
                                numberOfLines={2}
                            />
                        </View>

                        <View>
                            <Text className="mb-1.5 text-sm font-medium text-foreground">
                                Repeat
                            </Text>
                            <View className="flex-row gap-2">
                                {[
                                    { value: "daily", label: "Every day" },
                                    { value: "once", label: "One time only" },
                                ].map((option) => {
                                    const selected = daysOfWeek === option.value;
                                    return (
                                        <TouchableOpacity
                                            key={option.value}
                                            onPress={() => setDaysOfWeek(option.value)}
                                            className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border py-2.5"
                                            style={{
                                                borderColor: selected ? "#208AEF" : "#E2E8F0",
                                                backgroundColor: selected ? "#EBF4FE" : "#FFFFFF",
                                            }}
                                        >
                                            <CalendarDaysIcon
                                                size={13}
                                                color={selected ? "#208AEF" : "#6B7897"}
                                                strokeWidth={2}
                                            />
                                            <Text
                                                className="text-xs font-semibold"
                                                style={{ color: selected ? "#208AEF" : "#6B7897" }}
                                            >
                                                {option.label}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>

                        {!!error && <Text className="text-xs text-destructive">{error}</Text>}

                        <View className="flex-row justify-end gap-2 pt-1">
                            <TouchableOpacity
                                onPress={onClose}
                                className="rounded-xl border border-border px-4 py-2.5"
                            >
                                <Text className="text-sm font-semibold text-muted-foreground">
                                    Cancel
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={onSubmit}
                                disabled={saving}
                                className="flex-row items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 disabled:opacity-60"
                            >
                                {saving ? (
                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                ) : (
                                    <Text className="text-sm font-semibold text-white">
                                        {routine ? "Save changes" : "Add routine"}
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

// ─── Routine row ──────────────────────────────────────────────────────────────
function RoutineRow({ patientId, routine }: { patientId: number; routine: RoutineItem }) {
    const [completeRoutine, { isLoading: completing }] = useCompleteRoutineMutation();
    const [deleteRoutine, { isLoading: deleting }] = useDeleteRoutineMutation();
    const [editing, setEditing] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);

    const meta = CATEGORY_META[routine.category] ?? CATEGORY_META.general;
    const done = wasCompletedToday(routine.last_completed_at);

    const handleDelete = async () => {
        if (!confirmDelete) {
            setConfirmDelete(true);
            return;
        }
        try {
            await deleteRoutine({ patient_id: patientId, routine_id: routine.id }).unwrap();
        } catch (err) {
            console.warn("[Routine] Delete failed:", err);
            setConfirmDelete(false);
        }
    };

    return (
        <>
            <View
                className="flex-row items-center gap-3 rounded-xl border border-border px-3 py-2.5"
                style={{ backgroundColor: done ? "#F0FDF4" : "#FFFFFF" }}
            >
                <View
                    className="h-9 w-9 items-center justify-center rounded-lg"
                    style={{ backgroundColor: meta.bg }}
                >
                    <meta.Icon size={16} color={meta.color} strokeWidth={2} />
                </View>
                <View className="min-w-0 flex-1">
                    <View className="flex-row flex-wrap items-center gap-1.5">
                        <Text className="text-xs font-bold text-foreground">
                            {formatRoutineTime(routine.time)}
                        </Text>
                        <Text
                            className="text-sm font-medium text-foreground"
                            numberOfLines={1}
                            style={done ? styles.doneText : undefined}
                        >
                            {routine.title}
                        </Text>
                        {!!routine.dosage && (
                            <View className="rounded-full bg-muted px-1.5 py-0.5">
                                <Text className="text-[10px] text-muted-foreground">
                                    {routine.dosage}
                                </Text>
                            </View>
                        )}
                    </View>
                    <Text className="mt-0.5 text-[11px] text-muted-foreground" numberOfLines={1}>
                        {routine.instructions
                            ? routine.instructions
                            : routine.days_of_week === "once"
                              ? "One time only"
                              : `${meta.label} · every day`}
                    </Text>
                </View>

                <View className="flex-row items-center gap-1">
                    {done ? (
                        <View className="flex-row items-center gap-1 rounded-lg bg-emerald-500/10 px-2 py-1">
                            <CheckCircleIcon size={13} color="#059669" strokeWidth={2.5} />
                            <Text className="text-[11px] font-semibold text-emerald-700">Done</Text>
                        </View>
                    ) : (
                        <TouchableOpacity
                            onPress={() =>
                                completeRoutine({ patient_id: patientId, routine_id: routine.id })
                            }
                            disabled={completing}
                            className="rounded-lg bg-emerald-600 px-2 py-1.5"
                        >
                            {completing ? (
                                <ActivityIndicator size="small" color="#FFFFFF" />
                            ) : (
                                <Text className="text-[11px] font-semibold text-white">Mark done</Text>
                            )}
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity
                        onPress={() => setEditing(true)}
                        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                        className="p-1.5"
                    >
                        <PencilSquareIcon size={14} color="#6B7897" strokeWidth={2} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={handleDelete}
                        disabled={deleting}
                        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                        className={confirmDelete ? "rounded-lg bg-destructive/10 p-1.5" : "p-1.5"}
                    >
                        {deleting ? (
                            <ActivityIndicator size="small" color="#6B7897" />
                        ) : (
                            <TrashIcon
                                size={14}
                                color={confirmDelete ? "#DC2626" : "#6B7897"}
                                strokeWidth={2}
                            />
                        )}
                    </TouchableOpacity>
                </View>
            </View>

            {editing && (
                <RoutineFormModal
                    patientId={patientId}
                    routine={routine}
                    onClose={() => setEditing(false)}
                />
            )}
        </>
    );
}

// ─── Section ──────────────────────────────────────────────────────────────────
export function RoutineScheduleSection({ patientId }: { patientId: number }) {
    const { data, isLoading } = useGetRoutinesQuery(patientId, { pollingInterval: 15000 });
    const [showForm, setShowForm] = useState(false);
    const [showExpired, setShowExpired] = useState(false);

    const routines = useMemo(
        () => (data?.data ?? []).filter((r) => r.is_active),
        [data]
    );
    const visible = routines.filter(
        (r) => showExpired || !isRoutineExpiredAfterDay1(r)
    );
    const expiredCount = routines.filter((r) => isRoutineExpiredAfterDay1(r)).length;

    const sorted = [...visible].sort((a, b) => a.time.localeCompare(b.time));
    const completedCount = visible.filter((r) => wasCompletedToday(r.last_completed_at)).length;

    return (
        <View className="mt-6">
            <View className="mb-3 flex-row items-center gap-2">
                <CalendarDaysIcon size={16} color="#6B7897" strokeWidth={2} />
                <Text className="text-sm font-semibold text-foreground">
                    Daily routine & medications
                </Text>
                <Text className="text-xs text-muted-foreground">
                    {completedCount}/{visible.length} done today
                </Text>
                <TouchableOpacity
                    onPress={() => setShowForm(true)}
                    className="ml-auto flex-row items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5"
                >
                    <PlusIcon size={12} color="#FFFFFF" strokeWidth={2.5} />
                    <Text className="text-xs font-semibold text-white">Add</Text>
                </TouchableOpacity>
            </View>

            {isLoading ? (
                <View className="justify-center py-6">
                    <ActivityIndicator size="small" color="#6B7897" />
                </View>
            ) : visible.length === 0 ? (
                <View className="items-center gap-2 rounded-xl border border-dashed border-border px-4 py-6">
                    <ClockIcon size={22} color="#94A3B8" strokeWidth={1.5} />
                    <Text className="text-center text-sm text-muted-foreground">
                        No routines yet. Add medications, meals or activities to remind the patient
                        in patient mode.
                    </Text>
                </View>
            ) : (
                <View className="gap-2">
                    {sorted.map((routine) => (
                        <RoutineRow key={routine.id} patientId={patientId} routine={routine} />
                    ))}
                    {expiredCount > 0 && (
                        <TouchableOpacity onPress={() => setShowExpired((v) => !v)}>
                            <Text className="text-center text-xs text-muted-foreground underline">
                                {showExpired
                                    ? "Hide expired one-time routines"
                                    : `Show ${expiredCount} expired one-time routine(s)`}
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}

            {showForm && (
                <RoutineFormModal patientId={patientId} onClose={() => setShowForm(false)} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    modalShadow: {
        shadowColor: "#0C0F1A",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 30,
        elevation: 12,
    },
    textInput: {
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 12,
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 14,
        paddingVertical: 10,
        fontSize: 14,
        color: "#0C0F1A",
    },
    multiline: {
        minHeight: 64,
        textAlignVertical: "top",
    },
    doneText: {
        textDecorationLine: "line-through",
        color: "#94A3B8",
    },
});
