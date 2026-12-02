import type { DependencyMap } from "./dependencies";
import { normalizePath } from "./paths";

export const BRIDGE_SCRIPT = `(function () {
  var LIMIT = 4000;

  function stringify(value) {
    if (typeof value === "string") return value;
    if (value === null || value === undefined) return String(value);
    if (typeof value === "number" || typeof value === "boolean") return String(value);
    if (value instanceof Error) return value.stack || value.message;
    if (typeof Element !== "undefined" && value instanceof Element) {
      return value.outerHTML.slice(0, 500);
    }
    var seen = [];
    try {
      return JSON.stringify(value, function (key, item) {
        if (typeof item === "object" && item !== null) {
          if (seen.indexOf(item) !== -1) return "[Circular]";
          seen.push(item);
        }
        return item;
      }, 2);
    } catch (error) {
      return String(value);
    }
  }

  function send(level, args) {
    var message = Array.prototype.map.call(args, stringify).join(" ").slice(0, LIMIT);
    try {
      parent.postMessage({
        __ncodePlayground: 2,
        type: "console",
        level: level,
        message: message
      }, "*");
    } catch (error) {}
  }

  ["log", "info", "debug", "warn", "error"].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      send(level === "debug" ? "log" : level, arguments);
      if (typeof original === "function") original.apply(console, arguments);
    };
  });

  window.addEventListener("error", function (event) {
    var message = event.message || "Error";
    if (event.filename && event.lineno) {
      message += " (" + event.filename + ":" + event.lineno + ":" + (event.colno || 0) + ")";
    }
    send("error", [message]);
  });

  window.addEventListener("unhandledrejection", function (event) {
    send("error", ["Promise ditolak: " + stringify(event.reason)]);
  });
})();`;

const DEFAULT_REACT_VERSION = "19.0.0";

function resolvedVersion(version?: string): string {
  return version && version !== "latest" && version !== "*"
    ? version
    : DEFAULT_REACT_VERSION;
}

export function buildImportMap(dependencies: DependencyMap): string {
  const react = resolvedVersion(dependencies.react);
  const reactDom = resolvedVersion(dependencies["react-dom"]);

  return JSON.stringify({
    imports: {
      react: `https://esm.sh/react@${react}`,
      "react/jsx-runtime": `https://esm.sh/react@${react}/jsx-runtime`,
      "react/jsx-dev-runtime": `https://esm.sh/react@${react}/jsx-dev-runtime`,
      "react-dom": `https://esm.sh/react-dom@${reactDom}?deps=react@${react}`,
      "react-dom/client": `https://esm.sh/react-dom@${reactDom}/client?deps=react@${react}`,
    },
  });
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function escapeScript(value: string): string {
  return value.replace(/<\/script/gi, "<\\/script");
}

export function escapeStyle(value: string): string {
  return value.replace(/<\/style/gi, "<\\/style");
}

export function getAttribute(attrs: string, name: string): string | null {
  const pattern = new RegExp(
    `\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
    "i"
  );
  const match = attrs.match(pattern);

  return match ? match[1] ?? match[2] ?? match[3] ?? null : null;
}

export function isExternalUrl(url: string): boolean {
  return (
    /^https?:\/\//i.test(url) ||
    url.startsWith("//") ||
    url.startsWith("data:") ||
    url.startsWith("blob:") ||
    url.startsWith("#")
  );
}

export function projectPath(url: string): string {
  return normalizePath(url.split(/[?#]/)[0]);
}

export function injectIntoHead(html: string, content: string): string {
  if (/<head\b[^>]*>/i.test(html)) {
    return html.replace(/<head\b[^>]*>/i, (tag) => `${tag}\n${content}`);
  }

  if (/<html\b[^>]*>/i.test(html)) {
    return html.replace(
      /<html\b[^>]*>/i,
      (tag) => `${tag}\n<head>\n${content}\n</head>`
    );
  }

  return `<!doctype html>
<html lang="id">
<head>
${content}
</head>
<body>
${html}
</body>
</html>`;
}

export function errorDocument(message: string): string {
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  body {
    display: grid;
    place-items: center;
    min-height: 100vh;
    margin: 0;
    padding: 24px;
    background: #0b1526;
    color: #f1f5fb;
    font-family: system-ui, sans-serif;
  }
  main {
    max-width: 520px;
    padding: 28px;
    border: 1px solid #294168;
    border-radius: 18px;
    background: #152642;
  }
  p { color: #b5c6e0; line-height: 1.6; }
  code { color: #ffd23f; }
</style>
</head>
<body>
<main>
  <h1>Preview belum siap</h1>
  <p>${escapeHtml(message)}</p>
  <p>Perbaiki file di editor, lalu jalankan ulang.</p>
</main>
</body>
</html>`;
}
