import { Rect, G, Text as SvgText } from "react-native-svg";
import { colors } from "../styling/styles.js";

export default function DrawRoom({ room, scale }) {
  const left = room.x * scale;
  const top = room.y * scale;
  const width = room.width * scale;
  const height = room.height * scale;

  const cx = left + width / 2;
  const cy = top + height / 2;
  const bottom = top + height;
  const narrow = width < 90;

  return (
    <G key={room.id}>
      <Rect
        width={room.width * scale}
        height={room.height * scale}
        x={room.x * scale}
        y={room.y * scale}
        fill={colors.room}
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
}
