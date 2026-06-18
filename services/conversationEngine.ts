/**
 * 简历对话式信息收集引擎
 * 实现5大模块的渐进式信息收集
 */

import { ResumeData, ResumeSection, ResumeItem, PersonalInfo } from '../types/resume';
import { detectIndustry, IndustryConfig } from '../config/industries';

// ============ 类型定义 ============

export type CollectionModule =
  | 'basic'      // 模块1: 个人基础信息
  | 'education'  // 模块2: 教育经历
  | 'experience' // 模块3: 实习/项目/校园经历
  | 'skills'     // 模块4: 技能专长
  | 'awards'     // 模块5: 认证证书/奖项荣誉
  | 'summary';   // 模块6: 个人优势/自我评价

export interface Question {
  id: string;
  text: string;           // 问题文本
  type: 'text' | 'select' | 'date' | 'number' | 'multiline' | 'confirm';
  field: string;          // 对应数据字段
  required: boolean;      // 是否必填
  options?: string[];     // 选项(用于select类型)
  placeholder?: string;   // 输入提示
  example?: string;       // 填写示例
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  validate?: (value: string) => boolean; // 验证函数
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  skipIf?: (context: ConversationContext) => boolean; // 条件跳过
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  next?: string | ((answer: string, context: ConversationContext) => string | null); // 下一个问题ID
}

export interface ModuleConfig {
  id: CollectionModule;
  name: string;
  description: string;
  icon: string;
  questions: Question[];
  estimatedTime: number; // 预计完成时间(分钟)
}

export interface ConversationContext {
  currentModule: CollectionModule;
  currentQuestionIndex: number;
  answers: Record<string, any>;
  resumeData: ResumeData;
  skippedModules: CollectionModule[];
  completedModules: CollectionModule[];
  history: ConversationMessage[];
}

export interface ConversationMessage {
  id: string;
  role: 'system' | 'user' | 'assistant';
  content: string;
  type: 'greeting' | 'module_intro' | 'question' | 'followup' | 'confirmation' | 'example' | 'summary' | 'user_input';
  module?: CollectionModule;
  questionId?: string;
  timestamp: number;
}

export interface ParsedAnswer {
  field: string;
  value: any;
  confidence: number; // 0-1
}

export interface EngineState {
  context: ConversationContext;
  currentMessage: ConversationMessage | null;
  suggestions: string[];
  progress: {
    currentModule: number;
    totalModules: number;
    currentModuleProgress: number;
    overallProgress: number;
  };
}

// ============ 问题定义 ============

const basicInfoQuestions: Question[] = [
  {
    id: 'basic_identity',
    text: '首先，请问你目前的身份是？',
    type: 'select',
    field: 'personalInfo.identity',
    required: true,
    options: ['在校大学生', '应届毕业生', '职场新人(1-3年)', '职场转型期', '待业求职'],
    example: '例如：应届毕业生',
  },
  {
    id: 'basic_name',
    text: '请告诉我你的姓名',
    type: 'text',
    field: 'personalInfo.name',
    required: true,
    placeholder: '输入你的真实姓名',
    example: '例如：张三',
  },
  {
    id: 'basic_education_level',
    text: '你的学历层次是？',
    type: 'select',
    field: 'personalInfo.educationLevel',
    required: true,
    options: ['专科', '本科', '硕士', '博士'],
    example: '本科',
  },
  {
    id: 'basic_school',
    text: '就读或毕业的院校是？',
    type: 'text',
    field: 'personalInfo.school',
    required: true,
    placeholder: '学校全称',
    example: '例如：北京大学',
  },
  {
    id: 'basic_major',
    text: '所学专业是什么？',
    type: 'text',
    field: 'personalInfo.major',
    required: true,
    placeholder: '专业名称',
    example: '例如：计算机科学与技术',
  },
  {
    id: 'basic_graduation',
    text: '预计或实际毕业时间是？',
    type: 'text',
    field: 'personalInfo.graduationDate',
    required: true,
    placeholder: '如：2025年6月',
    example: '例如：2025年6月',
  },
  {
    id: 'basic_location',
    text: '意向工作城市有哪些？',
    type: 'text',
    field: 'personalInfo.targetLocation',
    required: true,
    placeholder: '可填写多个城市，用逗号分隔',
    example: '例如：北京、上海、深圳',
  },
  {
    id: 'basic_salary',
    text: '期望薪资区间大概是？',
    type: 'text',
    field: 'personalInfo.expectedSalary',
    required: false,
    placeholder: '可选择范围或自定义',
    example: '例如：8k-12k 或 面议',
  },
  {
    id: 'basic_position',
    text: '意向岗位类型是什么？',
    type: 'text',
    field: 'meta.targetPosition',
    required: true,
    placeholder: '可填写多个岗位，用逗号分隔',
    example: '例如：前端开发、全栈工程师',
  },
  {
    id: 'basic_phone',
    text: '请留下你的手机号码',
    type: 'text',
    field: 'personalInfo.phone',
    required: true,
    placeholder: '11位手机号',
    example: '例如：138xxxx8888',
  },
  {
    id: 'basic_email',
    text: '还有邮箱地址',
    type: 'text',
    field: 'personalInfo.email',
    required: true,
    placeholder: '常用邮箱',
    example: '例如：zhangsan@email.com',
  },
];

