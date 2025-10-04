import React from 'react';
import type { WorkflowNode } from '../types';
import { StartIcon, CodeIcon, ConditionIcon, ChatIcon, DefaultIcon, LoopIcon, MergeIcon, SetIcon } from './icons';

interface NodeComponentProps {
  node: WorkflowNode;
  width: number;
  height: number;
  isSelected: boolean;
  isActive: boolean;
  isDragging: boolean;
  onClick: () => void;
  onMouseDown: (e: React.MouseEvent) => void;
}

const NodeIcon = ({ type }: { type: string }) => {
  const iconClass = "w-5 h-5 text-neutral-400";
  if (type.includes('start')) return <StartIcon className={iconClass} />;
  if (type.includes('set')) return <SetIcon className={iconClass} />;
  if (type.includes('loopOverItems')) return <LoopIcon className={iconClass} />;
  if (type.includes('if')) return <ConditionIcon className={iconClass} />;
  if (type.includes('openAiChat')) return <ChatIcon className={iconClass} />;
  if (type.includes('merge')) return <MergeIcon className={iconClass} />;
  if (type.includes('code')) return <CodeIcon className={iconClass} />;
  return <DefaultIcon className={iconClass} />;
};

export function NodeComponent({ node, width, height, isSelected, isActive, isDragging, onClick, onMouseDown }: NodeComponentProps): React.ReactElement {
  const typeColorMap: { [key: string]: { main: string; glow: string } } = {
    start:         { main: 'rgb(34 197 94)',   glow: 'rgba(34, 197, 94, 0.5)' },
    set:           { main: 'rgb(148 163 184)', glow: 'rgba(148, 163, 184, 0.4)' },
    loopOverItems: { main: 'rgb(34 211 238)',  glow: 'rgba(34, 211, 238, 0.5)' },
    if:            { main: 'rgb(168 85 247)',  glow: 'rgba(168, 85, 247, 0.5)' },
    openAiChat:    { main: 'rgb(96 165 250)',  glow: 'rgba(96, 165, 250, 0.5)' },
    merge:         { main: 'rgb(251 146 60)',  glow: 'rgba(251, 146, 60, 0.5)' },
    code:          { main: 'rgb(129 140 248)', glow: 'rgba(129, 140, 248, 0.5)' },
    default:       { main: 'rgb(115 115 115)', glow: 'rgba(115, 115, 115, 0.4)' },
  };
  
  const nodeTypeKey = Object.keys(typeColorMap).find(key => node.type.includes(key)) || 'default';
  const colors = typeColorMap[nodeTypeKey];

  const displayType = (node.type.split('.').pop() || 'Node')
    .replace('loopOverItems', 'Loop')
    .replace('openAiChat', 'OpenAI')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();

  const containerClasses = [
    'node-container',
    'absolute cursor-pointer rounded-[14px]',
    'border-[1.5px] border-white/10', // Base polished border
    'bg-[#1A1B1E]/70', // Use a semi-transparent base
    'backdrop-blur-lg', // Glass effect
    'shadow-xl shadow-black/40',
    isSelected ? 'node-selected' : '',
    isActive ? 'node-active' : '',
    isDragging ? 'is-dragging' : ''
  ].join(' ');

  return (
    <div
      onClick={onClick}
      onMouseDown={onMouseDown}
      style={{
        top: node.position.y,
        left: node.position.x,
        width: `${width}px`,
        height: `${height}px`,
        zIndex: isSelected || isActive ? 10 : 1,
      }}
      className={containerClasses}
    >
      {/* Top highlight / Sheen */}
      <div 
        className="absolute top-0 left-0 right-0 h-1/2 rounded-t-[13px]"
        style={{ background: 'radial-gradient(circle at 50% -50%, rgba(255, 255, 255, 0.1), transparent 70%)' }}
      ></div>

      <div className="relative w-full h-full flex items-center p-3 z-10">
        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center">
          <NodeIcon type={node.type} />
        </div>
        
        <div className="ml-2 flex-grow overflow-hidden">
          <p className="text-sm font-medium text-neutral-200 truncate" title={node.label}>{node.label}</p>
          <p className="text-xs text-neutral-500 font-normal uppercase tracking-wide">{displayType}</p>
        </div>
        
        {/* Glowing Type Indicator Orb */}
        <div 
          className="flex-shrink-0 ml-2 w-2.5 h-2.5 rounded-full"
          style={{
            background: colors.main,
            boxShadow: `0 0 8px 1px ${colors.glow}`,
          }}
        ></div>
      </div>
    </div>
  );
}