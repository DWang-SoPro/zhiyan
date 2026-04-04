
import React, { useState, useEffect } from 'react';
import { ChatPanel } from '../components/ChatPanel';
import { AgentId, ChatMessage } from '../types';
import { sendMessageToBackend, getUserProfile, getCelebrityInspiration, loadAgentState, saveAgentState, DEFAULT_FANCY_PROMPTS } from '../services/llmService';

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
