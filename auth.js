import { useState, useEffect } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "./firebase";

const field = {
  borderWidth: 1,
  borderColor: "#cbd5e1",
  borderRadius: 6,
  padding: 8,
  marginBottom: 8,
};
const button = { backgroundColor: "#e2e8f0", padding: 8, marginBottom: 8 };
const heading = { fontSize: 18, fontWeight: "bold", marginBottom: 8 };
const red = { color: "#b91c1c", marginBottom: 8 };

export async function logout() {
  await signOut(auth);
}

export default function Auth() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => onAuthStateChanged(auth, setUser), []);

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
      if (e.code === "auth/email-already-in-use") {
        setError("This e-mail is already in use");
      } else if (e.code === "auth/weak-password") {
        setError("Password must be at least 6 characters");
      } else if (e.code === "auth/invalid-email") {
        setError("Invalid email");
      } else {
        setError(e.message);
      }
    }
  }

  return (
    <View testID="root">
      <Text testID="who" style={heading}>
        {user ? "Logged in as " + user.email : "Not logged in"}
      </Text>
      <Text testID="error" style={red}>
        {error}
      </Text>
      {user ? (
        <View>
          <Pressable
            role="button"
            style={button}
            testID="logout"
            onPress={logout}
          >
            <Text>Log out</Text>
          </Pressable>
        </View>
      ) : (
        <View>
          <TextInput
            testID="emailfield"
            keyboardType="email-address"
            placeholder="E-mail"
            style={field}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />
          <TextInput
            testID="passwordfield"
            placeholder="Password"
            style={field}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <Pressable
            role="button"
            style={button}
            testID="login"
            onPress={login}
          >
            <Text>Log in</Text>
          </Pressable>
          <Pressable
            role="button"
            style={button}
            testID="signup"
            onPress={signUp}
          >
            <Text>Sign up</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
