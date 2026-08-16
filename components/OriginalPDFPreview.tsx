import React, { useEffect, useRef, useState } from 'react';
import { Loader2, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import pdfWorkerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Lazy-load pdfjs-dist so Node.js tests don't execute its browser-only code
const getPdfJs = async () => {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerSrc;
  return pdfjsLib;
};

interface OriginalPDFPreviewProps {
  documentBlob: Blob;
  fileName?: string;
  defaultScale?: number;
}

export const OriginalPDFPreview: React.FC<OriginalPDFPreviewProps> = ({ documentBlob, fileName, defaultScale }) => {
  const [pdf, setPdf] = useState<any>(null);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(defaultScale ?? 1.0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let loadedPdf: any;
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const pdfjsLib = await getPdfJs();
        const arrayBuffer = await documentBlob.arrayBuffer();
        loadedPdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        if (cancelled) {
          loadedPdf.destroy?.();
          return;
        }
        setPdf(loadedPdf);
        setNumPages(loadedPdf.numPages);
      } catch (err: any) {
        setError(err?.message || '无法加载 PDF 预览');
      } finally {
        setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
      loadedPdf?.destroy?.();
    };
  }, [documentBlob]);

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.25, 3.0));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.25, 0.75));
  const handleResetZoom = () => setScale(defaultScale ?? 1.0);

  return (
    <div className="h-full flex flex-col bg-white dark:bg-[#18181b]">
      <style>{`
        .pdf-page-canvas {
          color-scheme: light !important;
        }
      `}</style>
      {/* Toolbar */}
      <div className="h-12 bg-white dark:bg-[#27272a] border-b border-zinc-200 dark:border-black/50 flex items-center justify-between px-4 shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-2 px-2 py-1 rounded bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/5 text-zinc-600 dark:text-neutral-400">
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

      {/* PDF Pages */}
      <div className="flex-1 overflow-auto bg-white dark:bg-[#18181b] flex flex-col items-center py-8 scroll-smooth">
        {loading && (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <Loader2 size={32} className="animate-spin text-blue-500" />
            <span className="text-sm text-zinc-500 dark:text-zinc-400">正在加载 PDF 预览...</span>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center justify-center h-full gap-3 px-8 text-center">
            <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">请尝试刷新页面或重新上传简历</p>
          </div>
        )}

        {!loading && !error && Array.from({ length: numPages }, (_, i) => (
          <PDFPage
            key={`pdf-page-${fileName ?? 'doc'}-${i + 1}-${numPages}`}
            pdf={pdf}
            pageNumber={i + 1}
            scale={scale}
          />
        ))}
      </div>
    </div>
  );
};

interface PDFPageProps {
  pdf: any;
  pageNumber: number;
  scale: number;
}

const PDFPage: React.FC<PDFPageProps> = ({ pdf, pageNumber, scale }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rendering, setRendering] = useState(true);
  const renderTaskRef = useRef<any>(null);

  useEffect(() => {
    if (!pdf || !canvasRef.current) return;

    let cancelled = false;
    const render = async () => {
      setRendering(true);
      try {
        const page = await pdf.getPage(pageNumber);
        if (cancelled) {
          page.cleanup?.();
          return;
        }

        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current!;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Reset canvas and account for device pixel ratio
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // Fill white background before rendering PDF content
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, viewport.width, viewport.height);

        if (renderTaskRef.current) {
          try { renderTaskRef.current.cancel(); } catch { /* ignore */ }
        }
        renderTaskRef.current = page.render({ canvasContext: ctx, viewport });
        await renderTaskRef.current.promise;
        if (!cancelled) setRendering(false);
        page.cleanup?.();
      } catch (err) {
        if (!cancelled) {
          console.error(`Render page ${pageNumber} failed:`, err);
          setRendering(false);
        }
      }
    };

    render();
    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try { renderTaskRef.current.cancel(); } catch { /* ignore */ }
      }
    };
  }, [pdf, pageNumber, scale]);

  return (
    <div className="relative mb-4 shadow-lg bg-white pdf-page-canvas">
      {rendering && (
        <div className="absolute inset-0 flex items-center justify-center bg-white z-10">
          <Loader2 size={24} className="animate-spin text-zinc-400" />
        </div>
      )}
      <canvas ref={canvasRef} className="block" />
    </div>
  );
};

export default OriginalPDFPreview;
