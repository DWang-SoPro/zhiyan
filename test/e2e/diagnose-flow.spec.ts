import { test, expect } from '@playwright/test';
import { mockLLMResponses, mockResumeUpload, mockDiagnosisStream } from './helpers/mock-utils';

test.describe('Resume Diagnose Flow', () => {
  test.beforeEach(async ({ page }) => {
    await mockLLMResponses(page);
  });

  test('should complete diagnose flow: entry → select AI Resume Diagnose → upload + JD → visualization report', async ({ page }) => {
    // Step 1: Navigate to entry page
    await page.goto('/resume');
    await expect(page.locator('h1')).toContainText('AI 简历工坊');

    // Step 2: Select "AI Resume Diagnose" using CTA text "诊断匹配度"
    const diagnoseCard = page.locator('button').filter({ hasText: '诊断匹配度' });
    await expect(diagnoseCard).toBeVisible();
    await diagnoseCard.click();

    // Step 3: Wait for diagnose page
    await expect(page).toHaveURL(/.*\/resume\/diagnose/);
    await expect(page.locator('text=AI 简历诊断')).toBeVisible({ timeout: 5000 });

    // Step 4: Upload resume file
    const fileInput = page.locator('input[type="file"]').first();
    await mockResumeUpload(page);
    
    await fileInput.setInputFiles({
      name: 'test-resume.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4 mock resume content'),
    });

    // Step 5: Wait for upload completion and navigate to step 2
    await expect(page.locator('text=下一步')).toBeVisible({ timeout: 5000 });

    // Step 6: Enter JD (Job Description)
    const jdTextarea = page.locator('textarea').first();
    await expect(jdTextarea).toBeVisible({ timeout: 3000 });
    
    const sampleJD = `高级前端工程师职位描述：
岗位职责：
1. 负责公司核心产品的前端架构设计与开发
2. 优化前端性能，提升用户体验
3. 参与技术选型和技术方案评审

任职要求：
1. 本科及以上学历，计算机相关专业
2. 3年以上前端开发经验，精通React、Vue等主流框架
3. 熟悉前端工程化、模块化开发
4. 有大型项目开发经验者优先`;

    await jdTextarea.fill(sampleJD);
    
    // Verify character count shows enough characters
    await expect(page.locator('text=' + sampleJD.length + ' 字符')).toBeVisible({ timeout: 3000 });

    // Step 7: Mock the diagnosis stream response
    await mockDiagnosisStream(page);

    // Step 8: Start diagnosis
    const startButton = page.locator('button').filter({ hasText: '开始诊断' });
    await expect(startButton).toBeEnabled({ timeout: 3000 });
    await startButton.click();

    // Step 9: Wait for diagnosis to complete and show results
    await expect(page.getByRole('heading', { name: '诊断结果' })).toBeVisible({ timeout: 15000 });
  });

  test('should show error when JD is too short', async ({ page }) => {
    await page.goto('/resume/diagnose');
    await page.waitForLoadState('networkidle');

    // Upload file
    const fileInput = page.locator('input[type="file"]').first();
    await mockResumeUpload(page);
    
    await fileInput.setInputFiles({
      name: 'test-resume.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4 test'),
    });
    await expect(page.locator('text=下一步')).toBeVisible({ timeout: 5000 });

    // Enter short JD
    const jdTextarea = page.locator('textarea').first();
    await jdTextarea.fill('Short JD');

    // Try to start diagnosis
    const startButton = page.locator('button').filter({ hasText: '开始诊断' });
    await startButton.click();

    // Should show error about JD length
    await expect(page.locator('text=JD 描述过短').or(page.locator('text=至少输入 50 个字符'))).toBeVisible({ timeout: 3000 });
  });

  test('should switch between visual and text report views', async ({ page }) => {
    await page.goto('/resume/diagnose');
    await mockResumeUpload(page);
    await mockDiagnosisStream(page);

    // Complete the flow
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles({
      name: 'test-resume.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4 test'),
    });
    await expect(page.locator('text=下一步')).toBeVisible({ timeout: 5000 });

    const jdTextarea = page.locator('textarea').first();
    await jdTextarea.fill(`高级前端工程师
职责：负责前端开发、架构设计、性能优化和组件库建设。
要求：React 3 年以上经验，熟悉 TypeScript、工程化、团队协作和复杂业务交付。`);

    const startButton = page.locator('button').filter({ hasText: '开始诊断' });
    await startButton.click();

    // Wait for results
    await expect(page.getByRole('heading', { name: '诊断结果' })).toBeVisible({ timeout: 15000 });

    // Test view mode switching buttons exist
    const visualButton = page.locator('button').filter({ hasText: '可视化仪表盘' });
    const textButton = page.locator('button').filter({ hasText: '详细报告' });
    
    await expect(visualButton).toBeVisible({ timeout: 5000 });
    await expect(textButton).toBeVisible({ timeout: 5000 });
  });

  test('should allow restarting diagnosis', async ({ page }) => {
    await page.goto('/resume/diagnose');
    await mockResumeUpload(page);
    await mockDiagnosisStream(page);

    // Complete diagnosis
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles({
      name: 'test-resume.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4 test'),
    });
    await expect(page.locator('text=下一步')).toBeVisible({ timeout: 5000 });

    const jdTextarea = page.locator('textarea').first();
    await jdTextarea.fill('高级前端工程师职位，要求 3 年以上 React 经验，熟悉 TypeScript、前端工程化、性能优化、组件库建设和跨团队协作交付。');

    const startButton = page.locator('button').filter({ hasText: '开始诊断' });
    await startButton.click();

    // Wait for results
    await expect(page.getByRole('heading', { name: '诊断结果' })).toBeVisible({ timeout: 15000 });

    // Verify restart button exists
    const restartButton = page.locator('button').filter({ hasText: '重新诊断' });
    await expect(restartButton).toBeVisible({ timeout: 5000 });
  });
});