const educationQuestions: Question[] = [
  {
    id: 'edu_has_edu',
    text: '好的，接下来收集教育经历。你是否有高等教育经历(专科及以上)需要填写？',
    type: 'confirm',
    field: 'education.hasEducation',
    required: true,
    options: ['有', '没有'],
    next: (answer) => answer === '没有' ? null : 'edu_school',
  },
  {
    id: 'edu_school',
    text: '就读/毕业院校名称？',
    type: 'text',
    field: 'education.school',
    required: true,
    placeholder: '学校全称',
    example: '清华大学',
  },
  {
    id: 'edu_level',
    text: '学历层次？',
    type: 'select',
    field: 'education.level',
    required: true,
    options: ['专科', '本科', '硕士', '博士'],
  },
  {
    id: 'edu_period',
    text: '入学时间和毕业时间是？',
    type: 'text',
    field: 'education.period',
    required: true,
    placeholder: '如：2021.09 - 2025.06',
    example: '例如：2021年9月 - 2025年6月',
  },
  {
    id: 'edu_major',
    text: '主修专业是什么？',
    type: 'text',
    field: 'education.major',
    required: true,
    example: '软件工程',
  },
  {
    id: 'edu_courses',
    text: '有哪些核心课程想展示？(最多5门，可选)',
    type: 'text',
    field: 'education.courses',
    required: false,
    placeholder: '用逗号分隔',
    example: '数据结构、算法设计、操作系统、计算机网络、数据库原理',
  },
  {
    id: 'edu_gpa',
    text: 'GPA或均分是多少？(可选)',
    type: 'text',
    field: 'education.gpa',
    required: false,
    placeholder: '如：3.8/4.0 或 86/100，没有填"无"',
    example: '3.7/4.0',
  },
  {
    id: 'edu_ranking',
    text: '专业排名如何？(可选)',
    type: 'text',
    field: 'education.ranking',
    required: false,
    placeholder: '如：5% 或 前10%，没有填"无"',
    example: '前15%',
  },
  {
    id: 'edu_scholarship',
    text: '获得过哪些奖学金或学术荣誉？(可选)',
    type: 'text',
    field: 'education.scholarships',
    required: false,
    placeholder: '最多3项，没有填"无"',
    example: '国家奖学金、校级一等奖学金',
  },
  {
    id: 'edu_add_more',
    text: '是否还有其他教育经历需要添加？',
    type: 'confirm',
    field: 'education.addMore',
    required: true,
    options: ['有', '没有了'],
    next: (answer) => answer === '有' ? 'edu_school' : null,
  },
];

