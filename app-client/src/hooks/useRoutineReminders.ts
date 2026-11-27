import { useEffect, useRef } from "react";
import * as Speech from "expo-speech";
import { useGetRoutinesQuery } from "@/services/patientApi";
import { isRoutineExpiredAfterDay1, wasCompletedToday } from "@/types";

function pad(value: number): string {
    return String(value).padStart(2, "0");
}

/**
 * Speaks a reminder when a routine/medication becomes due while patient mode is
 * open (app counterpart of the web RoutineReminderAlert). Each routine is
 * announced at most once per day.
 */
export function useRoutineReminders(patientId: number, enabled: boolean) {
    const { data } = useGetRoutinesQuery(patientId, {
        skip: !enabled,
        pollingInterval: 30000,
    });
    const announcedRef = useRef<Set<string>>(new Set());

    useEffect(() => {
        if (!enabled || !data?.data) return;

        const now = new Date();
        const currentTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
        const day = now.toDateString();

        data.data.forEach((routine) => {
            if (!routine.is_active) return;
            if (isRoutineExpiredAfterDay1(routine)) return;
            if (routine.time !== currentTime) return;
            if (wasCompletedToday(routine.last_completed_at)) return;

            const key = `${routine.id}-${day}-${routine.time}`;
            if (announcedRef.current.has(key)) return;
            announcedRef.current.add(key);

            Speech.speak(
                `Reminder. It is time for ${routine.title}${
                    routine.dosage ? `, ${routine.dosage}` : ""
                }.`,
                { rate: 0.9 }
            );
        });
    }, [data, enabled]);
}
