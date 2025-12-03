import React from "react";
import AdminScheduleForm from "./components/AdminScheduleForm";
import AdminDashboard from "./components/AdminDashboard";
import UserDashboard from "./components/UserDashboard";
import Navbar from "./components/Navbar";
import "./App.css";

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const role = params.get("role");
  const userId = params.get("userId");

  // ⭐ HOME SCREEN – When no ?role=user/admin or ?userId is provided
  if (!role || !userId) {
    return (
      <>
        <div style={styles.homeContainer}>

          <div style={styles.box}>
            <h1 style={styles.title}>🚀 MERN Task Scheduler</h1>
            <p style={styles.subtitle}>
              Select a User or Admin from the navigation bar above.
            </p>

            <hr style={styles.line} />

            <div style={styles.exampleBox}>
              <h3 style={styles.exampleTitle}>Manual URL Access</h3>

              <p style={styles.exampleDesc}>
                You can manually open dashboards using the following format:
              </p>

              <div style={styles.codeBlock}>
                <code>?role=admin&userId=ADMIN_ID</code>
                <br />
                <code>?role=user&userId=USER_ID</code>
              </div>

              <p style={styles.note}>
                These URLs are automatically generated when clicking names in the navbar.
              </p>
            </div>
          </div>

        </div>
      </>
    );
  }

  // ⭐ ADMIN VIEW
  if (role === "admin") {
    return (
      <>
        <div className="containeradmin">
          <div className="column">
            <h2>Admin - Scheduler</h2>
            <AdminScheduleForm adminId={userId} />
          </div>

          <div className="column">
            <AdminDashboard adminId={userId} />
          </div>
        </div>
      </>
    );
  }

  // ⭐ USER VIEW
  return (
    <>

      <div className="container" style={{ alignItems: "flex-start" }}>
        <div className="column">
          <h2>User Dashboard</h2>
          <UserDashboard userId={userId} />
        </div>
      </div>
    </>
  );
}


// ⭐ BEAUTIFUL HOME PAGE STYLES
const styles = {
  homeContainer: {
    width: "100%",
    minHeight: "90vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f7f9fc",
    padding: "20px",
  },

  box: {
    maxWidth: "600px",
    width: "100%",
    background: "white",
    padding: "35px",
    borderRadius: "12px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
    textAlign: "center",
  },

  title: {
    fontSize: "32px",
    marginBottom: "10px",
  },

  subtitle: {
    fontSize: "18px",
    color: "#555",
    marginBottom: "20px",
  },

  line: {
    margin: "20px auto",
    width: "70%",
    border: "none",
    borderBottom: "1px solid #ddd",
  },

  exampleBox: {
    marginTop: "20px",
    padding: "15px",
    background: "#f0f4ff",
    borderRadius: "10px",
    border: "1px solid #cdd9ff",
  },

  exampleTitle: {
    margin: "0 0 10px 0",
    fontSize: "20px",
    color: "#2a3f7a",
  },

  exampleDesc: {
    color: "#444",
    fontSize: "14px",
    marginBottom: "10px",
  },

  codeBlock: {
    background: "#222",
    color: "white",
    padding: "10px",
    borderRadius: "8px",
    fontSize: "14px",
    display: "inline-block",
    textAlign: "left",
  },

  note: {
    marginTop: "10px",
    fontSize: "12px",
    color: "#666",
  },
};
