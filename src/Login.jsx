import React, { useState } from "react";
import { getApiErrorMessage, signin } from "./api";

function Login({ onLogin, goSignup }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await signin({
        username: form.username.trim(),
        password: form.password
      });

      if (typeof res.data === "string") {
        setError(res.data + ". Please signup if you don't have an account.");
        return;
      }

      const loginUser = {
        id: res.data.id,
        username: res.data.username,
        role: res.data.role,
        token: res.data.token
      };

      onLogin(loginUser);
    } catch (err) {
      setError(getApiErrorMessage(err, "Login failed. Check Spring Boot and FastAPI."));
    } finally {
      setLoading(false);
    }
  };

  return React.createElement(
    "div",
    { className: "auth-page" },
    React.createElement(
      "div",
      { className: "auth-card" },
      React.createElement("h2", null, "Login"),
      React.createElement("h3", null, "Real-Time Analytics Dashboard"),
      React.createElement(
        "form",
        { onSubmit: handleSubmit },
        React.createElement("input", {
          type: "text",
          name: "username",
          placeholder: "Username",
          value: form.username,
          onChange: handleChange,
          required: true
        }),
        React.createElement("input", {
          type: "password",
          name: "password",
          placeholder: "Password",
          value: form.password,
          onChange: handleChange,
          required: true
        }),
        React.createElement(
          "button",
          { type: "submit", disabled: loading },
          loading ? "Logging in..." : "Login"
        )
      ),
      error && React.createElement("p", { className: "error" }, error),
      React.createElement(
        "p",
        null,
        "No account?",
        React.createElement(
          "button",
          { type: "button", className: "link-btn", onClick: goSignup },
          " Signup here"
        )
      )
    )
  );
}

export default Login;
