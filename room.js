import { useState, useEffect, useRef, useCallback } from "react";
import { View, Text, TextInput, Button, useWindowDimensions, Alert } from "react-native";
import { collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc, writeBatch } from "firebase/firestore";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { Accelerometer } from "expo-sensors";
import { useFocusEffect } from "@react-navigation/native";
import Animated, { useSharedValue, useAnimatedStyle, withTiming, useAnimatedProps } from "react-native-reanimated";
import { db } from "./firebase.js";
import Svg, { Rect, G, Line, Path, Text as SvgText } from "react-native-svg";
import Compass, { wallColor } from "./compass.js";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

// Doors
function isDoor(furniture) {
  return furniture.name.startsWith("Door");
}

// Keeps value between -limit and +limit
function clamp(value, limit) {
  "worklet";
  return Math.min(Math.max(value, -limit), limit);
}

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

  const [furniture, setFurniture] = useState([]);
  const [updatedName, setUpdatedName] = useState("");
  const [updatedWidth, setUpdatedWidth] = useState("");
  const [updatedHeight, setUpdatedHeight] = useState("");
  const [rotating, setRotating] = useState(false);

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

  async function deleteFurniture(furniture) {
    await deleteDoc(doc(furnitureRef, furniture.id));
  }

  async function deleteAllFurniture() {
    const batch = writeBatch(db);
    furniture.forEach((f) => batch.delete(doc(furnitureRef, f.id)));
    setTapped(null);
    await batch.commit();
  }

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

  // Drag

  // Which room is being dragged right now
  const [dragged, setDragged] = useState(null);
  const [tapped, setTapped] = useState(null);

  // How far your finger has moved, in pixels
  const dragyX = useSharedValue(0);
  const dragY = useSharedValue(0);

  // The same room as dragged, but stored in a ref. Why both? setDragged doesn't update right away;
  // it waits for the next redraw. The ref is updated instantly,
  // so when you let go a split second later, onEnd can trust it.
  const draggedRef = useRef(null);

  const startTouch = useRef({ x: 0, y: 0 });

  // px, py is where your finger is, in pixels.
  // For each room it asks: "Is the finger between the left and right edge, AND between the top and bottom edge?"
  function findFurnitureAt(px, py) {
    return furniture.find(
      (f) =>
        px >= x + f.x * scale &&
        px <= x + (f.x + f.width) * scale &&
        py >= y + f.y * scale &&
        py <= y + (f.y + f.height) * scale,
    );
  }

  // dx, dy is how far you dragged, in pixels
  // New position = old position + how far you dragged.
  // Math.round removes decimals, so you get 412 instead of 411.76.
  async function saveMove(f, dx, dy) {
    const newX = Math.round(f.x + dx / scale);
    const newY = Math.round(f.y + dy / scale);

    setFurniture((prev) => prev.map((item) => (item.id === f.id ? { ...item, x: newX, y: newY } : item)));

    await updateDoc(doc(furnitureRef, f.id), { x: newX, y: newY });
  }

  async function updateFurniture(furnitureId) {
    await updateDoc(doc(furnitureRef, furnitureId), {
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
    await updateDoc(doc(furnitureRef, furniture.id), {
      width: Number(updatedHeight),
      height: Number(updatedWidth),
      rotation: newRotation,
    });
    setRotating(false);
  }

    // Zoom
  const zoom = useSharedValue(1);
  const startZoom = useSharedValue(1);

  // How far the canvas has been moved
  const offsetX = useSharedValue(0);
  const offsetY = useSharedValue(0);
  const startOffsetX = useSharedValue(0);
  const startOffsetY = useSharedValue(0);

  // .runOnJS(true) lets us use useState and Firebase inside the gesture. (default is that it runs in UI and not JS)
  const panFurniture = Gesture.Pan()
    .runOnJS(true)
    .maxPointers(1)
        .onBegin((e) => {
      dragyX.value = 0;
      dragY.value = 0;
      startTouch.current = { x: e.x, y: e.y };
      startOffsetX.value = offsetX.value; // missing
      startOffsetY.value = offsetY.value; // missing

      const furniture = findFurnitureAt(e.x, e.y) ?? null;
      draggedRef.current = furniture;
      setDragged(furniture);
    })
  .onUpdate((e) => {
    if (draggedRef.current) {
      // Move furniture
      dragyX.value = e.x - startTouch.current.x;
      dragY.value = e.y - startTouch.current.y;
    } else {
      // Move canvas, but not past the edges
      const maxX = (screenWidth * (zoom.value - 1)) / 2;
      const maxY = (screenHeight * (zoom.value - 1)) / 2;
      offsetX.value = clamp(startOffsetX.value + e.translationX, maxX);
      offsetY.value = clamp(startOffsetY.value + e.translationY, maxY);
    }
  })
  .onEnd((e) => {
    const furniture = draggedRef.current;
    if (furniture) saveMove(furniture, e.x - startTouch.current.x, e.y - startTouch.current.y);
  })
  .onFinalize(() => {
    draggedRef.current = null;
    setDragged(null);
  });

  // Where the room was (dragged.x * scale) + how far the finger has moved (dragyX.value).
  // dragged ? ... : 0 means "if we're dragging a room, do the sum, otherwise just 0".
  const draggedProps = useAnimatedProps(() => ({
    x: dragged ? x + dragged.x * scale + dragyX.value : 0,
    y: dragged ? y + dragged.y * scale + dragY.value : 0,
  }));

// The point between the fingers, measured from the center of the screen
const focalX = useSharedValue(0);
const focalY = useSharedValue(0);

const pinch = Gesture.Pinch()
  .onStart((event) => {
    startZoom.value = zoom.value;
    focalX.value = event.focalX - screenWidth / 2;
    focalY.value = event.focalY - screenHeight / 2;
  })
  .onUpdate((event) => {
    const newZoom = Math.max(1, startZoom.value * event.scale);
    const change = zoom.value - newZoom;
    zoom.value = newZoom;

    // Move the canvas so the point stays under the fingers
    const maxX = (screenWidth * (newZoom - 1)) / 2;
    const maxY = (screenHeight * (newZoom - 1)) / 2;
    offsetX.value = clamp(offsetX.value + focalX.value * change, maxX);
    offsetY.value = clamp(offsetY.value + focalY.value * change, maxY);
  });

const zoomStyle = useAnimatedStyle(() => ({
  transform: [
    { translateX: offsetX.value },
    { translateY: offsetY.value },
    { scale: zoom.value },
  ],
}));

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

  function drawDoor(furniture) {
    const size = furniture.width * scale;
    const left = x + furniture.x * scale;
    const top = y + furniture.y * scale;

    const swing = `M ${left} ${top + size} A ${size} ${size} 0 0 0 ${left + size} ${top}`;

    return (
      <G key={furniture.id} rotation={furniture.rotation ?? 0} origin={`${left + size / 2}, ${top + size / 2}`}>
        <Line x1={left} y1={top} x2={left + size} y2={top} stroke="lightgray" strokeWidth={4} />
        <Line x1={left} y1={top} x2={left} y2={top + size} stroke="black" strokeWidth={2} />
        <Path d={swing} stroke="black" strokeWidth={1} strokeDasharray="4,3" fill="none" />
      </G>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <GestureDetector gesture={gestures}>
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
            <Line x1={x} y1={y} x2={x + roomWidth} y2={y} stroke={wallColor(north, 0)} strokeWidth={6} />
            <Line
              x1={x + roomWidth}
              y1={y}
              x2={x + roomWidth}
              y2={y + roomHeight}
              stroke={wallColor(north, 90)}
              strokeWidth={6}
            />
            <Line
              x1={x}
              y1={y + roomHeight}
              x2={x + roomWidth}
              y2={y + roomHeight}
              stroke={wallColor(north, 180)}
              strokeWidth={6}
            />
            <Line x1={x} y1={y} x2={x} y2={y + roomHeight} stroke={wallColor(north, 270)} strokeWidth={6} />
            <SvgText x={x + roomWidth / 2} y={y - 8} fontSize={10} fill="gray" textAnchor="middle">
              {room.width} cm
            </SvgText>
            <SvgText
              x={x - 8}
              y={y + roomHeight / 2}
              fontSize={10}
              fill="gray"
              textAnchor="middle"
              rotation={-90}
              origin={`${x - 8}, ${y + roomHeight / 2}`}
            >
              {room.height} cm
            </SvgText>
            {pieces.map((f) => (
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
            {pieces.map((f) => {
              const cx = x + (f.x + f.width / 2) * scale;
              const cy = y + (f.y + f.height / 2) * scale;
              const bottom = y + (f.y + f.height) * scale;
              const big = f.width * scale > 50 && f.height * scale > 30;

              return (
                <G key={"label-" + f.id}>
                  <SvgText x={cx} y={big ? cy - 2 : cy + 4} fontSize={10} textAnchor="middle">
                    {f.name}
                  </SvgText>
                  <SvgText x={cx} y={big ? cy + 10 : bottom + 10} fontSize={8} fill="gray" textAnchor="middle">
                    {`${f.width} × ${f.height} cm`}
                  </SvgText>
                </G>
              );
            })}

            {doors.map((f) => drawDoor(f))}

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
