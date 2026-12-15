import { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  TextInput,
  Text,
  Pressable,
  useWindowDimensions,
  Alert,
  KeyboardAvoidingView,
  Keyboard,
  ScrollView,
} from "react-native";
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
import DrawFurniture from "../components/Furniture.js";
import DrawDoor from "../components/DoorShape.js";
import DrawRoomWalls from "../components/RoomWalls.js";
import styles, { colors } from "../styling/styles.js";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export default function Room({ route, navigation }) {
  const { room, projectId } = route.params;

  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const scale = 0.5;

  const roomWidth = room.width * scale;
  const roomHeight = room.height * scale;

  const [canvasHeight, setCanvasHeight] = useState(screenHeight);

  const x = (screenWidth - roomWidth) / 2;
  const y = (canvasHeight - roomHeight) / 2;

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

  const [tab, setTab] = useState("furniture");
  const [panelOpen, setPanelOpen] = useState(false);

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
      Keyboard.dismiss();
      if (!success) return;

      const furniture = findFurnitureAt(e.x, e.y);

      if (furniture) {
        setTapped(furniture);
        setUpdatedName(furniture.name);
        setUpdatedWidth(String(furniture.width));
        setUpdatedHeight(String(furniture.height));
      } else {
        setTapped(null);
        setPanelOpen(false);
      }
    });

  const gestures = Gesture.Simultaneous(pinch, Gesture.Race(panFurniture, longPressFurniture, tapFurniture));

  const notDragged = furniture.filter((f) => f.id !== dragged?.id);
  const doors = notDragged.filter((f) => isDoor(f));
  const pieces = notDragged.filter((f) => !isDoor(f));

  function openTab(name) {
    setTapped(null);
    setTab(name);
    setPanelOpen(true);
  }

  function closePanel() {
    setTapped(null);
    setPanelOpen(false);
  }

  const selected = tapped ? furniture.find((f) => f.id === tapped.id) : null;

  const shownPresets = presets.filter((p) => (tab === "doors" ? isDoor(p) : !isDoor(p)));

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding" keyboardVerticalOffset={100}>
      <View style={styles.canvas} onLayout={(event) => setCanvasHeight(event.nativeEvent.layout.height)}>
        <GestureDetector gesture={gestures}>
          <Animated.View style={zoomStyle}>
            <Svg width={screenWidth} height={screenHeight}>
              <DrawRoomWalls room={room} x={x} y={y} scale={scale} north={north} />

              <DrawFurniture pieces={pieces} x={x} y={y} scale={scale} />

              {doors.map((f) => (
                <DrawDoor key={f.id} furniture={f} x={x} y={y} scale={scale} />
              ))}

              {selected && (
                <Rect
                  x={x + selected.x * scale - 4}
                  y={y + selected.y * scale - 4}
                  width={selected.width * scale + 8}
                  height={selected.height * scale + 8}
                  fill="none"
                  stroke={colors.primary}
                  strokeWidth={1.5}
                  strokeDasharray="5,3"
                />
              )}

              {dragged && (
                <AnimatedRect
                  width={dragged.width * scale}
                  height={dragged.height * scale}
                  fill={colors.dragging}
                  stroke="black"
                  strokeWidth={1}
                  animatedProps={draggedProps}
                />
              )}
            </Svg>
          </Animated.View>
        </GestureDetector>
      </View>

      {tapped || panelOpen ? (
        <View style={styles.bottomPanel}>
          {tapped ? (
            <View>
              <View style={styles.panelHeader}>
                <Text style={styles.title}>{tapped.name}</Text>
                <Pressable onPress={() => setTapped(null)}>
                  <Text style={styles.headerButton}>Close</Text>
                </Pressable>
              </View>

              <Text style={styles.label}>Name</Text>
              <TextInput style={styles.input} value={updatedName} onChangeText={setUpdatedName} />

              <View style={styles.row}>
                <View style={styles.half}>
                  <Text style={styles.label}>Width (cm)</Text>
                  <TextInput
                    style={styles.input}
                    value={updatedWidth}
                    onChangeText={setUpdatedWidth}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.half}>
                  <Text style={styles.label}>Depth (cm)</Text>
                  <TextInput
                    style={styles.input}
                    value={updatedHeight}
                    onChangeText={setUpdatedHeight}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.row}>
                <Pressable
                  style={[styles.button, styles.primaryButton, styles.half]}
                  onPress={() => updateFurniture(tapped.id)}
                >
                  <Text style={styles.buttonText}>Update</Text>
                </Pressable>
                <Pressable
                  style={[styles.button, styles.secondaryButton, styles.half, rotating && styles.fadedButton]}
                  disabled={rotating}
                  onPress={() => rotateFurniture(tapped)}
                >
                  <Text style={[styles.buttonText, styles.secondaryButtonText]}>Rotate 90°</Text>
                </Pressable>
              </View>

              <Pressable
                style={[styles.button, styles.dangerButton]}
                onPress={() =>
                  Alert.alert("Delete " + tapped.name + "?", "", [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Delete",
                      style: "destructive",
                      onPress: () => {
                        deleteFurniture(tapped);
                        setTapped(null);
                      },
                    },
                  ])
                }
              >
                <Text style={styles.dangerButtonText}>Delete</Text>
              </Pressable>
            </View>
          ) : tab === "sun" ? (
            <View>
              <View style={styles.panelHeader}>
                <Text style={styles.title}>Sunlight</Text>
                <Pressable onPress={closePanel}>
                  <Text style={styles.headerButton}>Close</Text>
                </Pressable>
              </View>
              <Compass north={north} onChange={saveNorth} />
            </View>
          ) : (
            <View>
              <View style={styles.panelHeader}>
                <Text style={styles.title}>{tab === "doors" ? "Add door" : "Add furniture"}</Text>
                <Pressable onPress={closePanel}>
                  <Text style={styles.headerButton}>Close</Text>
                </Pressable>
              </View>

              <ScrollView style={styles.catalog}>
                <View style={styles.catalogGrid}>
                  {shownPresets.map((p) => {
                    const previewScale = 30 / Math.max(p.width, p.height);

                    return (
                      <Pressable key={p.name} style={styles.presetCard} onPress={() => addFurniture(p)}>
                        <View style={styles.presetShapeBox}>
                          <View
                            style={[
                              styles.presetShape,
                              { width: p.width * previewScale, height: p.height * previewScale },
                            ]}
                          />
                        </View>
                        <Text style={styles.presetName}>{p.name}</Text>
                        <Text style={styles.presetSize}>
                          {p.width} × {p.height} cm
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </ScrollView>
            </View>
          )}

          <View style={styles.tabBar}>
            <TabButton
              icon="sofa"
              label="Furniture"
              active={tab === "furniture"}
              onPress={() => openTab("furniture")}
            />
            <TabButton icon="door" label="Doors" active={tab === "doors"} onPress={() => openTab("doors")} />
            <TabButton icon="white-balance-sunny" label="Sun" active={tab === "sun"} onPress={() => openTab("sun")} />
          </View>
        </View>
      ) : (
        <View style={styles.floatingBar}>
          <View style={styles.pill}>
            <PillButton icon="sofa" label="Furniture" onPress={() => openTab("furniture")} />
            <PillButton icon="door" label="Doors" onPress={() => openTab("doors")} />
            <PillButton icon="white-balance-sunny" label="Sun" onPress={() => openTab("sun")} />
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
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

function PillButton({ icon, label, onPress }) {
  return (
    <Pressable style={styles.pillItem} onPress={onPress}>
      <MaterialCommunityIcons name={icon} size={20} color={colors.text} />
      <Text style={styles.pillText}>{label}</Text>
    </Pressable>
  );
}
