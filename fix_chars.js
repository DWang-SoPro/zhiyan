const fs = require('fs');
let content = fs.readFileSync('components/diagnosis/DiagnosisDashboard.tsx', 'utf8');

// Fix potential corrupted Chinese strings
content = content.replace(/良好 - 有提升空\?/g, '良好 - 有提升空间');
content = content.replace(/一\? - 需要优\?/g, '一般 - 需要优化');
content = content.replace(/一\?- 需要优\?/g, '一般 - 需要优化');
content = content.replace(/开始优\?/g, '开始优化');
content = content.replace(/匹配要求与当前掌握情\?/g, '匹配要求与当前掌握情况');
content = content.replace(/JD要求与过往经历关联\?/g, 'JD要求与过往经历关联度');
content = content.replace(/导出\?\{exportProgress\}/g, '导出中 {exportProgress}');
content = content.replace(/报告导出成功\?/g, '报告导出成功！');
content = content.replace(/综合评分\?/g, '综合评分');
content = content.replace(/技能差距矩\?/g, '技能差距矩阵');

fs.writeFileSync('components/diagnosis/DiagnosisDashboard.tsx', content);
console.log('Fixed Chinese characters');