const experienceQuestions: Question[] = [
  {
    id: 'exp_has_exp',
    text: '接下来是实习/项目/校园经历。你有相关经历要分享吗？',
    type: 'confirm',
    field: 'experience.hasExperience',
    required: true,
    options: ['有', '没有'],
    next: (answer) => answer === '没有' ? null : 'exp_type',
  },
  {
    id: 'exp_type',
    text: '这段经历的类型是？',
    type: 'select',
    field: 'experience.type',
    required: true,
    options: ['实习经历', '项目经历', '校园实践经历'],
  },
  {
    id: 'exp_company',
    text: '所属主体名称？(企业/院校团队/组织名称)',
    type: 'text',
    field: 'experience.company',
    required: true,
    placeholder: '公司名或团队名',
    example: '字节跳动 或 校学生会',
  },
  {
    id: 'exp_role',
    text: '你的岗位或角色是？',
    type: 'text',
    field: 'experience.role',
    required: true,
    placeholder: '具体职位',
    example: '数据分析实习生、项目负责人',
  },
  {
    id: 'exp_period',
    text: '开始和结束时间是？',
    type: 'text',
    field: 'experience.period',
    required: true,
    placeholder: '如：2024.06 - 2024.09，在职填"至今"',
    example: '2024年3月 - 至今',
  },
  {
    id: 'exp_domain',
    text: '核心业务或负责领域是什么？',
    type: 'text',
    field: 'experience.domain',
    required: true,
    placeholder: '简要描述主要工作内容',
    example: '电商数据分析、社团招新运营',
  },
  {
    id: 'exp_situation',
    text: '能描述一下当时的业务背景吗？(S-情境)',
    type: 'multiline',
    field: 'experience.star.situation',
    required: true,
    placeholder: '在什么背景下开展这项工作？',
    example: '公司业务快速增长，需要分析用户行为数据来优化产品',
  },
  {
    id: 'exp_task',
    text: '你承担的核心任务是什么？(T-任务)',
    type: 'multiline',
    field: 'experience.star.task',
    required: true,
    placeholder: '你的职责和目标是什么？',
    example: '负责用户留存率分析和优化方案制定',
  },
  {
    id: 'exp_action',
    text: '你采取了哪些具体行动？(A-行动)',
    type: 'multiline',
    field: 'experience.star.action',
    required: true,
    placeholder: '详细描述你的策略、方法和动作',
    example: '使用Python进行数据清洗和建模，建立用户分层体系，设计A/B测试方案',
  },
  {
    id: 'exp_result',
    text: '取得了什么成果？尽量用数据说话(R-结果)',
    type: 'multiline',
    field: 'experience.star.result',
    required: true,
    placeholder: '量化你的成果',
    example: '用户复购率提升15%，DAU增长20%，获得部门优秀实习生称号',
  },
  {
    id: 'exp_add_more',
    text: '是否还有其他经历要添加？',
    type: 'confirm',
    field: 'experience.addMore',
    required: true,
    options: ['有', '没有了'],
    next: (answer) => answer === '有' ? 'exp_type' : null,
  },
];

const skillsQuestions: Question[] = [
  {
    id: 'skill_professional',
    text: '接下来收集技能摘要。有哪些核心专业技能？(名称+熟练度)',
    type: 'multiline',
    field: 'skills.professional',
    required: false,
    placeholder: '每行一个技能，格式：技能名 - 熟练度',
    example: 'Python - 精通\nExcel - 熟练\nPhotoshop - 掌握',
  },
  {
    id: 'skill_general',
    text: '语言或办公通用技能有哪些？',
    type: 'multiline',
    field: 'skills.general',
    required: false,
    placeholder: '如英语六级、Office办公软件等',
    example: '大学英语六级(580分)\nOffice三件套(熟练)\n普通话二级甲等',
  },
];

const awardsQuestions: Question[] = [
  {
    id: 'awards_certificates',
    text: '接下来收集认证证书和奖项荣誉。获得过哪些职业资格证书？',
    type: 'multiline',
    field: 'awards.certificates',
    required: false,
    placeholder: '证书名称、获得时间、发证机构',
    example: '计算机二级Python - 2024年3月 - 教育部考试中心\n初级会计职称 - 2023年9月',
  },
  {
    id: 'awards_honors',
    text: '有哪些奖项荣誉想要展示？',
    type: 'multiline',
    field: 'awards.honors',
    required: false,
    placeholder: '奖项名称、时间、颁奖主体、级别',
    example: '全国大学生数学竞赛省级二等奖 - 2024年5月 - 中国数学会 - 省级\n校级优秀学生干部 - 2023年12月 - 学校教务处 - 校级',
  },
];

const summaryQuestions: Question[] = [
  {
    id: 'summary_hard',
    text: '最后，让我们来总结你的个人优势。专业/硬技能方面有哪些突出优势？',
    type: 'multiline',
    field: 'summary.hardSkills',
    required: false,
    placeholder: '与目标岗位相关的专业能力',
    example: '熟练运用Python做数据分析和机器学习建模\n精通SQL和数据库设计',
  },
  {
    id: 'summary_soft',
    text: '综合/软素质方面有哪些优势？',
    type: 'multiline',
    field: 'summary.softSkills',
    required: false,
    placeholder: '职场通用能力',
    example: '跨部门沟通协调能力强\n抗压能力强，执行力高\n具备自主学习能力',
  },
  {
    id: 'summary_match',
    text: '结合目标岗位，你认为自己有哪些岗位匹配契合点？',
    type: 'multiline',
    field: 'summary.jobMatch',
    required: false,
    placeholder: '突出与岗位的适配性',
    example: '计算机专业背景匹配技术岗需求\n有相关实习经验可快速上手',
  },
];

