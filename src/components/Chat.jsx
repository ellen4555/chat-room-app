import { useEffect, useState, useRef } from "react";
import { db, auth } from "../firebase";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { signOut } from "firebase/auth";

function Chat() {
  const bottomRef = useRef(null);

  const [rooms, setRooms] = useState([
    "general",
    "coding",
    "gaming",
    "movies",
  ]);

  const [newRoom, setNewRoom] = useState("");
  const [room, setRoom] = useState("general");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  // Listen for messages
  useEffect(() => {
    const q = query(
      collection(db, "messages"),
      where("room", "==", room)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map((doc) => doc.data()));
    });

    return () => unsubscribe();
  }, [room]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Create a new room
  const createRoom = () => {
    const roomName = newRoom.trim().toLowerCase();

    if (!roomName) return;

    if (rooms.includes(roomName)) {
      alert("Room already exists!");
      return;
    }

    setRooms([...rooms, roomName]);
    setNewRoom("");
  };

  // Send message
  const sendMessage = async () => {
    if (!text.trim()) return;

    await addDoc(collection(db, "messages"), {
      text,
      room,
      username: auth.currentUser.displayName,
      photoURL: auth.currentUser.photoURL,
      createdAt: serverTimestamp(),
    });

    setText("");
  };
  const clearMessages = async () => {
  const confirmDelete = window.confirm(
    `Delete all messages in "${room}"?`
  );

  if (!confirmDelete) return;

  const q = query(
    collection(db, "messages"),
    where("room", "==", room)
  );

  const snapshot = await getDocs(q);

  for (const message of snapshot.docs) {
    await deleteDoc(doc(db, "messages", message.id));
  }

  alert(`All messages in ${room} have been deleted.`);
};

  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <div style={styles.sidebar}>

        {/* User Profile */}
        <div style={styles.profile}>
          <img
            src={auth.currentUser.photoURL}
            alt="Profile"
            style={styles.profilePic}
          />

          <div>
            <h4 style={{ margin: 0 }}>
              {auth.currentUser.displayName}
            </h4>

            <p
              style={{
                margin: "5px 0",
                fontSize: "12px",
                color: "#ccc",
              }}
            >
              {auth.currentUser.email}
            </p>
          </div>
        </div>

        <h2>Rooms</h2>

        {/* Create Room */}
        <div style={styles.createRoom}>
          <input
            type="text"
            placeholder="Create room..."
            value={newRoom}
            onChange={(e) => setNewRoom(e.target.value)}
            style={styles.roomInput}
          />

          <button
            onClick={createRoom}
            style={styles.createBtn}
          >
            +
          </button>
        </div>

        {/* Room List */}
        {rooms.map((r) => (
          <div
            key={r}
            onClick={() => setRoom(r)}
            style={{
              ...styles.room,
              background:
                room === r
                  ? "#22c55e"
                  : "#2c2c2c",
            }}
          >
            {r}
          </div>
        ))}

        <button
          style={styles.logout}
          onClick={() => signOut(auth)}
        >
          Logout
        </button>
      </div>

      {/* Chat Area */}
      <div style={styles.chat}>
        <h2>
          💬 {room.charAt(0).toUpperCase() + room.slice(1)} Chat
        </h2>
        <div style={{ marginBottom: "15px" }}>
  <button
    onClick={clearMessages}
    style={styles.clearBtn}
  >
    🗑️ Clear Chat
  </button>
</div>

        <div style={styles.messages}>          {messages.length === 0 ? (
            <p
              style={{
                textAlign: "center",
                color: "#aaa",
                marginTop: "30px",
              }}
            >
              No messages yet. Start the conversation! 👋
            </p>
          ) : (
            messages.map((msg, i) => {
              const isMe =
                msg.username === auth.currentUser.displayName;

              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent: isMe
                      ? "flex-end"
                      : "flex-start",
                    marginBottom: "15px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: isMe
                        ? "row-reverse"
                        : "row",
                      gap: "10px",
                      alignItems: "flex-start",
                      maxWidth: "70%",
                    }}
                  >
                    <img
                      src={
                        msg.photoURL ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          msg.username
                        )}&background=22c55e&color=fff`
                      }
                      alt={msg.username}
                      style={styles.avatar}
                    />

                    <div
                      style={{
                        background: isMe
                          ? "#22c55e"
                          : "#2c2c2c",
                        padding: "10px 15px",
                        borderRadius: "15px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "12px",
                          opacity: 0.7,
                          marginBottom: "5px",
                        }}
                      >
                        {msg.username}
                      </div>

                      <div>{msg.text}</div>

                      <div
                        style={{
                          fontSize: "10px",
                          opacity: 0.6,
                          marginTop: "5px",
                        }}
                      >
                        {msg.createdAt?.toDate
                          ? msg.createdAt
                              .toDate()
                              .toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                          : ""}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}

          <div ref={bottomRef}></div>
        </div>

        <div style={styles.inputBox}>
          <input
            type="text"
            placeholder="Type a message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                sendMessage();
              }
            }}
            style={styles.input}
          />

          <button
            onClick={sendMessage}
            style={styles.send}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    height: "100vh",
    background: "#111827",
    color: "white",
  },

  sidebar: {
    width: "250px",
    background: "#1f2937",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
  },

  profile: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "20px",
    paddingBottom: "15px",
    borderBottom: "1px solid #444",
  },

  profilePic: {
    width: "55px",
    height: "55px",
    borderRadius: "50%",
    objectFit: "cover",
  },

  createRoom: {
    display: "flex",
    gap: "8px",
    marginBottom: "15px",
  },

  roomInput: {
    flex: 1,
    padding: "10px",
    borderRadius: "6px",
    border: "none",
    outline: "none",
  },

  createBtn: {
    width: "40px",
    border: "none",
    borderRadius: "6px",
    background: "#22c55e",
    color: "white",
    cursor: "pointer",
    fontSize: "20px",
  },

  room: {
    padding: "12px",
    borderRadius: "8px",
    cursor: "pointer",
    marginBottom: "10px",
    transition: "0.3s",
  },

  logout: {
    marginTop: "auto",
    padding: "12px",
    background: "#ef4444",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },

  chat: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    padding: "20px",
  },

  messages: {
    flex: 1,
    overflowY: "auto",
    paddingRight: "10px",
  },

  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    objectFit: "cover",
  },

  inputBox: {
    display: "flex",
    marginTop: "15px",
  },

  input: {
    flex: 1,
    padding: "12px",
    border: "none",
    borderRadius: "8px 0 0 8px",
    fontSize: "16px",
  },

  send: {
    padding: "12px 20px",
    border: "none",
    background: "#22c55e",
    color: "white",
    borderRadius: "0 8px 8px 0",
    cursor: "pointer",
    fontSize: "16px",
  },
  clearBtn: {
  background: "#dc2626",
  color: "white",
  border: "none",
  padding: "10px 16px",
  borderRadius: "8px",
  cursor: "pointer",
  marginBottom: "10px",
},
};

export default Chat;