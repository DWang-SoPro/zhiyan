
import React, { useState, useRef, useEffect } from 'react';
import { MOCK_JOBS, JARGON_DICTIONARY, INITIAL_LATEX } from '../constants';
import { MapPin, ArrowUpRight, Filter, Briefcase, Search, X, Upload, FileText, ChevronDown, ChevronUp, Radar, MessageSquare, LayoutDashboard } from 'lucide-react';
import { ChatPanel } from '../components/ChatPanel';
import { AgentId, ChatMessage, Job } from '../types';
import { sendMessageToBackend, saveJobFilters, searchRealTimeJobs, parseLatexToSummary, getUserProfile, getInitialJobsFromProfile, loadAgentState, saveAgentState, getPersonalizedSuggestions, DEFAULT_FANCY_PROMPTS } from '../services/llmService';
import { JobRadar } from '../components/JobRadar';

// Jargon Tooltip
const JargonText = ({ text }: { text: string }) => {
    const jargonKeys = Object.keys(JARGON_DICTIONARY);
    const regex = new RegExp(`(${jargonKeys.join('|')})`, 'g');
    const parts = text.split(regex);
    return (
        <span>
            {parts.map((part, index) => {
                const def = JARGON_DICTIONARY[part];
                return def ? <span key={index} title={def} className="border-b-2 border-indigo-200 dark:border-indigo-800 cursor-help hover:bg-indigo-50 dark:hover:bg-indigo-900/50 transition-colors">{part}</span> : part;
            })}
        </span>
    );
};

const JobCard: React.FC<{ job: Job, resumeMode: any }> = ({ job, resumeMode }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className="group bg-white dark:bg-white/5 p-4 rounded-xl border border-slate-100 dark:border-white/5 hover:border-blue-300 dark:hover:border-zinc-600 transition-all duration-200 relative hover:shadow-md dark:hover:shadow-none">
            <div className="flex justify-between items-start mb-3">
                <div>
                    <div className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 mb-1">{job.company}</div>
                    <h3 className="text-base font-bold text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{job.title}</h3>
                </div>
                
                {/* Fixed: Salary and Match Score Swap on Hover to prevent overlap */}
                <div className="text-right relative">
                    {/* Salary (Fades out on hover) */}
                    <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded transition-opacity duration-200 group-hover:opacity-0">
                        ¥{job.salary.replace(/k/g, 'k')}
                    </div>
                    
                    {/* Match Score (Fades in on hover, absolute positioned over salary) */}
                    <div className="absolute top-0 right-0 bottom-0 flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                        <span className="text-xs font-bold bg-zinc-900 text-white dark:bg-white dark:text-black px-2 py-1 rounded shadow-sm whitespace-nowrap border border-zinc-700 dark:border-zinc-200">
                            {job.matchScore}% 推荐
                        </span>
                    </div>
                </div>
            </div>
            
            <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400 mb-3">
                <span className="flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
                <span>•</span>
                <span>{job.tags[0]}</span>
            </div>

            <div className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4 line-clamp-2">
                {job.description ? <JargonText text={job.description} /> : "暂无描述"}
            </div>

            {/* Radar Analysis Section */}
            {isExpanded && job.radarData && (
                <div className="mb-4 p-4 bg-slate-50 dark:bg-black/30 rounded-lg border border-slate-200 dark:border-white/5 animate-in slide-in-from-top-2 fade-in">
                    <JobRadar 
                        requirements={job.radarData.requirements} 
                        userMatch={job.radarData.userMatch} 
                        weights={job.radarData.weights}
                    />
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/5 text-[10px] text-zinc-500 leading-relaxed">
                        <span className="font-bold text-indigo-500">AI 洞察：</span> 
                        {job.analysis || "基于您的能力模型，该岗位在【能力】维度匹配度极高，但在【兴趣】上可能存在偏差。建议在面试中重点展示您的技术深度。"}
                    </div>
                </div>
            )}

            {resumeMode && !isExpanded && (
                <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 p-2.5 rounded-lg mb-3 text-xs text-indigo-800 dark:text-indigo-300 flex justify-between items-center cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors" onClick={() => setIsExpanded(true)}>
                    <span>
                        <span className="font-bold mr-1">💡 匹配分析:</span>
                        {job.analysis || "基于您的技能栈，该岗位匹配度较高..."}
                    </span>
                    <Radar size={14} />
                </div>
            )}

            <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-white/5">
                <div className="flex gap-2">
                    {job.tags.slice(1,3).map(tag => (
                        <span key={tag} className="text-[10px] bg-slate-100 dark:bg-black/20 border border-slate-200 dark:border-white/5 text-zinc-500 dark:text-zinc-400 px-2 py-0.5 rounded-md">{tag}</span>
                    ))}
                </div>
                
                <div className="flex gap-2">
                    {/* Toggle Analysis Button */}
                    <button 
                        onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
                        className={`text-xs font-semibold flex items-center gap-1 transition-colors px-2 py-1 rounded-md ${isExpanded ? 'bg-slate-200 dark:bg-white/10 text-zinc-900 dark:text-white' : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white'}`}
                    >
                        {isExpanded ? '收起分析' : '能力透视'} 
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    <button className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-white flex items-center gap-1 transition-colors px-2 py-1">
                        立即投递 <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};

