import { Page } from '@playwright/test';

/**
 * Mock LLM API responses for all chat endpoints
 */
export async function mockLLMResponses(page: Page) {
  // Mock chat API
  await page.route('/api/chat', async (route) => {
    const postData = route.request().postData();
    let response;

    try {
      const data = postData ? JSON.parse(postData) : {};
      const { agentId } = data;

      switch (agentId) {
        case 'resume-generator':
          response = {
            reply: '你好！我是你的简历生成助手。我会帮你创建一份专业的简历。请告诉我你的基本信息，比如姓名、联系方式、教育背景和工作经历。',
            suggestions: ['我有5年前端经验', '应届生没有工作经验', '帮我生成一份技术简历'],
          };
          break;
        case 'resume-optimizer':
          response = {
            reply: '我来帮你优化这份简历。让我分析一下内容结构和表达方式...',
            suggestions: ['优化工作经历描述', '提升技能关键词匹配度'],
          };
          break;
        case 'resume-diagnostician':
          response = {
            reply: '## 简历诊断报告\n\n### 整体匹配度: 75%\n\n**优势：**\n- 技术栈与JD高度匹配\n- 项目经验丰富\n\n**改进建议：**\n1. 量化工作成果，增加数据支撑\n2. 突出与目标岗位相关的技能\n3. 优化自我评价部分',
            suggestions: ['查看详细分析', '开始优化简历'],
          };
          break;
        case 'resume-coach':
          response = {
            reply: '根据你的描述，我推荐你使用"生成简历"功能，因为你还没有简历。让我帮你从零开始创建一份专业的简历。',
            suggestions: ['开始生成简历', '了解更多功能'],
          };
          break;
        default:
          response = {
            reply: '收到你的消息，我来帮你处理。',
            suggestions: ['继续', '返回主菜单'],
          };
      }
    } catch {
      response = {
        reply: '收到你的消息，我来帮你处理。',
        suggestions: ['继续', '返回主菜单'],
      };
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(response),
    });
  });

  // Mock streaming chat API with SSE format
  await page.route('/api/chat', async (route) => {
    const postData = route.request().postData();
    let data;
    try {
      data = postData ? JSON.parse(postData) : {};
    } catch {
      data = {};
    }

    // Check if this is a streaming request (diagnose endpoint)
    if (data.endpoint === '/resume/diagnose' || route.request().url().includes('diagnose')) {
      const streamResponse = `data: {"content": "## 简历诊断报告\\n\\n"}\n\ndata: {"content": "### 整体匹配度: 75%\\n\\n"}\n\ndata: {"content": "**优势：**\\n- 技术栈与JD高度匹配\\n"}\n\ndata: {"content": "- 项目经验丰富\\n\\n"}\n\ndata: {"content": "**改进建议：**\\n1. 量化工作成果\\n"}\n\ndata: {"content": "2. 突出相关技能\\n"}\n\ndata: {"content": "3. 优化自我评价\\n"}\n\ndata: [DONE]\n\n`;

      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream',
        headers: {
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
        body: streamResponse,
      });
      return;
    }

    await route.continue();
  });

  // Mock prompts API
  await page.route('/api/prompts', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        prompts: ['一键生成简历', '优化排版', '检查语法错误', '量化工作经历'],
      }),
    });
  });

  // Mock profile API
  await page.route('/api/profile', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          name: '张三',
          major: '计算机科学',
          education: '本科',
          careerGoal: '前端工程师',
        }),
      });
    } else {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      });
    }
  });
}

/**
 * Mock resume file upload API
 */
export async function mockResumeUpload(page: Page) {
  await page.route('/api/resume/upload', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        parsed: {
          rawText: '张三\n前端工程师\n5年工作经验\n主导前端性能优化，将首屏加载时间从3秒缩短至1秒\n负责 React、Vue、TypeScript 项目开发\n搭建组件库并推动团队复用',
          structuredData: {
            personalInfo: {
              name: '张三',
              email: 'zhangsan@example.com',
              phone: '13800138000',
              location: '上海',
            },
            rawText: '张三\n前端工程师\n5年工作经验\n主导前端性能优化，将首屏加载时间从3秒缩短至1秒\n负责 React、Vue、TypeScript 项目开发\n搭建组件库并推动团队复用',
            sections: [
              {
                title: '工作经历',
                items: [
                  {
                    title: '前端工程师',
                    subtitle: '科技有限公司',
                    bullets: [
                      '主导前端性能优化，将首屏加载时间从3秒缩短至1秒',
                      '负责 React、Vue、TypeScript 项目开发和组件库建设',
                      '参与需求评审、技术方案设计和跨团队协作交付',
                    ],
                  },
                ],
              },
              {
                title: '项目经历',
                items: [
                  {
                    title: '企业级数据看板',
                    subtitle: '前端负责人',
                    bullets: [
                      '搭建可复用图表组件，支持销售、运营和管理层多角色分析',
                    ],
                  },
                ],
              },
              {
                title: '技能专长',
                items: ['React、Vue、TypeScript、前端工程化、性能优化'],
              },
            ],
          },
        },
      }),
    });
  });
}

/**
 * Mock diagnosis streaming response
 */
export async function mockDiagnosisStream(page: Page) {
  await page.route('/api/resume/diagnose', async (route) => {
    const chunks = [
      'data: {"content": "# 简历诊断报告\\n\\n"}\n\n',
      'data: {"content": "## 匹配度分析\\n\\n"}\n\n',
      'data: {"content": "**整体匹配度: 78%**\\n\\n"}\n\n',
      'data: {"content": "### 技能匹配\\n"}\n\n',
      'data: {"content": "- React: ✓ 完全匹配\\n"}\n\n',
      'data: {"content": "- TypeScript: ✓ 完全匹配\\n"}\n\n',
      'data: {"content": "- 前端工程化: ⚠ 部分匹配\\n\\n"}\n\n',
      'data: {"content": "### 经验匹配\\n"}\n\n',
      'data: {"content": "工作年限: ✓ 符合要求\\n"}\n\n',
      'data: {"content": "项目经验: ✓ 丰富\\n\\n"}\n\n',
      'data: {"content": "### 改进建议\\n"}\n\n',
      'data: {"content": "1. 补充前端性能优化经验\\n"}\n\n',
      'data: {"content": "2. 增加团队管理经验描述\\n"}\n\n',
      'data: {"content": "3. 量化项目成果数据\\n"}\n\n',
      'data: [DONE]\n\n',
    ];

    const body = chunks.join('');

    await route.fulfill({
      status: 200,
      contentType: 'text/event-stream',
      headers: {
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
      body,
    });
  });
}

/**
 * Mock jobs search API
 */
export async function mockJobsSearch(page: Page) {
  await page.route('/api/jobs/search', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        jobs: [
          {
            id: 'job_1',
            title: '高级前端工程师',
            company: '科技有限公司',
            location: '北京',
            salary: '30-50K',
            matchScore: 92,
            tags: ['React', 'TypeScript', '前端架构'],
          },
          {
            id: 'job_2',
            title: '前端开发工程师',
            company: '互联网公司',
            location: '上海',
            salary: '25-40K',
            matchScore: 88,
            tags: ['Vue', 'React', '全栈'],
          },
        ],
      }),
    });
  });
}

/**
 * Wait for network idle with timeout
 */
export async function waitForNetworkIdle(page: Page, timeout = 5000) {
  try {
    await page.waitForLoadState('networkidle', { timeout });
  } catch {
    // Ignore timeout, continue with test
  }
}
