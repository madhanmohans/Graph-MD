export interface MarkdownNode {
  id: string;
  label: string;
  content: string;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface Connection {
  id: string;
  source: string;
  target: string;
}

export interface Point {
  x: number;
  y: number;
}
