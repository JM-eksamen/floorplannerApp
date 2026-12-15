import { useState, useEffect } from "react";
import { collection, addDoc, onSnapshot, updateDoc, doc, deleteDoc, getDocs } from "firebase/firestore";
import { db } from "../firebase.js";

export async function deleteRoom(projectId, roomId) {
  const furnitureRef = collection(db, "projects", projectId, "rooms", roomId, "furniture");
  const furniture = await getDocs(furnitureRef);

  for (const f of furniture.docs) {
    await deleteDoc(f.ref);
  }
  await deleteDoc(doc(db, "projects", projectId, "rooms", roomId));
}

export default function useRooms(projectId) {
  const [rooms, setRooms] = useState([]);

  const roomsRef = collection(db, "projects", projectId, "rooms");

  useEffect(() => {
    const unsubscribe = onSnapshot(roomsRef, (snap) => {
      setRooms(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, []);

  async function addRoom(title, width, height) {
    const x = Math.max(0, ...rooms.map((r) => r.x + r.width));

    await addDoc(roomsRef, {
      title: title,
      width: Number(width),
      height: Number(height),
      x: x,
      y: 0,
    });
  }

  async function moveRoom(room, newX, newY) {
    setRooms((prev) => prev.map((r) => (r.id === room.id ? { ...r, x: newX, y: newY } : r)));

    await updateDoc(doc(roomsRef, room.id), { x: newX, y: newY });
  }

  return { rooms, addRoom, moveRoom };
}