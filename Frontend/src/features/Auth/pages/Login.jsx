import "../styles/form.scss";
import FormGroup from "../components/FormGroup";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useState } from "react";

const Login = () => {
  const { loading, handleLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    try {
      await handleLogin({ email, password });
      navigate("/");
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Invalid credentials. Please try again.");
    }
  }

  return (
    <main className="lr-page">
      <div className="form-container">
        <div className="brand-header">
          <div className="brand-badge">✨ AI MUSIC PLATFORM</div>
          <h1>Moodify ⚡</h1>
          <p>Sign in to discover music powered by your facial emotions</p>
        </div>

        {errorMsg && <div className="form-error">{errorMsg}</div>}

        <form onSubmit={handleSubmit}>
          <FormGroup
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            label="Email Address"
            type="email"
            id="email"
            placeholder="name@example.com"
            name="email"
          />
          <FormGroup
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            label="Password"
            type="password"
            id="password"
            placeholder="••••••••"
            name="password"
          />
          <button className="button" type="submit" disabled={loading}>
            {loading ? "Authenticating..." : "Sign In to Moodify"}
          </button>
        </form>

        <p className="redirect">
          Don't have an account? <Link to="/register">Create one here</Link>
        </p>
      </div>
    </main>
  );
};

export default Login;