// ============ 模块配置 ============

export const MODULES: ModuleConfig[] = [
  {
    id: 'basic',
    name: '个人基础信息',
    description: '身份、学历、求职意向、联系方式',
    icon: 'User',
    questions: basicInfoQuestions,
    estimatedTime: 3,
  },
  {
    id: 'education',
    name: '教育经历',
    description: '院校、专业、课程、成绩、荣誉',
    icon: 'GraduationCap',
    questions: educationQuestions,
    estimatedTime: 5,
  },
  {
    id: 'experience',
    name: '实习/项目/校园经历',
    description: '用STAR法则描述你的经历',
    icon: 'Briefcase',
    questions: experienceQuestions,
    estimatedTime: 10,
  },
  {
    id: 'skills',
    name: '技能摘要',
    description: '专业技能与个人摘要',
    icon: 'Award',
    questions: skillsQuestions,
    estimatedTime: 3,
  },
  {
    id: 'awards',
    name: '认证证书/奖项荣誉',
    description: '职业资格证书、获奖情况',
    icon: 'Trophy',
    questions: awardsQuestions,
    estimatedTime: 3,
  },
  {
    id: 'summary',
    name: '个人优势/自我评价',
    description: '总结你的核心竞争力',
    icon: 'Star',
    questions: summaryQuestions,
    estimatedTime: 3,
  },
];

// ============ 引擎核心类 ============

export class ConversationEngine {
  private context: ConversationContext;
  private listeners: Set<(state: EngineState) => void> = new Set();

  constructor(initialResumeData: ResumeData = getDefaultResumeData()) {
    this.context = {
      currentModule: 'basic',
      currentQuestionIndex: 0,
      answers: {},
      resumeData: initialResumeData,
      skippedModules: [],
      completedModules: [],
      history: [],
    };
  }

