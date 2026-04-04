
import React, { useState, useEffect } from 'react';
import { ChatPanel } from '../components/ChatPanel';
import { PDFPreview } from '../components/ResumeEditor';
import { INITIAL_LATEX } from '../constants';
import { AgentId, ChatMessage } from '../types';
import { sendMessageToBackend, getUserProfile, generateResumeFromProfile, loadAgentState, saveAgentState, getPersonalizedSuggestions, DEFAULT_FANCY_PROMPTS } from '../services/llmService';
import { Target, Edit2, MessageSquare, FileText } from 'lucide-react';

const TargetRoleCard = ({ targetRole, setTargetRole }: { targetRole: string, setTargetRole: (r: string) => void }) => {
    const [isEditing, setIsEditing] = useState(!targetRole);
    const [tempRole, setTempRole] = useState(targetRole);

    const handleSave = () => {
        setTargetRole(tempRole);
        setIsEditing(false);
    };

    return (
        <div className="bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-white/5 rounded-xl p-3 flex flex-col gap-2 relative overflow-hidden mb-4 animate-in fade-in slide-in-from-top-2 shadow-sm">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Target size={14} className="text-pink-500 dark:text-pink-400" />
                    <span className="text-xs font-bold text-zinc-700 dark:text-neutral-300 uppercase tracking-wide">Target Role</span>
                </div>
                {!isEditing && (
                    <button onClick={() => setIsEditing(true)} className="text-zinc-400 hover:text-black dark:text-neutral-500 dark:hover:text-white transition-colors">
                        <Edit2 size={12} />
                    </button>
                )}
             </div>
             
             {isEditing ? (
                 <div className="flex gap-2">
                     <input 
                        value={tempRole}
                        onChange={(e) => setTempRole(e.target.value)}
                        placeholder="例如: 资深前端工程师"
                        className="flex-1 bg-zinc-100 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-lg px-2 py-1 text-sm text-zinc-900 dark:text-white focus:border-pink-500/50 outline-none"
                        onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                     />
                     <button onClick={handleSave} className="px-2 py-1 bg-black text-white dark:bg-white dark:text-black rounded-lg text-xs font-bold">Save</button>
                 </div>
             ) : (
                 <div className="text-sm font-bold text-zinc-900 dark:text-white tracking-wide pl-6">
                     {targetRole || "未设定"}
                 </div>
             )}
        </div>
    )
}

const ResumePage: React.FC<{ showPromptHelper?: boolean, profileVersion?: number }> = ({ showPromptHelper, profileVersion }) => {
  // Load State
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
      const saved = loadAgentState(AgentId.RESUME_COACH);
      return saved?.messages || [{
        id: 'init-resume', role: 'assistant', agentId: AgentId.RESUME_COACH, timestamp: Date.now(),
        content: "你好！我是你的简历顾问。\n\n我已经为你加载了标准模板。请先在上方设置你的 **【目标岗位】**，然后告诉我你的具体经历（如实习、项目、比赛），我会帮你完善空缺的部分。",
        suggestions: ["帮我写一段自我评价", "量化我的实习产出", "检查简历语法错误"]
      }];
  });
  
  const [latexCode, setLatexCode] = useState(() => {
      const saved = loadAgentState(AgentId.RESUME_COACH);
      return saved?.latexCode || INITIAL_LATEX;
  });

  const [targetRole, setTargetRole] = useState(() => {
      const saved = loadAgentState(AgentId.RESUME_COACH);
      return saved?.targetRole || "";
  });

  const [suggestions, setSuggestions] = useState<string[]>(DEFAULT_FANCY_PROMPTS[AgentId.RESUME_COACH]);
  const [history, setHistory] = useState<string[]>([]);
  const [isCompiling, setIsCompiling] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  
  // Mobile Tab State
  const [mobileTab, setMobileTab] = useState('chat');

  // Persist State
  useEffect(() => {
      saveAgentState(AgentId.RESUME_COACH, { messages, latexCode, targetRole, suggestions });
  }, [messages, latexCode, targetRole, suggestions]);

  // Sync Profile
  useEffect(() => {
      const syncProfile = async () => {
          try {
             const profile = await getUserProfile();
             if (profile && profile.name) {
                 // Update Suggestions
                 const newSuggestions = getPersonalizedSuggestions(profile, AgentId.RESUME_COACH);
                 setSuggestions(newSuggestions);

                 if (profile.careerGoal && !targetRole) setTargetRole(profile.careerGoal);
                 
                 // If Resume is still using default "Zhang San", update it
                 if (latexCode === INITIAL_LATEX && latexCode.includes('\\name{张三}')) {
                     const newLatex = generateResumeFromProfile(profile);
                     setLatexCode(newLatex);
                     if (!messages.some(m => m.content.includes('已同步档案信息'))) {
                        setMessages(p => [...p, { id: 'sys-sync', role: 'system', content: `已同步档案信息：${profile.name}`, timestamp: Date.now() }]);
                     }
                 }
             }
          } catch (e) { console.error(e); }
      };
      syncProfile();
  }, [profileVersion]);

  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: text, timestamp: Date.now() };
    setMessages(p => [...p, userMsg]);
    setIsTyping(true);
    
    try {
      const response = await sendMessageToBackend([...messages, userMsg], AgentId.RESUME_COACH, { latex: latexCode, targetJob: targetRole });
      const latexMatch = response.reply.match(/```(?:latex|tex)?([\s\S]*?)```/i);
      if (latexMatch && latexMatch[1]) {
        setIsCompiling(true);
        setHistory(p => [...p, latexCode]);
        setLatexCode(latexMatch[1].trim());
        setTimeout(() => setIsCompiling(false), 1500);
      }
      setMessages(p => [...p, { 
          id: Date.now().toString(), 
          role: 'assistant', 
          content: response.reply.replace(/```(?:latex|tex)?[\s\S]*?```/i, '[简历已更新]'), 
          agentId: AgentId.RESUME_COACH, 
          timestamp: Date.now(),
          suggestions: response.suggestions
      }]);
    } finally { setIsTyping(false); }
  };

  return (
    <div className="h-full relative">
      <ChatPanel 
          messages={messages} activeAgentId={AgentId.RESUME_COACH} onSendMessage={handleSendMessage} onSwitchAgent={() => {}} 
          isTyping={isTyping} suggestions={suggestions} showPromptHelper={showPromptHelper} 
          onUndo={history.length > 0 ? () => { setLatexCode(history[history.length-1]); setHistory(h=>h.slice(0,-1)); } : undefined} 
          leftTopContent={<TargetRoleCard targetRole={targetRole} setTargetRole={setTargetRole} />}
          rightContent={<PDFPreview isLoading={isCompiling} content={latexCode} />} profileVersion={profileVersion}
          
          // Mobile Tabs Customization
          mobileTabs={[
              { id: 'chat', label: '对话', icon: MessageSquare },
              { id: 'pdf', label: 'PDF', icon: FileText }
          ]}
          activeMobileTab={mobileTab}
          onMobileTabChange={setMobileTab}
      />
    </div>
  );
};

export default ResumePage;
