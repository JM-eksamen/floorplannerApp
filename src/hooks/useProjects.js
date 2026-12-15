import { useState, useEffect } from "react";
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase.js";
import { deleteRoom } from "./useRoom.js";

export default function useProjects(user) {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    if (!user) {
      setProjects([]);
      return;
    }
    const q = query(collection(db, "projects"), where("ownerId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snap) => {
      setProjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, [user]);

  async function addProject(title) {
    await addDoc(collection(db, "projects"), {
      title: title.trim(),
      ownerId: user.uid,
    });
  }

  async function updateProjectTitle(projectId, updatedTitle) {
    await updateDoc(doc(db, "projects", projectId), {
      title: updatedTitle.trim(),
    });
  }

  async function deleteProject(projectId) {
    const rooms = await getDocs(collection(db, "projects", projectId, "rooms"));

    for (const room of rooms.docs) {
      await deleteRoom(projectId, room.id);
    }
    await deleteDoc(doc(db, "projects", projectId));
  }

  return { projects, addProject, updateProjectTitle, deleteProject };
}
