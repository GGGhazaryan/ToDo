import React, { useState, useEffect } from "react"
import Header from "./Header"
import Content from "./Content"
import Footer from "./Footer"
import "./App.css"

export default function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("tasks")
    return saved ? JSON.parse(saved) : []
  })

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks))
  }, [tasks])

  const addTask = (task) => setTasks([...tasks, task])
  const toggleTask = (id) =>
    setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t))
  const removeTask = (id) => setTasks(tasks.filter(t => t.id !== id))

  return (
    <div className="app">
      <Header />
      <Content tasks={tasks} addTask={addTask} toggleTask={toggleTask} removeTask={removeTask} />
      <Footer />
    </div>
  )
}
