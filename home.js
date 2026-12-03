import { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  Text,
  TextInput,
  Pressable,
  Button,
} from "react-native";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "./firebase.js";
import { logout } from "./auth.js";

export default function Home({ navigation }) {
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState("");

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
    const q = query(
      collection(db, "projects"),
      where("ownerId", "==", user.uid),
    );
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
    if (!title.trim()) return;

    await addDoc(collection(db, "projects"), {
      title: title,
      ownerId: user.uid,
    });
    setTitle("");
  }

  return (
    <View>
      <TextInput
        placeholder="Name your project"
        placeholderTextColor="gray"
        value={title}
        onChangeText={setTitle}
      />
      <Button title="save project" onPress={addProject} />

      <ScrollView>
        {projects.map((project) => (
          <Pressable key={project.id}
            onPress={() => navigation.navigate("Project", { project })}>
            <Text>{project.title}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
