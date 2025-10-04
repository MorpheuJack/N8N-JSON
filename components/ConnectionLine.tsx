import React from 'react';
import type { WorkflowNode } from '../types';
import { NODE_WIDTH, NODE_HEIGHT } from './WorkflowCanvas';

interface ConnectionLineProps {
  sourceNode: WorkflowNode;
  targetNode: WorkflowNode;
  label?: string;
  isActive: boolean;
}

export function ConnectionLine({ sourceNode, targetNode, label, isActive }: ConnectionLineProps): React.ReactElement {
  const sourceX = sourceNode.position.x + NODE_WIDTH;
  const sourceY = sourceNode.position.y + NODE_HEIGHT / 2;
  const targetX = targetNode.position.x;
  const targetY = targetNode.position.y + NODE_HEIGHT / 2;
  
  // A more robust control point offset calculation.
  // This ensures a smooth curve even for nodes that are far apart vertically
  // or very close horizontally by enforcing a minimum handle length.
  const controlPointOffset = Math.max(50, Math.abs(targetX - sourceX) / 2);

  const pathData = `M ${sourceX} ${sourceY} C ${sourceX + controlPointOffset} ${sourceY}, ${targetX - controlPointOffset} ${targetY}, ${targetX} ${targetY}`;

  const pathId = `path-${sourceNode.id}-${targetNode.id}-${label || 'main'}`;
  
  return (
    <g>
      {/* Static visible connection line */}
      <path 
        id={pathId}
        d={pathData} 
        stroke="url(#static-line-gradient)"
        strokeWidth="2" 
        fill="none" 
        markerEnd="url(#arrowhead)"
      />
      {/* Animated pulse for active connections */}
      {isActive && (
         <path 
          d={pathData} 
          className="animated-pulse-path"
          stroke="url(#pulse-gradient)"
          strokeWidth="4"
          fill="none" 
          filter="url(#line-glow)"
        />
      )}
    </g>
  );
}