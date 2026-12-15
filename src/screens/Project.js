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
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import Svg, { Rect } from "react-native-svg";
import DrawRoom from "../components/RoomShape.js";
import useDrag from "../hooks/useDrag.js";
import useZoom from "../hooks/useZoom.js";
import useRooms, { deleteRoom } from "../hooks/useRoom.js";
import HelpButton from "../components/HelpButton.js";
import styles, { colors } from "../styling/styles.js";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export default function Project({ route, navigation }) {
  const { project } = route.params;
  const { rooms, addRoom, moveRoom } = useRooms(project.id);

  const [title, setTitle] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);

  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const scale = 0.5;

  useEffect(() => {
    navigation.setOptions({
      title: project.title,
      headerRight: () => (
        <HelpButton
          tips={[
            { icon: "gesture-tap", text: "Tap room to open it" },
            { icon: "gesture-swipe", text: "Drag room to move it" },
            { icon: "gesture-tap-hold", text: "Long-press a room to delete it" },
            { icon: "gesture-pinch", text: "Pinch to zoom, drag empty space to pan" },
          ]}
        />
      ),
    });
  }, [navigation, project.title]);

  async function saveRoom() {
    Keyboard.dismiss();
    await addRoom(title, width, height);
    setTitle("");
    setWidth("");
    setHeight("");
    setPanelOpen(false);
  }

  const longPressRoom = Gesture.LongPress()
    .runOnJS(true)
    .onStart((e) => {
      const room = findRoomAt(e.x, e.y);
      if (!room) return;

      Alert.alert("Delete " + room.title + "?", "", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteRoom(project.id, room.id) },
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

    await moveRoom(room, newX, newY);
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
          <Pressable style={[styles.button, styles.primaryButton]} onPress={saveRoom}>
            <Text style={styles.buttonText}>Save room</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.floatingBar}>
          <Pressable style={styles.pillButton} onPress={() => setPanelOpen(true)}>
            <Text style={styles.buttonText}>+ Add room</Text>
          </Pressable>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
