import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor/editor";
import * as monacoTypescript from "monaco-editor/languages/features/typescript/register";
import "monaco-editor/features/register.all";
import "monaco-editor/languages/definitions/html/register";
import "monaco-editor/languages/definitions/css/register";
import "monaco-editor/languages/definitions/javascript/register";
import "monaco-editor/languages/definitions/typescript/register";
import "monaco-editor/languages/definitions/markdown/register";
import "monaco-editor/languages/definitions/xml/register";
import "monaco-editor/languages/features/css/register";
import "monaco-editor/languages/features/html/register";
import "monaco-editor/languages/features/json/register";
import editorWorker from "monaco-editor/editor/editor.worker.js?worker";
import cssWorker from "monaco-editor/language/css/css.worker.js?worker";
import htmlWorker from "monaco-editor/language/html/html.worker.js?worker";
import jsonWorker from "monaco-editor/language/json/json.worker.js?worker";
import tsWorker from "monaco-editor/language/typescript/ts.worker.js?worker";

interface MonacoEnvironmentLike {
  getWorker(moduleId: string, label: string): Worker;
}

(self as unknown as { MonacoEnvironment: MonacoEnvironmentLike }).MonacoEnvironment =
  {
    getWorker(_moduleId, label) {
      switch (label) {
        case "json":
          return new jsonWorker();
        case "css":
        case "scss":
        case "less":
          return new cssWorker();
        case "html":
        case "handlebars":
        case "razor":
          return new htmlWorker();
        case "typescript":
        case "javascript":
          return new tsWorker();
        default:
          return new editorWorker();
      }
    },
  };

loader.config({ monaco });

const COMPILER_OPTIONS: monacoTypescript.CompilerOptions = {
  target: monacoTypescript.ScriptTarget.ES2020,
  module: monacoTypescript.ModuleKind.ESNext,
  moduleResolution:
    monacoTypescript.ModuleResolutionKind.NodeJs,
  jsx: monacoTypescript.JsxEmit.ReactJSX,
  allowJs: true,
  allowNonTsExtensions: true,
  esModuleInterop: true,
  resolveJsonModule: true,
  skipLibCheck: true,
  strict: true,
  noEmit: true,
  lib: ["ES2022", "DOM", "DOM.Iterable"],
};

const DIAGNOSTICS_OPTIONS: monacoTypescript.DiagnosticsOptions = {
  noSemanticValidation: true,
  noSyntaxValidation: false,
  diagnosticCodesToIgnore: [2307, 2792, 7016],
};

monacoTypescript.typescriptDefaults.setCompilerOptions(
  COMPILER_OPTIONS
);
monacoTypescript.javascriptDefaults.setCompilerOptions(
  COMPILER_OPTIONS
);
monacoTypescript.typescriptDefaults.setDiagnosticsOptions(
  DIAGNOSTICS_OPTIONS
);
monacoTypescript.javascriptDefaults.setDiagnosticsOptions(
  DIAGNOSTICS_OPTIONS
);
monacoTypescript.typescriptDefaults.setEagerModelSync(true);
monacoTypescript.javascriptDefaults.setEagerModelSync(true);

monaco.editor.defineTheme("ncode-light", {
  base: "vs",
  inherit: true,
  rules: [
    { token: "comment", foreground: "6a7f9e", fontStyle: "italic" },
    { token: "keyword", foreground: "0657d6" },
    { token: "keyword.control", foreground: "0657d6" },
    { token: "string", foreground: "0a7d5a" },
    { token: "number", foreground: "b45309" },
    { token: "type", foreground: "7c3aed" },
    { token: "type.identifier", foreground: "7c3aed" },
    { token: "tag", foreground: "b42318" },
    { token: "attribute.name", foreground: "0657d6" },
    { token: "attribute.value", foreground: "0a7d5a" },
    { token: "delimiter", foreground: "526685" },
  ],
  colors: {
    "editor.background": "#ffffff",
    "editor.foreground": "#102c58",
    "editorLineNumber.foreground": "#9db0cb",
    "editorLineNumber.activeForeground": "#102c58",
    "editor.selectionBackground": "#cde1ff",
    "editor.inactiveSelectionBackground": "#e6f0ff",
    "editor.lineHighlightBackground": "#f5f9ff",
    "editorCursor.foreground": "#0866f5",
    "editorIndentGuide.background1": "#e8f0fb",
    "editorIndentGuide.activeBackground1": "#c9d9ef",
    "editorWidget.background": "#ffffff",
    "editorWidget.border": "#d7e3f4",
    "editorSuggestWidget.background": "#ffffff",
    "editorSuggestWidget.border": "#d7e3f4",
    "editorSuggestWidget.selectedBackground": "#e6f0ff",
    "editorHoverWidget.background": "#ffffff",
    "editorHoverWidget.border": "#d7e3f4",
    "editorBracketMatch.background": "#e6f0ff",
    "editorBracketMatch.border": "#0866f5",
    "minimap.background": "#fbfdff",
    "scrollbarSlider.background": "#c9d9ef66",
    "scrollbarSlider.hoverBackground": "#a9c2e399",
    "scrollbarSlider.activeBackground": "#8fa9ccaa",
  },
});

monaco.editor.defineTheme("ncode-dark", {
  base: "vs-dark",
  inherit: true,
  rules: [
    { token: "comment", foreground: "7f93b3", fontStyle: "italic" },
    { token: "keyword", foreground: "7cb3ff" },
    { token: "keyword.control", foreground: "7cb3ff" },
    { token: "string", foreground: "6ee7b7" },
    { token: "number", foreground: "ffd23f" },
    { token: "type", foreground: "c4b5fd" },
    { token: "type.identifier", foreground: "c4b5fd" },
    { token: "tag", foreground: "ff9b8a" },
    { token: "attribute.name", foreground: "7cb3ff" },
    { token: "attribute.value", foreground: "6ee7b7" },
    { token: "delimiter", foreground: "b5c6e0" },
  ],
  colors: {
    "editor.background": "#0e1b30",
    "editor.foreground": "#f1f5fb",
    "editorLineNumber.foreground": "#506a92",
    "editorLineNumber.activeForeground": "#dbe8ff",
    "editor.selectionBackground": "#1d3a68",
    "editor.inactiveSelectionBackground": "#16294a",
    "editor.lineHighlightBackground": "#132541",
    "editorCursor.foreground": "#ffd23f",
    "editorIndentGuide.background1": "#1b3054",
    "editorIndentGuide.activeBackground1": "#2f4f80",
    "editorWidget.background": "#152642",
    "editorWidget.border": "#294168",
    "editorSuggestWidget.background": "#152642",
    "editorSuggestWidget.border": "#294168",
    "editorSuggestWidget.selectedBackground": "#1d3a68",
    "editorHoverWidget.background": "#152642",
    "editorHoverWidget.border": "#294168",
    "editorBracketMatch.background": "#1d3a68",
    "editorBracketMatch.border": "#ffd23f",
    "minimap.background": "#0b1526",
    "scrollbarSlider.background": "#29416899",
    "scrollbarSlider.hoverBackground": "#35517fcc",
    "scrollbarSlider.activeBackground": "#41619add",
  },
});

export { monaco };
