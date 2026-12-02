import type { PlaygroundTemplate } from "../types";

export const reactTypescriptTemplate: PlaygroundTemplate = {
  slug: "react-typescript",
  title: "React + TypeScript",
  description:
    "Komponen, state, dan props bertipe: daftar tugas kecil dengan React 19 dan TypeScript.",
  kind: "react",
  entry: "index.html",
  files: [
    {
      path: "package.json",
      content: `{
  "name": "react-typescript-playground",
  "version": "0.0.0",
  "private": true,
  "dependencies": {
    "react": "19.0.0",
    "react-dom": "19.0.0"
  }
}`,
    },
    {
      path: "index.html",
      content: `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>React + TypeScript</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./src/main.tsx"></script>
  </body>
</html>`,
    },
    {
      path: "src/types.ts",
      content: `export interface Task {
  id: number;
  title: string;
  done: boolean;
}`,
    },
    {
      path: "src/components/TaskList.tsx",
      content: `import type { Task } from "../types";

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}

export function TaskList({ tasks, onToggle, onDelete }: TaskListProps) {
  if (tasks.length === 0) {
    return <p className="empty">Belum ada tugas. Tambah satu di atas.</p>;
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li className={task.done ? "task is-done" : "task"} key={task.id}>
          <label className="task__main">
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => onToggle(task.id)}
            />
            <span>{task.title}</span>
          </label>
          <button
            className="task__delete"
            type="button"
            onClick={() => onDelete(task.id)}
            aria-label={"Hapus " + task.title}
          >
            Hapus
          </button>
        </li>
      ))}
    </ul>
  );
}`,
    },
    {
      path: "src/App.tsx",
      content: `import { useState } from "react";
import { TaskList } from "./components/TaskList";
import type { Task } from "./types";

const AWAL: Task[] = [
  { id: 1, title: "Baca materi props dan state", done: true },
  { id: 2, title: "Coba ubah komponen TaskList", done: false },
  { id: 3, title: "Bangun satu halaman sendiri", done: false },
];

export function App() {
  const [tasks, setTasks] = useState<Task[]>(AWAL);
  const [judul, setJudul] = useState("");
  const selesai = tasks.filter((task) => task.done).length;

  const tambah = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const teks = judul.trim();
    if (!teks) {
      return;
    }
    setTasks((current) => [
      ...current,
      { id: Date.now(), title: teks, done: false },
    ]);
    setJudul("");
  };

  const toggle = (id: number) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  };

  const hapus = (id: number) => {
    setTasks((current) => current.filter((task) => task.id !== id));
  };

  return (
    <main className="app">
      <p className="eyebrow">React + TypeScript</p>
      <h1>Rencana belajar hari ini</h1>
      <p className="lead">
        {selesai} dari {tasks.length} tugas selesai. Coba buka
        <code> src/App.tsx</code> dan ubah data awalnya.
      </p>

      <form className="form" onSubmit={tambah}>
        <label htmlFor="tugas">Tugas baru</label>
        <div className="form__row">
          <input
            id="tugas"
            value={judul}
            onChange={(event) => setJudul(event.target.value)}
            placeholder="Contoh: latihan useState"
            autoComplete="off"
          />
          <button type="submit">Tambah</button>
        </div>
      </form>

      <TaskList tasks={tasks} onToggle={toggle} onDelete={hapus} />
    </main>
  );
}`,
    },
    {
      path: "src/main.tsx",
      content: `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles.css";

const container = document.getElementById("root");

if (!container) {
  throw new Error("Elemen #root tidak ditemukan");
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);`,
    },
    {
      path: "src/styles.css",
      content: `:root {
  color-scheme: light;
  font-family: system-ui, sans-serif;
  color: #102c58;
  background: #eef5ff;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  padding: clamp(24px, 6vw, 64px) 16px;
}

.app {
  width: min(620px, 100%);
  margin: 0 auto;
  padding: clamp(22px, 4vw, 34px);
  border-radius: 22px;
  background: #ffffff;
  box-shadow: 0 30px 60px -40px rgba(16, 44, 88, 0.55);
}

.eyebrow {
  margin: 0 0 8px;
  color: #0657d6;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: clamp(26px, 5vw, 36px);
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.lead {
  margin: 10px 0 0;
  color: #526685;
  line-height: 1.6;
}

code {
  padding: 2px 6px;
  border-radius: 6px;
  background: #e6f0ff;
  color: #0657d6;
  font-size: 0.9em;
}

.form {
  margin-top: 24px;
}

.form label {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 700;
}

.form__row {
  display: flex;
  gap: 8px;
}

.form input {
  flex: 1;
  min-height: 46px;
  padding: 8px 12px;
  border: 1.5px solid #6f88ad;
  border-radius: 10px;
  font: inherit;
}

.form button {
  min-height: 46px;
  padding: 8px 18px;
  border: 0;
  border-radius: 10px;
  background: #0866f5;
  color: #ffffff;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.form button:hover {
  background: #0657d6;
}

.task-list {
  display: grid;
  gap: 8px;
  margin: 22px 0 0;
  padding: 0;
  list-style: none;
}

.task {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid #d7e3f4;
  border-radius: 12px;
}

.task__main {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
}

.task__main input {
  width: 18px;
  height: 18px;
  accent-color: #0866f5;
}

.task.is-done .task__main span {
  color: #8fa3c2;
  text-decoration: line-through;
}

.task__delete {
  border: 0;
  background: transparent;
  color: #b42318;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.empty {
  margin-top: 22px;
  padding: 18px;
  border: 1px dashed #d7e3f4;
  border-radius: 12px;
  color: #526685;
  text-align: center;
}`,
    },
  ],
};
