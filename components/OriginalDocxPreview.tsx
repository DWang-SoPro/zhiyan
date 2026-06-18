import React, { useEffect, useRef, useState } from 'react';
import { Download, Loader2, ZoomIn, ZoomOut, RotateCcw, FileText } from 'lucide-react';
import { renderAsync } from 'docx-preview';

interface OriginalDocxPreviewProps {
  file: File;
}

const PAGE_WIDTH_MM = 210;

export const OriginalDocxPreview: React.FC<OriginalDocxPreviewProps> = ({ file }) => {
  const [scale, setScale] = useState(0.85);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const renderedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    renderedRef.current = false;

    const render = async () => {
      if (!containerRef.current) return;

      setLoading(true);
      setError(null);

      try {
        // Clear any previous preview before rendering the new document
        containerRef.current.innerHTML = '';

        const blob = new Blob([await file.arrayBuffer()]);
        await renderAsync(blob, containerRef.current, undefined, {
          className: 'docx-preview',
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          breakPages: true,
        });

        renderedRef.current = true;
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.message || '无法加载 Word 文档预览');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    render();

    return () => {
      cancelled = true;
    };
  }, [file]);

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.1, 2.0));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.1, 0.4));
  const handleResetZoom = () => setScale(0.85);

  const handleDownload = () => {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-[#18181b]">
      {/* Toolbar */}
      <div className="h-12 bg-white dark:bg-[#27272a] border-b border-zinc-200 dark:border-black/50 flex items-center justify-between px-4 shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-2 px-2 py-1 rounded bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/5 text-zinc-600 dark:text-neutral-400">
          <FileText size={14} />
          <span className="text-xs font-mono font-medium truncate max-w-[180px]">{file.name}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 mr-2 bg-slate-50 dark:bg-black/30 rounded-lg p-0.5 border border-slate-200 dark:border-white/5">
            <button
              onClick={handleZoomOut}
              className="p-1.5 text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-colors"
              title="缩小"
            >
              <ZoomOut size={14} />
            </button>
            <span className="text-[10px] w-10 text-center text-zinc-500 dark:text-neutral-500 font-mono">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="p-1.5 text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-colors"
              title="放大"
            >
              <ZoomIn size={14} />
            </button>
            <button
              onClick={handleResetZoom}
              className="p-1.5 text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-colors border-l border-slate-200 dark:border-white/5 ml-1"
              title="重置"
            >
              <RotateCcw size={14} />
            </button>
          </div>

          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs transition-colors"
          >
            <Download size={12} />
            <span className="hidden sm:inline">原文件</span>
          </button>
        </div>
      </div>

      {/* DOCX Pages */}
      <div className="flex-1 overflow-auto bg-slate-100 dark:bg-[#1e1e20] flex justify-center py-8 scroll-smooth">
        {loading && (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <Loader2 size={32} className="animate-spin text-blue-500" />
            <span className="text-sm text-zinc-500 dark:text-zinc-400">正在加载 Word 文档预览...</span>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center justify-center h-full gap-3 px-8 text-center">
            <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">请尝试刷新页面或重新上传简历</p>
          </div>
        )}

        {!error && (
          <div
            className="relative"
            style={{
              width: `${PAGE_WIDTH_MM * scale}mm`,
              minHeight: '100%',
            }}
          >
            <div
              ref={containerRef}
              className="absolute top-0 left-0 origin-top-left"
              style={{
                width: `${PAGE_WIDTH_MM}mm`,
                transform: `scale(${scale})`,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default OriginalDocxPreview;
