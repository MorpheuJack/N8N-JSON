import React, { useMemo, useState, WheelEvent, MouseEvent, useCallback, useEffect } from 'react';
import type { Workflow, Position } from '../types';
import { NodeComponent } from './NodeComponent';
import { ConnectionLine } from './ConnectionLine';
import { WorkflowControls } from './WorkflowControls';

export const NODE_WIDTH = 320;
export const NODE_HEIGHT = 64;
const MIN_ZOOM = 0.2;
const MAX_ZOOM = 2;

interface WorkflowCanvasProps {
  workflow: Workflow;
  selectedNodeId: string | null;
  onNodeSelect: (nodeId: string | null) => void;
  onNodeMove: (nodeId: string, position: Position) => void;
  isSimulating: boolean;
  onRunSimulation: () => void;
  onAutoLayout: () => void;
  activeNodeIds: string[];
  activeConnectionIds: string[];
}

export function WorkflowCanvas({ 
  workflow,
  selectedNodeId,
  onNodeSelect,
  onNodeMove,
  isSimulating,
  onRunSimulation,
  onAutoLayout,
  activeNodeIds,
  activeConnectionIds
}: WorkflowCanvasProps): React.ReactElement {
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });
  const [draggedNode, setDraggedNode] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);

  const nodesById = useMemo(() => {
    return new Map(workflow.nodes.map(node => [node.id, node]));
  }, [workflow.nodes]);
  
  const centerView = useCallback(() => {
    if (workflow.nodes.length === 0) return;

    const nodes = workflow.nodes;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    nodes.forEach(node => {
        minX = Math.min(minX, node.position.x);
        minY = Math.min(minY, node.position.y);
        maxX = Math.max(maxX, node.position.x + NODE_WIDTH);
        maxY = Math.max(maxY, node.position.y + NODE_HEIGHT);
    });

    const canvasEl = document.querySelector('.workflow-canvas-container');
    if (!canvasEl) return;
    const { width: canvasWidth, height: canvasHeight } = canvasEl.getBoundingClientRect();

    const workflowWidth = maxX - minX;
    const workflowHeight = maxY - minY;

    const scaleX = canvasWidth / (workflowWidth + 200); // Add padding
    const scaleY = canvasHeight / (workflowHeight + 200);
    const newScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.min(scaleX, scaleY, 1)));

    const newX = (canvasWidth / 2) - ((minX + workflowWidth / 2) * newScale);
    const newY = (canvasHeight / 2) - ((minY + workflowHeight / 2) * newScale);
    
    setTransform({ x: newX, y: newY, scale: newScale });
  }, [workflow.nodes]);

  useEffect(() => {
    centerView();
  }, [centerView]);

  const handleZoom = (direction: number) => {
    const zoomFactor = 1 + direction * 0.2;
    setTransform(prev => {
        const newScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev.scale * zoomFactor));
        return { ...prev, scale: newScale };
    });
  }

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const zoomFactor = 1 - e.deltaY * 0.001;
    const newScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, transform.scale * zoomFactor));

    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const newX = mouseX - (mouseX - transform.x) * (newScale / transform.scale);
    const newY = mouseY - (mouseY - transform.y) * (newScale / transform.scale);

    setTransform({ x: newX, y: newY, scale: newScale });
  };
  
  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    // Prevent panning when interacting with nodes or controls.
    if (target.closest('.node-container') || target.closest('button')) {
      return;
    }

    setIsPanning(true);
    setStartPan({ x: e.clientX - transform.x, y: e.clientY - transform.y });
    e.currentTarget.style.cursor = 'grabbing';
  };

  const handleNodeMouseDown = useCallback((e: React.MouseEvent, nodeId: string) => {
      const node = nodesById.get(nodeId);
      if (!node) return;
      e.stopPropagation();

      const canvasX = (e.clientX - transform.x) / transform.scale;
      const canvasY = (e.clientY - transform.y) / transform.scale;
      
      setDraggedNode({
          id: nodeId,
          offsetX: canvasX - node.position.x,
          offsetY: canvasY - node.position.y,
      });
  }, [transform, nodesById]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (draggedNode) {
      const newX = (e.clientX - transform.x) / transform.scale - draggedNode.offsetX;
      const newY = (e.clientY - transform.y) / transform.scale - draggedNode.offsetY;
      onNodeMove(draggedNode.id, { x: newX, y: newY });
    } else if (isPanning) {
      setTransform(prev => ({ ...prev, x: e.clientX - startPan.x, y: e.clientY - startPan.y }));
    }
  };
  
  const handleMouseUp = (e: MouseEvent<HTMLDivElement>) => {
    setIsPanning(false);
    setDraggedNode(null);
    e.currentTarget.style.cursor = 'grab';
  };

  return (
    <div 
      className="w-full h-full relative overflow-hidden cursor-grab workflow-canvas-container"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <WorkflowControls 
        onRun={onRunSimulation}
        onCenter={centerView}
        onZoomIn={() => handleZoom(1)}
        onZoomOut={() => handleZoom(-1)}
        onAutoLayout={onAutoLayout}
        isSimulating={isSimulating}
      />
      <div 
        className="absolute top-0 left-0"
        style={{ 
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            transition: 'transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)'
        }}
      >
        <div className="absolute top-[-5000px] left-[-5000px] w-[10000px] h-[10000px] workflow-background" />

        <svg className="absolute top-0 left-0" style={{ width: '100%', height: '100%', overflow: 'visible', zIndex: 0 }}>
          <defs>
              <linearGradient id="static-line-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style={{stopColor: 'rgba(59, 130, 246, 0.1)'}} />
                  <stop offset="100%" style={{stopColor: 'rgba(96, 165, 250, 0.4)'}} />
              </linearGradient>
              <marker
                id="arrowhead"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="8"
                markerHeight="8"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(96, 165, 250, 0.6)" />
              </marker>
              <linearGradient id="pulse-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style={{stopColor: 'rgba(59, 130, 246, 0)'}} />
                  <stop offset="50%" style={{stopColor: 'rgba(96, 165, 250, 1)'}} />
                  <stop offset="100%" style={{stopColor: 'rgba(59, 130, 246, 0)'}} />
              </linearGradient>
              <filter id="line-glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                  </feMerge>
              </filter>
          </defs>
          <g>
            {workflow.connections.map((conn, index) => {
              const sourceNode = nodesById.get(conn.source);
              const targetNode = nodesById.get(conn.target);
              if (!sourceNode || !targetNode) return null;
              
              const connectionId = `${conn.source}-${conn.target}`;
              const isActive = activeConnectionIds.includes(connectionId);

              return (
                <ConnectionLine 
                  key={`${connectionId}-${index}`} 
                  sourceNode={sourceNode} 
                  targetNode={targetNode} 
                  label={conn.label}
                  isActive={isActive}
                />
              );
            })}
          </g>
        </svg>
        
        <div className="relative">
          {workflow.nodes.map(node => (
            <NodeComponent 
              key={node.id} 
              node={node} 
              width={NODE_WIDTH} 
              height={NODE_HEIGHT} 
              isSelected={selectedNodeId === node.id}
              isActive={activeNodeIds.includes(node.id)}
              isDragging={draggedNode?.id === node.id}
              onClick={() => onNodeSelect(node.id)}
              onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}