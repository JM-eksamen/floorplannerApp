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

  const [title, setTitle] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");

  const { width: screenWidth, height: screenHeight } = useWindowDimensions();


  return (
    <View>
        <Svg width={screenWidth} height={screenHeight}>
            <Rect
                key={room.id}
                width={room.width}
                height={room.height}
                x={room.x}
                y={room.y}
                fill="lightgray"
                stroke="black"
                strokeWidth={2}
                ></Rect>
          </Svg>
    </View>
  )
}