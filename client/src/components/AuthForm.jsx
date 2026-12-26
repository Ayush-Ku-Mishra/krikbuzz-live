import { useState } from "react";
import { api } from "../api";
import { getGoogleIdToken } from "../firebase";
import { useAuth } from "../context/AuthContext";

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
);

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
    <form className="card space-y-3" onSubmit={handleSubmit}>
      <h2 className="text-2xl font-bold">{isSignup ? "Sign up" : "Log in"}</h2>
      {isSignup && (
        <label className="block">
          Name <input className="field" name="name" required />
        </label>
      )}
      <label className="block">
        Email <input className="field" name="email" type="email" required />
      </label>
      <label className="block">
        Password{" "}
        <input
          className="field"
          name="password"
          type="password"
          minLength={6}
          required
        />
      </label>
      {error && (
        <p role="alert" className="text-red-300">
          {error}
        </p>
      )}
      <button className="btn w-full" disabled={busy}>
        {busy ? "Please wait..." : isSignup ? "Sign up" : "Log in"}
      </button>
      <button
        type="button"
        className="btn flex w-full items-center justify-center gap-2 bg-white/10"
        onClick={google}
        disabled={busy}
      >
        <GoogleIcon /> Continue with Google
      </button>
      <button
        type="button"
        className="w-full cursor-pointer text-accent"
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
