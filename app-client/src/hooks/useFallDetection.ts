import { useEffect, useRef } from "react";
import { Accelerometer } from "expo-sensors";

interface FallDetectionOptions {
    /** Called once an impact spike is followed by stillness. */
    onFallDetected: () => void;
    /** Total acceleration threshold in g (1g = gravity). */
    impactThresholdG?: number;
    /** How long the device must stay still after the impact. */
    stillnessDurationMs?: number;
    enabled?: boolean;
}

/**
 * Detects a fall as a high-impact acceleration spike followed by a period of
 * stillness (native counterpart of client/src/utils/useFallDetection.ts).
 */
export function useFallDetection({
    onFallDetected,
    impactThresholdG = 2.6,
    stillnessDurationMs = 2500,
    enabled = true,
}: FallDetectionOptions) {
    const impactAtRef = useRef<number | null>(null);
    const stillnessTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const onFallDetectedRef = useRef(onFallDetected);
    useEffect(() => {
        onFallDetectedRef.current = onFallDetected;
    }, [onFallDetected]);

    useEffect(() => {
        if (!enabled) return;

        let subscription: { remove: () => void } | null = null;
        let cancelled = false;

        const clearStillnessTimer = () => {
            if (stillnessTimerRef.current) {
                clearTimeout(stillnessTimerRef.current);
                stillnessTimerRef.current = null;
            }
        };

        Accelerometer.isAvailableAsync()
            .then((available) => {
                if (!available || cancelled) return;
                Accelerometer.setUpdateInterval(200);
                subscription = Accelerometer.addListener(({ x, y, z }) => {
                    const magnitude = Math.sqrt(x * x + y * y + z * z);
                    if (magnitude <= impactThresholdG) return;

                    impactAtRef.current = Date.now();
                    clearStillnessTimer();
                    stillnessTimerRef.current = setTimeout(() => {
                        const impactAt = impactAtRef.current;
                        if (impactAt && Date.now() - impactAt >= stillnessDurationMs) {
                            impactAtRef.current = null;
                            onFallDetectedRef.current();
                        }
                    }, stillnessDurationMs);
                });
            })
            .catch((err) => {
                console.warn("[FallDetection] Accelerometer unavailable:", err);
            });

        return () => {
            cancelled = true;
            clearStillnessTimer();
            subscription?.remove();
        };
    }, [enabled, impactThresholdG, stillnessDurationMs]);
}
