import { useAuth } from "../hooks/useAuth";
import { Navigate } from "react-router-dom";
import "./Protected.scss";

const Protected = ({ children }) => {
  const { loading, user } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading-screen">
        <div className="auth-loading-card">
          <div className="auth-loading-logo">Moodify ⚡</div>
          <div className="auth-loading-spinner" />
          <span className="auth-loading-text">Authenticating Session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default Protected;