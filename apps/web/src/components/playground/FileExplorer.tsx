import type { PlaygroundFile } from "@ncode/content";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { fileBadge } from "../../playground/paths";
import { Icon } from "./Icon";

interface TreeNode {
  name: string;
  path: string;
  type: "file" | "folder";
  children: TreeNode[];
}

interface FileExplorerProps {
  files: PlaygroundFile[];
  entry: string;
  activePath: string;
  onOpen: (path: string) => void;
  onCreate: () => void;
  onRename: (path: string) => void;
  onDelete: (path: string) => void;
}

function buildTree(files: PlaygroundFile[]): TreeNode[] {
  const root: TreeNode = {
    name: "",
    path: "",
    type: "folder",
    children: [],
  };

  for (const file of files) {
    const parts = file.path.split("/");
    let current = root;

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;
      const path = parts.slice(0, index + 1).join("/");
      let node = current.children.find(
        (child) => child.name === part && child.type === (isFile ? "file" : "folder")
      );

      if (!node) {
        node = {
          name: part,
          path,
          type: isFile ? "file" : "folder",
          children: [],
        };
        current.children.push(node);
      }

      if (!isFile) {
        current = node;
      }
    });
  }

  const sort = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === "folder" ? -1 : 1;
      }

      return a.name.localeCompare(b.name, "id");
    });

    nodes.forEach((node) => sort(node.children));
  };

  sort(root.children);
  return root.children;
}

export function FileExplorer({
  files,
  entry,
  activePath,
  onOpen,
  onCreate,
  onRename,
  onDelete,
}: FileExplorerProps) {
  const tree = useMemo(() => buildTree(files), [files]);
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());

  const toggleFolder = (path: string) => {
    setCollapsed((current) => {
      const next = new Set(current);

      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }

      return next;
    });
  };

  const renderNodes = (nodes: TreeNode[], depth: number): ReactNode =>
    nodes.map((node) => {
      const indent = 10 + depth * 14;

      if (node.type === "folder") {
        const isCollapsed = collapsed.has(node.path);

        return (
          <div key={node.path} className="pg-tree__group">
            <button
              className="pg-tree__row pg-tree__row--folder"
              type="button"
              style={{ paddingLeft: indent }}
              aria-expanded={!isCollapsed}
              onClick={() => toggleFolder(node.path)}
            >
              <Icon
                className={isCollapsed ? "pg-tree__chevron" : "pg-tree__chevron is-open"}
                name="chevron"
                size={12}
              />
              <Icon name={isCollapsed ? "folder" : "folderOpen"} size={15} />
              <span className="pg-tree__name">{node.name}</span>
            </button>
            {!isCollapsed && renderNodes(node.children, depth + 1)}
          </div>
        );
      }

      const badge = fileBadge(node.path);
      const isActive = node.path === activePath;
      const isEntry = node.path === entry;

      return (
        <div
          key={node.path}
          className={isActive ? "pg-tree__file is-active" : "pg-tree__file"}
        >
          <button
            className="pg-tree__row pg-tree__row--file"
            type="button"
            style={{ paddingLeft: indent + 16 }}
            aria-current={isActive ? "true" : undefined}
            title={node.path}
            onClick={() => onOpen(node.path)}
          >
            <span className={`pg-file-badge is-${badge.tone}`} aria-hidden="true">
              {badge.label}
            </span>
            <span className="pg-tree__name">{node.name}</span>
            {isEntry ? <span className="pg-tree__entry">entry</span> : null}
          </button>
          <div className="pg-tree__actions">
            <button
              type="button"
              title={`Ubah nama ${node.name}`}
              aria-label={`Ubah nama ${node.name}`}
              onClick={() => onRename(node.path)}
            >
              <Icon name="pencil" size={13} />
            </button>
            <button
              type="button"
              title={`Hapus ${node.name}`}
              aria-label={`Hapus ${node.name}`}
              onClick={() => onDelete(node.path)}
            >
              <Icon name="trash" size={13} />
            </button>
          </div>
        </div>
      );
    });

  return (
    <div className="pg-explorer">
      <div className="pg-sidebar__head">
        <span>Explorer</span>
        <button
          className="pg-icon-button pg-icon-button--small"
          type="button"
          title="File baru"
          aria-label="Buat file baru"
          onClick={onCreate}
        >
          <Icon name="plus" size={15} />
        </button>
      </div>

      <p className="pg-explorer__meta">
        {files.length} file · entry <code>{entry}</code>
      </p>

      <div className="pg-tree" role="tree" aria-label="File proyek">
        {renderNodes(tree, 0)}
      </div>

      <button className="pg-explorer__new" type="button" onClick={onCreate}>
        <Icon name="plus" size={14} />
        File baru
      </button>
    </div>
  );
}
