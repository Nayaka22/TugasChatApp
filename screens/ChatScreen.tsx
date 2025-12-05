import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
} from "../firebase";
import { messagesCollection, auth } from "../firebase";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { launchImageLibrary } from "react-native-image-picker";

type MessageType = {
  id: string;
  text: string;
  user: string;
  createdAt: { seconds: number; nanoseconds: number } | null;
  imageUrl?: string;
  imageBase64?: string;
};

type Props = NativeStackScreenProps<RootStackParamList, "Chat">;

export default function ChatScreen({ route, navigation }: Props) {
  const [name, setName] = useState<string>(
    route.params?.name || auth.currentUser?.displayName || auth.currentUser?.email?.split("@")[0] || ""
  );
  const [message, setMessage] = useState<string>("");
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    (async () => {
      if (!name) {
        const stored = await AsyncStorage.getItem("APP_NAME");
        if (stored) setName(stored);
        else if (!auth.currentUser?.displayName && auth.currentUser?.email) {
          setName(auth.currentUser.email.split("@")[0]);
        } else if (auth.currentUser?.displayName) {
          setName(auth.currentUser.displayName);
        }
      }
    })();
    navigation.setOptions({
      title: "Global Room",
      headerRight: () => (
        <Button
          title="Keluar"
          onPress={async () => {
            try {
              const { signOut } = await import("../firebase");
              await signOut(auth);
            } catch {}
            navigation.reset({ index: 0, routes: [{ name: "Login" }] });
          }}
        />
      ),
    });
    (async () => {
      const cached = await AsyncStorage.getItem("CHAT_GLOBAL_CACHE");
      if (cached) {
        try {
          setMessages(JSON.parse(cached));
        } catch {}
      }
    })();

    const q = query(messagesCollection, orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, async (snapshot) => {
      const list: MessageType[] = [];
      snapshot.forEach((doc) => {
        list.push({
          id: doc.id,
          ...(doc.data() as Omit<MessageType, "id">),
        });
      });
      setMessages(list);
      try {
        await AsyncStorage.setItem("CHAT_GLOBAL_CACHE", JSON.stringify(list));
      } catch {}
    });

    return () => unsub();
  }, [navigation, name]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    await addDoc(messagesCollection, {
      text: message,
      user: name,
      uid: auth.currentUser?.uid ?? null,
      createdAt: serverTimestamp(),
    });

    setMessage("");
  };

  const pickAndUploadImage = async () => {
    const res = await launchImageLibrary({ mediaType: "photo", selectionLimit: 1, includeBase64: true });
    const asset = res.assets && res.assets[0];
    if (!asset || !asset.base64) return;
    setUploading(true);
    try {
      await addDoc(messagesCollection, {
        text: "",
        user: name,
        imageBase64: asset.base64,
        uid: auth.currentUser?.uid ?? null,
        createdAt: serverTimestamp(),
      });
    } finally {
      setUploading(false);
    }
  };

  const renderItem = ({ item }: { item: MessageType }) => (
    <View
      style={[
        styles.msgBox,
        item.user === name ? styles.myMsg : styles.otherMsg,
      ]}
    >
      <Text style={styles.sender}>{item.user}</Text>
      {item.imageUrl || item.imageBase64 ? (
        <Image
          source={{ uri: item.imageUrl || `data:image/jpeg;base64,${item.imageBase64}` }}
          style={styles.image}
        />
      ) : (
        <Text>{item.text}</Text>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Ketik pesan..."
          value={message}
          onChangeText={setMessage}
        />
        <Button title="Kirim" onPress={sendMessage} />
        <View style={styles.spacer} />
        <Button title={uploading ? "Mengunggah..." : "Upload Gambar"} onPress={pickAndUploadImage} disabled={uploading} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 10,
  },
  msgBox: {
    padding: 10,
    marginVertical: 6,
    borderRadius: 6,
    maxWidth: "80%",
  },
  myMsg: {
    backgroundColor: "#d1f0ff",
    alignSelf: "flex-end",
  },
  otherMsg: {
    backgroundColor: "#eee",
    alignSelf: "flex-start",
  },
  sender: {
    fontWeight: "bold",
    marginBottom: 2,
    fontSize: 12,
  },
  inputRow: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ccc",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    marginRight: 10,
    padding: 8,
    borderRadius: 6,
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 8,
  },
  spacer: {
    width: 8,
  },
});
