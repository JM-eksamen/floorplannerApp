import { useState } from "react";
import { View, Text, Pressable, Modal } from "react-native";
import styles, { colors } from "../styling/styles.js";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function HelpButton({ tips }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable onPress={() => setOpen(true)} hitSlop={20} style={styles.helpButton}>
        <Text style={styles.headerButton}>?</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.helpBackdrop} onPress={() => setOpen(false)}>
          <View style={styles.helpBox}>
            <Text style={styles.title}>How it works</Text>

            {tips.map((tip) => (
              <View key={tip.text} style={[styles.row, styles.helpRow]}>
                <MaterialCommunityIcons name={tip.icon} size={22} color={colors.primary} />
                <Text style={styles.half}>{tip.text}</Text>
              </View>
            ))}

            <Pressable style={[styles.button, styles.primaryButton]} onPress={() => setOpen(false)}>
              <Text style={styles.buttonText}>Got it</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}
