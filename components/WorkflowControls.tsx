import React from 'react';
import { PlayIcon, ResetIcon, CenterIcon, ZoomInIcon, ZoomOutIcon, MagicIcon } from './icons';

interface WorkflowControlsProps {
  onRun: () => void;
  onCenter: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onAutoLayout: () => void;
  isSimulating: boolean;
}

const ControlButton: React.FC<{ onClick: () => void; children: React.ReactNode; 'aria-label': string; }> = (props) => (
  <button 
    onClick={props.onClick} 
    className="p-3 text-neutral-400 hover:text-neutral-100 hover:bg-white/5 rounded-full transition-colors duration-200 focus:outline-none"
    aria-label={props['aria-label']}
  >
    {props.children}
  </button>
);


export function WorkflowControls({ onRun, onCenter, onZoomIn, onZoomOut, isSimulating, onAutoLayout }: WorkflowControlsProps): React.ReactElement {
  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center justify-center">
       <div className="flex items-center gap-1 p-1 bg-[#1A1B1E] border border-neutral-800/70 rounded-full shadow-2xl shadow-black/30">
         <ControlButton onClick={onRun} aria-label={isSimulating ? 'Reset simulation' : 'Run simulation'}>
           {isSimulating ? <ResetIcon /> : <PlayIcon />}
         </ControlButton>
         <div className="w-px h-6 bg-neutral-800 mx-1"></div>
         <ControlButton onClick={onCenter} aria-label="Center view">
           <CenterIcon />
         </ControlButton>
         <ControlButton onClick={onAutoLayout} aria-label="Auto layout">
           <MagicIcon />
         </ControlButton>
         <div className="w-px h-6 bg-neutral-800 mx-1"></div>
         <ControlButton onClick={onZoomIn} aria-label="Zoom in">
           <ZoomInIcon />
         </ControlButton>
         <ControlButton onClick={onZoomOut} aria-label="Zoom out">
           <ZoomOutIcon />
         </ControlButton>
       </div>
    </div>
  );
}