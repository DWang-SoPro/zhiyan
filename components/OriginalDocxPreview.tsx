import React, { useEffect, useRef, useState } from 'react';
import { Loader2, ZoomIn, ZoomOut, RotateCcw, FileText } from 'lucide-react';
import { renderAsync } from 'docx-preview';

interface OriginalDocxPreviewProps {
  documentBlob: Blob;
  fileName?: string;
  defaultScale?: number;
}

const PAGE_WIDTH_MM = 210;
const PAGE_HEIGHT_MM = 297;

export const OriginalDocxPreview: React.FC<OriginalDocxPreviewProps> = ({ documentBlob, fileName, defaultScale }) => {
  const [scale, setScale] = useState(defaultScale ?? 0.85);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [docHeight, setDocHeight] = useState(PAGE_HEIGHT_MM);
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    const render = async () => {
      if (!containerRef.current) return;

      setLoading(true);
      setError(null);

      try {
        // Clear any previous preview before rendering the new document
        containerRef.current.innerHTML = '';

        const blob = new Blob([await documentBlob.arrayBuffer()]);
        await renderAsync(blob, containerRef.current, undefined, {
          className: 'docx-preview',
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          breakPages: true,
        });

        // Measure rendered document height to avoid duplicated/empty space
        if (containerRef.current && !cancelled) {
          const wrapper = containerRef.current.querySelector('.docx-preview') as HTMLElement | null;
          if (wrapper) {
            const pages = wrapper.querySelectorAll('.docx-preview > div');
            let totalHeight = 0;
            pages.forEach((page) => {
              totalHeight += (page as HTMLElement).offsetHeight || 0;
            });
            if (totalHeight > 0) {
              setDocHeight(totalHeight / 3.7795275591); // px to mm
            }
          }
        }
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
  }, [documentBlob]);

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.1, 2.0));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.1, 0.4));
  const handleResetZoom = () => setScale(defaultScale ?? 0.85);

  return (
    <div className="h-full flex flex-col bg-white dark:bg-[#18181b]">
      <style>{`
        .docx-preview {
          background: #ffffff !important;
          color: #000000 !important;
          color-scheme: light !important;
        }
        .docx-preview * {
          color: #000000 !important;
          background-color: transparent !important;
        }
        .docx-preview p, .docx-preview span, .docx-preview div, .docx-preview li, .docx-preview td, .docx-preview th {
          color: #000000 !important;
        }
        .docx-preview table {
          border-collapse: collapse !important;
        }
      `}</style>
      {/* Toolbar */}
      <div className="h-12 bg-white dark:bg-[#27272a] border-b border-zinc-200 dark:border-black/50 flex items-center justify-between px-4 shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-2 px-2 py-1 rounded bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/5 text-zinc-600 dark:text-neutral-400">
          <FileText size={14} />
          <span className="text-xs font-mono font-medium truncate max-w-[180px]">{fileName ?? ''}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-50 dark:bg-black/30 rounded-lg p-0.5 border border-slate-200 dark:border-white/5">
            <button
              onClick={handleZoomOut}
              className="p-1.5 text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-colors"
              title="缩小"
            >
              <ZoomOut size={16} />
            </button>
            <span className="text-sm w-12 text-center text-zinc-600 dark:text-neutral-300 font-medium">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="p-1.5 text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-colors"
              title="放大"
            >
              <ZoomIn size={16} />
            </button>
            <button
              onClick={handleResetZoom}
              className="p-1.5 text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-colors border-l border-slate-200 dark:border-white/5 ml-1"
              title="重置"
            >
              <RotateCcw size={16} />
            </button>
          </div>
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
            ref={wrapperRef}
            className="relative bg-white shadow-lg"
            style={{
              width: `${PAGE_WIDTH_MM * scale}mm`,
              height: `${docHeight * scale}mm`,
              minHeight: `${PAGE_HEIGHT_MM * scale}mm`,
            }}
          >
            <div
              ref={containerRef}
              className="absolute top-0 left-0 origin-top-left docx-preview-root"
              style={{
                width: `${PAGE_WIDTH_MM}mm`,
                height: `${docHeight}mm`,
                minHeight: `${PAGE_HEIGHT_MM}mm`,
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
