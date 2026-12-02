import { useState, useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase.js';
import { logout } from './auth.js';

export default function Home({navigation}) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
  navigation.setOptions({
    headerRight: () => (
      user ? (
        <Pressable onPress={async () => { await logout(), navigation.navigate("Login") }}>
          <Text>Logout</Text>
        </Pressable>
      ) : (
        <Pressable onPress={() => navigation.navigate("Login")}>
          <Text>Login</Text>
        </Pressable>
      )
    ),
  });
}, [user, navigation]);

  return (
    <View>
      <Text>
        projects
      </Text>
    </View>
  );
}