import React from 'react';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  labelLeft?: string;
  labelRight?: string;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  className?: string;
}

export const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  labelLeft,
  labelRight,
  iconLeft,
  iconRight,
  className = '',
}) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Left Label/Icon */}
      {(labelLeft || iconLeft) && (
        <div
          className={`flex items-center gap-2 text-sm transition-colors ${
            !checked ? 'text-zinc-900 dark:text-white font-medium' : 'text-zinc-500 dark:text-zinc-500'
          }`}
        >
          {iconLeft && <span>{iconLeft}</span>}
          {labelLeft && <span>{labelLeft}</span>}
        </div>
      )}

      {/* Switch */}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full relative transition-colors border border-border outline-none focus-visible:ring-2 focus-visible:ring-white/20 ${
          checked ? 'bg-zinc-800 dark:bg-white' : 'bg-surface dark:bg-surface'
        }`}
      >
        <span className="sr-only">Toggle</span>
        <div
          className={`absolute top-0.5 w-4 h-4 rounded-full transition-all duration-300 shadow-sm ${
            checked ? 'bg-white dark:bg-black left-[22px]' : 'bg-zinc-400 dark:bg-zinc-400 left-[3px]'
          }`}
        />
      </button>

      {/* Right Label/Icon */}
      {(labelRight || iconRight) && (
        <div
          className={`flex items-center gap-2 text-sm transition-colors ${
            checked ? 'text-zinc-900 dark:text-white font-medium' : 'text-zinc-500 dark:text-zinc-500'
          }`}
        >
          {iconRight && <span>{iconRight}</span>}
          {labelRight && <span>{labelRight}</span>}
        </div>
      )}
    </div>
  );
};
