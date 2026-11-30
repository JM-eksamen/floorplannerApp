import { Text, Pressable } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Home from "./home.js";
import Auth from "./auth.js";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={Home}
          options={({ navigation }) => ({
            headerRight: () => (
              <Pressable onPress={() => navigation.navigate("Login")}>
                <Text>Login</Text>
              </Pressable>
            ),
          })}
        />
        <Stack.Screen name="Login" component={Auth} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
