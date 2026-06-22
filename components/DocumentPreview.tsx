import React, { useMemo } from 'react';
import { FileText } from 'lucide-react';
import { ResumeData } from '../types/resume';
import { OriginalPDFPreview } from './OriginalPDFPreview';
import { OriginalDocxPreview } from './OriginalDocxPreview';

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

/**
 * Renders the ORIGINAL uploaded file using its native format renderer
 * (pdfjs-dist for PDF, docx-preview for DOCX). This shows the source
 * document exactly as it was uploaded — modifications will be reflected
 * in the template preview and export, not here.
 */
export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  originalFile,
  defaultScale = 0.85,
}) => {
  const fileType = useMemo(() => getFileType(originalFile), [originalFile]);

  return (
    <div className="h-full flex flex-col relative">
      {/* Info banner */}
      <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-zinc-500 dark:text-zinc-400 bg-amber-50 dark:bg-amber-500/10 border-b border-amber-200 dark:border-amber-500/20 shrink-0">
        <FileText size={12} />
        <span>原始文件预览 — 修改内容将在导出时应用到文件中</span>
      </div>

      <div className="flex-1 overflow-hidden">
        {fileType === 'pdf' && (
          <OriginalPDFPreview file={originalFile} defaultScale={defaultScale} />
        )}
        {fileType === 'docx' && (
          <OriginalDocxPreview file={originalFile} defaultScale={defaultScale} />
        )}
        {fileType === 'unknown' && (
          <div className="flex h-full items-center justify-center p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
            无法识别文件格式，请上传 PDF 或 DOCX 文件
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentPreview;
