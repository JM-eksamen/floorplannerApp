import { View, Text, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import styles, { colors } from "../styling/styles.js";

export default function TabBar({ tab, onChange }) {
  return (
    <View style={styles.tabBar}>
      <TabButton icon="sofa" label="Furniture" active={tab === "furniture"} onPress={() => onChange("furniture")} />
      <TabButton icon="door" label="Doors" active={tab === "doors"} onPress={() => onChange("doors")} />
      <TabButton icon="white-balance-sunny" label="Sun" active={tab === "sun"} onPress={() => onChange("sun")} />
    </View>
  );
}

function TabButton({ icon, label, active, onPress }) {
  const color = active ? colors.primary : colors.muted;

  return (
    <Pressable style={styles.tab} onPress={onPress}>
      <MaterialCommunityIcons name={icon} size={24} color={color} />
      <Text style={[styles.tabText, { color }]}>{label}</Text>
    </Pressable>
  );
}
