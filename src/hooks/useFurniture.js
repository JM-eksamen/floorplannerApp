import { useState, useEffect } from "react";
import { collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc, writeBatch } from "firebase/firestore";
import { db } from "../firebase.js";

export default function useFurniture(projectId, roomId) {
  const [furniture, setFurniture] = useState([]);
  const [presets, setPresets] = useState([]);

  const furnitureRef = collection(db, "projects", projectId, "rooms", roomId, "furniture");

  useEffect(() => {
    const unsubscribe = onSnapshot(furnitureRef, (snap) => {
      setFurniture(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "furniturePresets"), (snap) => {
      setPresets(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, []);

  async function addFurniture(preset) {
    await addDoc(furnitureRef, {
      name: preset.name,
      width: preset.width,
      height: preset.height,
      x: 0,
      y: 0,
    });
  }

  async function moveFurniture(furniture, newX, newY) {
    setFurniture((prev) => prev.map((item) => (item.id === furniture.id ? { ...item, x: newX, y: newY } : item)));

    await updateDoc(doc(furnitureRef, furniture.id), { x: newX, y: newY });
  }

  async function changeFurniture(furnitureId, fields) {
    await updateDoc(doc(furnitureRef, furnitureId), fields);
  }

  async function deleteFurniture(furniture) {
    await deleteDoc(doc(furnitureRef, furniture.id));
  }

  async function deleteAllFurniture() {
    const batch = writeBatch(db);
    furniture.forEach((f) => batch.delete(doc(furnitureRef, f.id)));
    setTapped(null);
    await batch.commit();
  }

  return { furniture, presets, addFurniture, moveFurniture, changeFurniture, deleteFurniture, deleteAllFurniture };
}
