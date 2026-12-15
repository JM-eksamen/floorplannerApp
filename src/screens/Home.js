import { useState, useEffect } from "react";
import { View, ScrollView, Text, TextInput, Pressable, Modal, Keyboard, Alert } from "react-native";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase.js";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { logout } from "./Auth.js";
import styles from "../styling/styles.js";
import useProjects from "../hooks/useProjects.js";

export default function Home({ navigation }) {
  const [user, setUser] = useState(null);
  const { projects, addProject, updateProjectTitle, deleteProject } = useProjects(user);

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

  async function saveProject() {
    Keyboard.dismiss();
    if (!title.trim()) return;

    await addProject(title);
    setTitle("");
  }

  async function updateTitle(projectId) {
    if (!updatedTitle.trim()) return;

    await updateProjectTitle(projectId, updatedTitle);

    setUpdatedtitle("");
    setModalVisible(false);
    setSelectedProject(null);
  }

  function confirmDelete(project) {
    Alert.alert("Delete " + project.title + "?", "", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteProject(project.id) },
    ]);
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
          <Pressable style={[styles.button, styles.primaryButton]} onPress={saveProject}>
            <Text style={styles.buttonText}>Save project</Text>
          </Pressable>
        </>
      ) : (
        <Text style={styles.loggedOut}>Log in to create and save projects</Text>
      )}

      <ScrollView>
        {projects.map((project) => (
          <ReanimatedSwipeable
            key={project.id}
            renderRightActions={() => (
              <Pressable style={styles.swipeDelete} onPress={() => confirmDelete(project)}>
                <Text style={styles.swipeDeleteText}>Delete</Text>
              </Pressable>
            )}
          >
            <Pressable style={[styles.card, styles.row]} onPress={() => navigation.navigate("Project", { project })}>
              <Text style={[styles.title, styles.half]}>{project.title}</Text>
              <Pressable
                style={[styles.button, styles.secondaryButton, styles.smallButton]}
                onPress={() => {
                  setSelectedProject(project);
                  setUpdatedtitle(project.title);
                  setModalVisible(true);
                }}
              >
                <Text style={[styles.buttonText, styles.secondaryButtonText]}>Rename</Text>
              </Pressable>
            </Pressable>
          </ReanimatedSwipeable>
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
