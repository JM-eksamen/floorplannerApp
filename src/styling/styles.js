import { StyleSheet } from "react-native";

export const colors = {
  primary: "#2563eb",
  danger: "#dc2626",
  text: "#0f172a",
  muted: "#64748b",
  border: "#cbd5e1",
  background: "#f1f5f9",
  card: "#ffffff",
  room: "lightgray",
  furniture: "burlywood",
  dragging: "#9ecbff",
};

const styles = StyleSheet.create({
  // Shared

  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  padded: {
    padding: 16,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    color: colors.text,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
  },
  label: {
    fontSize: 12,
    color: colors.muted,
    marginBottom: 4,
  },
  error: {
    color: colors.danger,
    marginBottom: 8,
  },
  bottomPanel: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    paddingBottom: 30,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { widht: 0, height: -4 },
  },
  panelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 10,
  },
  floatingBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 40,
    alignItems: "center",
  },

  helpBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    padding: 24,
  },

  helpBox: { backgroundColor: colors.card, borderRadius: 12, padding: 20, gap: 4 },
  helpRow: { paddingVertical: 6 },

  button: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 8,
  },
  primaryButton: { backgroundColor: colors.primary },
  dangerButton: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.danger },
  dangerButtonText: { color: colors.danger, fontWeight: "600" },
  secondaryButton: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  fadedButton: { opacity: 0.5 },
  pillButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 26,
    paddingVertical: 14,
    paddingHorizontal: 24,
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  smallButton: { marginBottom: 0, paddingVertical: 6, paddingHorizontal: 12 },
  buttonText: { color: "white", fontWeight: "600" },
  secondaryButtonText: { color: colors.text },

  // Home
  headerButton: { color: colors.primary, fontSize: 16 },
  modal: { paddingTop: 60 },
  loggedOut: { color: colors.muted, textAlign: "center", marginBottom: 12 },

  swipeDelete: {
    backgroundColor: colors.danger,
    justifyContent: "center",
    paddingHorizontal: 24,
    borderRadius: 10,
    marginBottom: 10,
    marginLeft: 8,
  },

  swipeDeleteText: { color: "white", fontWeight: "600" },

  // Project
  half: { flex: 1 },
  canvas: { flex: 1, overflow: "hidden" },

  // Room
  catalog: { maxHeight: 260 },
  catalogGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  presetCard: {
    width: "31%",
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: "center",
  },
  presetShapeBox: {
    height: 32,
    justifyContent: "center",
  },
  presetShape: { backgroundColor: colors.furniture, borderWidth: 1, borderColor: colors.text },
  presetName: { fontSize: 13, fontWeight: "600", color: colors.text, marginTop: 4 },
  presetSize: { fontSize: 11, color: colors.muted },
  tabBar: { flexDirection: "row", borderTopWidth: 1, borderTopColor: colors.border, marginTop: 12, paddingTop: 6 },
  tab: { flex: 1, alignItems: "center", paddingVertical: 4 },
  tabText: { fontSize: 12, marginTop: 2 },

  pill: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: 28,
    paddingVertical: 4,
    paddingHorizontal: 6,
    shadowColor: "#000",
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
  },

  pillItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },

  pillText: { fontSize: 14, fontWeight: "600", color: colors.text },

  // Compass
  compass: { alignItems: "center" },
  compassButton: { alignSelf: "stretch", marginTop: 8 },
  colorInfo: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginVertical: 6 },
  colorInfoItem: { flexDirection: "row", alignItems: "center", marginHorizontal: 6, marginVertical: 2 },
  colorInfoSwatch: { width: 16, height: 6, marginRight: 4 },
  colorInfoText: { fontSize: 12, color: colors.text },
});

export default styles;
