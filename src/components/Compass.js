import { View, Text, Pressable, Alert } from "react-native";
import * as Location from "expo-location";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import styles from "../styling/styles.js";

export function wallColor(north, offset) {
  const d = (north + offset) % 360;
  if (north === null) return offset === 0 ? "blue" : "black";
  if (d >= 135 && d < 225) return "orange"; // syd
  if (d >= 45 && d < 135) return "peachpuff"; // øst
  if (d >= 225 && d < 315) return "tomato"; // vest
  return "gray";
}

export default function Compass({ north, onChange }) {
  async function readCompass() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Location access needed", "Allow location in Settings to set North.");
      return;
    }
    Alert.alert("Set north", "Point your phone at the top wall, then press OK", [
      { text: "Cancel", style: "cancel" },
      {
        text: "OK",
        onPress: async () => {
          const h = await Location.getHeadingAsync();
          onChange(h.trueHeading);
        },
      },
    ]);
  }

  return (
    <View style={styles.compass}>
      {north !== null && (
        <>
          <MaterialCommunityIcons
            name="navigation"
            size={40}
            color="red"
            style={{ transform: [{ rotate: -north + "deg" }] }}
          />
          <Text>North: {north}°</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 6 }}>
            <ColorInfo color="orange" label="South: most sun" />
            <ColorInfo color="peachpuff" label="East: morning sun" />
            <ColorInfo color="tomato" label="West: evening sun" />
            <ColorInfo color="gray" label="North: no direct sun" />
          </View>
        </>
      )}
      <Pressable style={[styles.button, styles.secondaryButton, styles.compassButton]} onPress={readCompass} >
        <Text style={[styles.buttonText, styles.secondaryButtonText]}>Set north</Text>
      </Pressable>
    </View>
  );
}

// helper component
function ColorInfo({ color, label }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginHorizontal: 6 }}>
      <View style={{ width: 16, height: 6, backgroundColor: color, marginRight: 4 }} />
      <Text style={{ fontSize: 12 }}>{label}</Text>
    </View>
  );
}
