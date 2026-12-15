export function isDoor(furniture) {
  return furniture.name.startsWith("Door");
}

export function clamp(value, limit) {
  "worklet";
  return Math.min(Math.max(value, -limit), limit);
}