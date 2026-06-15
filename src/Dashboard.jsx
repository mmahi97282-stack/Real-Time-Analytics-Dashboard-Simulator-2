import React, { useCallback, useEffect, useState } from "react";
import Navbar from "./Navbar";
import {
  getMetrics,
  addMetric,
  deleteMetric,
  filterByType,
  getUsers,
  updateUser,
  deleteUser
} from "./api";

const toList = (data) => (Array.isArray(data) ? data : []);

const getApiErrorMessage = (err, fallback) => {
  const detail = err.response?.data?.detail ?? err.response?.data;

  if (typeof detail === "string") {
    return detail;
  }

  if (detail?.message) {
    return detail.message;
  }

  return fallback;
};

function Dashboard({ user, onLogout }) {
  const [metrics, setMetrics] = useState([]);
  const [users, setUsers] = useState([]);
  const [editingUserId, setEditingUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState("");

  const [metricForm, setMetricForm] = useState({
    metricName: "",
    metricType: "",
    metricValue: "",
    status: "",
    summary: "",
    createdOn: ""
  });

  const [userForm, setUserForm] = useState({
    username: "",
    password: "",
    role: "USER"
  });

  const isAdmin = user.role === "ADMIN";
  const canAddMetric = user.role === "MANAGER" || user.role === "ADMIN";
  const canDeleteMetric = user.role === "ADMIN";

  const loadMetrics = useCallback(async () => {
    const res = await getMetrics();
    setMetrics(toList(res.data));
  }, []);

  const loadUsers = useCallback(async () => {
    if (isAdmin) {
      const res = await getUsers();
      setUsers(toList(res.data));
    } else {
      setUsers([]);
    }
  }, [isAdmin]);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setDataError("");

      try {
        await Promise.all([loadMetrics(), loadUsers()]);
      } catch (err) {
        setDataError(
          getApiErrorMessage(
            err,
            "Unable to load dashboard data. Make sure FastAPI, Spring Boot, and MongoDB are running."
          )
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [loadMetrics, loadUsers]);

  const handleMetricChange = (e) => {
    setMetricForm({ ...metricForm, [e.target.name]: e.target.value });
  };

  const handleAddMetric = async (e) => {
    e.preventDefault();

    try {
      setDataError("");
      await addMetric({
        ...metricForm,
        metricValue: Number(metricForm.metricValue)
      });

      setMetricForm({
        metricName: "",
        metricType: "",
        metricValue: "",
        status: "",
        summary: "",
        createdOn: ""
      });

      await loadMetrics();
    } catch (err) {
      setDataError(getApiErrorMessage(err, "Unable to add analytics data."));
    }
  };

  const handleDeleteMetric = async (id) => {
    try {
      setDataError("");
      await deleteMetric(id);
      await loadMetrics();
    } catch (err) {
      setDataError(getApiErrorMessage(err, "Unable to delete analytics data."));
    }
  };

  const handleFilter = async (type) => {
    try {
      setDataError("");

      if (type === "ALL") {
        await loadMetrics();
      } else {
        const res = await filterByType(type);
        setMetrics(toList(res.data));
      }
    } catch (err) {
      setDataError(getApiErrorMessage(err, "Unable to filter analytics data."));
    }
  };

  const startEditUser = (u) => {
    setEditingUserId(u.id);
    setUserForm({
      username: u.username,
      password: u.password,
      role: u.role
    });
  };

  const handleUserChange = (e) => {
    setUserForm({ ...userForm, [e.target.name]: e.target.value });
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();

    try {
      setDataError("");
      await updateUser(editingUserId, userForm);

      setEditingUserId(null);
      setUserForm({
        username: "",
        password: "",
        role: "USER"
      });

      await loadUsers();
    } catch (err) {
      setDataError(getApiErrorMessage(err, "Unable to update user."));
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      setDataError("");
      await deleteUser(id);
      await loadUsers();
    } catch (err) {
      setDataError(getApiErrorMessage(err, "Unable to delete user."));
    }
  };

  return (
    <>
      <Navbar user={user} onLogout={onLogout} />

      <div className="container">
        <div className="role-box">
          {user.role === "USER" && (
            <p>USER: View and filter analytics dashboard data.</p>
          )}

          {user.role === "MANAGER" && (
            <p>MANAGER: View, filter, and add analytics data.</p>
          )}

          {user.role === "ADMIN" && (
            <p>ADMIN: Manage analytics data and user accounts.</p>
          )}
        </div>

        <div className="cards">
          <div className="card">
            <h3>{metrics.length}</h3>
            <p>Total Analytics</p>
          </div>

          <div className="card">
            <h3>{user.role}</h3>
            <p>Your Access Role</p>
          </div>

          <div className="card">
            <h3>{metrics.filter((m) => m.status === "CRITICAL").length}</h3>
            <p>Critical Reports</p>
          </div>

          <div className="card">
            <h3>{metrics.filter((m) => m.metricType === "SERVER").length}</h3>
            <p>Server Reports</p>
          </div>
        </div>

        <div className="filters">
          <button onClick={() => handleFilter("ALL")}>All</button>
          <button onClick={() => handleFilter("SERVER")}>Server</button>
          <button onClick={() => handleFilter("MEMORY")}>Memory</button>
          <button onClick={() => handleFilter("ERROR")}>Errors</button>
          <button onClick={() => handleFilter("USERS")}>Users</button>
        </div>

        {loading && <p className="status-message">Loading dashboard data...</p>}
        {dataError && <p className="error status-message">{dataError}</p>}

        {canAddMetric && (
          <form onSubmit={handleAddMetric} className="form">
            <h3>Add Analytics Data</h3>

            <input
              name="metricName"
              placeholder="Analytics Name"
              value={metricForm.metricName}
              onChange={handleMetricChange}
              required
            />

            <select
              name="metricType"
              value={metricForm.metricType}
              onChange={handleMetricChange}
              required
            >
              <option value="">Select Type</option>
              <option value="SERVER">Server Load</option>
              <option value="MEMORY">App Memory</option>
              <option value="ERROR">System Errors</option>
              <option value="USERS">Online Users</option>
            </select>

            <input
              name="metricValue"
              placeholder="Current Value"
              value={metricForm.metricValue}
              onChange={handleMetricChange}
              required
            />

            <select
              name="status"
              value={metricForm.status}
              onChange={handleMetricChange}
              required
            >
              <option value="">Select Report Status</option>
              <option value="NORMAL">Normal</option>
              <option value="WARNING">Warning</option>
              <option value="CRITICAL">Critical</option>
            </select>

            <input
              name="summary"
              placeholder="Summary"
              value={metricForm.summary}
              onChange={handleMetricChange}
              required
            />

            <input
              type="date"
              name="createdOn"
              value={metricForm.createdOn}
              onChange={handleMetricChange}
              required
            />

            <button type="submit">Add Analytics Data</button>
          </form>
        )}

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Analytic Name</th>
              <th>Type</th>
              <th>Value</th>
              <th>Status</th>
              <th>Summary</th>
              <th>Date</th>
              {canDeleteMetric && <th>Action</th>}
            </tr>
          </thead>

          <tbody>
            {!loading && metrics.length === 0 && (
              <tr>
                <td colSpan={canDeleteMetric ? 8 : 7}>No analytics data to display.</td>
              </tr>
            )}

            {metrics.map((m) => (
              <tr key={m.id}>
                <td>{m.id}</td>
                <td>{m.metricName}</td>
                <td>{m.metricType}</td>
                <td>{m.metricValue}</td>
                <td>{m.status}</td>
                <td>{m.summary}</td>
                <td>{m.createdOn}</td>

                {canDeleteMetric && (
                  <td>
                    <button
                      className="delete"
                      onClick={() => handleDeleteMetric(m.id)}
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        {isAdmin && (
          <div className="admin-panel">
            <h3>Admin User Management</h3>

            {editingUserId && (
              <form onSubmit={handleUpdateUser} className="form">
                <h4>Update User</h4>

                <input
                  name="username"
                  placeholder="Username"
                  value={userForm.username}
                  onChange={handleUserChange}
                  required
                />

                <input
                  name="password"
                  placeholder="Password"
                  value={userForm.password}
                  onChange={handleUserChange}
                  required
                />

                <select
                  name="role"
                  value={userForm.role}
                  onChange={handleUserChange}
                >
                  <option value="USER">USER</option>
                  <option value="MANAGER">MANAGER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>

                <button type="submit">Update User</button>
                <button type="button" onClick={() => setEditingUserId(null)}>
                  Cancel
                </button>
              </form>
            )}

            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Password</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.length === 0 && (
                  <tr>
                    <td colSpan="5">No users to display.</td>
                  </tr>
                )}

                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.username}</td>
                    <td>{u.password}</td>
                    <td>{u.role}</td>
                    <td>
                      <button onClick={() => startEditUser(u)}>Edit</button>
                      <button
                        className="delete"
                        onClick={() => handleDeleteUser(u.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

export default Dashboard;
