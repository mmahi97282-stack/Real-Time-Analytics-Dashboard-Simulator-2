import React, { useState } from "react";
import { getApiErrorMessage, signup } from "./api";

function Signup({ goLogin }) {
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "USER"
  });

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);
    setLoading(true);

    try {
      const res = await signup({
        ...form,
        username: form.username.trim()
      });

      if (typeof res.data === "string") {
        setMessage(res.data);
        setIsError(true);
      } else {
        setMessage(res.data.message || "Signup successful. Now login.");
      }
    } catch (err) {
      setIsError(true);
      setMessage(getApiErrorMessage(err, "Signup failed. Check backend."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Signup</h2>

        <form onSubmit={handleSignup}>
          <input name="username" placeholder="Username" value={form.username} onChange={handleChange} required />
          <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />

          <select name="role" value={form.role} onChange={handleChange}>
            <option value="USER">USER</option>
            <option value="MANAGER">MANAGER</option>
            <option value="ADMIN">ADMIN</option>
          </select>

          <button type="submit" disabled={loading}>{loading ? "Creating..." : "Create Account"}</button>
        </form>

        {message && <p className={isError ? "error" : "success"}>{message}</p>}

        <p>
          Already have account?
          <button className="link-btn" onClick={goLogin}> Login here</button>
        </p>
      </div>
    </div>
  );
}

export default Signup;
