
import React, { useState, useEffect } from 'react';
import { ChatPanel } from '../components/ChatPanel';
import { AgentId, ChatMessage } from '../types';
import { sendMessageToBackend, getUserProfile, getCelebrityInspiration, loadAgentState, saveAgentState, DEFAULT_FANCY_PROMPTS } from '../services/llmService';
import { HeartHandshake, Lightbulb, MessageCircle } from 'lucide-react';

const TREEHOLE_STARTERS = [
  {
    title: '倾诉焦虑',
    description: '把学业、求职或选择压力先倒出来。',
    prompt: '我最近有点焦虑，想先说说发生了什么。',
    icon: HeartHandshake,
  },
  {
    title: '梳理选择',
    description: '一起拆解两个方向的利弊和下一步。',
    prompt: '我有几个选择拿不准，帮我一起梳理一下。',
    icon: Lightbulb,
  },
  {
    title: '模拟对话',
    description: '练习一次面试、沟通或自我表达。',
    prompt: '我们模拟一次对话，帮我练习怎么表达。',
    icon: MessageCircle,
  },
];

const TreeholeWelcome = ({ onPick }: { onPick: (prompt: string) => void }) => (
  <div className="rounded-2xl border border-purple-200/70 bg-white/85 p-5 shadow-sm dark:border-purple-400/20 dark:bg-white/[0.04]">
    <div className="max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-purple-500 dark:text-purple-300">
        Safe Space
      </p>
      <h1 className="mt-2 text-xl font-semibold text-zinc-950 dark:text-white">
        先选一个轻一点的入口
      </h1>
      <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
        这里不急着给结论。你可以倾诉压力，也可以把混乱的问题拆成几个可处理的小块。
      </p>
    </div>
    <div className="mt-4 grid gap-3 md:grid-cols-3">
      {TREEHOLE_STARTERS.map(({ title, description, prompt, icon: Icon }) => (
        <button
          key={title}
          type="button"
          onClick={() => onPick(prompt)}
          className="group rounded-xl border border-zinc-200 bg-white p-4 text-left transition hover:border-purple-300 hover:shadow-md dark:border-white/10 dark:bg-black/20 dark:hover:border-purple-400/40"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50 text-purple-600 transition group-hover:bg-purple-100 dark:bg-purple-500/10 dark:text-purple-300">
            <Icon size={18} />
          </div>
          <div className="mt-3 text-sm font-semibold text-zinc-900 dark:text-white">{title}</div>
          <p className="mt-1 text-xs leading-5 text-zinc-500 dark:text-zinc-400">{description}</p>
        </button>
      ))}
    </div>
  </div>
);

const TreeholePage: React.FC<{ showPromptHelper?: boolean, profileVersion?: number }> = ({ showPromptHelper, profileVersion }) => {
  // Load State
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
     const saved = loadAgentState(AgentId.TREEHOLE_LISTENER);
     return saved?.messages || [
        {
          id: 'init-treehole',
          role: 'assistant',
          content: "这里是一个安全的空间。没有评判，没有压力。你可以倾诉关于学业或就业的焦虑，或者我们可以一起头脑风暴一些疯狂的、非传统的职业路径。此刻你在想什么？",
          agentId: AgentId.TREEHOLE_LISTENER,
          timestamp: Date.now(),
          suggestions: ["我很焦虑", "塔罗占卜", "讲个笑话"]
        }
     ];
  });
  
  // 使用 Fancy Defaults
  const [suggestions, setSuggestions] = useState<string[]>(DEFAULT_FANCY_PROMPTS[AgentId.TREEHOLE_LISTENER]);

  const [isTyping, setIsTyping] = useState(false);
  
  // Persist State
  useEffect(() => {
      saveAgentState(AgentId.TREEHOLE_LISTENER, { messages, suggestions });
  }, [messages, suggestions]);

  // --- NEW: Update welcome message based on profile (only once or on version change) ---
  useEffect(() => {
    const syncProfile = async () => {
        try {
            const profile = await getUserProfile();
            // Check if we already have a personalized welcome
            const hasWelcome = messages.some(m => m.id.startsWith('welcome-'));
            if (profile && profile.name && !hasWelcome) {
                const inspiration = getCelebrityInspiration(profile);
                
                // Reset messages with customized welcome only if it's still near init state
                if (messages.length <= 1) {
                    setMessages([{
                        id: 'welcome-' + Date.now(),
                        role: 'assistant',
                        content: inspiration.welcomeMsg,
                        agentId: AgentId.TREEHOLE_LISTENER,
                        timestamp: Date.now()
                    }]);
                }
            }
        } catch (e) { console.error(e); }
    };
    syncProfile();
  }, [profileVersion]);
  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);
    try {
      const response = await sendMessageToBackend([...messages, userMsg], AgentId.TREEHOLE_LISTENER);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(), 
        role: 'assistant', 
        content: response.reply, 
        agentId: AgentId.TREEHOLE_LISTENER, 
        timestamp: Date.now(),
        suggestions: response.suggestions // Bind AI follow-up suggestions to message
      }]);
    } finally { setIsTyping(false); }
  };

  return (
    <div className="h-full flex flex-col bg-zinc-50 dark:bg-black relative transition-colors duration-300">
       {/* Ambient Background */}
       <div className="absolute inset-0 bg-gradient-to-b from-purple-100/50 to-transparent dark:from-purple-900/10 dark:to-transparent pointer-events-none z-0"></div>
       
       <ChatPanel 
          messages={messages}
          activeAgentId={AgentId.TREEHOLE_LISTENER}
          onSwitchAgent={() => {}}
          onSendMessage={handleSendMessage}
          isTyping={isTyping}
          placeholder="倾诉焦虑，分享秘密..."
          leftTopContent={<TreeholeWelcome onPick={handleSendMessage} />}
          suggestions={suggestions}
          showPromptHelper={showPromptHelper}
          // No right content -> Centered Single Card layout
          profileVersion={profileVersion}
          transparent={true} // Enable Transparent Mode
       />
    </div>
  );
};

export default TreeholePage;
