import { useCallback } from "react";
import { Accelerometer } from "expo-sensors";
import { useFocusEffect } from "@react-navigation/native";

export default function useShake(onShake) {
  useFocusEffect(
    useCallback(() => {
      Accelerometer.setUpdateInterval(100);

      const subscription = Accelerometer.addListener(({ x: ax, y: ay, z: az }) => {
        const force = Math.sqrt(ax * ax + ay * ay + az * az);
        if (force < 1.8 || alertOpen.current || furniture.length === 0) return;
      });

      return () => subscription.remove();
    }, [onShake]),
  );
}
