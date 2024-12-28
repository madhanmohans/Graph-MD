"use client";

import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";

interface MarkdownViewerProps {
  filePath: string | null;
}

const MarkdownViewer: React.FC<MarkdownViewerProps> = ({ filePath }) => {
  const [content, setContent] = useState<string>("");

  useEffect(() => {
    if (filePath) {
      // In a real application, you would fetch the file content from the server
      // For this example, we'll use mock data
      const mockContent = `
# ${filePath}

This is a sample markdown content for the file ${filePath}.

## Features

- Organize markdown files
- Create connections between files
- Visualize connections in a graph

## Todo

- [ ] Implement file reading
- [ ] Add editing capabilities
- [ ] Improve graph visualization
      `;
      setContent(mockContent);
    } else {
      setContent("");
    }
  }, [filePath]);

  return (
    <div className="p-4">
      {filePath ? (
        <ReactMarkdown>{content}</ReactMarkdown>
      ) : (
        <p>Select a file to view its content</p>
      )}
    </div>
  );
};

export default MarkdownViewer;
