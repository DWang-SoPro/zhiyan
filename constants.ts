
import { Agent, AgentId, Job } from './types';

export const INITIAL_LATEX = `\\documentclass{resume}
\\usepackage{zh_CN-Adobefonts_external} 
\\usepackage{linespacing_fix} 

\\begin{document}
\\pagenumbering{gobble} 

\\name{张三}
\\contactInfo{zhangsan@university.edu.cn}{(+86) 138-0000-0000}{上海}

\\section{教育经历}
\\datedsubsection{\\textbf{北京理工大学}, 北京}{2020 -- 至今}
\\textit{计算机科学与技术}, 本科

\\section{实习经历}
\\textit{（待补充... 请在左侧对话框输入您的实习经历）}

\\section{竞赛获奖}
\\textit{（待补充...）}

\\section{项目经历}
\\textit{（待补充...）}

\\section{技能清单}
\\begin{itemize}[parse-numbers=false]
  \\item \\textbf{编程语言}: TypeScript, Python
\\end{itemize}

\\end{document}`;

export const JARGON_DICTIONARY: Record<string, string> = {
  // 互联网/产品
  "颗粒度": "指细节的精细程度。",
  "赋能": "赋予能力或能量，通常指通过技术/工具提升效率。",
  "抓手": "切入点或具体的执行手段。",
  "沉淀": "积累经验或数据。",
  "闭环": "流程有始有终，能自我验证。",
  "对齐": "达成共识。",
  "拉通": "打通资源或信息。",
  "倒逼": "逆向驱动，通过结果要求过程。",
  "复盘": "回顾总结。",
  "底层逻辑": "核心原理。",
  "心智": "用户认知。",
  "组合拳": "一系列策略。",
  "护城河": "竞争壁垒。",
  "痛点": "未被满足的强烈需求。",
  "痒点": "潜意识的欲望。",
  "爽点": "即时满足感。",
  "MVP": "最小可行性产品。",
  "AB Test": "灰度测试对比。",
  "私域": "自有流量池。",
  "公域": "公共平台流量。",
  "GMV": "商品交易总额。",
  "DAU": "日活。",
  "CAC": "获客成本。",
  "LTV": "用户生命周期价值。",
  "ROI": "投入产出比。",

  // 技术
  "高并发": "大量用户同时访问。",
  "端到端": "全流程负责。",
  "解耦": "降低依赖。",
  "鲁棒性": "系统稳定性/健壮性。",
  "技术债": "前期妥协遗留的代码问题。",
  "中间件": "系统胶水软件。",
  "微服务": "服务拆分架构。",
  "QPS": "每秒查询数。",
  "云原生": "基于云环境设计应用。",
  "Serverless": "无服务器架构。",
  "CI/CD": "持续集成/持续部署。",

  // 金融/咨询
  "尽调": "尽职调查 (Due Diligence)。",
  "标的": "投资对象。",
  "杠杆": "利用借贷资金。",
  "路演": "向投资者推介。",
  "背书": "信誉担保。",
  "头部": "行业领先者。",
  "赛道": "行业细分领域。",
  "蓝海": "未被开发的市场。",
  "红海": "竞争激烈的市场。",

  // 职场通用
  "HC": "Headcount, 招聘名额。",
  "WLB": "Work-Life Balance.",
  "PIP": "绩效改进计划 (辞退前兆)。",
  "OKR": "目标与关键结果。",
  "KPI": "关键绩效指标。",
  "JD": "职位描述。",
  "Base": "底薪或工作地。",
  "Package": "总薪酬包。",
  "OD": "外包员工。",
  "Onboard": "入职。",
  "Offer": "录用通知。"
};

export const MOCK_JOBS: Job[] = [
  { 
    id: '1', 
    title: '资深前端工程师 (React)', 
    company: '蚂蚁集团', 
    location: '杭州', 
    salary: '35k - 60k', 
    tags: ['React', 'Visualization', 'P7'], 
    matchScore: 98,
    description: "负责蚂蚁中台核心业务，要求精通 React 原理，有大型 Visualization 可视化项目经验。需要具备 P7 级别的架构能力，能够通过技术赋能业务，形成技术闭环。",
    jargonList: ['P7', 'Visualization', '赋能', '闭环'],
    radarData: {
      requirements: { experience: 90, ability: 95, education: 70, personality: 60, interest: 50 },
      userMatch: { experience: 85, ability: 90, education: 85, personality: 75, interest: 90 },
      weights: { experience: 0.4, ability: 0.4, education: 0.1, personality: 0.05, interest: 0.05 }
    }
  },
  { 
    id: '2', 
    title: 'AI 应用层开发', 
    company: 'CCAI Lab', 
    location: '杭州 / 远程', 
    salary: '25k - 45k', 
    tags: ['LLM', 'Fullstack', 'Python'], 
    matchScore: 95,
    description: "参与 CCAI 核心 AI 产品开发，负责 LLM 应用层落地。要求熟悉 Python 与 TS，有高并发场景处理经验。我们需要你具备极强的工程化落地能力，能够快速将算法模型转化为用户价值。",
    jargonList: ['LLM', '高并发', '落地'],
    radarData: {
      requirements: { experience: 60, ability: 90, education: 80, personality: 85, interest: 95 },
      userMatch: { experience: 50, ability: 85, education: 90, personality: 90, interest: 100 },
      weights: { experience: 0.1, ability: 0.3, education: 0.2, personality: 0.2, interest: 0.2 }
    }
  },
  { 
    id: '3', 
    title: '高级全栈工程师', 
    company: '字节跳动', 
    location: '上海', 
    salary: '40k - 70k', 
    tags: ['Node.js', 'Go', '高并发'], 
    matchScore: 88,
    description: "负责抖音电商核心链路建设，抗住亿级 QPS 的高并发流量。需要精通 Go/Node.js，对系统稳定性有极致追求。此岗位 HC 紧张，要求候选人具备极强的抗压能力。",
    jargonList: ['高并发', 'QPS', 'HC'],
    radarData: {
      requirements: { experience: 95, ability: 95, education: 75, personality: 90, interest: 40 },
      userMatch: { experience: 80, ability: 85, education: 85, personality: 60, interest: 70 },
      weights: { experience: 0.35, ability: 0.35, education: 0.1, personality: 0.15, interest: 0.05 }
    }
  }
];

export const AGENTS_CONFIG: Agent[] = [
  {
    id: AgentId.CAREER_PLANNER,
    name: "职业规划",
    description: "深度推演你的职业可能性",
    systemPrompt: "...", 
    iconName: "Map",
    themeColor: "text-white"
  },
  {
    id: AgentId.RESUME_COACH,
    name: "简历工坊",
    description: "LaTeX 级精细化打磨",
    systemPrompt: "...",
    iconName: "FileText",
    themeColor: "text-white"
  },
  {
    id: AgentId.JOB_MATCHER,
    name: "机会矩阵",
    description: "全网职位实时透视",
    systemPrompt: "...",
    iconName: "Briefcase",
    themeColor: "text-white"
  },
  {
    id: AgentId.TREEHOLE_LISTENER,
    name: "树洞时刻",
    description: "去中心化的情绪宣泄",
    systemPrompt: "...",
    iconName: "Coffee",
    themeColor: "text-white"
  }
];
