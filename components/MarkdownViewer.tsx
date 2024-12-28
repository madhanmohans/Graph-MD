"use client";

import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import ReactMarkdown from "react-markdown";

interface MarkdownViewerProps {
  content: string;
  isConnecting: boolean;
  onCancelConnection: () => void;
  onContentChange: (newContent: string) => void;
  onNodeLinkClick: (nodeId: string) => void;
  parentNode: { id: string; label: string } | null;
  childNodes: Array<{ id: string; label: string }>;
}

export function MarkdownViewer({
  content,
  isConnecting,
  onCancelConnection,
  onContentChange,
  onNodeLinkClick,
  parentNode,
  childNodes,
}: MarkdownViewerProps) {
  const [editingLine, setEditingLine] = useState<number | null>(null);
  const [editContent, setEditContent] = useState(content);

  useEffect(() => {
    setEditContent(content);
  }, [content]);

  const renderMarkdown = (text: string) => {
    const lines = text.split('\n');
    const processedText = text.replace(
      /\[(.*?)\]\(#(.*?)\)/g,
      (match, label, id) => `[${label}](#${id})`
    );

    return lines.map((line, index) => {
      if (index === editingLine) {
        return (
          <div key={index} className="py-1 h-full">
            <Textarea
              value={line}
              onChange={(e) => {
                const newLines = [...lines];
                newLines[index] = e.target.value;
                if (e.target.value.includes('\n')) {
                  // Split the content on newlines and update lines array
                  const splitLines = e.target.value.split('\n');
                  newLines.splice(index, 1, ...splitLines);
                } else {
                  newLines[index] = e.target.value;
                }
                setEditContent(newLines.join('\n'));
              }}
              onBlur={(e) => {
                // Only update if content changed
                if (editContent !== content) {
                  onContentChange(editContent);
                }
                setEditingLine(null);
              }}
              className="w-full h-full min-h-[inherit] font-mono bg-transparent border border-gray-700 rounded p-2 m-0.5 focus:ring-1 focus:ring-blue-500 resize-none"
              autoFocus
              style={{
                overflow: 'auto'
              }}
            />
          </div>
        );
      }

      return (
        <div
          key={index}
          onClick={() => setEditingLine(index)}
          className="cursor-pointer hover:bg-gray-800/30 py-1 rounded transition-colors"
        >
          <ReactMarkdown
            className="prose prose-invert max-w-none"
            components={{
              a: ({ href, children }) => {
                const nodeId = href?.replace('#', '');
                return (
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (nodeId) onNodeLinkClick(nodeId);
                    }}
                    className="text-blue-400 hover:text-blue-300 hover:underline"
                  >
                    {children}
                  </button>
                );
              }
            }}
          >
            {line}
          </ReactMarkdown>
        </div>
      );
    });
  };

  return (
    <div className="h-full flex flex-col">
      {isConnecting && (
        <div className="p-4 bg-gray-900 border-b border-gray-800">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">
              Click another note to create a connection
            </span>
            <button
              onClick={onCancelConnection}
              className="text-gray-400 hover:text-white px-3 py-1 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      <div className="flex-1 p-6 overflow-auto">
        {content ? (
          <>
            {parentNode && (
              <div className="mb-4">
                <span className="text-sm text-gray-400">Parent: </span>
                <button
                  onClick={() => onNodeLinkClick(parentNode.id)}
                  className="text-blue-400 hover:text-blue-300 hover:underline"
                >
                  {parentNode.label}
                </button>
              </div>
            )}
            {renderMarkdown(editContent)}
            {childNodes.length > 0 && (
              <div className="mt-4">
                <span className="text-sm text-gray-400">Child nodes: </span>
                {childNodes.map((node, index) => (
                  <span key={node.id}>
                    <button
                      onClick={() => onNodeLinkClick(node.id)}
                      className="text-blue-400 hover:text-blue-300 hover:underline"
                    >
                      {node.label}
                    </button>
                    {index < childNodes.length - 1 && ", "}
                  </span>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Select a note to view its content
          </div>
        )}
      </div>
    </div>
  );
}
