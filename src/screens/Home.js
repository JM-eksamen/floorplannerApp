import { useState, useEffect } from "react";
import { View, ScrollView, Text, TextInput, Pressable, Button, Modal, Keyboard, Alert } from "react-native";
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, onSnapshot, query, where } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase.js";
import { logout } from "./Auth.js"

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
            <Text>Logout</Text>
          </Pressable>
        ) : (
          <Pressable onPress={() => navigation.navigate("Login")}>
            <Text>Login</Text>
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
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingTop: 50,
      }}
    >
      <TextInput
        placeholder="Name your project"
        placeholderTextColor="gray"
        value={title}
        onChangeText={setTitle}
        style={{
          borderWidth: 1,
          borderColor: "gray",
          padding: 10,
          marginBottom: 15,
          borderRadius: 5,
        }}
      />
      <Button title="save project" onPress={addProject} />

      <ScrollView>
        {projects.map((project) => (
          <Pressable key={project.id} onPress={() => navigation.navigate("Project", { project })}>
            <Text>{project.title}</Text>
            <Button
              title="Delete"
              onPress={() =>
                Alert.alert("Delete " + project.title + "?", "", [
                  { text: "Cancel", style: "cancel" },
                  { text: "Delete", style: "destructive", onPress: () => deleteProject(project.id) },
                ])
              }
            />
            <Button
              title="Rename Project"
              onPress={() => {
                setSelectedProject(project);
                setUpdatedtitle(project.title);
                setModalVisible(true);
              }}
            />
          </Pressable>
        ))}
      </ScrollView>
      <Modal visible={modalVisible} onRequestClose={() => setModalVisible(false)} animationType="slide">
        <View
          style={{
            flex: 1,
            justifyContent: "top",
            alignItems: "top",
            paddingTop: 50,
          }}
        >
          <TextInput
            placeholder="New project name"
            value={updatedTitle}
            onChangeText={setUpdatedtitle}
            style={{
              borderWidth: 1,
              borderColor: "gray",
              padding: 10,
              marginBottom: 15,
              borderRadius: 5,
            }}
          />

          <Button title="Save" onPress={() => updateTitle(selectedProject.id)} />

          <Button
            title="Cancel"
            onPress={() => {
              setModalVisible(false);
              setSelectedProject(null);
              setUpdatedtitle("");
            }}
          />
        </View>
      </Modal>
    </View>
  );
}
