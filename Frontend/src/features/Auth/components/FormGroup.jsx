import { useState } from "react";
import "../styles/form.scss";

const FormGroup = ({ label, type = "text", id, placeholder, name, value, onChange, required = true }) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const actualType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className="form-group">
      <label htmlFor={id}>
        <span>{label}</span>
      </label>
      <div className="input-wrapper">
        <input
          value={value}
          onChange={onChange}
          type={actualType}
          id={id}
          placeholder={placeholder}
          name={name}
          required={required}
          autoComplete={id === "password" ? "current-password" : id === "email" ? "email" : "username"}
        />
        {isPassword && (
          <button
            type="button"
            className="toggle-pw-btn"
            onClick={() => setShowPassword(!showPassword)}
            title={showPassword ? "Hide password" : "Show password"}
            tabIndex="-1"
          >
            {showPassword ? "👁️" : "🙈"}
          </button>
        )}
      </div>
    </div>
  );
};

export default FormGroup;

