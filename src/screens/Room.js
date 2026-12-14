import { useState, useEffect, useRef, useCallback } from "react";
import { View, TextInput, Button, useWindowDimensions, Alert } from "react-native";
import { doc, updateDoc } from "firebase/firestore";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { Accelerometer } from "expo-sensors";
import { useFocusEffect } from "@react-navigation/native";
import Animated from "react-native-reanimated";
import { db } from "../firebase.js";
import Svg, { Rect } from "react-native-svg";
import Compass from "../components/Compass.js";
import { isDoor } from "../supportFunctions.js";
import useDrag from "../hooks/useDrag.js";
import useZoom from "../hooks/useZoom.js";
import useFurniture from "../hooks/useFurniture.js";
import DrawFurniture from "../components/FurnitureShape.js";
import DrawDoor from "../components/DoorShape.js";
import DrawRoomWalls from "../components/RoomWalls.js";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export default function Room({ route, navigation }) {
  const { room, projectId } = route.params;

  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const scale = 0.5;

  const roomWidth = room.width * scale;
  const roomHeight = room.height * scale;

  const x = (screenWidth - roomWidth) / 2;
  const y = (screenHeight - roomHeight) / 2;

  useEffect(() => {
    navigation.setOptions({ title: room.title });
  }, [navigation, room.title]);

  // compass
  const [north, setNorth] = useState(room.north ?? null);

  async function saveNorth(value) {
    value = Math.round((value + 360) % 360);
    setNorth(value);
    await updateDoc(doc(db, "projects", projectId, "rooms", room.id), { north: value });
  }

  // furniture

  const { furniture, presets, addFurniture, moveFurniture, changeFurniture, deleteFurniture, deleteAllFurniture } =
    useFurniture(projectId, room.id);

  const [updatedName, setUpdatedName] = useState("");
  const [updatedWidth, setUpdatedWidth] = useState("");
  const [updatedHeight, setUpdatedHeight] = useState("");
  const [rotating, setRotating] = useState(false);

  const alertOpen = useRef(false);

  useFocusEffect(
    useCallback(() => {
      Accelerometer.setUpdateInterval(100);

      const subscription = Accelerometer.addListener(({ x: ax, y: ay, z: az }) => {
        const force = Math.sqrt(ax * ax + ay * ay + az * az);
        if (force < 1.8 || alertOpen.current || furniture.length === 0) return;

        alertOpen.current = true;
        Alert.alert("Delete all furniture?", "no regrets YOLO", [
          { text: "Cancel", style: "cancel", onPress: () => (alertOpen.current = false) },
          {
            text: "Delete All",
            style: "destructive",
            onPress: () => {
              alertOpen.current = false;
              setTapped(null);
              deleteAllFurniture();
            },
          },
        ]);
      });

      return () => subscription.remove();
    }, [furniture]),
  );

  const longPressFurniture = Gesture.LongPress()
    .runOnJS(true)
    .onStart((e) => {
      const furniture = findFurnitureAt(e.x, e.y);
      if (!furniture) return;

      Alert.alert("Delete " + furniture.name + "?", "", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteFurniture(furniture) },
      ]);
    });

  const [tapped, setTapped] = useState(null);

  function findFurnitureAt(px, py) {
    return furniture.find(
      (f) =>
        px >= x + f.x * scale &&
        px <= x + (f.x + f.width) * scale &&
        py >= y + f.y * scale &&
        py <= y + (f.y + f.height) * scale,
    );
  }

  async function saveMove(f, dx, dy) {
    const newX = Math.round(f.x + dx / scale);
    const newY = Math.round(f.y + dy / scale);
    await moveFurniture(f, newX, newY);
  }

  const { pinch, zoomStyle, startPan, movePan } = useZoom(screenWidth, screenHeight);

  const {
    dragged,
    pan: panFurniture,
    draggedProps,
  } = useDrag({
    findItemAt: findFurnitureAt,
    onDrop: saveMove,
    scale,
    left: x,
    top: y,
    startPan,
    movePan,
  });

  async function updateFurniture(furnitureId) {
    await changeFurniture(furnitureId, {
      name: updatedName.trim(),
      width: Number(updatedWidth),
      height: Number(updatedHeight),
    });
    setTapped(null);
  }

  async function rotateFurniture(furniture) {
    if (rotating) return;
    setRotating(true);

    const newRotation = ((furniture.rotation ?? 0) + 90) % 360;
    setTapped({ ...furniture, rotation: newRotation });
    setUpdatedHeight(updatedWidth);
    setUpdatedWidth(updatedHeight);
    await changeFurniture(furniture.id, {
      width: Number(updatedHeight),
      height: Number(updatedWidth),
      rotation: newRotation,
    });
    setRotating(false);
  }

  const tapFurniture = Gesture.Tap()
    .runOnJS(true)
    .onEnd((e, success) => {
      if (!success) return;

      const furniture = findFurnitureAt(e.x, e.y);

      if (furniture) {
        setTapped(furniture);
        setUpdatedName(furniture.name);
        setUpdatedWidth(String(furniture.width));
        setUpdatedHeight(String(furniture.height));
      }
    });

  const gestures = Gesture.Simultaneous(pinch, Gesture.Race(panFurniture, longPressFurniture, tapFurniture));

  const notDragged = furniture.filter((f) => f.id !== dragged?.id);
  const doors = notDragged.filter((f) => isDoor(f));
  const pieces = notDragged.filter((f) => !isDoor(f));

  return (
    <View style={{ flex: 1 }}>
      <GestureDetector gesture={gestures}>
        <Animated.View style={zoomStyle}>
          <Svg width={screenWidth} height={screenHeight}>
            <DrawRoomWalls room={room} x={x} y={y} scale={scale} north={north} />

            <DrawFurniture pieces={pieces} x={x} y={y} scale={scale} />

            {doors.map((f) => (
              <DrawDoor key={f.id} furniture={f} x={x} y={y} scale={scale} />
            ))}

            {dragged && (
              <AnimatedRect
                width={dragged.width * scale}
                height={dragged.height * scale}
                fill="#9ecbff"
                stroke="black"
                strokeWidth={1}
                animatedProps={draggedProps}
              />
            )}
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
      {tapped && (
        <View style={{ position: "absolute", top: 50, left: 20, right: 20, backgroundColor: "white", padding: 10 }}>
          <TextInput value={updatedName} onChangeText={setUpdatedName} />
          <TextInput value={updatedWidth} onChangeText={setUpdatedWidth} keyboardType="numeric" />
          <TextInput value={updatedHeight} onChangeText={setUpdatedHeight} keyboardType="numeric" />
          <Button title="save changes" onPress={() => updateFurniture(tapped.id)}></Button>
          <Button title="cancel" onPress={() => setTapped(null)}></Button>
          <Button title="Rotate 90°" disabled={rotating} onPress={() => rotateFurniture(tapped)}></Button>
        </View>
      )}
      <Compass north={north} onChange={saveNorth} />
    </View>
  );
}
