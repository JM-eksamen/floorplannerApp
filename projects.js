import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { collection, addDoc, onSnapshot } from "firebase/firestore";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useSharedValue, useAnimatedStyle } from "react-native-reanimated";
import { db } from "./firebase.js";
import Svg, { Rect } from "react-native-svg";

export default function Project({ route }) {
  const { project } = route.params;

  const [title, setTitle] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [x, setX] = useState("0");
  const [y, setY] = useState("0");
  const [rooms, setRooms] = useState([]);

  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const scale = 0.5;

  const roomsRef = collection(db, "projects", project.id, "rooms");

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = savedX.value + e.translationX;
      translateY.value = savedY.value + e.translationY;
    })
    .onEnd(() => {
      // Gemmer den nye position, så næste træk starter derfra
      savedX.value = translateX.value;
      savedY.value = translateY.value;
    });
const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
  }));

  useEffect(() => {
    const unsubscribe = onSnapshot(roomsRef, (snap) => {
      setRooms(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, []);

  async function addRoom() {
    const x = Math.max(0, ...rooms.map((r) => r.x + r.width));

    await addDoc(collection(db, "projects", project.id, "rooms"), {
      title: title,
      width: Number(width),
      height: Number(height),
      x: x,
      y: 0,
    });
    setTitle("");
    setWidth("");
    setHeight("");
  }

  return (
    <View>
      <Text>{project.title}</Text>

      <TextInput
        placeholder="Name your room"
        placeholderTextColor="gray"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        placeholder="Width in cm"
        placeholderTextColor="gray"
        value={width}
        onChangeText={setWidth}
        keyboardType="numeric"
      />
      <TextInput
        placeholder="Height in cm"
        placeholderTextColor="gray"
        value={height}
        onChangeText={setHeight}
        keyboardType="numeric"
      />
      <Button title="save room" onPress={addRoom} />

      <GestureDetector gesture={panGesture}>
        <Animated.View style={animatedStyle}>
          <Svg width={screenWidth} height={screenHeight}>
            {rooms.map((room) => (
            <Pressable key={room.id} onPress={() => navigation.navigate("Room", { room })}>
                <Rect
                key={room.id}
                width={room.width * scale}
                height={room.height * scale}
                x={room.x * scale}
                y={room.y * scale}
                fill="lightgray"
                stroke="black"
                strokeWidth={2}
                ></Rect>
            </Pressable>
            ))}
          </Svg>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
