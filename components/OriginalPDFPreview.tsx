import React, { useEffect, useRef, useState } from 'react';
import { Download, Loader2, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

// Lazy-load pdfjs-dist so Node.js tests don't execute its browser-only code
const getPdfJs = async () => {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
  return pdfjsLib;
};

interface OriginalPDFPreviewProps {
  file: File;
}

export const OriginalPDFPreview: React.FC<OriginalPDFPreviewProps> = ({ file }) => {
  const [pdf, setPdf] = useState<any>(null);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.25);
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
        const arrayBuffer = await file.arrayBuffer();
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
  }, [file]);

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.25, 3.0));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.25, 0.75));
  const handleResetZoom = () => setScale(1.25);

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
            key={`${file.name}-${i + 1}`}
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

  useEffect(() => {
    if (!pdf || !canvasRef.current) return;

    let cancelled = false;
    const render = async () => {
      setRendering(true);
      try {
        const page = await pdf.getPage(pageNumber);
        if (cancelled) return;

        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current!;
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Fill white background before rendering PDF content
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({ canvasContext: ctx, viewport }).promise;
      } catch (err) {
        console.error(`Render page ${pageNumber} failed:`, err);
      } finally {
        if (!cancelled) setRendering(false);
      }
    };

    render();
    return () => { cancelled = true; };
  }, [pdf, pageNumber, scale]);

  return (
    <div className="relative mb-4 shadow-lg bg-white">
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
