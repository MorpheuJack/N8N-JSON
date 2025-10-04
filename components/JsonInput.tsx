import React from 'react';

interface JsonInputProps {
  value: string;
  onChange: (value: string) => void;
  error: string | null;
}

export function JsonInput({ value, onChange, error }: JsonInputProps): React.ReactElement {
  return (
    <div className="flex flex-col flex-grow p-4 bg-transparent h-full">
      <div className="relative flex-grow">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-full p-4 bg-[#0D0D0F] border border-neutral-800/60 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/0 text-sm font-mono text-neutral-400 transition-colors"
          placeholder="Paste your workflow JSON here..."
          spellCheck="false"
        />
      </div>
      {error && (
        <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-sm">
          <strong>Error:</strong> {error}
        </div>
      )}
    </div>
  );
}