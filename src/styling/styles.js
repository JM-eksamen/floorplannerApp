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
  button: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 8,
  },
  primaryButton: { backgroundColor: colors.primary },
  dangerButton: { backgroundColor: colors.danger },
  secondaryButton: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  fadedButton: { opacity: 0.5 },
  buttonText: { color: "white", fontWeight: "600" },
  secondaryButtonText: { color: colors.text },

  // Home
  headerButton: { color: colors.primary, fontSize: 16 },
  projectTitle: { marginBottom: 8 },
  modal: { paddingTop: 60 },
  loggedOut: { color: colors.muted, textAlign: "center", marginBottom: 12 },

  // Project
  half: { flex: 1 },
  canvas: { flex: 1, overflow: "hidden" },
});

export default styles;
