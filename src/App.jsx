import React, { useState } from "react";
import Login from "./Login";
import Signup from "./Signup";
import Dashboard from "./Dashboard";
import "./App.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [showSignup, setShowSignup] = useState(false);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (user) {
    return React.createElement(Dashboard, { user, onLogout: handleLogout });
  }

  return showSignup
    ? React.createElement(Signup, { goLogin: () => setShowSignup(false) })
    : React.createElement(Login, { onLogin: handleLogin, goSignup: () => setShowSignup(true) });
}