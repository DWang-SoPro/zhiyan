import { ResumeData, DiagnosisResult } from '../types/resume';
import { saveVersion } from './versionService';

// Auto-save version before export
function autoSaveVersion(resumeData: ResumeData, format: 'pdf' | 'docx'): void {
  try {
    saveVersion(resumeData, `导出 ${format.toUpperCase()} 前自动保存`);
  } catch (e) {
    console.warn('Failed to auto-save version before export:', e);
  }
}

export function escapeHtmlForExport(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toSafeNumber(value: unknown): number {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

function getProgressWidth(actual: unknown, required: unknown): number {
  const requiredValue = toSafeNumber(required);
  if (requiredValue <= 0) return 0;
  return Math.min(100, Math.max(0, (toSafeNumber(actual) / requiredValue) * 100));
}

async function getHtml2Pdf() {
  const module = await import('html2pdf.js');
  return (module.default || module) as typeof import('html2pdf.js');
}

function createPdfCaptureElement(source: HTMLElement): { element: HTMLElement; cleanup: () => void } {
  const wrapper = document.createElement('div');
  wrapper.setAttribute('data-pdf-export-clone', 'true');
  wrapper.style.position = 'fixed';
  wrapper.style.left = '-10000px';
  wrapper.style.top = '0';
  wrapper.style.width = '210mm';
  wrapper.style.background = '#ffffff';
  wrapper.style.color = '#000000';
  wrapper.style.pointerEvents = 'none';
  wrapper.style.zIndex = '-1';

  const clone = source.cloneNode(true) as HTMLElement;
  clone.removeAttribute('id');
  clone.style.position = 'static';
  clone.style.left = 'auto';
  clone.style.top = 'auto';
  clone.style.transform = 'none';
  clone.style.transformOrigin = 'top left';
  clone.style.boxShadow = 'none';
  clone.style.width = '210mm';
  clone.style.minHeight = '0';
  clone.style.height = 'auto';
  clone.style.background = '#ffffff';
  clone.style.color = '#000000';

  clone.querySelectorAll<HTMLElement>('*').forEach((node) => {
    if (node.style.minHeight) node.style.minHeight = '0';
    if (node.style.height === '100%') node.style.height = 'auto';
    if (node.style.transform) node.style.transform = 'none';
    if (node.style.boxShadow) node.style.boxShadow = 'none';
  });

  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);

  return {
    element: clone,
    cleanup: () => {
      wrapper.remove();
    },
  };
}

// PDF Export using html2pdf.js (template fallback) or server-side overlay
export async function exportToPdf(
  resumeData: ResumeData,
  templateId: string,
  elementId: string = 'resume-preview',
  originalFile?: File | null,
  textPositions?: any[] | null,
): Promise<void> {
  let blob: Blob;

  // If we have the original PDF + text positions, use server-side overlay
  if (originalFile && isPdfFile(originalFile) && textPositions?.length) {
    try {
      blob = await exportPdfWithOverlay(resumeData, originalFile, textPositions);
    } catch (err) {
      console.warn('Server-side PDF export failed, falling back to template:', err);
      blob = await generatePdfBlob(elementId);
    }
  } else {
    blob = await generatePdfBlob(elementId);
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${resumeData.personalInfo.name}_resume_${formatDate(new Date())}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function isPdfFile(file: File): boolean {
  return (
    file.type === 'application/pdf' ||
    file.name.toLowerCase().endsWith('.pdf')
  );
}

async function exportPdfWithOverlay(
  resumeData: any,
  originalFile: File,
  _textPositions?: any[] | null,
): Promise<Blob> {
  const { buildModificationMap } = await import('./docxEditor');
  const modifications = buildModificationMap(resumeData);

  // The server reconstructs text blocks itself, so we only send original → rewritten pairs.
  const overlayMods = Array.from(modifications.entries())
    .filter(([original, rewritten]) => original && rewritten && original !== rewritten && original.length >= 3)
    .map(([original, rewritten]) => ({ original, rewritten }));

  const formData = new FormData();
  formData.append('file', originalFile);
  formData.append('modifications', JSON.stringify(overlayMods));

  const response = await fetch('/api/resume/export-pdf', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Server PDF export failed' }));
    throw new Error(err.error || 'Server PDF export failed');
  }

  return response.blob();
}

// DOCX Export using docx library (template fallback) or original file editing
export async function exportToDocx(
  resumeData: ResumeData,
  templateId: string,
  originalFile?: File | null,
): Promise<void> {
  let blob: Blob;

  // If we have the original DOCX file, edit it in-place to preserve formatting
  if (originalFile && isDocxFile(originalFile)) {
    console.log('[exportToDocx] Original DOCX file detected, attempting in-place editing...');
    try {
      const { buildModificationMap, editOriginalDocx } = await import('./docxEditor');
      const modifications = buildModificationMap(resumeData);
      console.log(`[exportToDocx] Modification map has ${modifications.size} entries:`,
        Array.from(modifications.keys()).map(k => k.slice(0, 40)));
      if (modifications.size > 0) {
        blob = await editOriginalDocx(originalFile, modifications);
        console.log('[exportToDocx] ✓ Export via original file editing succeeded');
      } else {
        console.log('[exportToDocx] No modifications detected, using original file as-is');
        blob = originalFile;
      }
    } catch (err) {
      console.error('[exportToDocx] Original file editing failed, falling back to template:', err);
      blob = await generateDocxBlob(resumeData);
    }
  } else {
    console.log('[exportToDocx] No original DOCX file, using template-based export');
    blob = await generateDocxBlob(resumeData);
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${resumeData.personalInfo.name}_resume_${formatDate(new Date())}.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function isDocxFile(file: File): boolean {
  return (
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    file.name.toLowerCase().endsWith('.docx')
  );
}

// Build a DOCX Document from resume data
async function buildDocxDocument(resumeData: ResumeData) {
  const { Document, Paragraph, TextRun, HeadingLevel, AlignmentType } = await import('docx');

  return new Document({
    sections: [{
      properties: {},
      children: [
        // Header - Name
        new Paragraph({
          text: resumeData.personalInfo.name,
          heading: HeadingLevel.TITLE,
          alignment: AlignmentType.CENTER,
        }),

        // Contact Info
        new Paragraph({
          children: [
            new TextRun({
              text: [
                resumeData.personalInfo.email,
                resumeData.personalInfo.phone,
                resumeData.personalInfo.location,
              ].filter(Boolean).join(' | '),
            }),
          ],
          alignment: AlignmentType.CENTER,
        }),

        // Spacing
        new Paragraph({ text: '' }),

        // Summary
        ...(resumeData.summary ? [
          new Paragraph({
            text: 'Summary',
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({ text: resumeData.summary }),
          new Paragraph({ text: '' }),
        ] : []),

        // Sections
        ...resumeData.sections.flatMap(section => [
          new Paragraph({
            text: section.title,
            heading: HeadingLevel.HEADING_2,
          }),
          ...section.items.flatMap(item => [
            new Paragraph({
              children: [
                new TextRun({
                  text: item.title,
                  bold: true,
                }),
                new TextRun({ text: ' | ' }),
                new TextRun({ text: item.subtitle || '' }),
                ...(item.dateRange ? [
                  new TextRun({ text: ' | ' }),
                  new TextRun({ text: item.dateRange }),
                ] : []),
              ],
            }),
            ...item.bullets.map(bullet =>
              new Paragraph({
                text: `• ${bullet.rewritten || bullet.raw}`,
                spacing: { before: 100 },
              })
            ),
            new Paragraph({ text: '' }),
          ]),
        ]),
      ],
    }],
  });
}

// Generate a DOCX Blob from resume data (for live preview)
export async function generateDocxBlob(resumeData: ResumeData): Promise<Blob> {
  const { Packer } = await import('docx');
  const doc = await buildDocxDocument(resumeData);
  return Packer.toBlob(doc);
}

// Generate a PDF Blob from a rendered resume element (for live preview)
export async function generatePdfBlob(
  elementId: string = 'resume-preview'
): Promise<Blob> {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error('Resume element not found');
  }

  const capture = createPdfCaptureElement(element);

  const opt = {
    margin: 0,
    image: { type: 'jpeg' as const, quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      logging: false,
    },
    jsPDF: {
      unit: 'mm' as const,
      format: 'a4' as const,
      orientation: 'portrait' as const,
    },
  };

  try {
    const html2pdf = await getHtml2Pdf();
    return html2pdf().set(opt).from(capture.element).output('blob');
  } finally {
    capture.cleanup();
  }
}

// Format date for filename
function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

// Build the [{ original, rewritten }] pairs the server needs for the PDF overlay.
async function buildModificationPairs(resumeData: ResumeData) {
  const { buildModificationMap } = await import('./docxEditor');
  return Array.from(buildModificationMap(resumeData).entries())
    .filter(([original, rewritten]) => original && rewritten && original !== rewritten && original.length >= 3)
    .map(([original, rewritten]) => ({ original, rewritten }));
}

/**
 * Generate a modified DOCX blob by editing the original file in place
 * (preserves all original formatting). Returns the original file unchanged
 * when there are no modifications.
 */
export async function generateModifiedDocx(originalFile: File, resumeData: ResumeData): Promise<Blob> {
  const { buildModificationMap, editOriginalDocx } = await import('./docxEditor');
  const modifications = buildModificationMap(resumeData);
  if (modifications.size === 0) return originalFile;
  return editOriginalDocx(originalFile, modifications);
}

/**
 * Generate a modified PDF blob via the server-side overlay
 * (preserves original layout, embedded CJK font).
 */
export async function generateModifiedPdf(originalFile: File, resumeData: ResumeData): Promise<Blob> {
  const modifications = await buildModificationPairs(resumeData);

  const formData = new FormData();
  formData.append('file', originalFile);
  formData.append('modifications', JSON.stringify(modifications));

  const response = await fetch('/api/resume/export-pdf', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'PDF export failed' }));
    throw new Error(err.error || 'PDF export failed');
  }

  return response.blob();
}

// Trigger a browser download for a blob.
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Export with loading state
export async function exportResume(
  format: 'pdf' | 'docx',
  resumeData: ResumeData,
  templateId: string,
  onProgress?: (progress: number) => void,
  originalFile?: File | null,
  textPositions?: any[] | null,
): Promise<void> {
  onProgress?.(0);

  try {
    // Auto-save version before export
    autoSaveVersion(resumeData, format);

    if (format === 'pdf') {
      onProgress?.(50);
      await exportToPdf(resumeData, templateId, 'resume-preview', originalFile, textPositions);
    } else {
      onProgress?.(50);
      await exportToDocx(resumeData, templateId, originalFile);
    }

    onProgress?.(100);
  } catch (error) {
    console.error('Export error:', error);
    throw error;
  }
}

export async function exportDiagnosisReport(
  diagnosis: DiagnosisResult,
  userName: string = '用户',
  onProgress?: (progress: number) => void
): Promise<void> {
  onProgress?.(10);
  
  onProgress?.(30);

  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '-9999px';
  container.style.width = '800px';
  container.style.backgroundColor = '#ffffff';
  container.style.color = '#18181b';
  container.style.padding = '40px';
  container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
  
  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    if (score >= 40) return '#f97316';
    return '#f43f5e';
  };

  const scoreColor = getScoreColor(diagnosis.overallScore);
  const safeUserName = escapeHtmlForExport(userName);

  container.innerHTML = `
    <div style="border-bottom: 2px solid #e4e4e7; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-end;">
      <div>
        <h1 style="margin: 0; font-size: 28px; font-weight: bold; color: #09090b;">CareerAI 简历诊断报告</h1>
        <p style="margin: 8px 0 0 0; color: #71717a; font-size: 14px;">候选人: ${safeUserName} | 诊断日期: ${formatDate(new Date())}</p>
      </div>
    </div>

    <div style="background-color: #fafafa; border: 1px solid #e4e4e7; border-radius: 12px; padding: 24px; margin-bottom: 30px; display: flex; align-items: center; gap: 24px;">
      <div style="width: 100px; height: 100px; border-radius: 50%; background: white; border: 4px solid ${scoreColor}; display: flex; flex-direction: column; align-items: center; justify-content: center; flex-shrink: 0;">
        <span style="font-size: 32px; font-weight: bold; color: ${scoreColor}; line-height: 1;">${diagnosis.overallScore}</span>
        <span style="font-size: 12px; color: #a1a1aa; margin-top: 4px;">/ 100</span>
      </div>
      <div>
        <h2 style="margin: 0 0 8px 0; font-size: 20px; color: #09090b;">综合诊断表现</h2>
        <p style="margin: 0; color: #52525b; line-height: 1.6;">根据对您简历的深度分析，您的整体匹配度评分为 <strong style="color: ${scoreColor}">${diagnosis.overallScore}分</strong>。请关注下方的能力雷达和优先改进建议，以进一步提升简历竞争力。</p>
      </div>
    </div>

    <div style="margin-bottom: 30px;">
      <h3 style="margin: 0 0 16px 0; font-size: 18px; color: #09090b; border-left: 4px solid #18181b; padding-left: 12px;">能力维度分析</h3>
      <table style="width: 100%; border-collapse: collapse; margin-top: 12px;">
        <thead>
          <tr style="background-color: #f4f4f5;">
            <th style="padding: 12px; text-align: left; border: 1px solid #e4e4e7; font-size: 14px; font-weight: 600;">维度</th>
            <th style="padding: 12px; text-align: center; border: 1px solid #e4e4e7; font-size: 14px; font-weight: 600;">目标要求</th>
            <th style="padding: 12px; text-align: center; border: 1px solid #e4e4e7; font-size: 14px; font-weight: 600;">当前水平</th>
            <th style="padding: 12px; text-align: left; border: 1px solid #e4e4e7; font-size: 14px; font-weight: 600;">差距分析</th>
          </tr>
        </thead>
        <tbody>
          ${diagnosis.radarData.map(d => `
            <tr>
              <td style="padding: 12px; border: 1px solid #e4e4e7; font-size: 14px;">${escapeHtmlForExport(d.name)}</td>
              <td style="padding: 12px; text-align: center; border: 1px solid #e4e4e7; font-size: 14px;">${toSafeNumber(d.required)}</td>
              <td style="padding: 12px; text-align: center; border: 1px solid #e4e4e7; font-size: 14px; color: ${toSafeNumber(d.actual) < toSafeNumber(d.required) ? '#f43f5e' : '#10b981'}; font-weight: 500;">${toSafeNumber(d.actual)}</td>
              <td style="padding: 12px; border: 1px solid #e4e4e7; font-size: 14px;">
                <div style="width: 100%; height: 6px; background: #e4e4e7; border-radius: 3px; overflow: hidden; margin-bottom: 4px;">
                  <div style="width: ${getProgressWidth(d.actual, d.required)}%; height: 100%; background: ${toSafeNumber(d.actual) < toSafeNumber(d.required) ? '#f43f5e' : '#10b981'};"></div>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div style="margin-bottom: 30px; page-break-inside: avoid;">
      <h3 style="margin: 0 0 16px 0; font-size: 18px; color: #09090b; border-left: 4px solid #18181b; padding-left: 12px;">技能差距分析</h3>
      ${diagnosis.skillGap.matched.length > 0 ? `
      <div style="margin-bottom: 12px;">
        <h4 style="margin: 0 0 8px 0; font-size: 14px; color: #10b981;">✅ 已掌握的核心技能</h4>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          ${diagnosis.skillGap.matched.map(s => `<span style="background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; padding: 4px 10px; border-radius: 16px; font-size: 13px;">${escapeHtmlForExport(s.name)}</span>`).join('')}
        </div>
      </div>
      ` : ''}
      ${diagnosis.skillGap.weak.length > 0 ? `
      <div style="margin-bottom: 12px;">
        <h4 style="margin: 0 0 8px 0; font-size: 14px; color: #f59e0b;">⚠️ 有待加强的技能</h4>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          ${diagnosis.skillGap.weak.map(s => `<span style="background: #fffbeb; color: #d97706; border: 1px solid #fde68a; padding: 4px 10px; border-radius: 16px; font-size: 13px;">${escapeHtmlForExport(s.name)}</span>`).join('')}
        </div>
      </div>
      ` : ''}
      ${diagnosis.skillGap.missing.length > 0 ? `
      <div style="margin-bottom: 12px;">
        <h4 style="margin: 0 0 8px 0; font-size: 14px; color: #f43f5e;">❌ 缺失的关键技能</h4>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          ${diagnosis.skillGap.missing.map(s => `<span style="background: #fff1f2; color: #e11d48; border: 1px solid #fecdd3; padding: 4px 10px; border-radius: 16px; font-size: 13px;">${escapeHtmlForExport(s.name)}</span>`).join('')}
        </div>
      </div>
      ` : ''}
    </div>

    <div style="page-break-inside: avoid;">
      <h3 style="margin: 0 0 16px 0; font-size: 18px; color: #09090b; border-left: 4px solid #f43f5e; padding-left: 12px;">优先改进建议</h3>
      <div style="background: #fff1f2; border: 1px solid #fecdd3; border-radius: 12px; padding: 20px;">
        <ul style="margin: 0; padding-left: 20px; color: #4c0519;">
          ${diagnosis.priorityImprovements.map(imp => `
            <li style="margin-bottom: 12px; font-size: 14px; line-height: 1.6;">${escapeHtmlForExport(imp)}</li>
          `).join('')}
        </ul>
      </div>
    </div>
    
    ${diagnosis.experienceCorrelation && diagnosis.experienceCorrelation.length > 0 ? `
    <div style="margin-top: 30px; page-break-inside: avoid;">
      <h3 style="margin: 0 0 16px 0; font-size: 18px; color: #09090b; border-left: 4px solid #18181b; padding-left: 12px;">经历要求匹配</h3>
      <div style="display: flex; flex-direction: column; gap: 16px;">
        ${diagnosis.experienceCorrelation.map(exp => `
          <div style="border: 1px solid #e4e4e7; border-radius: 8px; padding: 16px;">
            <h4 style="margin: 0 0 8px 0; font-size: 14px; color: #09090b;">${escapeHtmlForExport(exp.requirement)}</h4>
            <div style="margin-bottom: 8px; font-size: 13px;">
              <span style="color: #52525b;">匹配度: </span>
              <strong style="color: ${toSafeNumber(exp.matchScore) >= 80 ? '#10b981' : toSafeNumber(exp.matchScore) >= 60 ? '#f59e0b' : '#f43f5e'}">${toSafeNumber(exp.matchScore)}%</strong>
            </div>
            <p style="margin: 0; font-size: 13px; color: #71717a; line-height: 1.5; background: #f4f4f5; padding: 10px; border-radius: 6px;">
              💡 ${escapeHtmlForExport(exp.suggestion)}
            </p>
          </div>
        `).join('')}
      </div>
    </div>
    ` : ''}
  `;

  document.body.appendChild(container);
  
  onProgress?.(50);
  
  try {
    const opt = {
      margin: [15, 15, 15, 15] as [number, number, number, number],
      filename: `诊断报告_${String(userName || '用户').replace(/[\\/:*?"<>|]/g, '_')}_${formatDate(new Date())}.pdf`,
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
    };
    
    const html2pdf = await getHtml2Pdf();
    await html2pdf().set(opt).from(container).save();
    onProgress?.(100);
  } finally {
    document.body.removeChild(container);
  }
}
