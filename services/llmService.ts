
import { ChatMessage, AgentId, BackendResponse, UserProfile, Job, MindMapData } from '../types';
import { ResumeMode } from '../types/resume';
import { INITIAL_LATEX, AGENTS_CONFIG, MOCK_JOBS } from '../constants';
import { getAuthHeaders } from './authService';

const LOCAL_API_BASE_URL = '/api';

const getSessionId = (): string => {
    let sid = localStorage.getItem('ccai_session_id');
    if (!sid) {
        // Use crypto.getRandomValues for cryptographically secure random ID
        const array = new Uint8Array(16);
        crypto.getRandomValues(array);
        sid = 'sess_' + Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('') + '_' + Date.now();
        localStorage.setItem('ccai_session_id', sid);
    }
    return sid;
};

const getHeaders = () => ({
    "Content-Type": "application/json",
    "X-Session-Id": getSessionId(),
    ...getAuthHeaders()
});

interface AgentState {
  location?: string;
  role?: string;
  messages?: ChatMessage[];
  suggestions?: string[];
  latexCode?: string;
  targetRole?: string;
  jobList?: Job[];
  careerGoal?: string;
  mindMapData?: MindMapData;
  personaTags?: string[];
  clientMemory?: {
    resumeMode?: ResumeMode;
    consecutiveAccepts?: number;
    smartSwitchDismissals?: number;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

let clientMemory: {
    profile: UserProfile;
    jobFilters: JobFilterCriteria;
    agentStates: Record<string, AgentState>;
} = {
    profile: {},
    jobFilters: {},
    agentStates: {} 
};

export const saveAgentState = (agentId: string, state: AgentState) => {
    clientMemory.agentStates[agentId] = state;
};

export const loadAgentState = (agentId: string) => {
    return clientMemory.agentStates[agentId];
};

export interface JobFilterCriteria {
    salaryRange?: string;
    location?: string[];
    jobType?: string[]; 
    exclude?: string[];
}

export const parseLatexToSummary = (latex: string): string => {
    return latex
        .replace(/\\[a-zA-Z]+\{.*?\}/g, '') 
        .replace(/\\[a-zA-Z]+/g, ' ') 
        .replace(/\{|\}/g, ' ')
        .replace(/\s+/g, ' ')
        .substring(0, 1000); 
};

export const DEFAULT_FANCY_PROMPTS: Record<string, string[]> = {
    [AgentId.CAREER_PLANNER]: ["🔮 预测2025红利赛道", "🗺️ 生成我的职业地图", "🛡️ 35岁危机破局", "💰 副业搞钱路子"],
    [AgentId.RESUME_COACH]: ["✨ 简历整容术", "🤖 ATS通过率检测", "📊 经历数据化改造", "✍️ 拯救流水账"],
    [AgentId.JOB_MATCHER]: ["💣 公司避雷查询", "🔍 挖掘隐形高薪岗", "🗣️ 高情商谈薪", "🆚 大厂vs独角兽"],
    [AgentId.TREEHOLE_LISTENER]: ["🃏 抽张职场塔罗牌", "💊 只有更惨没有最惨", "🎭 模拟压力面试", "🔮 赛博算命"],
    [AgentId.RESUME_GENERATOR]: ["一键生成简历"],
    [AgentId.RESUME_OPTIMIZER]: ["优化排版"],
    [AgentId.RESUME_DIAGNOSTICIAN]: ["深度诊断"],
};

export const getPersonalizedSuggestions = (profile: UserProfile, agentId: AgentId): string[] => {
    if (!profile.major && !profile.careerGoal) {
        return DEFAULT_FANCY_PROMPTS[agentId] || ["Tell me more"];
    }

    const major = profile.major || "";
    const goal = profile.careerGoal || "";
    const name = profile.name || "";
    const isStudent = !profile.education || profile.education.includes("本") || profile.education.includes("硕");
    
    const isTech = /计算机|软件|CS|代码|AI|前端|后端|全栈|数据/.test(major + goal);
    const isFinance = /金融|经济|会计|商|投资|银行/.test(major + goal);
    const isCivil = /土木|建筑|施工|结构/.test(major + goal);
    const isProduct = /产品|运营|设计/.test(major + goal);

    switch (agentId) {
        case AgentId.CAREER_PLANNER:
            if (isCivil) return ["🏗️ 土木人提桶跑路指南", "📉 2025建筑行业数据", "🔄 转行互联网还是考公？", "📜 考一建还是考研？"];
            if (isTech) return ["🤖 大模型应用前景", "💻 全栈学习路线图", "⚖️ 算法岗 vs 开发岗", "🛡️ 程序员35岁门槛"];
            if (isFinance) return ["📈 量化交易门槛", "🎓 CPA/CFA 必要性分析", "🏦 投行实习申请攻略", "💰 金融科技趋势"];
            if (isProduct) return ["📱 产品经理核心竞争力", "🎨 B端 vs C端 怎么选", "📊 数据驱动运营", "🚀 独立开发者路径"];
            return [`🔮 ${major} 行业未来`, "💰 谈谈薪资天花板", "🛤️ 生成我的专属路径", "🎓 考研还是工作？"];

        case AgentId.RESUME_COACH:
            if (isStudent) return ["✨ 润色实习经历", "🏫 社团活动怎么写高大上", "📉 GPA低怎么弥补", "🚫 没有项目经验怎么办"];
            if (isTech) return ["💻 GitHub项目怎么写", "📊 量化技术产出", "🔑 堆叠技术栈关键词", "🐛 优化项目难点描述"];
            return ["✨ 一键优化自我评价", "📊 量化工作产出", "👔 体现管理/协作能力", "🤖 针对JD优化关键词"];

        case AgentId.JOB_MATCHER:
            const loc = clientMemory.agentStates[AgentId.JOB_MATCHER]?.location || "上海";
            const role = clientMemory.agentStates[AgentId.JOB_MATCHER]?.role || (isTech ? "前端开发" : "管培生");
            return [`💰 ${loc} ${role} 真实薪资`, "💣 这个岗位有坑吗？", "🗣️ 面试真题模拟", "🔍 帮我找远程机会"];

        case AgentId.TREEHOLE_LISTENER:
            return [`🔮 测测 ${name} 的职场运势`, "🃏 抽张塔罗牌", "💊 职场救心丸", "🗣️ 模拟压力面试"];
            
        default:
            return DEFAULT_FANCY_PROMPTS[agentId];
    }
};

export const generateResumeFromProfile = (profile: UserProfile): string => {
    let latex = INITIAL_LATEX;

    if (profile.name) {
        latex = latex.replace(/\\name\{.*?\}/, `\\name{${profile.name}}`);
        const mockEmail = `${String(profile.name).split('').map(c=>'abcdefghijklmnopqrstuvwxyz'[c.charCodeAt(0)%26]).join('')}@example.com`; 
        latex = latex.replace(/\\contactInfo\{.*?\}\{.*?\}\{.*?\}/, `\\contactInfo{${mockEmail}}{(+86) 138-xxxx-xxxx}{中国}`);
    }

    if (profile.school && profile.education) {
        latex = latex.replace(
            /\\datedsubsection\{\\textbf\{.*?\}, .*?\}\{.*? -- 至今\}/, 
            `\\datedsubsection{\\textbf{${profile.school}}, 中国}{${new Date().getFullYear() - 3} -- 至今}`
        );
        if (profile.major) {
            latex = latex.replace(
                /\\textit\{.*?\}, 本科/, 
                `\\textit{${profile.major}}, ${profile.education}`
            );
        }
    } else {
         latex = latex.replace(
            /\\datedsubsection\{\\textbf\{.*?\}, .*?\}\{.*? -- 至今\}/, 
            `\\datedsubsection{\\textbf{待补充院校}, 中国}{20xx -- 20xx}`
        );
    }
    return latex;
};

export const getCelebrityInspiration = (profile: UserProfile): { name: string, description: string, welcomeMsg: string } => {
    const major = profile.major || "";
    const goal = profile.careerGoal || "";
    const DB = [
        { keys: ["计算机", "软件", "CS", "代码"], name: "马克·扎克伯格", desc: "心理学与计算机双修", msg: "代码是通往未来的砖石。" },
        { keys: ["土木", "建筑"], name: "梁思成", desc: "建筑历史学家", msg: "伟大的不仅仅是建筑，更是人文关怀。" },
        { keys: ["设计", "艺术"], name: "乔布斯", desc: "书法与设计爱好者", msg: "对美的敏感度是你最核心的竞争力。" },
        { keys: ["英语", "翻译"], name: "马云", desc: "英语教师出身", msg: "语言是你通向世界的桥梁。" },
        { keys: ["金融", "经济"], name: "巴菲特", desc: "投资家", msg: "发现很湿的雪和很长的坡。" }
    ];
    const match = DB.find(item => item.keys.some(k => major.includes(k) || goal.includes(k)));
    if (match) {
        return {
            name: match.name, description: match.desc,
            welcomeMsg: `嘿，${profile.name || '同学'}。你知道吗？**${match.name}** 起步时也和你有着相似的背景（${match.desc}）。\n\n> ${match.msg}\n\n不管你现在多迷茫，我们来聊聊如何复刻这种成功，或者走出你自己的路。`
        };
    }
    return {
        name: "埃隆·马斯克", description: "梦想家",
        welcomeMsg: `嘿，${profile.name || '朋友'}。这里没有评判，只有无限的可能。\n\n即使是想去火星种土豆这种疯狂的想法，在这里也是被允许且被认真对待的。告诉我，你内心最狂野的职业梦想是什么？`
    };
};

export const getInitialJobsFromProfile = (profile: UserProfile): Job[] => {
    if (!profile.careerGoal && !profile.major) return MOCK_JOBS;
    const keyword = profile.careerGoal || profile.major || "技术";
    return MOCK_JOBS.map((job, i) => {
        let title = job.title;
        if (i < 3 && keyword) {
             const prefixes = ["初级", "实习", "管培生", "助理"];
             title = `${prefixes[i % prefixes.length]} ${keyword.slice(0, 4)}...`;
        }
        return {
            ...job, id: `rec_${i}`, title: title,
            matchScore: 90 + Math.floor(Math.random() * 9), 
            tags: [...job.tags, keyword].slice(0, 3)
        };
    });
};

export const cleanStreamText = (text: string): string => {
    let cleanText = text;
    const tagsToHide = ['data_mindmap', 'update_profile', 'suggestions', 'search_params', 'data_persona'];
    
    for (const tag of tagsToHide) {
        // Remove complete tags
        const completeRegex = new RegExp(`<${tag}>[\\s\\S]*?<\\/${tag}>`, 'g');
        cleanText = cleanText.replace(completeRegex, '');
        
        // Remove incomplete tags (from <tag> to end of string)
        const incompleteRegex = new RegExp(`<${tag}>[\\s\\S]*$`, 'g');
        cleanText = cleanText.replace(incompleteRegex, '');
    }
    
    // Remove markdown json blocks
    cleanText = cleanText.replace(/```json[\s\S]*?```/g, '');
    cleanText = cleanText.replace(/```json[\s\S]*$/g, '');
    
    return cleanText.trim();
};

function parseReplyAndSuggestions(text: string) {
    let rawReply = text || "";
    let suggestions: string[] = [];
    
    // Extract Suggestions
    const suggestionMatch = rawReply.match(/<suggestions>([\s\S]*?)<\/suggestions>/);
    if (suggestionMatch && suggestionMatch[1]) {
        suggestions = suggestionMatch[1].split('\n').map((s: string) => s.trim()).filter((s: string) => s.length > 0);
        rawReply = rawReply.replace(/<suggestions>[\s\S]*?<\/suggestions>/g, '').trim();
    }
    
    // Extract Persona Tags
    let personaTags = undefined;
    const personaMatch = rawReply.match(/<data_persona>([\s\S]*?)<\/data_persona>/);
    if (personaMatch && personaMatch[1]) {
        try {
            personaTags = JSON.parse(personaMatch[1]);
            rawReply = rawReply.replace(/<data_persona>[\s\S]*?<\/data_persona>/g, '').trim();
        } catch(e) {}
    }

    // Extract Search Params
    let searchParams = undefined;
    const searchMatch = rawReply.match(/<search_params>([\s\S]*?)<\/search_params>/);
    if (searchMatch && searchMatch[1]) {
        try {
            searchParams = JSON.parse(searchMatch[1]);
            rawReply = rawReply.replace(/<search_params>[\s\S]*?<\/search_params>/g, '').trim();
        } catch(e) {}
    }

    // Extract Profile Update
    let profileUpdate = undefined;
    const profileMatch = rawReply.match(/<update_profile>([\s\S]*?)<\/update_profile>/);
    if (profileMatch && profileMatch[1]) {
        try {
            profileUpdate = JSON.parse(profileMatch[1]);
            rawReply = rawReply.replace(/<update_profile>[\s\S]*?<\/update_profile>/g, '').trim();
        } catch(e) {
            console.warn("[Profile Parse] Failed to parse profile update:", e);
        }
    }

    // Remove Mindmap Data for clean text
    rawReply = rawReply.replace(/<data_mindmap>[\s\S]*?<\/data_mindmap>/g, '').trim();

    // Remove any remaining markdown json blocks
    rawReply = rawReply.replace(/```json[\s\S]*?```/g, '').trim();

    return { reply: rawReply, suggestions, searchParams, personaTags, profileUpdate };
}

export const searchRealTimeJobs = async (location: string, role: string, personaTags: string[] = [], resumeSummary?: string): Promise<Job[]> => {
    try {
        const res = await fetch(`${LOCAL_API_BASE_URL}/jobs/search`, {
            method: "POST", headers: getHeaders(),
            body: JSON.stringify({ location, role, personaTags, resumeSummary })
        });
        if (res.ok) {
            const data = await res.json();
            return data.jobs || [];
        }
    } catch (e) {
        console.error("[Job Search] API call failed:", e);
    }
    return MOCK_JOBS; 
}

// --- Streaming Support ---
export const sendMessageToBackend = async (
    messages: ChatMessage[], 
    agentId: AgentId, 
    contextData?: any,
    onStreamUpdate?: (partialText: string) => void,
    endpoint: string = '/chat'
): Promise<BackendResponse> => {
    let fullText = "";

    try {
        const response = await fetch(`${LOCAL_API_BASE_URL}${endpoint}`, {
            method: "POST", headers: getHeaders(),
            body: JSON.stringify({ messages: messages.map(m=>({role:m.role, content:m.content})), agentId, contextData })
        });

        if (!response.ok) throw new Error(`API Error: ${response.status}`);
        
        // Handle Streaming
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        
        if (reader) {
            let sseBuffer = "";
            const processSseLine = (line: string) => {
                const trimmed = line.trim();
                if (!trimmed || !trimmed.startsWith('data: ')) return;
                if (trimmed.includes('[DONE]')) return;

                try {
                    const data = JSON.parse(trimmed.slice(6));
                    if (typeof data.error === 'string' && data.error.trim()) {
                        throw new Error(data.error.trim());
                    }
                    if (data.content) {
                        fullText += data.content;
                        if (onStreamUpdate) onStreamUpdate(cleanStreamText(fullText));
                    }
                } catch (e) {
                    if (!(e instanceof SyntaxError)) {
                        throw e;
                    }
                    console.debug('[LLM Service] Ignored malformed SSE line:', e);
                }
            };

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                const chunk = decoder.decode(value, { stream: true });
                sseBuffer += chunk;
                const lines = sseBuffer.split(/\r?\n/);
                sseBuffer = lines.pop() || "";
                for (const line of lines) {
                    processSseLine(line);
                }
            }
            const tail = decoder.decode();
            if (tail) sseBuffer += tail;
            if (sseBuffer.trim()) processSseLine(sseBuffer);
        } else {
            // Fallback for non-streaming response if backend sends JSON
            const data = await response.json();
            fullText = data.reply || "";
        }
        
        // Post-Processing: Parse XML Tags (Only after full generation)
        const parsed = parseReplyAndSuggestions(fullText);
        
        // Sync State
        if (parsed.searchParams) {
            const { location, role } = parsed.searchParams;
            const jobState = loadAgentState(AgentId.JOB_MATCHER) || {};
            const updates: any = {};
            if (location) updates.location = location;
            if (role) updates.role = role;
            if (Object.keys(updates).length > 0) saveAgentState(AgentId.JOB_MATCHER, { ...jobState, ...updates });
        }
        if (parsed.personaTags) {
             const jobState = loadAgentState(AgentId.JOB_MATCHER) || {};
             saveAgentState(AgentId.JOB_MATCHER, { ...jobState, personaTags: parsed.personaTags });
        }

        // Sync Profile Updates
        if (parsed.profileUpdate) {
            saveUserProfile(parsed.profileUpdate);
            clientMemory.profile = { ...clientMemory.profile, ...parsed.profileUpdate };
        }
        
        return { 
            reply: parsed.reply, 
            suggestions: parsed.suggestions,
            searchParams: parsed.searchParams,
            personaTags: parsed.personaTags
        };
    } catch (e) {
        console.error("SendMessage Error:", e);
        const errorMessage = e instanceof Error ? e.message : String(e);
        return { 
            reply: fullText || "🔴 网络连接异常或后端服务未响应。DeepSeek 可能正忙，请稍后重试。", 
            suggestions: ["重试"],
            error: errorMessage,
        };
    }
};

export const fetchDynamicPrompts = async (agentId: AgentId): Promise<string[]> => {
    try {
        const res = await fetch(`${LOCAL_API_BASE_URL}/prompts`, {
            method: "POST", headers: getHeaders(), body: JSON.stringify({ agentId })
        });
        if (res.ok) {
            const data = await res.json();
            return data.prompts || [];
        }
    } catch(e) {
        console.warn("[Dynamic Prompts] Failed to fetch:", e);
    }
    return ["Tell me more", "What next?"];
};

export const getUserProfile = async (): Promise<UserProfile> => {
    if (clientMemory.profile && Object.keys(clientMemory.profile).length > 0) {
        return clientMemory.profile;
    }
    try {
        const res = await fetch(`${LOCAL_API_BASE_URL}/profile`, { headers: getHeaders() });
        if (res.ok) {
            const data = await res.json();
            clientMemory.profile = data;
            return data;
        }
    } catch(e) {
        console.warn("[User Profile] Failed to load:", e);
    }
    return {};
};

export const saveUserProfile = async (profile: UserProfile): Promise<boolean> => {
    clientMemory.profile = { ...clientMemory.profile, ...profile };
    try {
        await fetch(`${LOCAL_API_BASE_URL}/profile`, { method: "POST", headers: getHeaders(), body: JSON.stringify(profile) });
        return true;
    } catch(e) {
        console.error("[Save Profile] Failed to save:", e);
        return false;
    }
};

export const saveJobFilters = async (criteria: JobFilterCriteria, personaTags?: string[]) => {
    try {
        await fetch(`${LOCAL_API_BASE_URL}/jobs/filter`, { method: "POST", headers: getHeaders(), body: JSON.stringify({criteria, persona: personaTags}) });
    } catch(e) {
        console.warn("[Job Filters] Failed to save:", e);
    }
    return true;
};

// Resume mode state keys
const RESUME_MODE_KEY = 'resumeMode';
const CONSECUTIVE_ACCEPTS_KEY = 'consecutiveAccepts';
const SMART_SWITCH_DISMISSALS_KEY = 'smartSwitchDismissals';

// Get current resume mode
export function getResumeMode(): ResumeMode {
  const state = loadAgentState(AgentId.RESUME_COACH);
  return (state?.clientMemory?.[RESUME_MODE_KEY] as ResumeMode) || 'copilot';
}

// Set resume mode
export function setResumeMode(mode: ResumeMode): void {
  const state = loadAgentState(AgentId.RESUME_COACH) || {};
  if (!state.clientMemory) state.clientMemory = {};
  state.clientMemory[RESUME_MODE_KEY] = mode;
  saveAgentState(AgentId.RESUME_COACH, state);
}

// Get consecutive accepts count
export function getConsecutiveAccepts(): number {
  const state = loadAgentState(AgentId.RESUME_COACH);
  return (state?.clientMemory?.[CONSECUTIVE_ACCEPTS_KEY] as number) || 0;
}

// Increment consecutive accepts
export function incrementConsecutiveAccepts(): number {
  const state = loadAgentState(AgentId.RESUME_COACH) || {};
  if (!state.clientMemory) state.clientMemory = {};
  const current = (state.clientMemory[CONSECUTIVE_ACCEPTS_KEY] as number) || 0;
  state.clientMemory[CONSECUTIVE_ACCEPTS_KEY] = current + 1;
  saveAgentState(AgentId.RESUME_COACH, state);
  return current + 1;
}

// Reset consecutive accepts
export function resetConsecutiveAccepts(): void {
  const state = loadAgentState(AgentId.RESUME_COACH) || {};
  if (!state.clientMemory) state.clientMemory = {};
  state.clientMemory[CONSECUTIVE_ACCEPTS_KEY] = 0;
  saveAgentState(AgentId.RESUME_COACH, state);
}

// Get smart switch dismissal count
export function getSmartSwitchDismissals(): number {
  const state = loadAgentState(AgentId.RESUME_COACH);
  return (state?.clientMemory?.[SMART_SWITCH_DISMISSALS_KEY] as number) || 0;
}

// Dismiss smart switch (increment dismissal count)
export function dismissSmartSwitch(): void {
  const state = loadAgentState(AgentId.RESUME_COACH) || {};
  if (!state.clientMemory) state.clientMemory = {};
  const current = (state.clientMemory[SMART_SWITCH_DISMISSALS_KEY] as number) || 0;
  state.clientMemory[SMART_SWITCH_DISMISSALS_KEY] = current + 1;
  saveAgentState(AgentId.RESUME_COACH, state);
}

export async function recommendResumeFeature(description: string): Promise<'generate' | 'optimize' | 'diagnose' | null> {
  try {
    const messages: ChatMessage[] = [
      {
        id: 'user',
        role: 'user',
        content: `请根据下面的用户描述，从三个简历功能中推荐最合适的一个：
1. generate (生成简历): 适合没有简历、从零开始、不知道怎么写、应届生初次写简历等情况。
2. optimize (优化简历): 适合已有简历但觉得自己写得不好、想排版、想润色经历等情况。
3. diagnose (诊断简历): 适合已有简历并针对特定JD或目标岗位进行评估、想知道匹配度等情况。

请仅回复 "generate", "optimize", 或 "diagnose" 这三个英文单词之一，不要有任何其他字符或标点。

用户描述：${description}`,
        timestamp: Date.now()
      }
    ];

    const data = await sendMessageToBackend(messages, AgentId.RESUME_COACH);
    const reply = data.reply?.trim().toLowerCase() || '';

    if (reply.includes('generate')) return 'generate';
    if (reply.includes('optimize')) return 'optimize';
    if (reply.includes('diagnose')) return 'diagnose';
  } catch (error) {
    console.error("[recommendResumeFeature] API call failed:", error);
  }
  
  // 默认推荐功能
  if (description.includes('没有') || description.includes('零') || description.includes('刚毕业')) return 'generate';
  if (description.includes('职位') || description.includes('岗位') || description.includes('投递')) return 'diagnose';
  return 'optimize';
}
