import { useState, useEffect } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../firebase.js";
import styles from "../styling/styles.js";

export async function logout() {
  await signOut(auth);
}

export default function Auth({ navigation }) {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (user) {
      navigation.goBack();
    }
  }, [user, navigation]);

  async function login() {
    setError("");

    if (!email || !password) {
      return setError("Fill in both fields");
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (e) {
      if (e.code === "auth/too-many-requests") {
        setError("Too many attempts, try again later");
      } else {
        setError("Wrong e-mail or password");
      }
    }
  }

  async function signUp() {
    setError("");

    if (!email || !password) {
      return setError("Fill in both fields");
    }

    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (e) {
      if (e.code === "auth/email-already-in-use") setError("This e-mail is already in use");
    }
  }

  return (
    <View style={[styles.screen, styles.padded]}>
      <Text style={styles.error}>
        {error}
      </Text>
      {!user && (
        <View style={styles.card}>
          <TextInput
            keyboardType="email-address"
            placeholder="E-mail"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />
          <TextInput
            placeholder="Password"
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <Pressable role="button" style={[styles.button, styles.primaryButton]} onPress={login}>
            <Text style={styles.buttonText}>Log in</Text>
          </Pressable>
          <Pressable role="button" style={[styles.button, styles.secondaryButton]} onPress={signUp}>
            <Text style={styles.secondaryButtonText}>Sign up</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
