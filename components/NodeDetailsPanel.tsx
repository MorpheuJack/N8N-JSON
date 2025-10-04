import React from 'react';
import type { WorkflowNode } from '../types';

interface NodeDetailsPanelProps {
  node: WorkflowNode;
  onClose: () => void;
}

const DetailSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-4">
    <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2 px-1">{title}</h3>
    <div className="p-3 bg-[#0D0D0F] border border-neutral-800/60 rounded-lg text-neutral-300">{children}</div>
  </div>
);

const CodeBlock: React.FC<{ code: string }> = ({ code }) => (
    <pre className="text-xs font-mono whitespace-pre-wrap break-words text-neutral-400">
        <code>{code}</code>
    </pre>
);

export function NodeDetailsPanel({ node, onClose }: NodeDetailsPanelProps): React.ReactElement {
  const { label, type, parameters } = node;

  const displayType = (type.split('.').pop() || 'Node')
    .replace('loopOverItems', 'Loop')
    .replace('openAiChat', 'OpenAI')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();

  const renderParameters = () => {
    if (!parameters || Object.keys(parameters).length === 0) {
      return <p className="text-neutral-500 italic p-3 text-sm">No parameters for this node.</p>;
    }
    
    if (type.includes('code')) {
        return <DetailSection title="JavaScript Code"><CodeBlock code={parameters.jsCode} /></DetailSection>;
    }

    if (type.includes('openAiChat')) {
        return (
            <div>
                {parameters.options?.messages?.map((msg: any, index: number) => (
                    <DetailSection title={`${msg.role} message`} key={index}>
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    </DetailSection>
                ))}
            </div>
        );
    }

    if (type.includes('if')) {
        return (
             <DetailSection title="Conditions">
                <pre className="text-xs font-mono whitespace-pre-wrap text-neutral-400">
                    {JSON.stringify(parameters.conditions, null, 2)}
                </pre>
             </DetailSection>
        );
    }
    
    return (
      <DetailSection title="Parameters">
        <pre className="text-xs font-mono whitespace-pre-wrap text-neutral-400">
          {JSON.stringify(parameters, null, 2)}
        </pre>
      </DetailSection>
    );
  };

  return (
    <div className="h-full flex flex-col p-4 bg-transparent">
        <div className="flex justify-between items-center mb-6 flex-shrink-0">
            <div>
                 <p className="text-sm text-blue-400 font-medium uppercase tracking-wider">{displayType}</p>
                 <h2 className="text-xl font-medium text-neutral-100 tracking-tight" title={label}>{label}</h2>
            </div>
            <button 
                onClick={onClose} 
                className="p-1 rounded-full text-neutral-500 hover:bg-neutral-800 hover:text-neutral-200 transition-colors"
                aria-label="Close details panel"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>

        <div className="flex-grow overflow-y-auto pr-2 details-panel-scroll">
            {renderParameters()}
        </div>
    </div>
  );
}