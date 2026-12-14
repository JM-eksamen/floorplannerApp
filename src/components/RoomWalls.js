import { Rect, Line, Text as SvgText } from "react-native-svg";
import { wallColor } from "./Compass.js";

export default function DrawRoomWalls({ room, x, y, scale, north }) {
  const roomWidth = room.width * scale;
  const roomHeight = room.height * scale;

  return (
    <>
      <Rect
        width={roomWidth}
        height={roomHeight}
        x={x}
        y={y}
        fill="lightgray"
        stroke="black"
        strokeWidth={2}
      ></Rect>
      <Line x1={x} y1={y} x2={x + roomWidth} y2={y} stroke={wallColor(north, 0)} strokeWidth={6} />
      <Line
        x1={x + roomWidth}
        y1={y}
        x2={x + roomWidth}
        y2={y + roomHeight}
        stroke={wallColor(north, 90)}
        strokeWidth={6}
      />
      <Line
        x1={x}
        y1={y + roomHeight}
        x2={x + roomWidth}
        y2={y + roomHeight}
        stroke={wallColor(north, 180)}
        strokeWidth={6}
      />
      <Line x1={x} y1={y} x2={x} y2={y + roomHeight} stroke={wallColor(north, 270)} strokeWidth={6} />
      <SvgText x={x + roomWidth / 2} y={y - 8} fontSize={10} fill="gray" textAnchor="middle">
        {room.width} cm
      </SvgText>
      <SvgText
        x={x - 8}
        y={y + roomHeight / 2}
        fontSize={10}
        fill="gray"
        textAnchor="middle"
        rotation={-90}
        origin={`${x - 8}, ${y + roomHeight / 2}`}
      >
        {room.height} cm
      </SvgText>
    </>
  );
}
