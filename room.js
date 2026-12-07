import { useState, useEffect } from "react";
import { View, Text, TextInput, Button, useWindowDimensions } from "react-native";
import { collection, addDoc, onSnapshot } from "firebase/firestore";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from "react-native-reanimated";
import { db } from "./firebase.js";
import Svg, { Rect, Text as SvgText } from "react-native-svg";

export default function Room({ route }) {
  const { room, projectId } = route.params;

  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const scale = 0.5;

  const roomWidth = room.width * scale;
  const roomHeight = room.height * scale;

  const x = (screenWidth - roomWidth) / 2;
  const y = (screenHeight - roomHeight) / 2;

  // furniture

  const [furniture, setFurniture] = useState([]);

  const furnitureRef = collection(db, "projects", projectId, "rooms", room.id, "furniture");

  useEffect(() => {
    const unsubscribe = onSnapshot(furnitureRef, (snap) => {
      setFurniture(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, []);

  const [presets, setPresets] = useState([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "furniturePresets"), (snap) => {
      setPresets(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, []);

  async function addFurniture(preset) {
    await addDoc(furnitureRef, {
      name: preset.name,
      width: preset.width,
      height: preset.height,
      x: 0,
      y: 0,
    });
  }

  // Zoom

  const zoom = useSharedValue(1);

  const startZoom = useSharedValue(1);

  const pinch = Gesture.Pinch()
    .onBegin(() => {
      startZoom.value = zoom.value;
    })
    .onUpdate((event) => {
      zoom.value = startZoom.value * event.scale;
    });

  const zoomStyle = useAnimatedStyle(() => ({
    transform: [{ scale: zoom.value }],
  }));

  return (
    <View>
      <GestureDetector gesture={pinch}>
        <Animated.View style={zoomStyle}>
          <Svg width={screenWidth} height={screenHeight}>
            <Rect
              key={room.id}
              width={roomWidth}
              height={roomHeight}
              x={x}
              y={y}
              fill="lightgray"
              stroke="black"
              strokeWidth={2}
            ></Rect>
            {furniture.map((f) => (
              <Rect
                key={f.id}
                width={f.width * scale}
                height={f.height * scale}
                x={x + f.x * scale}
                y={y + f.y * scale}
                fill="burlywood"
                stroke="black"
                strokeWidth={1}
              />
            ))}
            {furniture.map((f) => (
              <SvgText
                key={"label-" + f.id}
                x={x + (f.x + f.width / 2) * scale}
                y={y + (f.y + f.height / 2) * scale}
                fontSize={10}
                textAnchor="middle"
              >
                {f.name}
              </SvgText>
            ))}
          </Svg>
        </Animated.View>
      </GestureDetector>
      <View
        style={{
          position: "absolute",
          top: 10,
        }}
      >
        {presets.map((p) => (
          <Button key={p.name} title={p.name} onPress={() => addFurniture(p)} />
        ))}
      </View>
    </View>
  );
}
