import { useState, useEffect } from "react";
import { View, Text, TextInput, Button, useWindowDimensions } from "react-native";
import { collection, addDoc, onSnapshot } from "firebase/firestore";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from "react-native-reanimated";
import { db } from "./firebase.js";
import Svg, { Rect } from "react-native-svg";

export default function Room({ route }) {
  const { room } = route.params;

  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const scale = 0.5;

  const roomWidth = room.width * scale;
  const roomHeight = room.height * scale;

  const x = (screenWidth - roomWidth) / 2;
  const y = (screenHeight - roomHeight) / 2;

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

  function zoomIn() {
    zoom.value = withTiming(zoom.value * 1.5);
  }

  function zoomOut() {
    zoom.value = withTiming(zoom.value / 1.5);
  }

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
          </Svg>
        </Animated.View>
      </GestureDetector>

      <Button title="+" onPress={zoomIn}></Button>
      <Button title="-" onPress={zoomOut}></Button>
    </View>
  );
}
