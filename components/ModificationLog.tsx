import React from 'react';
import { ModificationLogEntry } from '../types/resume';
import { Undo2, ChevronDown, ChevronUp } from 'lucide-react';

interface ModificationLogProps {
  entries: ModificationLogEntry[];
  onUndo: (id: string) => void;
  className?: string;
}

export const ModificationLog: React.FC<ModificationLogProps> = ({
  entries,
  onUndo,
  className,
}) => {
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  return (
    <div className={`space-y-2 ${className}`}>
      <h3 className="text-sm font-medium mb-3">修改日志</h3>
      {entries.map((entry) => (
        <div
          key={entry.id}
          className={`
            p-3 rounded-lg border text-sm
            ${entry.undone 
              ? 'opacity-50 border-zinc-200 dark:border-white/5' 
              : 'border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5'
            }
          `}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={entry.undone ? 'line-through' : ''}>
                {entry.undone ? '已撤销: ' : '已修改: '}
                {entry.description}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                className="p-1 hover:bg-zinc-200 dark:hover:bg-white/10 rounded"
              >
                {expandedId === entry.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {!entry.undone && (
                <button
                  onClick={() => onUndo(entry.id)}
                  className="p-1 hover:bg-zinc-200 dark:hover:bg-white/10 rounded text-blue-500"
                  title="撤销"
                >
                  <Undo2 size={14} />
                </button>
              )}
            </div>
          </div>
          
          {expandedId === entry.id && entry.original && (
            <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-white/10 text-xs">
              <div className="text-red-500 line-through mb-1">{entry.original}</div>
              <div className="text-green-500">{entry.modified}</div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
