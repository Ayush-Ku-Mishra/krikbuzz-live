import { useState } from "react";
import { api } from "../api";
import { getGoogleIdToken } from "../firebase";
import { useAuth } from "../context/AuthContext";

export default function AuthForm() {
  const { saveLogin } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(action) {
    setError("");
    setBusy(true);

    try {
      saveLogin(await action());
    } catch (e) {
      if (e.code === "auth/popup-closed-by-user")
        setError("Google sign-in was cancelled");
      else if (e instanceof TypeError)
        setError("Can't reach the server. Check your connection.");
      else setError(e.message);

      setBusy(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.target));
    run(() => api(isSignup ? "/auth/signup" : "/auth/login", fields));
  }

  const google = () =>
    run(async () => api("/auth/google", { idToken: await getGoogleIdToken() }));

  return (
    <form onSubmit={handleSubmit}>
      <h2>{isSignup ? "Sign up" : "Log in"}</h2>

      {isSignup && (
        <label>
          Name <input name="name" required />
        </label>
      )}

      <label>
        Email <input name="email" type="email" required />
      </label>

      <label>
        Password{" "}
        <input name="password" type="password" minLength={6} required />
      </label>

      {error && <p role="alert">{error}</p>}

      <button disabled={busy}>
        {busy ? "Please wait..." : isSignup ? "Sign up" : "Log in"}
      </button>

      <button type="button" onClick={google} disabled={busy}>
        Continue with Google
      </button>

      <button
        type="button"
        onClick={() => {
          setIsSignup(!isSignup);
          setError("");
        }}
      >
        {isSignup ? "Have an account? Log in" : "New here? Sign up"}
      </button>
    </form>
  );
}
