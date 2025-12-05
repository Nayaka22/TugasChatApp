import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

export type RootStackParamList = {
  Login: undefined;
  Chat: { name: string };
};

import LoginScreen from "./screens/LoginScreen";
import ChatScreen from "./screens/ChatScreen";

import { auth, onAuthStateChanged } from "./firebase";
import { User } from "firebase/auth";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setReady(true);
    });
    return () => unsub();
  }, []);

  return (
    <NavigationContainer>
      {ready && user ? (
        <Stack.Navigator initialRouteName="Chat">
          <Stack.Screen name="Chat" component={ChatScreen} />
        </Stack.Navigator>
      ) : ready ? (
        <Stack.Navigator initialRouteName="Login">
          <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
      ) : null}
    </NavigationContainer>
  );
}
