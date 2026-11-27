export type RoutineCategory = "medication" | "meal" | "activity" | "general";

export interface RoutineItem {
    id: number;
    patient_id: number;
    title: string;
    category: RoutineCategory;
    time: string; // HH:MM (24-hour format)
    dosage?: string | null;
    instructions?: string | null;
    days_of_week: string; // "daily" | "once" | comma-separated days
    is_active: boolean;
    last_completed_at?: string | null;
    created_at: string;
    updated_at: string;
}

export interface CreateRoutinePayload {
    patient_id: number;
    title: string;
    category: RoutineCategory;
    time: string;
    dosage?: string;
    instructions?: string;
    days_of_week?: string;
    is_active?: boolean;
}

export interface UpdateRoutinePayload {
    patient_id: number;
    routine_id: number;
    title?: string;
    category?: RoutineCategory;
    time?: string;
    dosage?: string;
    instructions?: string;
    days_of_week?: string;
    is_active?: boolean;
}

/**
 * "once" routines expire after the calendar day they were created on.
 * Mirrors client/src/types/routine.types.ts.
 */
export function isRoutineExpiredAfterDay1(item: RoutineItem): boolean {
    if (item.days_of_week !== "once") return false;
    if (!item.created_at) return false;

    const rawDateStr = item.created_at;
    const iso =
        rawDateStr.endsWith("Z") || rawDateStr.includes("+") ? rawDateStr : rawDateStr + "Z";
    const createdDate = new Date(iso);
    if (isNaN(createdDate.getTime())) return false;

    const now = new Date();
    const createdDay = new Date(
        createdDate.getFullYear(),
        createdDate.getMonth(),
        createdDate.getDate()
    );
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return today.getTime() > createdDay.getTime();
}

/** True when a routine was already completed on the current calendar day. */
export function wasCompletedToday(dateStr?: string | null): boolean {
    if (!dateStr) return false;
    const iso = dateStr.endsWith("Z") || dateStr.includes("+") ? dateStr : dateStr + "Z";
    const completed = new Date(iso);
    if (isNaN(completed.getTime())) return false;
    const now = new Date();
    return (
        completed.getFullYear() === now.getFullYear() &&
        completed.getMonth() === now.getMonth() &&
        completed.getDate() === now.getDate()
    );
}

/** "08:30" -> "8:30 AM" */
export function formatRoutineTime(time24: string): string {
    const [hStr, mStr] = (time24 ?? "").split(":");
    const h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10);
    if (isNaN(h) || isNaN(m)) return time24;
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${m.toString().padStart(2, "0")} ${ampm}`;
}
