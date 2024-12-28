"use client";

import { useState } from "react";
import { type MarkdownNode, type Connection } from "./types";
import { GraphView } from "@/components/graph-view";
import { MarkdownViewer } from "@/components/markdown-viewer";

const initialNodes: MarkdownNode[] = [
  {
    id: "react-hooks",
    label: "React Hooks",
    content:
      '# React Hooks\n\nHooks are functions that let you "hook into" React state and lifecycle features from function components. [Next.js](#nextjs) heavily utilizes hooks for its functionality.',
  },
  {
    id: "nextjs",
    label: "Next.js",
    content:
      "# Next.js\n\nNext.js is a React framework that enables functionality such as server-side rendering and generating static websites. It builds upon [React Hooks](#react-hooks) and provides additional features.",
  },
  {
    id: "typescript",
    label: "TypeScript",
    content:
      "# TypeScript\n\nTypeScript is a typed superset of JavaScript that compiles to plain JavaScript. It works well with [React](#react-hooks) and [Next.js](#nextjs) projects.",
  },
  {
    id: "tailwind",
    label: "Tailwind CSS",
    content:
      "# Tailwind CSS\n\nA utility-first CSS framework packed with classes that can be composed to build any design, directly in your markup. It's commonly used with [React](#react-hooks) and [Next.js](#nextjs) projects.",
  },
];

export default function Home() {
  const [nodes, setNodes] = useState<MarkdownNode[]>(initialNodes);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);

  const handleNodeClick = (nodeId: string) => {
    if (connectingFrom === null) {
      setConnectingFrom(nodeId);
      setSelectedNode(nodeId);
    } else if (connectingFrom !== nodeId) {
      // Create new connection
      const newConnection: Connection = {
        source: connectingFrom,
        target: nodeId,
        id: `${connectingFrom}-${nodeId}`,
      };

      setConnections((prev) => {
        // Check if connection already exists
        const exists = prev.some(
          (conn) =>
            (conn.source === connectingFrom && conn.target === nodeId) ||
            (conn.source === nodeId && conn.target === connectingFrom)
        );
        if (exists) return prev;
        return [...prev, newConnection];
      });

      setConnectingFrom(null);
      setSelectedNode(nodeId);
    } else {
      setConnectingFrom(null);
      setSelectedNode(nodeId);
    }
  };

  const handleContentChange = (nodeId: string, newContent: string) => {
    setNodes((prev) =>
      prev.map((node) =>
        node.id === nodeId ? { ...node, content: newContent } : node
      )
    );
  };

  const getNodeContent = (nodeId: string) => {
    return nodes.find((n) => n.id === nodeId)?.content || "";
  };

  const getParentNode = (nodeId: string) => {
    const parentConnection = connections.find((conn) => conn.target === nodeId);
    if (parentConnection) {
      const parentNode = nodes.find(
        (node) => node.id === parentConnection.source
      );
      return parentNode ? { id: parentNode.id, label: parentNode.label } : null;
    }
    return null;
  };

  const getChildNodes = (nodeId: string) => {
    return connections
      .filter((conn) => conn.source === nodeId)
      .map((conn) => {
        const childNode = nodes.find((node) => node.id === conn.target);
        return childNode ? { id: childNode.id, label: childNode.label } : null;
      })
      .filter((node): node is { id: string; label: string } => node !== null);
  };

  return (
    <div className="flex h-screen bg-black text-white">
      <div className="flex-1 border-r border-gray-800">
        <GraphView
          nodes={nodes}
          connections={connections as any}
          onNodeClick={handleNodeClick}
          selectedNode={selectedNode}
          connectingFrom={connectingFrom}
        />
      </div>
      <div className="w-1/3 min-w-[400px] max-w-[600px] border-l border-gray-800">
        <MarkdownViewer
          content={selectedNode ? getNodeContent(selectedNode) : ""}
          isConnecting={connectingFrom !== null}
          onCancelConnection={() => setConnectingFrom(null)}
          onContentChange={(newContent) =>
            selectedNode && handleContentChange(selectedNode, newContent)
          }
          onNodeLinkClick={handleNodeClick}
          parentNode={selectedNode ? getParentNode(selectedNode) : null}
          childNodes={selectedNode ? getChildNodes(selectedNode) : []}
        />
      </div>
    </div>
  );
}
