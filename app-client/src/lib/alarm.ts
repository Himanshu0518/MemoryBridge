import { Platform, Vibration } from "react-native";
import * as Speech from "expo-speech";

/**
 * Continuous emergency buzzer for the device that raised the alert.
 *
 * There is no bundled audio asset in the app, so the alarm is produced with a
 * repeating vibration pattern plus a spoken alert — the same behaviour the web
 * client gets from audioAlert.
 */

type Listener = (active: boolean) => void;

const BUZZER_TEXT =
    "Emergency alert. Help has been requested. Please check on the patient immediately.";

let active = false;
let interval: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<Listener>();

function emit() {
    listeners.forEach((listener) => listener(active));
}

function pulse() {
    try {
        if (Platform.OS === "android") {
            Vibration.vibrate([0, 700, 300], false);
        } else {
            Vibration.vibrate(700);
        }
    } catch {
        // Vibration is unsupported on some platforms (e.g. web) — speech still fires.
    }
    Speech.speak(BUZZER_TEXT, { rate: 1, pitch: 1.1, volume: 1 });
}

export const alarm = {
    isActive(): boolean {
        return active;
    },

    start(): void {
        if (active) return;
        active = true;
        pulse();
        interval = setInterval(pulse, 2600);
        emit();
    },

    stop(): void {
        if (interval) {
            clearInterval(interval);
            interval = null;
        }
        active = false;
        Speech.stop();
        try {
            Vibration.cancel();
        } catch {
            // no-op on platforms without vibration
        }
        emit();
    },

    /** Subscribe to buzzer state changes (returns an unsubscribe function). */
    onChange(listener: Listener): () => void {
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    },
};
