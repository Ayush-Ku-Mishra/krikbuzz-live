import { useAuth } from "./context/AuthContext";
import AuthForm from "./components/AuthForm";
import AccountBar from "./components/AccountBar";

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;

  return (
    <main>
      <h1>Krikbuzz Live</h1>
      {user ? <AccountBar /> : <AuthForm />}
    </main>
  );
}
