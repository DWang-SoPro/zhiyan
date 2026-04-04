const fs = require('fs');

let content = fs.readFileSync('components/diagnosis/DiagnosisDashboard.tsx', 'utf8');

// Add useState
content = content.replace(
  "import React from 'react';",
  "import React, { useState } from 'react';"
);

// Add Loader2
content = content.replace(
  "import { Download, Rocket, AlertTriangle, CheckCircle2, Info, ChevronRight } from 'lucide-react';",
  "import { Download, Rocket, AlertTriangle, CheckCircle2, Info, ChevronRight, Loader2 } from 'lucide-react';"
);

// Add exportService import
content = content.replace(
  "import { ExperienceMatch } from './ExperienceMatch';",
  "import { ExperienceMatch } from './ExperienceMatch';\nimport { exportDiagnosisReport } from '../../services/exportService';"
);

// Add state and handleExport
content = content.replace(
  "  const scoreDetails = getScoreDetails(diagnosis.overallScore);",
  `  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const handleExport = async () => {
    // If external onExport is provided, maybe we still want to call it, but the requirement 
    // says "连接导出报告按钮到 exportDiagnosisReport", so we do it here.
    if (onExport) {
      onExport();
    }
    
    try {
      setIsExporting(true);
      setExportProgress(0);
      await exportDiagnosisReport(diagnosis, '用户', (progress) => {
        setExportProgress(progress);
      });
      // simple success alert
      alert('报告导出成功！');
    } catch (error) {
      console.error('Failed to export report:', error);
      alert('导出失败，请重试');
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const scoreDetails = getScoreDetails(diagnosis.overallScore);`
);

// Replace button content
// First find the button start
const buttonRegex = /<button[\s\S]*?onClick=\{onExport\}[\s\S]*?<\/button>/;
const newButton = `<button 
              onClick={handleExport}
              disabled={isExporting}
              className="flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-zinc-300 bg-surface border border-border rounded-xl hover:bg-zinc-800 hover:text-accent transition-colors focus:ring-2 focus:ring-border focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  导出中 {exportProgress}%
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  导出报告
                </>
              )}
            </button>`;

content = content.replace(buttonRegex, newButton);

fs.writeFileSync('components/diagnosis/DiagnosisDashboard.tsx', content);
console.log('Patched DiagnosisDashboard.tsx');
