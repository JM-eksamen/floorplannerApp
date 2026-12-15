import { useState, useEffect } from "react";
import {
  View,
  TextInput,
  Text,
  Pressable,
  useWindowDimensions,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
} from "react-native";
import { collection, addDoc, onSnapshot, updateDoc, doc, deleteDoc, getDocs } from "firebase/firestore";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import { db } from "../firebase.js";
import Svg, { Rect } from "react-native-svg";
import DrawRoom from "../components/RoomShape.js";
import useDrag from "../hooks/useDrag.js";
import useZoom from "../hooks/useZoom.js";
import styles, { colors } from "../styling/styles.js";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export default function Project({ route, navigation }) {
  const { project } = route.params;

  const [title, setTitle] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [rooms, setRooms] = useState([]);
  const [panelOpen, setPanelOpen] = useState(false);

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
    setPanelOpen("");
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

  function findRoomAt(px, py) {
    return rooms.find(
      (room) =>
        px >= room.x * scale &&
        px <= (room.x + room.width) * scale &&
        py >= room.y * scale &&
        py <= (room.y + room.height) * scale,
    );
  }

  async function saveMove(room, dx, dy) {
    const newX = Math.round(room.x + dx / scale);
    const newY = Math.round(room.y + dy / scale);

    setRooms((prev) => prev.map((r) => (r.id === room.id ? { ...r, x: newX, y: newY } : r)));

    await updateDoc(doc(roomsRef, room.id), { x: newX, y: newY });
  }

  const { pinch, zoomStyle, startPan, movePan } = useZoom(screenWidth, screenHeight);

  const {
    dragged,
    pan: panRoom,
    draggedProps,
  } = useDrag({
    findItemAt: findRoomAt,
    onDrop: saveMove,
    scale,
    left: 0,
    top: 0,
    startPan,
    movePan,
  });

  const tapRoom = Gesture.Tap()
    .runOnJS(true)
    .onEnd((e, success) => {
      Keyboard.dismiss();
      if (!success) return;

      const room = findRoomAt(e.x, e.y);

      if (room) {
        navigation.navigate("Room", { room, projectId: project.id });
      } else {
        setPanelOpen(false);
      }
    });

  const roomGesture = Gesture.Race(pinch, panRoom, tapRoom, longPressRoom);

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding" keyboardVerticalOffset={100}>
      <View style={styles.canvas}>
        <GestureDetector gesture={roomGesture}>
          <Animated.View style={zoomStyle}>
            <Svg width={screenWidth} height={screenHeight}>
              {rooms
                .filter((room) => room.id !== dragged?.id)
                .map((room) => (
                  <DrawRoom key={room.id} room={room} scale={scale} />
                ))}

              {dragged && (
                <AnimatedRect
                  width={dragged.width * scale}
                  height={dragged.height * scale}
                  fill={colors.dragging}
                  stroke="black"
                  strokeWidth={2}
                  animatedProps={draggedProps}
                />
              )}
            </Svg>
          </Animated.View>
        </GestureDetector>
      </View>

      {panelOpen ? (
        <View style={[styles.bottomPanel]}>
          <View style={styles.panelHeader}>
            <Text style={styles.title}>Add room</Text>
          </View>

          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Name your room"
            placeholderTextColor="gray"
            value={title}
            onChangeText={setTitle}
          />

          <View style={styles.row}>
            <View style={styles.half}>
              <Text style={styles.label}>Width cm</Text>
              <TextInput
                style={styles.input}
                placeholder="Width in cm"
                placeholderTextColor="gray"
                value={width}
                onChangeText={setWidth}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>Height cm</Text>
              <TextInput
                style={styles.input}
                placeholder="Height in cm"
                placeholderTextColor="gray"
                value={height}
                onChangeText={setHeight}
                keyboardType="numeric"
              />
            </View>
          </View>
          <Pressable style={[styles.button, styles.primaryButton]} onPress={addRoom}>
            <Text style={styles.buttonText}>Save room</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.floatingBar}>
          <Pressable style={styles.pillButton} onPress={() => setPanelOpen(true)}>
            <MaterialCommunityIcons name="plus" size={20} color="white" />
            <Text style={styles.buttonText}>Add room</Text>
          </Pressable>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
