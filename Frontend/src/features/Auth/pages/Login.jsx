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
    e?.preventDefault?.();
    setErrorMsg("");
    try {
      await handleLogin({ email, password });
      navigate("/");
    } catch (err) {
      setErrorMsg(err.response?.data?.message || (err.message.includes("Network") ? "Server unreachable. Retrying..." : "Invalid credentials. Please try again."));
    }
  }

  const handleQuickDemo = async () => {
    setEmail("121sardar8123@gmail.com");
    setPassword("123456");
    setErrorMsg("");
    try {
      await handleLogin({ email: "121sardar8123@gmail.com", password: "123456" });
      navigate("/");
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Demo login failed. Please try manual entry.");
    }
  };

  return (
    <main className="lr-page">
      <div className="form-container">
        <div className="brand-header">
          <div className="brand-badge">⚡ AI MUSIC STUDIO</div>
          <h1>Moodify</h1>
          <p>Sign in to discover music powered by your facial emotions</p>
        </div>

        {errorMsg && <div className="form-error">{errorMsg}</div>}

        <button 
          type="button" 
          className="quick-demo-btn"
          onClick={handleQuickDemo}
          disabled={loading}
          title="Sign in with demo credentials instantly"
        >
          <span>⚡</span>
          <span>1-Click Demo Login (Farooqui)</span>
        </button>

        <div className="form-divider">
          <span>or continue with email</span>
        </div>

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
            {loading ? (
              <>
                <span className="btn-spinner" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Sign In to Moodify</span>
            )}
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

