import { useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function AccountBar() {
  const { user, logout } = useAuth();
  const [message, setMessage] = useState("");

  async function bowl() {
    try {
      const { ball } = await api("/matches/demo/simulate", {});
      setMessage(`Bowled ball #${ball.seq}`);
    } catch (e) {
      setMessage(e.message);
    }
  }

  return (
    <section>
      <p>
        {user.name} ({user.role})
      </p>
      {user.role === "admin" && <button onClick={bowl}>Bowl a ball</button>}
      <button onClick={logout}>Log out</button>
      <p role="status">{message}</p>
    </section>
  );
}
