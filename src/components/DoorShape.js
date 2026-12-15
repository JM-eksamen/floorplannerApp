import { G, Line, Path } from "react-native-svg";

export default function DrawDoor({ furniture, x, y, scale }) {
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
