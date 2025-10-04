export interface Position {
  x: number;
  y: number;
}

export interface WorkflowNode {
  id: string;
  type: string;
  label: string;
  position: Position;
  parameters: any; // Add parameters to hold the original node data
}

export interface Connection {
  source: string;
  target: string;
  label?: string;
}

export interface Workflow {
  nodes: WorkflowNode[];
  connections: Connection[];
}