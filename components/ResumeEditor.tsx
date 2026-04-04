
import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Download, Eye, Loader2, ZoomIn, ZoomOut, RotateCcw, Move } from 'lucide-react';

interface PDFPreviewProps {
  content: string; // The Raw LaTeX Code
  isLoading: boolean;
}

// --- Simple LaTeX Parser ---
interface ResumeSection {
  title: string;
  items: ResumeItem[];
}

interface ResumeItem {
  title?: string;
  location?: string;
  date?: string;
  subTitle?: string; // \textit or \role
  bullets: string[];
}

const parseLatexToData = (latex: string) => {
  const data = {
    name: "未命名",
    email: "",
    phone: "",
    location: "",
    sections: [] as ResumeSection[]
  };

  try {
    // 1. Basic Info
    const nameMatch = latex.match(/\\name{(.*?)}/);
    if (nameMatch) data.name = nameMatch[1];

    const contactMatch = latex.match(/\\contactInfo{(.*?)}{(.*?)}{(.*?)}/);
    if (contactMatch) {
      data.email = contactMatch[1];
      data.phone = contactMatch[2];
      data.location = contactMatch[3];
    }

    // 2. Sections
    const sectionRegex = /\\section{(.*?)}\s*([\s\S]*?)(?=(\\section{|$))/g;
    let match;
    
    while ((match = sectionRegex.exec(latex)) !== null) {
      const secTitle = match[1];
      const secContent = match[2];
      
      const items: ResumeItem[] = [];
      
      // Robust Item Parsing within Section
      const itemRegex = /\\datedsubsection{(.*?)}{(.*?)}\s*([\s\S]*?)(?=(\\datedsubsection{|$))/g;
      let itemMatch;
      let hasSubItems = false;

      while ((itemMatch = itemRegex.exec(secContent)) !== null) {
        hasSubItems = true;
        const mainTitleRaw = itemMatch[1]; 
        const date = itemMatch[2];
        const rawBody = itemMatch[3];

        let title = mainTitleRaw.replace(/\\textbf{(.*?)}/, '$1').trim();
        let location = "";
        if (title.includes(',')) {
            const parts = title.split(',');
            title = parts[0].trim();
            location = parts.slice(1).join(',').trim();
        }

        let subTitle = "";
        const roleMatch = rawBody.match(/\\role{(.*?)}/) || rawBody.match(/\\textit{(.*?)}/);
        if (roleMatch) subTitle = roleMatch[1];

        const bullets: string[] = [];
        const itemBodyRegex = /\\item\s+(.*?)(?=(\\item|\n\s*\\end{itemize}|$))/g;
        let bulletMatch;
        while ((bulletMatch = itemBodyRegex.exec(rawBody)) !== null) {
           let cleanText = bulletMatch[1]
             .replace(/\\textbf{(.*?)}/g, '$1') 
             .replace(/\\%/, '%') 
             .trim();
           bullets.push(cleanText);
        }

        items.push({ title, location, date, subTitle, bullets });
      }

      if (!hasSubItems) {
         const bullets: string[] = [];
         const itemBodyRegex = /\\item\s+(.*?)(?=(\\item|\n\s*\\end{itemize}|$))/g;
         let bulletMatch;
         while ((bulletMatch = itemBodyRegex.exec(secContent)) !== null) {
            let cleanText = bulletMatch[1]
             .replace(/\\textbf{(.*?)}/g, '<span class="font-bold">$1</span>')
             .trim();
            bullets.push(cleanText);
         }
         if (bullets.length > 0) {
             items.push({ bullets });
         }
      }

      data.sections.push({ title: secTitle, items });
    }

  } catch (e) {
    console.error("Preview Parse Error", e);
  }

  return data;
};

export const PDFPreview: React.FC<PDFPreviewProps> = ({ content, isLoading }) => {
  const data = useMemo(() => parseLatexToData(content), [content]);
  const [scale, setScale] = useState(0.85); // 默认比例稍微缩小以适应大部分屏幕
  
  // --- Drag to Pan & Zoom Interaction State ---
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null); // Ref for the actual A4 page
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [scrollPos, setScrollPos] = useState({ left: 0, top: 0 });
  const [isExporting, setIsExporting] = useState(false);

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.1, 2.0));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.1, 0.4));
  const handleResetZoom = () => setScale(0.85);

  // --- Export Logic ---
  const handleExportPDF = async () => {
      if (!contentRef.current || isExporting) return;
      setIsExporting(true);

      try {
          // Dynamic Import html2pdf from CDN if not available
          if (!(window as any).html2pdf) {
              await new Promise((resolve, reject) => {
                  const script = document.createElement('script');
                  script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
                  script.onload = resolve;
                  script.onerror = reject;
                  document.head.appendChild(script);
              });
          }

          const element = contentRef.current;
          const opt = {
              margin: 0,
              filename: `${data.name || 'Resume'}_CV.pdf`,
              image: { type: 'jpeg', quality: 0.98 },
              html2canvas: { scale: 2, useCORS: true, logging: false },
              jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
          };

          // Temporarily remove transform for clean capture
          const originalTransform = element.style.transform;
          element.style.transform = 'none'; // Reset scale for capture
          
          await (window as any).html2pdf().set(opt).from(element).save();
          
          // Restore transform
          element.style.transform = originalTransform;

      } catch (error) {
          console.error("Export failed:", error);
          alert("导出 PDF 失败，请重试");
      } finally {
          setIsExporting(false);
      }
  };

  // --- Event Handlers ---

  const onMouseDown = (e: React.MouseEvent) => {
      // 仅允许左键拖拽
      if (e.button !== 0) return;
      setIsDragging(true);
      setStartPos({ x: e.clientX, y: e.clientY });
      if (containerRef.current) {
          setScrollPos({ 
              left: containerRef.current.scrollLeft, 
              top: containerRef.current.scrollTop 
          });
      }
  };

  const onMouseMove = (e: React.MouseEvent) => {
      if (!isDragging || !containerRef.current) return;
      e.preventDefault(); // 防止拖拽选中文本
      const dx = e.clientX - startPos.x;
      const dy = e.clientY - startPos.y;
      
      containerRef.current.scrollLeft = scrollPos.left - dx;
      containerRef.current.scrollTop = scrollPos.top - dy;
  };

  const onMouseUp = () => {
      setIsDragging(false);
  };

  const onMouseLeave = () => {
      setIsDragging(false);
  };

  const onWheel = (e: React.WheelEvent) => {
      // Ctrl + Wheel (或 Trackpad Pinch) 触发缩放
      if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          const delta = e.deltaY > 0 ? -0.1 : 0.1;
          setScale(prev => Math.min(Math.max(prev + delta, 0.4), 2.5));
      }
      // 不按 Ctrl 时，保持原生滚动行为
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
                    <span>Compiling...</span>
                </div>
            )}
          </div>

          <div className="flex items-center gap-2">
             {/* Zoom Controls */}
             <div className="flex items-center gap-1 mr-2 bg-slate-50 dark:bg-black/30 rounded-lg p-0.5 border border-slate-200 dark:border-white/5">
                <button onClick={handleZoomOut} className="p-1.5 text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-colors" title="缩小 (Ctrl+Wheel)">
                    <ZoomOut size={14} />
                </button>
                <span className="text-[10px] w-8 text-center text-zinc-500 dark:text-neutral-500 font-mono">{Math.round(scale * 100)}%</span>
                <button onClick={handleZoomIn} className="p-1.5 text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-colors" title="放大 (Ctrl+Wheel)">
                    <ZoomIn size={14} />
                </button>
                <button onClick={handleResetZoom} className="p-1.5 text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-colors border-l border-slate-200 dark:border-white/5 ml-1" title="重置">
                    <RotateCcw size={14} />
                </button>
             </div>

             <button 
                onClick={handleExportPDF}
                disabled={isExporting}
                className="text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white flex items-center gap-2 text-xs transition-colors hover:bg-slate-200 dark:hover:bg-white/5 px-3 py-1.5 rounded-lg border border-transparent hover:border-slate-200 dark:hover:border-white/5 disabled:opacity-50 disabled:cursor-not-allowed"
             >
                {isExporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                <span className="hidden sm:inline">{isExporting ? "Exporting..." : "Export PDF"}</span>
             </button>
          </div>
       </div>
       
       {/* PDF Scroll Container with Interactive Events */}
       <div 
          ref={containerRef}
          className={`flex-1 overflow-auto bg-slate-200/50 dark:bg-[#323639] relative flex flex-col items-center py-8 md:py-12 scroll-smooth ${isDragging ? 'cursor-grabbing' : 'cursor-grab'} transition-colors`}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseLeave}
          onWheel={onWheel}
       >
          
          <div 
             className="transition-all duration-75 ease-out shrink-0"
             style={{
                 width: `${210 * scale}mm`,
                 minHeight: `${297 * scale}mm`,
                 // margin auto handled by flex
             }}
          >
              <div 
                ref={contentRef}
                className="bg-white text-black shadow-xl dark:shadow-2xl origin-top-left relative"
                style={{ 
                    width: '210mm', 
                    minHeight: '297mm',
                    transform: `scale(${scale})`,
                    aspectRatio: '210/297' 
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

                 {/* Content Rendering - A4 Padding & Typography */}
                 <div className="p-[20mm] font-serif leading-relaxed text-[#1a1a1a]">
                    
                    {/* Header */}
                    <div className="text-center border-b-[1px] border-black pb-4 mb-5">
                       <h1 className="text-[28px] font-bold uppercase tracking-widest mb-2 font-sans">{data.name}</h1>
                       <div className="flex justify-center flex-wrap gap-x-4 gap-y-1 text-gray-700 text-[11px] font-sans">
                          {data.email && <span>{data.email}</span>}
                          {data.phone && <span>• {data.phone}</span>}
                          {data.location && <span>• {data.location}</span>}
                       </div>
                    </div>

                    {/* Sections */}
                    <div className="space-y-5">
                        {data.sections.map((section, idx) => (
                            <div key={idx}>
                                <h2 className="text-[16px] font-bold uppercase border-b border-gray-300 mb-3 mt-1 font-sans tracking-wide text-[#2c3e50]">
                                    {section.title}
                                </h2>
                                
                                <div className="space-y-4">
                                    {section.items.map((item, itemIdx) => (
                                        <div key={itemIdx}>
                                            {(item.title || item.date) && (
                                                <div className="flex justify-between items-baseline mb-0.5">
                                                    <div className="font-bold text-[14px]">
                                                        {item.title}
                                                        {item.location && <span className="font-normal text-gray-600 ml-1">, {item.location}</span>}
                                                    </div>
                                                    {item.date && <div className="font-bold text-[12px] whitespace-nowrap ml-4 text-gray-700">{item.date}</div>}
                                                </div>
                                            )}
                                            
                                            {item.subTitle && (
                                                <div className="italic text-[12px] mb-1 text-gray-800 font-serif">
                                                    {item.subTitle}
                                                </div>
                                            )}

                                            {item.bullets.length > 0 && (
                                                <ul className="list-disc pl-4 space-y-0.5 text-[12px] text-gray-900 marker:text-gray-500 leading-snug">
                                                    {item.bullets.map((bullet, bIdx) => (
                                                        <li key={bIdx} dangerouslySetInnerHTML={{ __html: bullet }}></li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                 </div>
              </div>
          </div>
       </div>
    </div>
  )
}
