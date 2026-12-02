import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ScrollManager } from "./components/ScrollManager";
import { BlogPage } from "./pages/BlogPage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProjectDetailPage } from "./pages/ProjectDetailPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { RoadmapPage } from "./pages/RoadmapPage";

const PlaygroundPage = lazy(() =>
  import("./pages/PlaygroundPage").then((module) => ({
    default: module.PlaygroundPage,
  }))
);

function PlaygroundFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: "grid",
        placeItems: "center",
        alignContent: "center",
        gap: 14,
        minHeight: "100dvh",
        padding: 24,
        background: "var(--bg-surface, #f2f7ff)",
        color: "var(--ink-muted, #526685)",
        fontFamily: "var(--text, system-ui, sans-serif)",
        fontSize: 13,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 26,
          height: 26,
          borderRadius: "50%",
          border: "2.5px solid var(--border-line, #d7e3f4)",
          borderTopColor: "var(--blue, #0866f5)",
          animation: "pg-fallback-spin 0.8s linear infinite",
        }}
      />
      <p style={{ margin: 0 }}>Menyiapkan Playground…</p>
      <style>{"@keyframes pg-fallback-spin { to { transform: rotate(360deg); } }"}</style>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/roadmap/:slug" element={<RoadmapPage />} />
        <Route path="/blog/:slug" element={<BlogPage />} />
        <Route path="/proyek" element={<ProjectsPage />} />
        <Route path="/proyek/:slug" element={<ProjectDetailPage />} />
        <Route
          path="/playground"
          element={
            <Suspense fallback={<PlaygroundFallback />}>
              <PlaygroundPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
