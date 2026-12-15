import { useState, useEffect } from "react";
import { View, ScrollView, Text, TextInput, Pressable, Modal, Keyboard, Alert } from "react-native";
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, onSnapshot, query, where } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase.js";
import { logout } from "./Auth.js";
import styles from "../styling/styles.js";

export default function Home({ navigation }) {
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState("");
  const [updatedTitle, setUpdatedtitle] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return unsubscribe;
  }, []);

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

  useEffect(() => {
    navigation.setOptions({
      headerRight: () =>
        user ? (
          <Pressable
            onPress={async () => {
              (await logout(), navigation.navigate("Login"));
            }}
          >
            <Text style={styles.headerButton}>Logout</Text>
          </Pressable>
        ) : (
          <Pressable onPress={() => navigation.navigate("Login")}>
            <Text style={styles.headerButton}>Login</Text>
          </Pressable>
        ),
    });
  }, [user, navigation]);

  async function addProject() {
    Keyboard.dismiss();
    if (!title.trim()) return;

    await addDoc(collection(db, "projects"), {
      title: title,
      ownerId: user.uid,
    });
    setTitle("");
  }

  async function updateTitle(projectId) {
    if (!updatedTitle.trim()) return;

    await updateDoc(doc(db, "projects", projectId), {
      title: updatedTitle.trim(),
    });

    setUpdatedtitle("");
    setModalVisible(false);
    setSelectedProject(null);
  }

  async function deleteProject(projectId) {
    const roomsRef = collection(db, "projects", projectId, "rooms");
    const rooms = await getDocs(roomsRef);

    for (const room of rooms.docs) {
      const furnitureRef = collection(db, "projects", projectId, "rooms", room.id, "furniture");
      const furniture = await getDocs(furnitureRef);

      for (const f of furniture.docs) {
        await deleteDoc(f.ref);
      }
      await deleteDoc(room.ref);
    }
    await deleteDoc(doc(db, "projects", projectId));
  }

  return (
    <View style={[styles.screen, styles.padded]}>
      {user ? (
        <>
          <TextInput
            placeholder="Name your project"
            placeholderTextColor="gray"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />
          <Pressable style={[styles.button, styles.primaryButton]} onPress={addProject}>
            <Text style={styles.buttonText}>Save project</Text>
          </Pressable>
        </>
      ) : (
        <Text style={styles.loggedOut}>Log in to create and save projects</Text>
      )}

      <ScrollView>
        {projects.map((project) => (
          <Pressable key={project.id} style={styles.card} onPress={() => navigation.navigate("Project", { project })}>
            <Text style={[styles.title, styles.projectTitle]}>{project.title}</Text>
            <View style={styles.row}>
              <Pressable
                style={[styles.button, styles.dangerButton]}
                onPress={() =>
                  Alert.alert("Delete " + project.title + "?", "", [
                    { text: "Cancel", style: "cancel" },
                    { text: "Delete", style: "destructive", onPress: () => deleteProject(project.id) },
                  ])
                }
              >
                <Text style={styles.dangerButtonText}>Delete</Text>
              </Pressable>
              <Pressable
                style={[styles.button, styles.secondaryButton]}
                onPress={() => {
                  setSelectedProject(project);
                  setUpdatedtitle(project.title);
                  setModalVisible(true);
                }}
              >
                <Text style={[styles.buttonText, styles.secondaryButtonText]}>Rename</Text>
              </Pressable>
            </View>
          </Pressable>
        ))}
      </ScrollView>

      <Modal visible={modalVisible} onRequestClose={() => setModalVisible(false)} animationType="slide">
        <View style={[styles.screen, styles.padded, styles.modal]}>
          <TextInput
            placeholder="New project name"
            value={updatedTitle}
            onChangeText={setUpdatedtitle}
            style={styles.input}
          />

          <Pressable style={[styles.button, styles.primaryButton]} onPress={() => updateTitle(selectedProject.id)}>
            <Text style={styles.buttonText}>Save</Text>
          </Pressable>

          <Pressable
            style={[styles.button, styles.secondaryButton]}
            onPress={() => {
              setModalVisible(false);
              setSelectedProject(null);
              setUpdatedtitle("");
            }}
          >
            <Text style={[styles.buttonText, styles.secondaryButtonText]}>Cancel</Text>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}
