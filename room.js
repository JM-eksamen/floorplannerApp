import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  useWindowDimensions,
} from "react-native";
import { collection, addDoc, onSnapshot } from "firebase/firestore";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useSharedValue, useAnimatedStyle } from "react-native-reanimated";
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

  return (
    <View>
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
    </View>
  )
}