  // 订阅状态变化
  subscribe(listener: (state: EngineState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // 通知所有监听器
  private notify(): void {
    const state = this.getState();
    this.listeners.forEach(listener => listener(state));
  }

  // 获取当前模块配置
  getCurrentModule(): ModuleConfig {
    return MODULES.find(m => m.id === this.context.currentModule)!;
  }

  // 获取当前问题
  getCurrentQuestion(): Question | null {
    const module = this.getCurrentModule();
    // 跳过条件判断
    let index = this.context.currentQuestionIndex;
    while (index < module.questions.length) {
      const question = module.questions[index];
      if (!question.skipIf || !question.skipIf(this.context)) {
        return question;
      }
      index++;
    }
    return null;
  }

  // 获取引擎状态
  getState(): EngineState {
    const currentModuleIndex = MODULES.findIndex(m => m.id === this.context.currentModule);
    const currentModule = this.getCurrentModule();
    const currentQuestion = this.getCurrentQuestion();
    
    // 计算当前模块进度
    let moduleProgress = 0;
    if (currentQuestion) {
      const answeredInModule = currentModule.questions.filter((q, i) => 
        i < this.context.currentQuestionIndex || this.context.answers[`${currentModule.id}.${q.id}`]
      ).length;
      moduleProgress = answeredInModule / currentModule.questions.length;
    } else {
      moduleProgress = 1;
    }

    // 计算总体进度
    const completedModulesCount = this.context.completedModules.length;
    const totalProgress = (completedModulesCount + moduleProgress) / MODULES.length;

    // 生成建议
    const suggestions = this.generateSuggestions();

    return {
      context: { ...this.context },
      currentMessage: this.context.history[this.context.history.length - 1] || null,
      suggestions,
      progress: {
        currentModule: currentModuleIndex + 1,
        totalModules: MODULES.length,
        currentModuleProgress: Math.round(moduleProgress * 100),
        overallProgress: Math.round(totalProgress * 100),
      },
    };
  }

  // 生成快捷建议
  private generateSuggestions(): string[] {
    const question = this.getCurrentQuestion();
    if (!question) return [];

    const suggestions: string[] = [];

    // 根据问题类型提供建议
    if (question.type === 'confirm') {
      suggestions.push(...(question.options || ['是', '否']));
    } else if (question.id === 'basic_identity') {
      suggestions.push(...(question.options || []).slice(0, 3));
    } else if (question.id === 'basic_education_level') {
      suggestions.push('本科', '硕士');
    } else if (question.id === 'exp_type') {
      suggestions.push(...(question.options || []));
    }

    // 添加通用建议
    if (!question.required) {
      suggestions.push('跳过这个问题');
    }

    return suggestions.slice(0, 4);
  }

  // 初始化对话 - 发送问候语和第一个模块介绍
  initialize(): ConversationMessage[] {
    const messages: ConversationMessage[] = [];

    // 问候语
    messages.push({
      id: generateId(),
      role: 'assistant',
      content: `你好！我是你的简历助手。接下来我将通过对话的方式帮你完成一份专业简历。

整个过程分为 **6个模块**，预计需要 **18-22分钟**。你可以随时查看右侧的实时预览，也可以随时修改已填写的信息。

让我们开始吧！`,
      type: 'greeting',
      timestamp: Date.now(),
    });

    // 第一个模块介绍
    messages.push(...this.getModuleIntroMessages('basic'));

    // 第一个问题
    const firstQuestion = this.getCurrentQuestion();
    if (firstQuestion) {
      messages.push(this.createQuestionMessage(firstQuestion));
    }

    this.context.history.push(...messages);
    this.notify();
    return messages;
  }

  // 获取模块介绍消息
  private getModuleIntroMessages(moduleId: CollectionModule): ConversationMessage[] {
    const module = MODULES.find(m => m.id === moduleId)!;
    const progress = this.getModuleProgressText();

    return [{
      id: generateId(),
      role: 'assistant',
      content: `${progress}

**${module.name}** — ${module.description}
⏱️ 预计耗时：${module.estimatedTime}分钟

我会逐一询问相关信息，你也可以一次性发送多条信息，我会智能解析。`,
      type: 'module_intro',
      module: moduleId,
      timestamp: Date.now(),
    }];
  }

  // 获取模块进度文本
  private getModuleProgressText(): string {
    const completed = this.context.completedModules.length;
    const current = MODULES.findIndex(m => m.id === this.context.currentModule) + 1;
    return `📋 模块进度：${current}/${MODULES.length}`;
  }

  // 创建问题消息
  private createQuestionMessage(question: Question): ConversationMessage {
    let content = question.text;
    
    if (question.example) {
      content += `\n\n💡 **示例**：${question.example}`;
    }

    if (question.options && question.options.length > 0) {
      content += `\n\n可选：${question.options.join(' / ')}`;
    }

    if (!question.required) {
      content += `\n\n_(选填，可直接跳过)_`;
    }

    return {
      id: generateId(),
      role: 'assistant',
      content,
      type: 'question',
      module: this.context.currentModule,
      questionId: question.id,
      timestamp: Date.now(),
    };
  }

  // 处理用户输入
  processInput(input: string): ConversationMessage[] {
    const messages: ConversationMessage[] = [];
    const currentQuestion = this.getCurrentQuestion();

    // 记录用户输入
    messages.push({
      id: generateId(),
      role: 'user',
      content: input,
      type: 'user_input',
      module: this.context.currentModule,
      questionId: currentQuestion?.id,
      timestamp: Date.now(),
    });

    // 处理特殊指令
    if (this.handleSpecialCommand(input, messages)) {
      this.context.history.push(...messages);
      this.notify();
      return messages;
    }

    // 处理当前问题
    if (currentQuestion) {
      // 解析答案
      const parsedValue = this.parseAnswer(input, currentQuestion);
      this.context.answers[`${this.context.currentModule}.${currentQuestion.id}`] = parsedValue;

      // 更新简历数据
      this.updateResumeData(currentQuestion, parsedValue);

      // 确认消息
      messages.push({
        id: generateId(),
        role: 'assistant',
        content: `✓ 已记录`,
        type: 'confirmation',
        module: this.context.currentModule,
        timestamp: Date.now(),
      });

      // 移动到下一个问题
      this.moveToNextQuestion(currentQuestion, input, messages);
    }

    this.context.history.push(...messages);
    this.notify();
    return messages;
  }

  // 处理特殊指令
  private handleSpecialCommand(input: string, messages: ConversationMessage[]): boolean {
    const command = input.trim().toLowerCase();

    // 跳过当前模块
    if (command.includes('跳过') || command.includes('没有这个') || command === '没有') {
      this.skipCurrentModule();
      messages.push({
        id: generateId(),
        role: 'assistant',
        content: `已跳过${this.getCurrentModule().name}。`,
        type: 'confirmation',
        timestamp: Date.now(),
      });
      this.moveToNextModule(messages);
      return true;
    }

    // 返回上一个问题
    if (command === '返回' || command === '上一个' || command === 'back') {
      this.goBack();
      messages.push({
        id: generateId(),
        role: 'assistant',
        content: `好的，回到上一个问题。`,
        type: 'confirmation',
        timestamp: Date.now(),
      });
      const question = this.getCurrentQuestion();
      if (question) {
        messages.push(this.createQuestionMessage(question));
      }
      return true;
    }

    // 查看已填写内容
    if (command === '查看' || command === 'status') {
      messages.push({
        id: generateId(),
        role: 'assistant',
        content: this.generateSummary(),
        type: 'summary',
        timestamp: Date.now(),
      });
      return true;
    }

    return false;
  }

  // 解析答案
  private parseAnswer(input: string, question: Question): any {
    const trimmed = input.trim();

    // 处理跳过
    if (trimmed === '' || trimmed === '跳过' || trimmed === '没有') {
      return question.required ? null : undefined;
    }

    // 根据问题类型解析
    switch (question.type) {
      case 'select':
        // 尝试匹配选项
        if (question.options) {
          const match = question.options.find(opt => 
            trimmed.includes(opt) || opt.includes(trimmed)
          );
          return match || trimmed;
        }
        return trimmed;

      case 'confirm':
        if (question.options) {
          return question.options.find(opt => trimmed.includes(opt)) || trimmed;
        }
        return ['是', '有', 'yes', 'y'].some(y => trimmed.includes(y)) ? '是' : '否';

      case 'multiline':
        return trimmed.split('\n').filter(line => line.trim());

      default:
        return trimmed;
    }
  }

  // 更新简历数据
  private updateResumeData(question: Question, value: any): void {
    if (value === null || value === undefined) return;

    const { resumeData } = this.context;
    const field = question.field;

    // 处理个人基础信息
    if (field.startsWith('personalInfo.')) {
      const key = field.replace('personalInfo.', '') as keyof PersonalInfo;
      resumeData.personalInfo = {
        ...resumeData.personalInfo,
        [key]: value,
      };

    }

    if (field.startsWith('meta.')) {
      const key = field.replace('meta.', '') as keyof typeof resumeData.meta;
      resumeData.meta = {
        ...resumeData.meta,
        [key]: value,
      };

      if (key === 'targetPosition' && typeof value === 'string' && value.trim() !== '') {
        const detectedIndustry = detectIndustry(value);
        if (detectedIndustry) {
          resumeData.meta.targetIndustry = detectedIndustry.id;
        }
      }
    }

    // 处理其他字段(通过sections)
    // 这里简化处理，实际应根据字段映射到对应section
    this.updateSectionsFromAnswer(field, value);
  }

  // 根据答案更新sections
  private updateSectionsFromAnswer(field: string, value: any): void {
    const { resumeData } = this.context;
    
    // 教育经历
    if (field.startsWith('education.')) {
      let eduSection = resumeData.sections.find(s => s.type === 'education');
      if (!eduSection) {
        eduSection = {
          id: 'education-1',
          type: 'education',
          title: '教育经历',
          items: [],
        };
        resumeData.sections.push(eduSection);
      }
      
      // 更新或创建教育项
      if (eduSection.items.length === 0) {
        eduSection.items.push({
          id: 'edu-item-1',
          title: '',
          subtitle: '',
          dateRange: '',
          bullets: [],
        });
      }
      
      const item = eduSection.items[0];
      if (field === 'education.school') item.title = value;
      if (field === 'education.major') item.subtitle = value;
      if (field === 'education.period') item.dateRange = value;
      if (field === 'education.gpa') {
        item.bullets = item.bullets || [];
        const existing = item.bullets.find(b => b.raw.includes('GPA'));
        if (existing) {
          existing.raw = `GPA: ${value}`;
        } else {
          item.bullets.push({ id: generateId(), raw: `GPA: ${value}` });
        }
      }
    }

    // 工作经历
    if (field.startsWith('experience.')) {
      let expSection = resumeData.sections.find(s => s.type === 'experience');
      if (!expSection) {
        expSection = {
          id: 'experience-1',
          type: 'experience',
          title: '工作经历',
          items: [],
        };
        resumeData.sections.push(expSection);
      }

      // 获取当前正在编辑的经历项
      let currentItem = expSection.items[expSection.items.length - 1];
      if (!currentItem || field === 'experience.type') {
        currentItem = {
          id: `exp-item-${expSection.items.length + 1}`,
          title: '',
          subtitle: '',
          dateRange: '',
          bullets: [],
        };
        expSection.items.push(currentItem);
      }

      if (field === 'experience.company') currentItem.title = value;
      if (field === 'experience.role') currentItem.subtitle = value;
      if (field === 'experience.period') currentItem.dateRange = value;
      if (field.startsWith('experience.star.')) {
        currentItem.bullets = currentItem.bullets || [];
        const starKey = field.replace('experience.star.', '');
        const bulletText = `${starKey.toUpperCase()}: ${Array.isArray(value) ? value.join('；') : value}`;
        currentItem.bullets.push({ id: generateId(), raw: bulletText });
      }
    }

    // 技能
    if (field.startsWith('skills.')) {
      let skillsSection = resumeData.sections.find(s => s.type === 'skills');
      if (!skillsSection) {
        skillsSection = {
          id: 'skills-1',
          type: 'skills',
          title: '技能专长',
          items: [],
        };
        resumeData.sections.push(skillsSection);
      }

      if (Array.isArray(value) && value.length > 0) {
        const item: ResumeItem = {
          id: `skill-item-${skillsSection.items.length + 1}`,
          title: field.replace('skills.', '') === 'professional' ? '核心专业技能' : '通用技能',
          bullets: value.map((v, i) => ({ id: generateId(), raw: v })),
        };
        skillsSection.items.push(item);
      }
    }

    // 认证证书/奖项荣誉
    if (field.startsWith('awards.')) {
      let awardsSection = resumeData.sections.find(s => s.type === 'awards');
      if (!awardsSection) {
        awardsSection = {
          id: 'awards-1',
          type: 'awards',
          title: '认证证书/奖项荣誉',
          items: [],
        };
        resumeData.sections.push(awardsSection);
      }

      if (Array.isArray(value) && value.length > 0) {
        const item: ResumeItem = {
          id: `awards-item-${awardsSection.items.length + 1}`,
          title: field.replace('awards.', '') === 'certificates' ? '职业资格证书' : '奖项荣誉',
          bullets: value.map((v, i) => ({ id: generateId(), raw: v })),
        };
        awardsSection.items.push(item);
      }
    }

    // 自我总结
    if (field.startsWith('summary.')) {
      const parts: string[] = [];
      if (Array.isArray(value)) {
        parts.push(...value);
      } else if (typeof value === 'string') {
        parts.push(value);
      }
      
      if (parts.length > 0) {
        resumeData.summary = [resumeData.summary, ...parts].filter(Boolean).join('\n');
      }
    }
  }

  // 移动到下一个问题
  private moveToNextQuestion(currentQuestion: Question, answer: string, messages: ConversationMessage[]): void {
    const module = this.getCurrentModule();
    
    // 判断是否有下一个问题(基于next配置)
    let nextQuestionId: string | null = null;
    if (typeof currentQuestion.next === 'function') {
      nextQuestionId = currentQuestion.next(answer, this.context);
    } else if (currentQuestion.next) {
      nextQuestionId = currentQuestion.next;
    }

    if (nextQuestionId === null) {
      // 当前问题链结束，移动到下一个模块
      this.moveToNextModule(messages);
      return;
    }

    // 查找下一个问题
    const nextIndex = module.questions.findIndex(q => q.id === nextQuestionId);
    if (nextIndex >= 0) {
      this.context.currentQuestionIndex = nextIndex;
      const nextQuestion = this.getCurrentQuestion();
      if (nextQuestion) {
        messages.push(this.createQuestionMessage(nextQuestion));
      } else {
        this.moveToNextModule(messages);
      }
    } else {
      // 顺序移动到下一个
      this.context.currentQuestionIndex++;
      const nextQuestion = this.getCurrentQuestion();
      if (nextQuestion) {
        messages.push(this.createQuestionMessage(nextQuestion));
      } else {
        this.moveToNextModule(messages);
      }
    }
  }

  // 移动到下一个模块
  private moveToNextModule(messages: ConversationMessage[]): void {
    // 标记当前模块完成
    if (!this.context.completedModules.includes(this.context.currentModule)) {
      this.context.completedModules.push(this.context.currentModule);
    }

    const currentIndex = MODULES.findIndex(m => m.id === this.context.currentModule);
    const nextModule = MODULES[currentIndex + 1];

    if (nextModule) {
      this.context.currentModule = nextModule.id;
      this.context.currentQuestionIndex = 0;

      // 添加完成确认
      messages.push({
        id: generateId(),
        role: 'assistant',
        content: `✅ ${MODULES[currentIndex].name} 已完成！`,
        type: 'confirmation',
        timestamp: Date.now(),
      });

      // 添加新模块介绍
      messages.push(...this.getModuleIntroMessages(nextModule.id));

      // 添加第一个问题
      const firstQuestion = this.getCurrentQuestion();
      if (firstQuestion) {
        messages.push(this.createQuestionMessage(firstQuestion));
      }
    } else {
      // 所有模块完成
      this.onComplete(messages);
    }
  }

  // 完成所有模块
  private onComplete(messages: ConversationMessage[]): void {
    messages.push({
      id: generateId(),
      role: 'assistant',
      content: `🎉 **恭喜！简历信息收集完成！**

我已经帮你整理好了所有信息，你可以在右侧预览完整的简历效果。

接下来你可以：
- 继续与我对话，优化简历内容
- 点击右侧预览区的"Export PDF"导出简历
- 切换不同的简历模板查看效果
- 随时告诉我需要修改的地方

有什么需要调整的吗？`,
      type: 'confirmation',
      timestamp: Date.now(),
    });
  }

  // 跳过当前模块
  private skipCurrentModule(): void {
    if (!this.context.skippedModules.includes(this.context.currentModule)) {
      this.context.skippedModules.push(this.context.currentModule);
    }
  }

  // 返回上一个问题
  private goBack(): void {
    if (this.context.currentQuestionIndex > 0) {
      this.context.currentQuestionIndex--;
    }
  }

  // 生成已填写内容摘要
  private generateSummary(): string {
    const { resumeData } = this.context;
    let summary = '**当前已填写内容：**\n\n';

    // 个人基础信息
    const { personalInfo } = resumeData;
    if (personalInfo.name) {
      summary += `**姓名**：${personalInfo.name}\n`;
    }
    if (personalInfo.email || personalInfo.phone) {
      summary += `**联系方式**：${[personalInfo.phone, personalInfo.email].filter(Boolean).join(' / ')}\n`;
    }

    // 模块完成情况
    summary += '\n**模块进度**：\n';
    MODULES.forEach((module, index) => {
      const isCompleted = this.context.completedModules.includes(module.id);
      const isSkipped = this.context.skippedModules.includes(module.id);
      const isCurrent = module.id === this.context.currentModule;
      
      let status = '⏳';
      if (isCompleted) status = '✅';
      if (isSkipped) status = '⏭️';
      if (isCurrent) status = '▶️';
      
      summary += `${status} ${index + 1}. ${module.name}\n`;
    });

    return summary;
  }

  // 获取当前简历数据
  getResumeData(): ResumeData {
    return this.context.resumeData;
  }

  // 更新简历数据(用于外部修改)
  updateResumeDataExternal(updater: (data: ResumeData) => ResumeData): void {
    this.context.resumeData = updater(this.context.resumeData);
    this.notify();
  }

  // 重置引擎
  reset(): void {
    this.context = {
      currentModule: 'basic',
      currentQuestionIndex: 0,
      answers: {},
      resumeData: getDefaultResumeData(),
      skippedModules: [],
      completedModules: [],
      history: [],
    };
    this.notify();
  }
}

// ============ 工具函数 ============

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function getDefaultResumeData(): ResumeData {
  return {
    meta: {
      templateId: 'classic',
      language: 'zh-CN',
      version: 1,
    },
    personalInfo: {
      name: '',
      email: '',
      phone: '',
      location: '',
    },
    summary: '',
    sections: [],
  };
}

// ============ 导出便捷函数 ============

export function createConversationEngine(initialData?: ResumeData): ConversationEngine {
  return new ConversationEngine(initialData);
}

export function getModuleById(id: CollectionModule): ModuleConfig | undefined {
  return MODULES.find(m => m.id === id);
}

export function getAllModules(): ModuleConfig[] {
  return [...MODULES];
}

export function getModuleName(id: CollectionModule): string {
  const module = MODULES.find(m => m.id === id);
  return module?.name || id;
}
