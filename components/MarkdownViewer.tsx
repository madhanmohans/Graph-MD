"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Eye, Edit2 } from "lucide-react";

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
  const [isPreview, setIsPreview] = useState(false);
  const [editContent, setEditContent] = useState(content);

  useEffect(() => {
    setEditContent(content);
  }, [content]);

  const renderMarkdown = (text: string) => {
    const contentWithLinks = text.replace(
      /\[(.*?)\]$$#(.*?)$$/g,
      (match, label, id) =>
        `<a href="#" class="text-blue-400 hover:text-blue-300 hover:underline" data-node-id="${id}">${label}</a>`
    );

    return (
      <div
        className="prose prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: contentWithLinks }}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (target.tagName === "A" && target.dataset.nodeId) {
            e.preventDefault();
            onNodeLinkClick(target.dataset.nodeId);
          }
        }}
      />
    );
  };

  const handleBlur = () => {
    onContentChange(editContent);
  };

  const handlePreviewToggle = () => {
    if (!isPreview) {
      onContentChange(editContent);
    }
    setIsPreview(!isPreview);
  };

  return (
    <div className="h-full flex flex-col">
      {isConnecting && (
        <div className="p-4 bg-gray-900 border-b border-gray-800">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">
              Click another note to create a connection
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={onCancelConnection}
              className="text-gray-400 hover:text-white"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
      <div className="flex justify-end p-4 border-b border-gray-800">
        <Button size="sm" variant="ghost" onClick={handlePreviewToggle}>
          {isPreview ? (
            <>
              <Edit2 className="w-4 h-4 mr-2" />
              Edit
            </>
          ) : (
            <>
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </>
          )}
        </Button>
      </div>
      <div className="flex-1 p-6 overflow-auto">
        {content ? (
          isPreview ? (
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
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              onBlur={handleBlur}
              className="min-h-[500px] font-mono bg-gray-900 border-gray-800"
            />
          )
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Select a note to view its content
          </div>
        )}
      </div>
    </div>
  );
}
