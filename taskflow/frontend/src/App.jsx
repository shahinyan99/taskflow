import React, { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const FILTERS = ["all", "pending", "in_progress", "completed"];

function readableStatus(status) {
  return status.replace("_", " ");
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingDescription, setEditingDescription] = useState("");
  const [editingPriority, setEditingPriority] = useState("medium");

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = filter === "all" ? "" : `?status=${filter}`;
      const response = await fetch(`${API_URL}/api/tasks${query}`);
      if (!response.ok) throw new Error("Could not load tasks.");
      setTasks(await response.json());
    } catch (err) {
      setError(`${err.message} Is the FastAPI server running?`);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const counts = useMemo(() => ({
    total: tasks.length,
    completed: tasks.filter((task) => task.status === "completed").length,
  }), [tasks]);

  async function createTask(event) {
    event.preventDefault();
    if (!title.trim()) return;

    setError("");
    try {
      const response = await fetch(`${API_URL}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), description: description.trim(), priority }),
      });
      if (!response.ok) throw new Error("Could not create task.");
      setTitle("");
      setDescription("");
      setPriority("medium");
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateTask(task, changes) {
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      if (!response.ok) throw new Error("Could not update task.");
      await loadTasks();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/tasks/${task.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete task.");
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleEditTask(task) {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
    setEditingDescription(task.description || "");
    setEditingPriority(task.priority);
  }

  function handleCancelEditing() {
    setEditingTaskId(null);
    setEditingTitle("");
    setEditingDescription("");
    setEditingPriority("medium");
  }

  return (
    <main className="page">
      <header className="topbar">
        <a className="brand" href="/" aria-label="TaskFlow home">
          <span className="brand-mark">✓</span> taskflow
        </a>
        <span className="top-note">A little more progress, every day.</span>
      </header>

      <section className="intro">
        <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
        <h1>Make space for<br /><span>meaningful work.</span></h1>
        <p className="subtitle">Keep your priorities clear and turn plans into progress.</p>
      </section>

      <section className="stats" aria-label="Task summary">
        <div className="stat-card">
          <span className="stat-label">Tasks in this view</span>
          <strong>{counts.total}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Completed in this view</span>
          <strong>{counts.completed}</strong>
        </div>
      </section>

      <section className="workspace">
        <div className="panel form-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">GET STARTED</p>
              <h2>Add a task</h2>
            </div>
            <span className="plus-icon">+</span>
          </div>
          <form onSubmit={createTask}>
            <label htmlFor="task-title">Title</label>
            <input
              id="task-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What needs your attention?"
              maxLength={120}
              required
            />
            <label htmlFor="task-description">Description <span className="optional">Optional</span></label>
            <textarea
              id="task-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add a few details..."
              maxLength={1000}
              rows={3}
            />
            <label htmlFor="task-priority">Priority</label>
            <select id="task-priority" value={priority} onChange={(event) => setPriority(event.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <button className="primary-button" type="submit">Add task <span>→</span></button>
          </form>
        </div>

        <div className="panel list-panel">
          <div className="section-heading list-heading">
            <div>
              <p className="eyebrow">STAY ON TRACK</p>
              <h2>Your tasks</h2>
            </div>
            <span className="task-count">{tasks.length} shown</span>
          </div>

          <div className="filters" aria-label="Filter tasks">
            {FILTERS.map((value) => (
              <button
                key={value}
                className={filter === value ? "filter active" : "filter"}
                onClick={() => setFilter(value)}
                type="button"
              >
                {value === "all" ? "All" : readableStatus(value)}
              </button>
            ))}
          </div>

          {error && <p className="error-message" role="alert">{error}</p>}
          {loading ? (
            <p className="empty-state">Loading your tasks…</p>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">✳</span>
              <strong>No tasks here yet</strong>
              <span>Add a task or choose another filter.</span>
            </div>
          ) : (
            <div className="task-list">
              {tasks.map((task) => (
                <article className="task-item" key={task.id}>
                  {editingTaskId === task.id ? (
                    <form
                      className="task-edit-form"
                      onSubmit={async (event) => {
                      event.preventDefault();

                      const success = await updateTask(task, {
                        title: editingTitle.trim(),
                        description: editingDescription.trim(),
                        priority: editingPriority,
                      });

                      if (success) {
                        setEditingTaskId(null);
                      }
                    }}
                    >
                      <input
                        value={editingTitle}
                        onChange={(event) => setEditingTitle(event.target.value)}
                        placeholder="Task title"
                        maxLength={120}
                      />
                      <textarea
                        value={editingDescription}
                        onChange={(event) => setEditingDescription(event.target.value)}
                        placeholder="Task description (optional)"
                        maxLength={1000}
                        rows={3}
                      />
                      <select
                        value={editingPriority}
                        onChange={(event) => setEditingPriority(event.target.value)}
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                      <div className="task-edit-actions">
                        <button type="submit" className="save-button">Save</button>
                        <button
                          type="button"
                          className="cancel-button"
                          onClick={handleCancelEditing}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                  <div className="task-main">
                    <div className="task-title-row">
                      <h3 className={task.status === "completed" ? "task-title done" : "task-title"}>
                        {task.title}
                      </h3>
                      <span className={`priority priority-${task.priority}`}>{task.priority}</span>
                    </div>
                    {task.description && <p className="task-description">{task.description}</p>}
                    <div className="task-actions">
                      <label className="status-label" htmlFor={`status-${task.id}`}>Status</label>
                      <select
                        id={`status-${task.id}`}
                        value={task.status}
                        onChange={(event) => updateTask(task, { status: event.target.value })}
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In progress</option>
                        <option value="completed">Completed</option>
                      </select>
                      <button className="edit-button" type="button" onClick={() => handleEditTask(task)}>
                        Edit
                      </button>
                      <button className="delete-button" type="button" onClick={() => deleteTask(task)}>
                        Delete
                      </button>
                    </div>
                  </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <footer>
        <span>TaskFlow</span>
        <span>Built with FastAPI + React</span>
      </footer>
    </main>
  );
}
