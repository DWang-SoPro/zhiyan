import { test, expect } from '@playwright/test';
import { mockLLMResponses, mockResumeUpload } from './helpers/mock-utils';

test.describe('Resume Optimize Flow', () => {
  test.beforeEach(async ({ page }) => {
    await mockLLMResponses(page);
  });

  test('should complete optimize flow: entry → select AI Resume Optimize → upload file → score report → item-by-item optimization', async ({ page }) => {
    // Step 1: Navigate to entry page
    await page.goto('/resume');
    await expect(page.locator('h1')).toContainText('AI 简历工坊');

    // Step 2: Select "AI Resume Optimize" using CTA text "优化简历"
    const optimizeCard = page.locator('button').filter({ hasText: '优化简历' });
    await expect(optimizeCard).toBeVisible();
    await optimizeCard.click();

    // Step 3: Wait for optimize page
    await expect(page).toHaveURL(/.*\/resume\/optimize/);
    await expect(page.locator('text=AI 简历优化')).toBeVisible({ timeout: 5000 });

    // Step 4: Upload a resume file
    const fileInput = page.locator('input[type="file"]').first();
    
    // Create a simple test file buffer
    const mockPdfContent = Buffer.from('%PDF-1.4 mock resume content');
    
    // Mock the file upload API
    await mockResumeUpload(page);
    
    await fileInput.setInputFiles({
      name: 'test-resume.pdf',
      mimeType: 'application/pdf',
      buffer: mockPdfContent,
    });

    // Step 5: Wait for analysis to finish and score report to appear
    await expect(page.getByRole('heading', { name: '简历评分报告' })).toBeVisible({ timeout: 15000 });

    // Step 6: Start optimization
    const startButton = page.locator('button').filter({ hasText: '开始逐条优化' });
    await expect(startButton).toBeVisible({ timeout: 5000 });
    await startButton.click();

    // Step 7: Verify item-by-item optimization interface
    await expect(page.locator('text=逐条优化')).toBeVisible({ timeout: 5000 });

    // Step 8: Verify optimization suggestion card is displayed with action buttons
    const acceptButton = page.locator('button').filter({ hasText: '采纳修改' });
    await expect(acceptButton.first()).toBeVisible({ timeout: 5000 });
  });

  test('should allow skipping suggestions in optimize flow', async ({ page }) => {
    // Navigate directly to optimize page
    await page.goto('/resume/optimize');
    await page.waitForLoadState('networkidle');

    // Upload file first
    const fileInput = page.locator('input[type="file"]').first();
    await mockResumeUpload(page);
    
    await fileInput.setInputFiles({
      name: 'test-resume.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4 test'),
    });

    // Wait for score report and start optimization
    await expect(page.locator('text=简历评分报告')).toBeVisible({ timeout: 15000 });
    const startButton = page.locator('button').filter({ hasText: '开始逐条优化' });
    await startButton.click();

    // Wait for suggestion card and verify skip button exists
    await expect(page.locator('text=逐条优化')).toBeVisible({ timeout: 5000 });
    
    const skipButton = page.locator('button').filter({ hasText: '跳过' });
    await expect(skipButton.first()).toBeVisible({ timeout: 5000 });
  });

  test('should complete optimization and show summary', async ({ page }) => {
    await page.goto('/resume/optimize');
    await mockResumeUpload(page);

    // Upload and proceed through optimization
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles({
      name: 'test-resume.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4 test'),
    });

    // Wait for score report
    await expect(page.locator('text=简历评分报告')).toBeVisible({ timeout: 15000 });
    
    // Start optimization
    const startButton = page.locator('button').filter({ hasText: '开始逐条优化' });
    await startButton.click();

    // Accept or skip all suggestions (up to 5)
    await expect(page.locator('text=逐条优化')).toBeVisible({ timeout: 5000 });

    for (let i = 0; i < 8; i++) {
      if (await page.locator('text=优化完成').isVisible({ timeout: 500 }).catch(() => false)) {
        break;
      }

      const acceptButton = page.locator('button').filter({ hasText: '采纳修改' }).first();
      const skipButton = page.locator('button').filter({ hasText: '跳过' }).first();
      
      if (await acceptButton.isVisible().catch(() => false)) {
        await acceptButton.click();
      } else if (await skipButton.isVisible().catch(() => false)) {
        await skipButton.click();
      } else {
        break; // No more suggestions or at summary
      }
    }

    await expect(page.locator('text=优化完成')).toBeVisible({ timeout: 5000 });
  });
});
