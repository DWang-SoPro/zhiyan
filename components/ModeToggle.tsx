import React, { useState } from 'react';
import { ResumeMode } from '../types/resume';
import { Toggle } from './shared/Toggle';
import { Users, Zap } from 'lucide-react';
import { useI18n } from '../i18n';

interface ModeToggleProps {
  mode: ResumeMode;
  onChange: (mode: ResumeMode) => void;
  disabled?: boolean;
  className?: string;
}

export const ModeToggle: React.FC<ModeToggleProps> = ({
  mode,
  onChange,
  disabled = false,
  className,
}) => {
  const { t } = useI18n();
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingMode, setPendingMode] = useState<ResumeMode | null>(null);

  const handleToggle = (checked: boolean) => {
    const newMode = checked ? 'autopilot' : 'copilot';
    
    if (newMode === 'autopilot') {
      // Show confirmation before switching to autopilot
      setPendingMode(newMode);
      setShowConfirm(true);
    } else {
      // Switch to copilot immediately
      onChange(newMode);
    }
  };

  const confirmSwitch = () => {
    if (pendingMode) {
      onChange(pendingMode);
      setShowConfirm(false);
      setPendingMode(null);
    }
  };

  const cancelSwitch = () => {
    setShowConfirm(false);
    setPendingMode(null);
  };

  return (
    <>
      <div className={`flex items-center gap-3 ${className}`}>
        <Toggle
          checked={mode === 'autopilot'}
          onChange={handleToggle}
          labelLeft={t('resumeGenerate.chat.mode.copilot')}
          labelRight={t('resumeGenerate.chat.mode.autopilot')}
          iconLeft={<Users className="w-4 h-4" />}
          iconRight={<Zap className="w-4 h-4" />}
        />
        
        {/* Mode indicator badge */}
        <span className={`
          text-xs px-2 py-0.5 rounded-full
          ${mode === 'copilot' 
            ? 'bg-blue-500/20 text-blue-500' 
            : 'bg-purple-500/20 text-purple-500'
          }
        `}>
          {mode === 'copilot' ? t('resumeGenerate.chat.mode.copilotFull') : t('resumeGenerate.chat.mode.autopilotFull')}
        </span>
      </div>

      {/* Confirmation Dialog */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-[#18181b] rounded-2xl p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-2">{t('resumeOptimize.modeSwitch.title')}</h3>
            <p className="text-muted-foreground mb-6">
              {t('resumeOptimize.modeSwitch.description')}
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={cancelSwitch}
                className="px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              >
                {t('resumeOptimize.modeSwitch.cancel')}
              </button>
              <button
                onClick={confirmSwitch}
                className="px-4 py-2 text-sm font-medium bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors"
              >
                {t('resumeOptimize.modeSwitch.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};