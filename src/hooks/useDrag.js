import { useState, useRef } from "react";
import { Gesture } from "react-native-gesture-handler";
import { useSharedValue, useAnimatedProps } from "react-native-reanimated";

export default function useDrag({ findItemAt, onDrop, scale, left, top, startPan, movePan }) {
  const [dragged, setDragged] = useState(null);

  const dragyX = useSharedValue(0);
  const dragY = useSharedValue(0);

  const draggedRef = useRef(null);

  const startTouch = useRef({ x: 0, y: 0 });

  const pan = Gesture.Pan()
    .runOnJS(true)
    .maxPointers(1)
    .onBegin((e) => {
      dragyX.value = 0;
      dragY.value = 0;
      startTouch.current = { x: e.x, y: e.y };
      startPan();

      const item = findItemAt(e.x, e.y) ?? null;
      draggedRef.current = item;
      setDragged(item);
    })
    .onUpdate((e) => {
      if (draggedRef.current) {
        dragyX.value = e.x - startTouch.current.x;
        dragY.value = e.y - startTouch.current.y;
      } else {
        movePan(e);
      }
    })
    .onEnd((e) => {
      const item = draggedRef.current;
      if (item) onDrop(item, e.x - startTouch.current.x, e.y - startTouch.current.y);
    })
    .onFinalize(() => {
      draggedRef.current = null;
      setDragged(null);
    });

  const draggedProps = useAnimatedProps(() => ({
    x: dragged ? left + dragged.x * scale + dragyX.value : 0,
    y: dragged ? top + dragged.y * scale + dragY.value : 0,
  }));

  return { dragged, pan, draggedProps };
}
