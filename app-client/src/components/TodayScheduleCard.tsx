import React, { useState } from "react";
import { View, TouchableOpacity, ActivityIndicator } from "react-native";
import {
    CalendarDaysIcon,
    ChevronDownIcon,
    ChevronUpIcon,
    CheckCircleIcon,
    BeakerIcon,
    CakeIcon,
    FireIcon,
    SparklesIcon,
} from "react-native-heroicons/outline";
import { Text } from "@/components/ui/text";
import {
    useGetRoutinesQuery,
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
    { color: string; bg: string; Icon: typeof BeakerIcon }
> = {
    medication: { color: "#7C3AED", bg: "#F5F3FF", Icon: BeakerIcon },
    meal: { color: "#D97706", bg: "#FFFBEB", Icon: CakeIcon },
    activity: { color: "#2563EB", bg: "#EFF6FF", Icon: FireIcon },
    general: { color: "#059669", bg: "#ECFDF5", Icon: SparklesIcon },
};

function RoutineRow({ patientId, routine }: { patientId: number; routine: RoutineItem }) {
    const [completeRoutine, { isLoading }] = useCompleteRoutineMutation();
    const meta = CATEGORY_META[routine.category] ?? CATEGORY_META.general;
    const done = wasCompletedToday(routine.last_completed_at);

    return (
        <View
            className="flex-row items-center gap-3 rounded-xl border px-3 py-2.5"
            style={{
                borderColor: done ? "#A7F3D0" : "#E2E8F0",
                backgroundColor: done ? "#F0FDF4" : "#FFFFFF",
            }}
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
                        className="text-sm font-semibold text-foreground"
                        numberOfLines={1}
                        style={done ? { textDecorationLine: "line-through", color: "#94A3B8" } : undefined}
                    >
                        {routine.title}
                    </Text>
                    {!!routine.dosage && (
                        <View className="rounded-full bg-muted px-1.5 py-0.5">
                            <Text className="text-[10px] text-muted-foreground">{routine.dosage}</Text>
                        </View>
                    )}
                </View>
                {!!routine.instructions && (
                    <Text className="mt-0.5 text-[11px] text-muted-foreground" numberOfLines={2}>
                        {routine.instructions}
                    </Text>
                )}
            </View>

            {done ? (
                <CheckCircleIcon size={20} color="#059669" strokeWidth={2} />
            ) : (
                <TouchableOpacity
                    onPress={() =>
                        completeRoutine({ patient_id: patientId, routine_id: routine.id })
                    }
                    disabled={isLoading}
                    className="rounded-lg bg-emerald-600 px-2.5 py-2"
                    accessibilityRole="button"
                    accessibilityLabel={`Mark ${routine.title} as done`}
                >
                    {isLoading ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                        <Text className="text-[11px] font-bold text-white">Done</Text>
                    )}
                </TouchableOpacity>
            )}
        </View>
    );
}

/**
 * Patient-facing "today's schedule" — the app-side equivalent of the web
 * PatientDailyScheduleCard.
 */
export function TodayScheduleCard({ patientId }: { patientId: number }) {
    const { data, isLoading } = useGetRoutinesQuery(patientId, { pollingInterval: 20000 });
    const [expanded, setExpanded] = useState(true);

    const routines = (data?.data ?? []).filter(
        (r) => r.is_active && !isRoutineExpiredAfterDay1(r)
    );
    if (isLoading || routines.length === 0) return null;

    const completed = routines.filter((r) => wasCompletedToday(r.last_completed_at)).length;
    const sorted = [...routines].sort((a, b) => a.time.localeCompare(b.time));

    return (
        <View className="overflow-hidden rounded-2xl border border-border bg-white">
            <TouchableOpacity
                onPress={() => setExpanded((v) => !v)}
                className="flex-row items-center gap-2 px-4 py-3"
                accessibilityRole="button"
            >
                <View className="h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
                    <CalendarDaysIcon size={15} color="#208AEF" strokeWidth={2} />
                </View>
                <Text className="text-xs font-bold uppercase tracking-wide text-foreground">
                    Today&apos;s schedule
                </Text>
                <View className="rounded-full bg-emerald-500/10 px-2 py-0.5">
                    <Text className="text-[10px] font-bold text-emerald-700">
                        {completed}/{routines.length} done
                    </Text>
                </View>
                <View className="ml-auto">
                    {expanded ? (
                        <ChevronUpIcon size={16} color="#6B7897" strokeWidth={2} />
                    ) : (
                        <ChevronDownIcon size={16} color="#6B7897" strokeWidth={2} />
                    )}
                </View>
            </TouchableOpacity>

            {expanded && (
                <View className="gap-2 border-t border-border bg-muted/20 p-3">
                    {sorted.map((routine) => (
                        <RoutineRow key={routine.id} patientId={patientId} routine={routine} />
                    ))}
                </View>
            )}
        </View>
    );
}
