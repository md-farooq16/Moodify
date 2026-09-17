import FormGroup from "../components/FormGroup";
import "../styles/form.scss";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";

const Register = () => {
  const { loading, handleRegister } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    try {
      await handleRegister({ username, email, password });
      navigate("/");
    } catch (err) {
      const message = err.response?.data?.message || (err.message.includes("Network") ? "Server offline. Retrying..." : "Registration failed. Please check details or sign in.");
      if (message === "User already exists" || message.includes("already exists")) {
        setErrorMsg("An account with this email already exists! Please click 'Sign in here' below.");
      } else {
        setErrorMsg(message);
      }
    }
  }

  return (
    <div className="lr-page">
      <div className="form-container">
        <div className="brand-header">
          <div className="brand-badge">⚡ JOIN THE EXPERIENCE</div>
          <h1>Moodify</h1>
          <p>Create your account to unlock AI facial emotion music curation</p>
        </div>

        {errorMsg && <div className="form-error">{errorMsg}</div>}

        <form onSubmit={handleSubmit}>
          <FormGroup
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            label="Username"
            type="text"
            id="username"
            placeholder="johndoe"
            name="username"
          />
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
                <span>Creating Account...</span>
              </>
            ) : (
              <span>Register Account</span>
            )}
          </button>
        </form>

        <p className="redirect">
          Already have an account? <Link to="/login">Sign in here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;