import React, { useEffect, useState } from "react";
import { connectSocket, getSocket } from "../socket";
import { api } from "../api";
import "./adminDashboard.css";

export default function AdminDashboard({ adminId }) {
  const [createdTasks, setCreatedTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  // ⭐ Popup state
  const [dueTask, setDueTask] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [alarmAudio] = useState(() => new Audio("/alert.mp3"));

  /* -------------------------------------------------------
      NO AUTO POPUP ON REFRESH — BACKEND WILL HANDLE TIMING
  --------------------------------------------------------- */
  function checkAlreadyDue(tasks) {
    // intentionally empty
  }

  /* ------------------------- LOAD TASKS ------------------------- */
  async function loadAdminCreatedTasks() {
    try {
      const res = await api.get("/tasks/admin/" + adminId);
      setCreatedTasks(res.data || []);

      checkAlreadyDue(res.data || []);
    } catch (err) {
      console.error(err);
    }
  }

  function updateAdminCreated(task) {
    setCreatedTasks((prev) => {
      const exists = prev.find((t) => t._id === task._id);
      if (exists) {
        return prev.map((t) => (t._id === task._id ? task : t));
      }
      return [task, ...prev];
    });
  }

  /* ------------------------- SOCKET SETUP ------------------------- */
  useEffect(() => {
    connectSocket(adminId);
    const s = getSocket();
    s.emit("registerUser", adminId);

    loadAdminCreatedTasks();

    s.on("taskAssigned", ({ task }) => {
      if (task.assignedBy?._id === adminId) updateAdminCreated(task);
    });

    s.on("taskDone", ({ task }) => {
      if (task.assignedBy?._id === adminId) updateAdminCreated(task);
    });

    s.on("taskSnoozed", ({ task }) => {
      console.log("🚨 Task Snoozed", task);
      if (task.assignedBy?._id === adminId) updateAdminCreated(task);
    });

    // ⭐ REALTIME POPUP WHEN TASK IS DUE
s.on("taskDue", ({ task }) => {
  console.log("Received taskDue for task:", task);
  console.log("Current adminId:", adminId);
const isAssignedToAdmin = String(task.assignedTo?._id) === String(adminId);

if (!isAssignedToAdmin) {
  console.log("Ignoring popup — task is NOT assigned to this admin");
  return;
}



  console.log("🔥 Task Due Received", task);

  const lastId = localStorage.getItem("lastPopupTaskId");

  // 🟢 ALLOW POPUP IF:
  //  - task is different
  //  - OR it's the same task but coming again (after snooze)
  if (!lastId || lastId !== task._id) {
    console.log("hello");
    setDueTask(task);
    setShowPopup(true);

    alarmAudio.loop = true;
    alarmAudio.play().catch(() => {});

    // 🟢 IMPORTANT: Mark popup as shown
    localStorage.setItem("lastPopupTaskId", task._id);
  } else {
    console.log(
      "⏳ Popup already shown for this task, waiting for snooze or next alert..."
    );
  }
});


    return () => {
      s.off("taskAssigned");
      s.off("taskDone");
      s.off("taskSnoozed");
      s.off("taskDue");
    };
  }, []);

  /* ------------------------- SNOOZE + DONE ------------------------- */
  async function snoozeTask(taskId, minutes) {
    await api.post(`/tasks/${taskId}/snooze`, {
      snoozeMinutes: minutes,
      byUserId: adminId,
    });

    alarmAudio.pause();
    alarmAudio.currentTime = 0;

    setShowPopup(false);
    setDueTask(null);

    localStorage.removeItem("lastPopupTaskId");
  }

  async function markDone(taskId) {
    await api.post(`/tasks/${taskId}/done`, {
      byUserId: adminId,
      doneMessage: "Task completed",
    });

    alarmAudio.pause();
    alarmAudio.currentTime = 0;

    setShowPopup(false);
    setDueTask(null);

    localStorage.removeItem("lastPopupTaskId");
  }

  /* ------------------------- FILTERING ------------------------- */
  const filtered = createdTasks.filter((t) => {
    const matchSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.message.toLowerCase().includes(search.toLowerCase()) ||
      t.assignedTo?.name?.toLowerCase().includes(search.toLowerCase());

    const matchFilter = filter === "all" || t.status === filter;

    return matchSearch && matchFilter;
  });

  /* ------------------------- RENDER ------------------------- */
  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <h1>📊 Admin Dashboard</h1>
        <p className="sub">Manage & track all tasks you assigned</p>
      </header>

      {/* CONTROLS */}
      <div className="controls">
        <input
          type="text"
          placeholder="🔍 Search tasks..."
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="filter-select"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="snoozed">Snoozed</option>
          <option value="done">Done</option>
        </select>
      </div>

      {/* GRID */}
      <div className="task-grid">
        {filtered.map((t) => (
          <div className="task-card" key={t._id}>
            <div className="task-header">
              <h3>
                <label className="field-label">Title:</label> {t.title}
              </h3>
              <span className={`status-badge ${t.status}`}>{t.status}</span>
            </div>

            <div className="task-info">
              <p>
                <label className="field-label">Task:</label> {t.message}
              </p>

              <p>
                <label className="field-label">Assigned To:</label>{" "}
                {t.assignedTo?.name}
              </p>

              <p>
                <label className="field-label">Scheduled At:</label>{" "}
                {new Date(t.scheduledAt).toLocaleString()}
              </p>

              <p>
                <label className="field-label">Comment:</label>{" "}
                {t.history?.[t.history.length - 1]?.note || "—"}
              </p>

              <p>
                <label className="field-label">Created At:</label>{" "}
                {new Date(t.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* ⭐ POPUP */}
      {showPopup && dueTask && (
        <div className="popup-overlay">
          <div className="popup-box">
            <h2>⏰ Task Due</h2>
            <p>
              <b>{dueTask.title}</b>
            </p>
            <p>{dueTask.message}</p>

            <div className="popup-buttons">
              <button onClick={() => snoozeTask(dueTask._id, 1)}>
                Snooze 1m
              </button>
              <button onClick={() => snoozeTask(dueTask._id, 3)}>
                Snooze 3m
              </button>
              <button onClick={() => snoozeTask(dueTask._id, 5)}>
                Snooze 5m
              </button>
              <button
                className="done-btn"
                onClick={() => markDone(dueTask._id)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

