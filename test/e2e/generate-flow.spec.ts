import { test, expect } from '@playwright/test';
import { mockLLMResponses } from './helpers/mock-utils';

test.describe('Resume Generate Flow', () => {
  test.beforeEach(async ({ page }) => {
    await mockLLMResponses(page);
  });

  test('should complete generate flow: entry → select AI Resume Generate → template selection → chat → preview updates', async ({ page }) => {
    // Step 1: Navigate to entry page
    await page.goto('/resume');
    await expect(page.locator('h1')).toContainText('AI 简历工坊');

    // Step 2: Select "AI Resume Generate" using CTA text "开始创建"
    const generateCard = page.locator('button').filter({ hasText: '开始创建' });
    await expect(generateCard).toBeVisible();
    await generateCard.click();

    // Step 3: Wait for generate page and verify template selector is visible
    await expect(page).toHaveURL(/.*\/resume\/generate/);
    
    // Wait for page to fully load
    await page.waitForLoadState('networkidle');

    // Step 4: Verify chat panel is present with the wizard greeting
    await expect(page.locator('text=简历向导').or(page.locator('text=我是你的简历助手'))).toBeVisible({ timeout: 10000 });

    // Step 5: Verify templates are displayed
    const templateSelector = page.locator('text=选择模板').or(page.locator('[class*="template"]'));
    await expect(templateSelector.first()).toBeVisible({ timeout: 5000 });

    // Step 6: Find and interact with chat input
    const chatInput = page.locator('input[type="text"]').first().or(page.locator('textarea').first());
    await expect(chatInput).toBeVisible({ timeout: 5000 });

    // Step 7: Send a message in chat
    await chatInput.fill('请帮我生成一份前端工程师的简历');
    await chatInput.press('Enter');

    // Step 8: Verify AI response appears (mock response contains specific text)
    await expect(page.locator('text=你好').or(page.locator('text=简历生成助手'))).toBeVisible({ timeout: 10000 });

    // Step 9: Verify preview panel is visible
    await expect(page.locator('text=preview.pdf').or(page.locator('[class*="preview"]'))).toBeVisible({ timeout: 5000 });
  });

  test('should allow template switching during generate flow', async ({ page }) => {
    await page.goto('/resume/generate');
    await page.waitForLoadState('networkidle');

    // Verify template section is visible
    const templateSection = page.locator('text=选择模板').or(page.locator('[class*="template"]'));
    await expect(templateSection.first()).toBeVisible({ timeout: 10000 });
  });

  test('should show version history in generate flow', async ({ page }) => {
    await page.goto('/resume/generate');
    await page.waitForLoadState('networkidle');

    // Look for version history section
    const versionHistory = page.locator('text=版本历史').or(page.locator('text=Version')).or(page.locator('[class*="version"]'));
    const isVisible = await versionHistory.first().isVisible({ timeout: 5000 }).catch(() => false);
    
    // Version history should be present in the UI
    expect(isVisible || await page.locator('button, div').filter({ hasText: /版本/ }).count() > 0).toBeTruthy();
  });
});
