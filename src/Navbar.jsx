import React from "react";

function Navbar({ user, onLogout }) {
  return (
    <div className="navbar">
      <h2>Analytics Dashboard</h2>
      <div>
        <span>{user.username} | {user.role}</span>
        <button onClick={onLogout}>Logout</button>
      </div>
    </div>
  );
}

export default Navbar;