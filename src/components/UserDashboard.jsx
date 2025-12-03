
import React, { useEffect, useRef, useState } from "react";
import { connectSocket, getSocket } from "../socket";
import { api } from "../api";
import "./userDashboard.css";

export default function UserDashboard({ userId }) {
  const [tasks, setTasks] = useState([]);
  const [popupTask, setPopupTask] = useState(null);
  const [doneNote, setDoneNote] = useState("");

  // Create audio only once
  const alertSound = useRef(new Audio("/alert.mp3"));

  const startAlarm = () => {
    try {
      alertSound.current.currentTime = 0;
      alertSound.current.loop = true;
      alertSound.current.play().catch(() => {});
    } catch (e) {
      console.log("Sound error:", e);
    }
  };

  const stopAlarm = () => {
    alertSound.current.pause();
    alertSound.current.currentTime = 0;
    alertSound.current.loop = false;
  };

  /* ======================================================
     FIX #1 — When backend emits "taskDue", refresh tasks,
              reopen popup, restart alarm
     ====================================================== */
  const handleTaskDue = async ({ task }) => {
    await loadTasks(); // <— IMPORTANT: refresh first
    localStorage.setItem("activePopupTaskId", task._id);

    setPopupTask(task); // open popup again
    startAlarm(); // start alarm again
  };

  /* ======================================================
     Load visible tasks for user
     ====================================================== */
  const loadTasks = async () => {
    try {
      const resp = await api.get(`/tasks/user/${userId}`);
      setTasks(resp.data);

      // Restore popup after browser refresh
      const savedPopupId = localStorage.getItem("activePopupTaskId");
      if (savedPopupId) {
        const restored = resp.data.find((t) => t._id === savedPopupId);
        if (restored) setPopupTask(restored);
        else localStorage.removeItem("activePopupTaskId");
      }
    } catch (err) {
      console.error(err);
    }
  };

  /* ======================================================
     Socket setup
     ====================================================== */
  useEffect(() => {
    connectSocket(userId);
    const s = getSocket();
    s.emit("registerUser", userId);
    s.on("connect", () => console.log("Socket Connected"));

    s.on("taskAssigned", loadTasks);
    s.on("taskSnoozed", loadTasks);
    s.on("taskDone", loadTasks);

    /* ======================================================
       FIX #2 — When taskDue happens, update tasks + open popup
       ====================================================== */
    s.on("taskDue", (data) => {
      loadTasks();
      handleTaskDue(data);
    });

    loadTasks();

    return () => {
      s.off("taskAssigned", loadTasks);
      s.off("taskSnoozed", loadTasks);
      s.off("taskDone", loadTasks);
      s.off("taskDue");
    };
  }, [userId]);

  /* ======================================================
     Snooze
     ====================================================== */
const snooze = async (taskId, min) => {
  stopAlarm();

  await api.post(`/tasks/${taskId}/snooze`, {
    snoozeMinutes: min,
    byUserId: userId,
  });

  setPopupTask(null);
  localStorage.removeItem("activePopupTaskId");
  loadTasks();
};

  /* ======================================================
     Mark Done
     ====================================================== */
  const markDone = async (taskId) => {
    stopAlarm();
    await api.post(`/tasks/${taskId}/done`, {
      byUserId: userId,
      doneMessage: doneNote,
    });

    localStorage.removeItem("activePopupTaskId");
    setPopupTask(null);
    setDoneNote("");

    loadTasks();
  };

  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">📋 Your Tasks</h2>

      <div className="task-list">
        {tasks.map((t) => (
          <div className="task-card enhanced" key={t._id}>
            <div className="task-row">
              <label>Title:</label>
              <span>{t.title}</span>
            </div>

            <div className="task-row">
              <label>Task ID:</label>
              <span>{t._id}</span>
            </div>

            <div className="task-row">
              <label>Message:</label>
              <span>{t.message}</span>
            </div>

            <div className="task-row">
              <label>Status:</label>
              <span className={`status-badge ${t.status}`}>{t.status}</span>
            </div>

            <div className="task-row">
              <label>Assigned By:</label>
              <span>{t.assignedBy?.name || "System"}</span>
            </div>

            <div className="task-row">
              <label>Assigned To:</label>
              <span>{t.assignedTo?.name}</span>
            </div>

            <div className="task-row">
              <label>Created At:</label>
              <span>{new Date(t.createdAt).toLocaleString()}</span>
            </div>

            <div className="task-row">
              <label>Scheduled At:</label>
              <span>{new Date(t.scheduledAt).toLocaleString()}</span>
            </div>

            {t.snoozedUntil && (
              <div className="task-row">
                <label>Snoozed Until:</label>
                <span>{new Date(t.snoozedUntil).toLocaleString()}</span>
              </div>
            )}

            {t.doneMessage && (
              <div className="task-row">
                <label>Done Note:</label>
                <span>{t.doneMessage}</span>
              </div>
            )}

            <div className="task-footer">
              {t.status === "pending" && <span className="pending-dot"></span>}
              {t.status === "snoozed" && <span className="snoozed-dot"></span>}
              {t.status === "done" && <span className="done-dot"></span>}
            </div>
          </div>
        ))}
      </div>

      {/* POPUP */}
      {popupTask && (
        <div className="popup-overlay">
          <div className="popup-box modern-popup">
            <h2>{popupTask.title}</h2>
            <p>{popupTask.message}</p>

            <div className="popup-details">
              <p>
                <b>Assigned By:</b> {popupTask.assignedBy?.name}
              </p>
              <p>
                <b>Scheduled:</b>{" "}
                {new Date(popupTask.scheduledAt).toLocaleString()}
              </p>
            </div>

            <h4>Snooze</h4>
            <div className="snooze-buttons">
              <button onClick={() => snooze(popupTask._id, 1)}>1 min</button>
              <button onClick={() => snooze(popupTask._id, 2)}>2 min</button>
              <button onClick={() => snooze(popupTask._id, 3)}>3 min</button>
            </div>

            <h4>Mark Done</h4>
            <input
              className="done-input"
              placeholder="Done note (optional)"
              value={doneNote}
              onChange={(e) => setDoneNote(e.target.value)}
            />
            <button
              className="done-btn"
              onClick={() => markDone(popupTask._id)}
            >
              ✔ Mark as Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

