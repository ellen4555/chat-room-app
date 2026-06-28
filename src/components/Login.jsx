import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../firebase";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      console.log(result.user);
      navigate("/chat");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.box}>
        <h1>💬 Chat Room App</h1>
        <p>Login to continue</p>

        <button onClick={handleLogin} style={styles.button}>
          Sign in with Google
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#121212",
    color: "white",
  },
  box: {
    textAlign: "center",
    padding: "40px",
    background: "#1e1e1e",
    borderRadius: "12px",
  },
  button: {
    marginTop: "20px",
    padding: "10px 20px",
    cursor: "pointer",
    border: "none",
    borderRadius: "6px",
    background: "#4caf50",
    color: "white",
    fontSize: "16px",
  },
};

export default Login;