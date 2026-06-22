import React, { useEffect, useState, useRef, useCallback } from 'react';
import { UploadCloud, FileText, X, AlertCircle } from 'lucide-react';
import { ProgressBar } from './ProgressBar';
import { useI18n } from '../../i18n';

interface FileUploadProps {
  accept?: string;
  maxSize?: number; // in bytes, default 10MB (10 * 1024 * 1024)
  onUpload: (file: File) => void;
  onError?: (error: string) => void;
  className?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  accept,
  maxSize = 10 * 1024 * 1024,
  onUpload,
  onError,
  className = '',
}) => {
  const { t } = useI18n();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressTimerRef = useRef<number | null>(null);
  const completionTimerRef = useRef<number | null>(null);

  const clearUploadTimers = useCallback(() => {
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    if (completionTimerRef.current !== null) {
      window.clearTimeout(completionTimerRef.current);
      completionTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearUploadTimers, [clearUploadTimers]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const validateAndProcessFile = (selectedFile: File) => {
    clearUploadTimers();
    setErrorMsg(null);
    if (selectedFile.size > maxSize) {
      const msg = t('resumeOptimize.upload.fileTooLarge', { size: maxSize / (1024 * 1024) });
      setErrorMsg(msg);
      onError?.(msg);
      return;
    }

    setFile(selectedFile);
    setIsUploading(true);
    setProgress(0);

    // Mock upload progress
    progressTimerRef.current = window.setInterval(() => {
      setProgress((prev) => Math.min(prev + 10, 90));
    }, 100);
    completionTimerRef.current = window.setTimeout(() => {
      clearUploadTimers();
      setProgress(100);
      setIsUploading(false);
      onUpload(selectedFile);
    }, 1000);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  }, [maxSize, onUpload, onError]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const removeFile = () => {
    clearUploadTimers();
    setFile(null);
    setErrorMsg(null);
    setProgress(0);
    setIsUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div className={`w-full ${className}`}>
      {!file ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-2xl transition-all cursor-pointer group ${
            isDragging
              ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-500/10'
              : errorMsg
              ? 'border-rose-500/50 bg-rose-50/30 dark:bg-rose-500/5'
              : 'border-zinc-200 dark:border-white/10 hover:border-zinc-300 dark:hover:border-white/20 bg-zinc-50/50 dark:bg-surface'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleChange}
            accept={accept}
            className="hidden"
          />
          <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-5 transition-transform group-hover:scale-110 ${
            errorMsg ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-500' : 'bg-zinc-100 dark:bg-white/5 text-zinc-500 dark:text-zinc-400'
          }`}>
            {errorMsg ? <AlertCircle size={28} /> : <UploadCloud size={28} />}
          </div>
          <p className="text-base font-medium text-zinc-900 dark:text-white mb-2">
            {isDragging ? t('resumeOptimize.upload.dropFile') : t('resumeOptimize.upload.clickOrDrag')}
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center max-w-[240px]">
            {t('resumeOptimize.upload.fileHint', {
              accept: accept || t('resumeOptimize.upload.anyFile'),
              size: maxSize / (1024 * 1024),
            })}
          </p>
          {errorMsg && (
            <p className="text-sm text-rose-500 font-medium mt-3 animate-fade-in">{errorMsg}</p>
          )}
        </div>
      ) : (
        <div className="bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-2xl p-4 animate-fade-in">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-white/5 flex flex-shrink-0 items-center justify-center text-zinc-500 dark:text-zinc-400">
                <FileText size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-zinc-900 dark:text-white truncate">{file.name}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">{formatSize(file.size)}</p>
              </div>
            </div>
            {!isUploading && (
              <button 
                onClick={removeFile}
                className="p-1.5 text-zinc-400 hover:text-black dark:text-zinc-500 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-white/10 rounded-lg transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>
          {isUploading && (
            <div className="mt-2">
              <ProgressBar value={progress} size="sm" color="blue" animated />
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 text-center mt-1">Uploading...</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
