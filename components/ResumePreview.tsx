import React, { useState, useRef, useEffect } from 'react';
import { Loader2, ZoomIn, ZoomOut, RotateCcw, Eye } from 'lucide-react';
import { ResumeData } from '../types/resume';
import { TEMPLATE_REGISTRY } from './templates';

interface ResumePreviewProps {
  data: ResumeData;
  templateId?: string;
  isLoading?: boolean;
  highlightSection?: string | null;
  defaultScale?: number;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  data,
  templateId = 'classic',
  isLoading = false,
  highlightSection = null,
  defaultScale = 0.85,
}) => {
  const [scale, setScale] = useState(defaultScale);
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [scrollPos, setScrollPos] = useState({ left: 0, top: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Get the template component
  const TemplateComponent = TEMPLATE_REGISTRY[templateId as keyof typeof TEMPLATE_REGISTRY]?.component || TEMPLATE_REGISTRY.classic.component;

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.1, 2.0));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.1, 0.4));
  const handleResetZoom = () => setScale(defaultScale);

  // Drag to pan handlers
  const onMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setStartPos({ x: e.clientX, y: e.clientY });
    if (containerRef.current) {
      setScrollPos({
        left: containerRef.current.scrollLeft,
        top: containerRef.current.scrollTop,
      });
    }
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    e.preventDefault();
    const dx = e.clientX - startPos.x;
    const dy = e.clientY - startPos.y;
    containerRef.current.scrollLeft = scrollPos.left - dx;
    containerRef.current.scrollTop = scrollPos.top - dy;
  };

  const onMouseUp = () => setIsDragging(false);
  const onMouseLeave = () => setIsDragging(false);

  const onWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setScale((prev) => Math.min(Math.max(prev + delta, 0.4), 2.5));
    }
  };

  return (
    <div className="h-full bg-slate-100/50 dark:bg-[#1e1e20] flex flex-col border-l border-zinc-200 dark:border-white/5 select-none transition-colors duration-300">
      {/* Header Toolbar */}
      <div className="h-12 bg-white dark:bg-[#27272a] border-b border-zinc-200 dark:border-black/50 flex items-center justify-between px-4 shrink-0 shadow-sm z-10 transition-colors">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2 py-1 rounded bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/5 text-zinc-600 dark:text-neutral-400">
            <Eye size={14} />
            <span className="text-xs font-mono font-medium">preview.pdf</span>
          </div>
          {isLoading && (
            <div className="flex items-center gap-1.5 text-xs text-blue-500 dark:text-blue-400">
              <Loader2 size={12} className="animate-spin" />
              <span>Loading...</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Zoom Controls */}
          <div className="flex items-center gap-1 bg-slate-50 dark:bg-black/30 rounded-lg p-0.5 border border-slate-200 dark:border-white/5">
            <button
              onClick={handleZoomOut}
              className="p-1.5 text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-colors"
              title="缩小 (Ctrl+Wheel)"
            >
              <ZoomOut size={16} />
            </button>
            <span className="text-sm w-12 text-center text-zinc-600 dark:text-neutral-300 font-medium">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="p-1.5 text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-colors"
              title="放大 (Ctrl+Wheel)"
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

      {/* Resume Preview Container */}
      <div
        ref={containerRef}
        className={`flex-1 overflow-auto bg-slate-200/50 dark:bg-[#323639] relative flex flex-col items-center py-8 md:py-12 scroll-smooth ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        } transition-colors`}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseLeave}
        onWheel={onWheel}
      >
        <div
          className="relative shrink-0"
          style={{
            width: `${210 * scale}mm`,
            minHeight: `${297 * scale}mm`,
          }}
        >
          <div
            ref={contentRef}
            id="resume-preview"
            className="absolute top-0 left-0 bg-white shadow-xl dark:shadow-2xl origin-top-left"
            style={{
              width: '210mm',
              minHeight: '297mm',
              transform: `scale(${scale})`,
            }}
          >
            {/* Loading Overlay */}
            {isLoading && (
              <div className="absolute inset-0 bg-white/80 z-20 backdrop-blur-[1px] flex items-center justify-center transition-opacity duration-300">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 size={32} className="animate-spin text-neutral-800" />
                </div>
              </div>
            )}

            {/* Resume Content */}
            <TemplateComponent
              data={data}
              scale={1}
              highlightSection={highlightSection}
              language={data.meta.language}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumePreview;
