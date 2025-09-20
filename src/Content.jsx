import React, { useState, useEffect } from "react";
import "./Content.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus, faCheck, faHourglassHalf, faPen, faTrash,
  faFloppyDisk, faUpload, faDownload, faXmark
} from "@fortawesome/free-solid-svg-icons";

export default function Content({ tasks, addTask, toggleTask, removeTask }) {
  const [time, setTime] = useState("");
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editTime, setEditTime] = useState("");
  const [dateOption, setDateOption] = useState("none");
  const [localTasks, setLocalTasks] = useState(tasks);

  useEffect(() => {
    setLocalTasks(tasks);
  }, [tasks]);

  const getProgressColor = (percent) => {
    const r = percent < 50 ? 255 : Math.round(255 - (percent - 50) * 5.1);
    const g = percent < 50 ? Math.round(percent * 5.1) : 255;
    return `rgb(${r},${g},0)`; // красный → желтый → зеленый
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text) return;

    let finalTime = "";
    if (dateOption === "today") finalTime = new Date().toLocaleDateString();
    else if (dateOption === "tomorrow") {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      finalTime = tomorrow.toLocaleDateString();
    } else if (time) finalTime = time;

    const newTask = { id: Date.now(), time: finalTime, text, done: false };
    addTask(newTask);
    setLocalTasks([...localTasks, newTask]);
    setTime("");
    setText("");
    setDateOption("none");
  };

  const handleEdit = (task) => {
    setEditId(task.id);
    setEditText(task.text);
    setEditTime(task.time);
  };

  const saveEdit = (id) => {
    if (!editText) return;
    const updated = localTasks.map((t) =>
      t.id === id ? { ...t, text: editText, time: editTime } : t
    );
    localStorage.setItem("tasks", JSON.stringify(updated));
    setLocalTasks(updated);
    setEditId(null);
  };

  const filteredTasks = localTasks.filter((task) => {
    if (filter === "done" && !task.done) return false;
    if (filter === "pending" && task.done) return false;
    if (search && !task.text.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const completed = localTasks.filter((t) => t.done).length;
  const pending = localTasks.length - completed;
  const progress = localTasks.length ? Math.round((completed / localTasks.length) * 100) : 0;

  const exportTasks = () => {
    const date = new Date().toISOString().split("T")[0];
    const blob = new Blob([JSON.stringify(localTasks, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tasks-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importTasks = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        if (Array.isArray(imported)) {
          localStorage.setItem("tasks", JSON.stringify(imported));
          setLocalTasks(imported);
        } else alert("Invalid JSON format");
      } catch {
        alert("Error reading JSON");
      }
    };
    reader.readAsText(file);
  };

  const clearAll = () => {
    if (window.confirm("Clear all tasks?")) {
      localStorage.removeItem("tasks");
      setLocalTasks([]);
    }
  };

  return (
    <main className="content">
      <form className="task-form" onSubmit={handleSubmit}>
        <select value={dateOption} onChange={(e) => setDateOption(e.target.value)}>
          <option value="none">No date</option>
          <option value="today">Today</option>
          <option value="tomorrow">Tomorrow</option>
          <option value="inthisYear">In this year</option>
        </select>
        <input
          type="time"
          value={time}
          onChange={(e) => { setDateOption("none"); setTime(e.target.value); }}
        />
        <input
          type="text"
          placeholder="Task..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit"><FontAwesomeIcon icon={faPlus} /> Add</button>
      </form>

      <div className="task-controls">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="done">Completed</option>
          <option value="pending">Pending</option>
        </select>
        <button onClick={clearAll}><FontAwesomeIcon icon={faTrash} /> Clear All</button>
        <button onClick={exportTasks}><FontAwesomeIcon icon={faDownload} /> Export JSON</button>
        <label className="import-btn">
          <FontAwesomeIcon icon={faUpload} /> Import JSON
          <input type="file" accept="application/json" onChange={importTasks} hidden />
        </label>
      </div>

      <div className="progress-bar">
        <div style={{
          width: `${progress}%`,
          backgroundColor: getProgressColor(progress)
        }}>{progress}%</div>
      </div>

      <div className="task-graphic">
        <div className="bar completed" style={{
          height: `${completed * 20}px`,
          backgroundColor: getProgressColor(progress)
        }}>{completed} <FontAwesomeIcon icon={faCheck} /></div>
        <div className="bar pending" style={{
          height: `${pending * 20}px`,
          backgroundColor: getProgressColor(Math.max(0, 100 - progress))
        }}>{pending} <FontAwesomeIcon icon={faHourglassHalf} /></div>
      </div>

      <ul className="task-list">
        {filteredTasks.map((task) => (
          <li key={task.id} className={`task-item ${task.done ? "done" : ""}`}>
            {editId === task.id ? (
              <div className="edit-mode">
                <input type="text" value={editText} onChange={(e) => setEditText(e.target.value)} />
                <input type="text" value={editTime} onChange={(e) => setEditTime(e.target.value)} />
                <button onClick={() => saveEdit(task.id)}><FontAwesomeIcon icon={faFloppyDisk} /> Save</button>
                <button onClick={() => setEditId(null)}><FontAwesomeIcon icon={faXmark} /> Cancel</button>
              </div>
            ) : (
              <>
                <label className="task-label">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggleTask(task.id)}
                    className="checkbox"
                  />
                  <span className="task-time">{task.time}</span>
                  <span className="task-text">{task.text}</span>
                </label>
                <div className="task-actions">
                  <button onClick={() => handleEdit(task)}><FontAwesomeIcon icon={faPen} /></button>
                  <button onClick={() => removeTask(task.id)}><FontAwesomeIcon icon={faTrash} /></button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
