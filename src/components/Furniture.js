import { View, Text, Pressable, ScrollView } from "react-native";
import { Rect, G, Text as SvgText } from "react-native-svg";
import styles, { colors } from "../styling/styles.js";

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

export function FurnitureCatalog({ presets, onAdd }) {
  return (
    <ScrollView style={styles.catalog}>
      <View style={styles.catalogGrid}>
        {presets.map((p) => {
          const previewScale = 30 / Math.max(p.width, p.height);

          return (
            <Pressable key={p.name} style={styles.presetCard} onPress={() => onAdd(p)}>
              <View style={styles.presetShapeBox}>
                <View
                  style={[styles.presetShape, { width: p.width * previewScale, height: p.height * previewScale }]}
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
  );
}
