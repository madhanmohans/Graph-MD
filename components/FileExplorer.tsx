'use client'

import { useState, useEffect } from 'react'
import { FolderIcon, FileIcon } from 'lucide-react'

interface FileExplorerProps {
  onFileSelect: (filePath: string) => void
}

interface FileNode {
  name: string
  path: string
  type: 'file' | 'directory'
  children?: FileNode[]
}

const FileExplorer: React.FC<FileExplorerProps> = ({ onFileSelect }) => {
  const [files, setFiles] = useState<FileNode[]>([])
  const [selectedFolder, setSelectedFolder] = useState<string>('')

  useEffect(() => {
    // In a real application, you would fetch the file structure from the server
    // For this example, we'll use mock data
    const mockFiles: FileNode[] = [
      {
        name: 'Documents',
        path: '/Documents',
        type: 'directory',
        children: [
          { name: 'note1.md', path: '/Documents/note1.md', type: 'file' },
          { name: 'note2.md', path: '/Documents/note2.md', type: 'file' },
        ],
      },
      {
        name: 'Projects',
        path: '/Projects',
        type: 'directory',
        children: [
          { name: 'project1.md', path: '/Projects/project1.md', type: 'file' },
          { name: 'project2.md', path: '/Projects/project2.md', type: 'file' },
        ],
      },
    ]
    setFiles(mockFiles)
  }, [])

  const renderFileTree = (nodes: FileNode[], level = 0) => {
    return nodes.map((node) => (
      <div key={node.path} className="ml-4">
        <div
          className={`flex items-center cursor-pointer ${
            selectedFolder === node.path ? 'bg-blue-100' : ''
          }`}
          onClick={() => {
            if (node.type === 'directory') {
              setSelectedFolder(node.path)
            } else {
              onFileSelect(node.path)
            }
          }}
        >
          {node.type === 'directory' ? (
            <FolderIcon className="w-4 h-4 mr-2" />
          ) : (
            <FileIcon className="w-4 h-4 mr-2" />
          )}
          {node.name}
        </div>
        {node.children && renderFileTree(node.children, level + 1)}
      </div>
    ))
  }

  return <div className="p-4">{renderFileTree(files)}</div>
}

export default FileExplorer

