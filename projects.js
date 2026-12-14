import { useState, useEffect, useRef } from "react";
import { View, Text, TextInput, Button, useWindowDimensions, Alert, Keyboard } from "react-native";
import { collection, addDoc, onSnapshot, updateDoc, doc, deleteDoc, getDocs } from "firebase/firestore";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useSharedValue, useAnimatedProps } from "react-native-reanimated";
import { db } from "./firebase.js";
import Svg, { Rect, G, Text as SvgText } from "react-native-svg";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export default function Project({ route, navigation }) {
  const { project } = route.params;

  const [title, setTitle] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [rooms, setRooms] = useState([]);

  // Asks the phone how big the screen is, and renames width to screenWidth so it doesn't crash into the width text field above.
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const scale = 0.5;

  const roomsRef = collection(db, "projects", project.id, "rooms");

  useEffect(() => {
    const unsubscribe = onSnapshot(roomsRef, (snap) => {
      setRooms(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    navigation.setOptions({ title: project.title });
  }, [navigation, project.title]);

  async function addRoom() {
    Keyboard.dismiss();
    const x = Math.max(0, ...rooms.map((r) => r.x + r.width));

    await addDoc(roomsRef, {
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

  async function deleteRoom(room) {
    const furnitureRef = collection(db, "projects", project.id, "rooms", room.id, "furniture");
    const furniture = await getDocs(furnitureRef);

    for (const f of furniture.docs) {
      await deleteDoc(f.ref);
    }
    await deleteDoc(doc(roomsRef, room.id));
  }

  const longPressRoom = Gesture.LongPress()
    .runOnJS(true)
    .onStart((e) => {
      const room = findRoomAt(e.x, e.y);
      if (!room) return;

      Alert.alert("Delete " + room.title + "?", "", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteRoom(room) },
      ]);
    });

  // Which room is being dragged right now
  const [dragged, setDragged] = useState(null);

  // How far your finger has moved, in pixels
  const dragyX = useSharedValue(0);
  const dragY = useSharedValue(0);

  // The same room as dragged, but stored in a ref. Why both? setDragged doesn't update right away;
  // it waits for the next redraw. The ref is updated instantly,
  // so when you let go a split second later, onEnd can trust it.
  const draggedRef = useRef(null);

  // px, py is where your finger is, in pixels.
  // For each room it asks: "Is the finger between the left and right edge, AND between the top and bottom edge?"
  function findRoomAt(px, py) {
    return rooms.find(
      (room) =>
        px >= room.x * scale &&
        px <= (room.x + room.width) * scale &&
        py >= room.y * scale &&
        py <= (room.y + room.height) * scale,
    );
  }

  // dx, dy is how far you dragged, in pixels
  // New position = old position + how far you dragged.
  // Math.round removes decimals, so you get 412 instead of 411.76.
  async function saveMove(room, dx, dy) {
    const newX = Math.round(room.x + dx / scale);
    const newY = Math.round(room.y + dy / scale);

    setRooms((prev) => prev.map((r) => (r.id === room.id ? { ...r, x: newX, y: newY } : r)));

    await updateDoc(doc(roomsRef, room.id), { x: newX, y: newY });
  }

  // .runOnJS(true) lets us use useState and Firebase inside the gesture. (default is that it runs in UI and not JS)
  const panRoom = Gesture.Pan()
    .runOnJS(true)
    .onBegin((e) => {
      dragyX.value = 0;
      dragY.value = 0;

      const room = findRoomAt(e.x, e.y) ?? null;
      draggedRef.current = room;
      setDragged(room);
    })
    .onUpdate((e) => {
      dragyX.value = e.translationX;
      dragY.value = e.translationY;
    })
    .onEnd((e) => {
      const room = draggedRef.current;
      if (room) saveMove(room, e.translationX, e.translationY);
    })
    .onFinalize(() => {
      draggedRef.current = null;
      setDragged(null);
    });

  // Where the room was (dragged.x * scale) + how far the finger has moved (dragyX.value).
  // dragged ? ... : 0 means "if we're dragging a room, do the sum, otherwise just 0".
  const draggedProps = useAnimatedProps(() => ({
    x: dragged ? dragged.x * scale + dragyX.value : 0,
    y: dragged ? dragged.y * scale + dragY.value : 0,
  }));

  const tapRoom = Gesture.Tap()
    .runOnJS(true)
    .onEnd((e, success) => {
      if (!success) return;

      const room = findRoomAt(e.x, e.y);

      if (room) {
        navigation.navigate("Room", { room, projectId: project.id });
      }
    });

  const roomGesture = Gesture.Race(panRoom, tapRoom, longPressRoom);

  return (
    <View>
      <TextInput placeholder="Name your room" placeholderTextColor="gray" value={title} onChangeText={setTitle} />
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

      <GestureDetector gesture={roomGesture}>
        <Animated.View>
          <Svg width={screenWidth} height={screenHeight}>
            {rooms // Draws every room except the one being dragged, with name and size:
              .filter((room) => room.id !== dragged?.id)
              .map((room) => {
                const cx = (room.x + room.width / 2) * scale;
                const cy = (room.y + room.height / 2) * scale;
                const narrow = room.width * scale < 90;
                const bottom = (room.y + room.height) * scale;
                return (
                  <G key={room.id}>
                    <Rect
                      width={room.width * scale}
                      height={room.height * scale}
                      x={room.x * scale}
                      y={room.y * scale}
                      fill="lightgray"
                      stroke="black"
                      strokeWidth={2}
                    />
                    <SvgText x={cx} y={cy - 2} fontSize={12} textAnchor="middle">
                      {room.title}
                    </SvgText>
                    <SvgText x={cx} y={narrow ? bottom + 12 : cy + 12} fontSize={9} fill="gray" textAnchor="middle">
                      {`${room.width} × ${room.height} cm`}
                    </SvgText>
                  </G>
                );
              })}

            {dragged && (
              <AnimatedRect
                width={dragged.width * scale}
                height={dragged.height * scale}
                fill="#9ecbff" // Only if a room is being dragged (dragged && ...), draw it as a light blue rectangle.
                stroke="black"
                strokeWidth={2}
                animatedProps={draggedProps}
              />
            )}
          </Svg>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