// Right Panel Content - Styled as Cards
// Added isMobile prop to handle scrolling behavior
const RightPanelContent = ({ jobs, location, setLocation, role, setRole, isSearching, onManualSearch, resumeMode, setResumeMode, isMobile = false }: any) => {
    return (
        <div className={`flex flex-col bg-slate-50 dark:bg-[#0c0c0e] p-4 gap-4 ${isMobile ? 'min-h-full' : 'h-full overflow-hidden'}`}>
            
            {/* Top Cards Section (Cards 1 & 2) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 shrink-0">
                {/* Card 1: Target Scope */}
                <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-4">
                        <Search size={14} className="text-emerald-500" />
                        <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Target Scope</span>
                    </div>
                    <div className="space-y-3">
                        <div className="flex items-center bg-slate-50 dark:bg-black/20 rounded-lg p-2 border border-slate-100 dark:border-white/5 hover:border-slate-300 dark:hover:border-zinc-700 transition-colors">
                            <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 w-12 text-center">CITY</span>
                            <div className="w-px h-4 bg-slate-200 dark:bg-zinc-700 mx-2"></div>
                            <input 
                                value={location} onChange={(e) => setLocation(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && onManualSearch()}
                                placeholder="例如: 上海"
                                className="flex-1 bg-transparent text-sm font-medium outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-300 dark:placeholder:text-zinc-600"
                            />
                        </div>
                        <div className="flex items-center bg-slate-50 dark:bg-black/20 rounded-lg p-2 border border-slate-100 dark:border-white/5 hover:border-slate-300 dark:hover:border-zinc-700 transition-colors">
                            <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 w-12 text-center">ROLE</span>
                            <div className="w-px h-4 bg-slate-200 dark:bg-zinc-700 mx-2"></div>
                            <input 
                                value={role} onChange={(e) => setRole(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && onManualSearch()}
                                placeholder="例如: 前端开发"
                                className="flex-1 bg-transparent text-sm font-medium outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-300 dark:placeholder:text-zinc-600"
                            />
                        </div>
                    </div>
                </div>

                {/* Card 2: Matching Source */}
                <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm flex flex-col">
                     <div className="flex items-center gap-2 mb-4">
                        <FileText size={14} className="text-blue-500" />
                        <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Matching Source</span>
                    </div>
                    <div className="flex-1 flex flex-col justify-center items-center gap-3">
                        <div className="flex gap-2 w-full">
                             <button className="flex-1 py-2.5 bg-slate-50 dark:bg-black/20 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 border border-slate-100 dark:border-white/5 transition-all flex items-center justify-center gap-2">
                                <Upload size={12} /> 本地上传
                             </button>
                             <button 
                                onClick={() => setResumeMode(resumeMode ? null : 'coach')}
                                className={`flex-1 py-2.5 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2 border ${resumeMode ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800' : 'bg-slate-50 dark:bg-black/20 text-zinc-600 dark:text-zinc-400 border-slate-100 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/5'}`}
                             >
                                <Briefcase size={12} /> 简历工坊
                             </button>
                        </div>
                        <div className="text-[10px] text-zinc-300 dark:text-zinc-600 italic mt-1">
                            {resumeMode ? "已启用：使用在线简历匹配" : "请选择简历来源以开启精准匹配..."}
                        </div>
                    </div>
                </div>
            </div>

            {/* Card 3: Opportunity Matrix (List Container) */}
            <div className={`flex-1 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm flex flex-col relative ${isMobile ? 'min-h-0 h-auto' : 'min-h-0'}`}>
                 {/* Header */}
                 <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-zinc-800 shrink-0">
                     <div className="flex items-center gap-2">
                        <Briefcase size={14} className="text-emerald-600 dark:text-emerald-500" />
                        <span className="font-bold text-sm text-zinc-900 dark:text-white">机会矩阵</span>
                        <span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-[10px] font-bold text-zinc-500 dark:text-zinc-400">CCAI Live</span>
                     </div>
                     <button onClick={onManualSearch} className="p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-md transition-colors text-zinc-500 dark:text-zinc-400">
                        <Filter size={14} />
                     </button>
                 </div>

                {/* Job List Scroll Area */}
                {/* On mobile: remove independent scrolling (overflow-y-auto), allow content to expand so parent scrolls */}
                <div className={`flex-1 p-4 space-y-3 ${isMobile ? '' : 'overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-700'}`}>
                    {isSearching && <div className="text-center py-10 text-xs text-zinc-400 dark:text-zinc-600 animate-pulse">正在全网检索职位...</div>}
                    
                    {!isSearching && jobs.map((job: Job) => (
                        <JobCard key={job.id} job={job} resumeMode={resumeMode} />
                    ))}
                    {!isSearching && jobs.length === 0 && (
                        <div className="text-center py-10 text-zinc-400 text-xs">暂无匹配职位，请尝试调整筛选条件</div>
                    )}
                </div>
            </div>
        </div>
    );
};

const JobsPage: React.FC<{ showPromptHelper?: boolean, profileVersion?: number }> = ({ showPromptHelper, profileVersion }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = loadAgentState(AgentId.JOB_MATCHER);
    return saved?.messages || [{ id: 'job-init', role: 'assistant', content: "请设定您的目标。您期望的城市和岗位是什么？", agentId: AgentId.JOB_MATCHER, timestamp: Date.now(), suggestions: ["上海 前端开发", "杭州 Java 30k+"] }];
  });
  
  const [location, setLocation] = useState(() => loadAgentState(AgentId.JOB_MATCHER)?.location || "");
  const [role, setRole] = useState(() => loadAgentState(AgentId.JOB_MATCHER)?.role || "");
  const [jobList, setJobList] = useState<Job[]>(() => loadAgentState(AgentId.JOB_MATCHER)?.jobList || MOCK_JOBS);
  const [suggestions, setSuggestions] = useState<string[]>(DEFAULT_FANCY_PROMPTS[AgentId.JOB_MATCHER]);
  const [isTyping, setIsTyping] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [resumeMode, setResumeMode] = useState<'coach' | null>(null);

  // Mobile State
  const [mobileTab, setMobileTab] = useState('chat');

  useEffect(() => { saveAgentState(AgentId.JOB_MATCHER, { messages, location, role, jobList, suggestions }); }, [messages, location, role, jobList, suggestions]);

  useEffect(() => {
    const syncProfile = async () => {
        const profile = await getUserProfile();
        if (profile) {
            setSuggestions(getPersonalizedSuggestions(profile, AgentId.JOB_MATCHER));
            if (profile.careerGoal && !role) setRole(profile.careerGoal);
            if (jobList === MOCK_JOBS) setJobList(getInitialJobsFromProfile(profile));
        }
    };
    syncProfile();
  }, [profileVersion]);

  const triggerSearch = async (manualLoc?: string, manualRole?: string) => {
      const loc = manualLoc || location; const r = manualRole || role;
      if (!loc || !r) return;
      setIsSearching(true);
      try {
          const realJobs = await searchRealTimeJobs(loc, r, [], resumeMode ? parseLatexToSummary(INITIAL_LATEX) : undefined);
          if (realJobs && realJobs.length > 0) setJobList(realJobs);
      } catch(e) {} finally { setIsSearching(false); }
  };

  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);
    try {
      const response = await sendMessageToBackend([...messages, userMsg], AgentId.JOB_MATCHER);
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'assistant', content: response.reply, agentId: AgentId.JOB_MATCHER, timestamp: Date.now(), suggestions: response.suggestions }]);
      if (response.searchParams) {
          const { location: newLoc, role: newRole } = response.searchParams;
          if (newLoc) setLocation(newLoc); if (newRole) setRole(newRole);
          triggerSearch(newLoc, newRole);
      }
    } finally { setIsTyping(false); }
  };

  const rightPanel = <RightPanelContent jobs={jobList} isSearching={isSearching} location={location} setLocation={setLocation} role={role} setRole={setRole} resumeMode={resumeMode} setResumeMode={setResumeMode} onManualSearch={() => triggerSearch()} />;

  // Custom Mobile Renderer for Scrollable Workspace
  const renderMobileContent = (tabId: string) => {
      if (tabId === 'workspace') {
          return (
              <div className="h-full w-full overflow-y-auto bg-slate-50 dark:bg-[#0c0c0e]">
                   <RightPanelContent 
                        jobs={jobList} isSearching={isSearching} location={location} setLocation={setLocation} 
                        role={role} setRole={setRole} resumeMode={resumeMode} setResumeMode={setResumeMode} 
                        onManualSearch={() => triggerSearch()} 
                        isMobile={true} 
                   />
              </div>
          )
      }
      return null;
  };

  return (
    <ChatPanel 
        messages={messages} activeAgentId={AgentId.JOB_MATCHER} onSwitchAgent={() => {}} onSendMessage={handleSendMessage} 
        isTyping={isTyping} placeholder="输入您的求职目标..." suggestions={suggestions} showPromptHelper={showPromptHelper}
        rightContent={rightPanel}
        profileVersion={profileVersion}
        
        // Mobile Config
        mobileTabs={[
            { id: 'chat', label: '对话', icon: MessageSquare },
            { id: 'workspace', label: '展示板', icon: LayoutDashboard }
        ]}
        activeMobileTab={mobileTab}
        onMobileTabChange={setMobileTab}
        renderMobileContent={renderMobileContent}
    />
  );
};

export default JobsPage;
