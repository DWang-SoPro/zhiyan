import React, { useMemo } from 'react';
import { ResumeData } from '../types/resume';
import { OriginalPDFPreview } from './OriginalPDFPreview';
import { OriginalDocxPreview } from './OriginalDocxPreview';

interface DocumentPreviewProps {
  data: ResumeData;
  documentBlob: Blob;
  fileName?: string;
  highlightSection?: string | null;
  defaultScale?: number;
}

type FileType = 'pdf' | 'docx' | 'unknown';

const getFileType = (blob: Blob, fileName?: string): FileType => {
  const type = blob?.type || '';
  const name = fileName || '';
  if (type === 'application/pdf' || name.toLowerCase().endsWith('.pdf')) {
    return 'pdf';
  }
  if (
    type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    name.toLowerCase().endsWith('.docx')
  ) {
    return 'docx';
  }
  return 'unknown';
};

/**
 * Renders the current version of the uploaded file in its native format
 * (pdfjs-dist for PDF, docx-preview for DOCX). The `documentBlob` is the
 * original file with all accepted/edited modifications applied in place, so
 * this preview shows the real-time result while preserving the original layout.
 */
export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  documentBlob,
  fileName,
  defaultScale = 0.85,
}) => {
  const fileType = useMemo(() => getFileType(documentBlob, fileName), [documentBlob, fileName]);

  return (
    <div className="h-full flex flex-col relative">
      <div className="flex-1 overflow-hidden">
        {fileType === 'pdf' && (
          <OriginalPDFPreview documentBlob={documentBlob} fileName={fileName} defaultScale={1} />
        )}
        {fileType === 'docx' && (
          <OriginalDocxPreview documentBlob={documentBlob} fileName={fileName} defaultScale={defaultScale} />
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
