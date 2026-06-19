import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ResumeData } from '../types/resume';
import { TEMPLATE_REGISTRY } from './templates';
import { OriginalPDFPreview } from './OriginalPDFPreview';
import { OriginalDocxPreview } from './OriginalDocxPreview';
import { generateDocxBlob, generatePdfBlob } from '../services/exportService';

interface DocumentPreviewProps {
  data: ResumeData;
  originalFile: File;
  highlightSection?: string | null;
  defaultScale?: number;
}

type FileType = 'pdf' | 'docx' | 'unknown';

const getFileType = (file: File): FileType => {
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    return 'pdf';
  }
  if (
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    file.name.toLowerCase().endsWith('.docx')
  ) {
    return 'docx';
  }
  return 'unknown';
};

const PREVIEW_DEBOUNCE_MS = 500;
const PDF_PREVIEW_DEBOUNCE_MS = 1200;

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  data,
  originalFile,
  highlightSection,
  defaultScale = 0.85,
}) => {
  const fileType = useMemo(() => getFileType(originalFile), [originalFile]);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hiddenContainerRef = useRef<HTMLDivElement>(null);
  const previewId = useMemo(() => `document-preview-source-${Math.random().toString(36).slice(2, 9)}`, []);

  const TemplateComponent =
    TEMPLATE_REGISTRY[data.meta.templateId as keyof typeof TEMPLATE_REGISTRY]?.component ||
    TEMPLATE_REGISTRY.classic.component;

  // Generate a preview file from the current resume data, debounced
  useEffect(() => {
    if (fileType === 'unknown') return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      try {
        let blob: Blob;
        if (fileType === 'docx') {
          blob = await generateDocxBlob(data);
        } else {
          // Give the hidden DOM a moment to paint before capturing
          await new Promise((resolve) => requestAnimationFrame(resolve));
          if (!hiddenContainerRef.current) return;
          blob = await generatePdfBlob(previewId);
        }
        if (cancelled) return;
        const nextFile = new File([blob], `preview.${fileType}`, {
          type: fileType === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        });
        setPreviewFile(nextFile);
      } catch (err: any) {
        if (!cancelled) {
          console.error('Document preview generation failed:', err);
          setError(err?.message || '文档预览生成失败');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, fileType === 'pdf' ? PDF_PREVIEW_DEBOUNCE_MS : PREVIEW_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [data, fileType, previewId]);

  // For unknown files or while the first preview is generating, fall back to the template preview
  if (fileType === 'unknown') {
    return (
      <ResumePreviewFallback
        data={data}
        highlightSection={highlightSection}
        defaultScale={defaultScale}
      />
    );
  }

  return (
    <div className="h-full relative">
      {/* Hidden A4 template source used to generate the live PDF preview */}
      {fileType === 'pdf' && (
        <div
          ref={hiddenContainerRef}
          className="fixed left-[-9999px] top-[-9999px]"
          style={{ visibility: 'visible', pointerEvents: 'none' }}
          aria-hidden="true"
        >
          <div
            id={previewId}
            style={{
              width: '210mm',
              minHeight: '297mm',
              background: '#ffffff',
              padding: '20mm',
              color: '#000000',
              boxSizing: 'border-box',
            }}
          >
            <TemplateComponent
              data={data}
              scale={1}
              highlightSection={highlightSection}
              language={data.meta.language}
            />
          </div>
        </div>
      )}

      {/* Live document preview */}
      {fileType === 'pdf' && (
        <OriginalPDFPreview file={previewFile || originalFile} defaultScale={defaultScale} />
      )}
      {fileType === 'docx' && (
        <OriginalDocxPreview file={previewFile || originalFile} defaultScale={defaultScale} />
      )}

      {/* Loading overlay - only shown while no preview is available yet */}
      {loading && !previewFile && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/90 dark:bg-[#18181b]/90 z-20">
          <Loader2 size={28} className="animate-spin text-blue-500" />
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            正在生成文档预览…
          </span>
        </div>
      )}

      {/* Error overlay - only shown when generation failed and we have no live preview */}
      {error && !previewFile && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/90 dark:bg-[#18181b]/90 z-20">
          <span className="text-sm text-rose-600 dark:text-rose-400 px-6 text-center">
            {error}
          </span>
        </div>
      )}
    </div>
  );
};

// Minimal fallback using the existing template-based preview
const ResumePreviewFallback: React.FC<{
  data: ResumeData;
  highlightSection?: string | null;
  defaultScale?: number;
}> = ({ data, highlightSection, defaultScale }) => {
  const TemplateComponent =
    TEMPLATE_REGISTRY[data.meta.templateId as keyof typeof TEMPLATE_REGISTRY]?.component ||
    TEMPLATE_REGISTRY.classic.component;

  return (
    <div className="h-full bg-slate-100/50 dark:bg-[#1e1e20] flex flex-col">
      <div className="flex-1 overflow-auto flex flex-col items-center py-8">
        <div
          className="bg-white shadow-xl dark:shadow-2xl"
          style={{
            width: `${210 * (defaultScale ?? 0.85)}mm`,
            minHeight: `${297 * (defaultScale ?? 0.85)}mm`,
          }}
        >
          <div
            style={{
              width: '210mm',
              minHeight: '297mm',
              transform: `scale(${defaultScale ?? 0.85})`,
              transformOrigin: 'top left',
            }}
          >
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

export default DocumentPreview;
