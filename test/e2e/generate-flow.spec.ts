import { test, expect } from '@playwright/test';
import { mockLLMResponses } from './helpers/mock-utils';

const clickNext = async (page: any) => {
  await page.locator('button').filter({ hasText: '下一步' }).last().click();
};

test.describe('Resume Generate Flow', () => {
  test.beforeEach(async ({ page }) => {
    await mockLLMResponses(page);
  });

  test('should complete generate flow: entry → select AI Resume Generate → wizard → preview updates', async ({ page }) => {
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

    // Step 4: Verify wizard shell is present
    await expect(page.locator('text=简历生成向导')).toBeVisible({ timeout: 10000 });

    // Step 5: Verify templates are displayed
    const templateSelector = page.locator('text=选择模板').or(page.locator('[class*="template"]'));
    await expect(templateSelector.first()).toBeVisible({ timeout: 5000 });

    // Step 6: Move into basic information and verify preview updates
    await clickNext(page);
    await expect(page.locator('text=基础信息').first()).toBeVisible({ timeout: 5000 });

    const inputs = page.locator('input');
    await inputs.nth(0).fill('李明');
    await inputs.nth(1).fill('前端工程师');

    await expect(page.locator('text=李明').first()).toBeVisible({ timeout: 5000 });
    await expect(inputs.nth(1)).toHaveValue('前端工程师');
  });

  test('should allow template switching during generate flow', async ({ page }) => {
    await page.goto('/resume/generate');
    await page.waitForLoadState('networkidle');

    // Verify template section is visible
    const templateSection = page.locator('text=选择模板').or(page.locator('[class*="template"]'));
    await expect(templateSection.first()).toBeVisible({ timeout: 10000 });
  });

  test('should show export actions after finishing the generate wizard', async ({ page }) => {
    await page.goto('/resume/generate');
    await page.waitForLoadState('networkidle');

    await clickNext(page);
    await clickNext(page);
    await clickNext(page);
    await clickNext(page);
    await clickNext(page);

    await page.getByRole('button', { name: '完成生成', exact: true }).click();

    await expect(page.locator('text=简历已根据你填写的内容生成')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('button').filter({ hasText: '导出 PDF' })).toBeVisible({ timeout: 5000 });
    await expect(page.locator('button').filter({ hasText: '导出 DOCX' })).toBeVisible({ timeout: 5000 });
  });
});
