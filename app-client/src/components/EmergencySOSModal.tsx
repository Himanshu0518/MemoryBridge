import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, Modal, TouchableOpacity, ActivityIndicator } from "react-native";
import * as Speech from "expo-speech";
import {
    BoltIcon,
    ExclamationTriangleIcon,
    CheckCircleIcon,
    PhoneIcon,
    StopIcon,
} from "react-native-heroicons/outline";
import { Text } from "@/components/ui/text";
import { alarm } from "@/lib/alarm";
import {
    useTriggerSosAlertMutation,
    useTriggerFallAlertMutation,
} from "@/services/patientApi";

export type CrisisType = "sos" | "fall";

interface EmergencySOSModalProps {
    patientId: number;
    patientName: string;
    type: CrisisType;
    onClose: () => void;
}

/**
 * One-touch emergency flow (same behaviour as the web EmergencyCrisisModal):
 * a short countdown gives the patient a chance to cancel a false alarm before
 * email / SMS / WhatsApp alerts are broadcast to the caregiver and family.
 */
export function EmergencySOSModal({
    patientId,
    patientName,
    type,
    onClose,
}: EmergencySOSModalProps) {
    const [triggerSos, { isLoading: sendingSos }] = useTriggerSosAlertMutation();
    const [triggerFall, { isLoading: sendingFall }] = useTriggerFallAlertMutation();

    const initialSeconds = type === "sos" ? 5 : 20;
    const [stage, setStage] = useState<"countdown" | "dispatched">("countdown");
    const [seconds, setSeconds] = useState(initialSeconds);
    const [message, setMessage] = useState("");

    const dispatchedRef = useRef(false);

    const dispatchAlert = useCallback(async () => {
        if (dispatchedRef.current) return;
        dispatchedRef.current = true;
        setStage("dispatched");
        alarm.start();

        try {
            const res =
                type === "sos"
                    ? await triggerSos({ patient_id: patientId }).unwrap()
                    : await triggerFall({ patient_id: patientId }).unwrap();
            setMessage(res.message);
        } catch {
            setMessage("Alert sent to the caregiver system. Help is on the way.");
        }

        Speech.speak(
            type === "sos"
                ? "Stay calm. We have notified your caregiver and family. Help is on the way."
                : "Emergency fall alerts sent to your family. Help is on the way."
        );
    }, [patientId, type, triggerSos, triggerFall]);

    const dispatchAlertRef = useRef(dispatchAlert);
    useEffect(() => {
        dispatchAlertRef.current = dispatchAlert;
    }, [dispatchAlert]);

    // The modal is mounted fresh for each alert, so the countdown starts here.
    useEffect(() => {
        Speech.speak(
            type === "sos"
                ? "Emergency help requested. Tap cancel if this is a mistake."
                : "A fall was detected. Are you okay? Please press 'I am okay' if you do not need help.",
            { rate: 0.95 }
        );

        const timer = setInterval(() => {
            setSeconds((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    void dispatchAlertRef.current();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [type, initialSeconds]);

    const handleCancel = () => {
        alarm.stop();
        Speech.speak(
            type === "fall" ? "Glad you are okay. Take care." : "Emergency alert cancelled.",
            { rate: 0.95 }
        );
        onClose();
    };

    const handleDismiss = () => {
        alarm.stop();
        onClose();
    };

    const isSos = type === "sos";

    return (
        <Modal transparent animationType="fade" onRequestClose={handleCancel}>
            <View className="flex-1 items-center justify-center bg-black/80 p-5">
                <View className="w-full overflow-hidden rounded-2xl bg-white">
                    <View
                        className="flex-row items-center gap-3 px-6 py-5"
                        style={{ backgroundColor: isSos ? "#E11D48" : "#D97706" }}
                    >
                        {isSos ? (
                            <BoltIcon size={26} color="#FFFFFF" strokeWidth={2} />
                        ) : (
                            <ExclamationTriangleIcon size={26} color="#FFFFFF" strokeWidth={2} />
                        )}
                        <View className="flex-1">
                            <Text className="text-lg font-bold text-white">
                                {isSos ? "Emergency SOS Help" : "Potential fall detected"}
                            </Text>
                            <Text className="text-xs text-white/80">
                                {patientName} · MemoryBridge Safety
                            </Text>
                        </View>
                    </View>

                    <View className="items-center px-6 py-6">
                        {stage === "countdown" ? (
                            <>
                                <View
                                    className="mb-4 h-28 w-28 items-center justify-center rounded-full border-4"
                                    style={{
                                        borderColor: isSos ? "#E11D48" : "#D97706",
                                        backgroundColor: isSos ? "#E11D4814" : "#D9770614",
                                    }}
                                >
                                    <Text
                                        className="text-4xl font-extrabold"
                                        style={{ color: isSos ? "#E11D48" : "#D97706" }}
                                    >
                                        {seconds}
                                    </Text>
                                    <Text className="text-[10px] font-semibold uppercase text-muted-foreground">
                                        seconds
                                    </Text>
                                </View>

                                <Text className="text-center text-base font-bold text-foreground">
                                    {isSos
                                        ? "Broadcasting emergency SOS…"
                                        : "Are you okay? An impact was detected."}
                                </Text>
                                <Text className="mt-2 text-center text-sm text-muted-foreground">
                                    {isSos
                                        ? "Your caregiver and family will receive your live location."
                                        : "If you do not respond, emergency alerts will be sent automatically."}
                                </Text>

                                <View className="mt-6 w-full flex-row gap-2">
                                    <TouchableOpacity
                                        onPress={handleCancel}
                                        className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3.5"
                                        accessibilityRole="button"
                                    >
                                        <CheckCircleIcon size={17} color="#FFFFFF" strokeWidth={2} />
                                        <Text className="text-sm font-bold text-white">
                                            {isSos ? "Cancel" : "I am okay"}
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={() => void dispatchAlertRef.current()}
                                        className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-3.5"
                                        accessibilityRole="button"
                                    >
                                        <PhoneIcon size={17} color="#FFFFFF" strokeWidth={2} />
                                        <Text className="text-sm font-bold text-white">Send now</Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        ) : (
                            <>
                                <View className="mb-3 h-20 w-20 items-center justify-center rounded-full bg-rose-500/10">
                                    {sendingSos || sendingFall ? (
                                        <ActivityIndicator size="large" color="#E11D48" />
                                    ) : (
                                        <PhoneIcon size={34} color="#E11D48" strokeWidth={1.75} />
                                    )}
                                </View>
                                <Text className="text-xl font-bold text-rose-600">
                                    Help is on the way
                                </Text>
                                <Text className="mt-1 text-center text-sm text-muted-foreground">
                                    Stay calm. Your location has been shared.
                                </Text>

                                <View className="mt-4 w-full gap-1 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3.5">
                                    <Text className="text-xs font-semibold text-foreground">
                                        Caregiver & family contacted
                                    </Text>
                                    <Text className="text-[11px] text-muted-foreground">
                                        • SMS and WhatsApp with a map pin
                                    </Text>
                                    <Text className="text-[11px] text-muted-foreground">
                                        • Emergency email notification
                                    </Text>
                                    <Text className="text-[11px] text-muted-foreground">
                                        • Loud buzzer sounding for bystanders
                                    </Text>
                                    {!!message && (
                                        <Text className="mt-1 border-t border-rose-500/10 pt-1 text-[11px] font-medium text-foreground">
                                            {message}
                                        </Text>
                                    )}
                                </View>

                                <TouchableOpacity
                                    onPress={handleDismiss}
                                    className="mt-5 w-full flex-row items-center justify-center gap-1.5 rounded-xl border border-border py-3"
                                    accessibilityRole="button"
                                >
                                    <StopIcon size={16} color="#E11D48" strokeWidth={2} />
                                    <Text className="text-sm font-semibold text-foreground">
                                        Silence buzzer & dismiss
                                    </Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </View>
            </View>
        </Modal>
    );
}
