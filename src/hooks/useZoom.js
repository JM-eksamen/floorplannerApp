import { Gesture } from "react-native-gesture-handler";
import { useSharedValue, useAnimatedStyle } from "react-native-reanimated";
import { clamp } from "../supportFunctions.js";

export default function useZoom(screenWidth, screenHeight) {
  const zoom = useSharedValue(1);
  const startZoom = useSharedValue(1);

  const offsetX = useSharedValue(0);
  const offsetY = useSharedValue(0);
  const startOffsetX = useSharedValue(0);
  const startOffsetY = useSharedValue(0);

  const focalX = useSharedValue(0);
  const focalY = useSharedValue(0);

  function startPan() {
    startOffsetX.value = offsetX.value;
    startOffsetY.value = offsetY.value;
  }

  function movePan(event) {
    const maxX = (screenWidth * (zoom.value - 1)) / 2;
    const maxY = (screenHeight * (zoom.value - 1)) / 2;
    offsetX.value = clamp(startOffsetX.value + event.translationX, maxX);
    offsetY.value = clamp(startOffsetY.value + event.translationY, maxY);
  }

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

      const maxX = (screenWidth * (newZoom - 1)) / 2;
      const maxY = (screenHeight * (newZoom - 1)) / 2;
      offsetX.value = clamp(offsetX.value + focalX.value * change, maxX);
      offsetY.value = clamp(offsetY.value + focalY.value * change, maxY);
    });

  const zoomStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offsetX.value }, { translateY: offsetY.value }, { scale: zoom.value }],
  }));

  return { pinch, zoomStyle, startPan, movePan };
}
