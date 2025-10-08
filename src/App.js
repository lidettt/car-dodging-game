import { useEffect, useState } from "react";
import Game from "../src/components/Game";
import SignIn from "./SignIn";
import SignUp from "./SignUp";
import "./App.css";
import { auth } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";

function App() {
  const [user, setUser] = useState(null);
  const [showSignIn, setShowSignIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);

  // 👂 Listen to Firebase auth changes (login/logout)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      console.log("Firebase Auth state changed:", currentUser); // debug
      setUser(currentUser);
      setLoading(false); // we're done loading
    });

    return () => unsubscribe(); // cleanup
  }, []);

  // ⏳ Don't render anything until Firebase tells us the auth status
  if (loading) return <p>Loading...</p>;

  return (
    <div className="App">
      {/* 👤 Not logged in: show SignUp or SignIn */}
      {!user && (
        <>
          {showSignIn ? (
            <>
              <SignIn />
              <p>
                Don't have an account?{" "}
                <button onClick={() => setShowSignIn(false)}>Sign Up</button>
              </p>
            </>
          ) : (
            <>
              <SignUp />
              <p>
                Already have an account?{" "}
                <button onClick={() => setShowSignIn(true)}>Sign In</button>
              </p>
            </>
          )}
        </>
      )}

      {/* 🙌 Logged in but hasn't started game yet: show welcome screen */}
      {user && !gameStarted && (
        <div className="overlay">
          <h2>Welcome, {user.email}!</h2>
          <button onClick={() => setGameStarted(true)}>Start Game</button>
          <br />
          <button onClick={() => signOut(auth)}>Log Out</button>
        </div>
      )}

      {/* 🎮 Game started: show game and logout */}
      {user && gameStarted && <Game />}
    </div>
  );
}

export default App;
