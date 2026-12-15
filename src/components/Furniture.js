import { Rect, G, Text as SvgText } from "react-native-svg";
import {colors} from "../styling/styles.js";

export default function DrawFurniture({ pieces, x, y, scale }) {
  return (
    <>
      {pieces.map((f) => (
        <Rect
          key={f.id}
          width={f.width * scale}
          height={f.height * scale}
          x={x + f.x * scale}
          y={y + f.y * scale}
          fill={colors.furniture}
          stroke="black"
          strokeWidth={1}
        />
      ))}
      {pieces.map((f) => {
        const cx = x + (f.x + f.width / 2) * scale;
        const cy = y + (f.y + f.height / 2) * scale;
        const bottom = y + (f.y + f.height) * scale;
        const big = f.width * scale > 50 && f.height * scale > 30;

        return (
          <G key={"label-" + f.id}>
            <SvgText x={cx} y={big ? cy - 2 : cy + 4} fontSize={10} textAnchor="middle">
              {f.name}
            </SvgText>
            <SvgText x={cx} y={big ? cy + 10 : bottom + 10} fontSize={8} fill="gray" textAnchor="middle">
              {`${f.width} × ${f.height} cm`}
            </SvgText>
          </G>
        );
      })}
    </>
  );
}
