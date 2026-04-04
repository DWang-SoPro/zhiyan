
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  User, Bot, Mic, MicOff, Paperclip, FileText, X, ArrowUp, RotateCcw, 
  Sparkles, Copy, Check, Command, 
  TrendingDown, LineChart, ArrowUpCircle, Rocket, // Career
  ScanLine, Wand2, Award, CheckCheck, // Resume
  Building, Radar, AlertTriangle, Banknote, // Jobs
  Coffee, MessageSquareDashed, Mic2, // Treehole
  LayoutDashboard, Briefcase, Zap,
  Info, Map, MessageSquare // Generic Icons
} from 'lucide-react';
import { AgentId, ChatMessage } from '../types';
import { ResumeMode } from '../types/resume';
import { ModeToggle } from './ModeToggle';
import { AGENTS_CONFIG } from '../constants';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { fetchDynamicPrompts } from '../services/llmService';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface MobileTab {
  id: string;
  label: string;
  icon?: React.ElementType;
}

interface ChatPanelProps {
  messages: ChatMessage[];
  activeAgentId: AgentId;
  onSendMessage: (text: string) => void;
  onSwitchAgent: (agentId: AgentId) => void;
  isTyping?: boolean;
  suggestions?: string[];
  placeholder?: string;
  rightContent?: React.ReactNode;
  leftTopContent?: React.ReactNode;
  showPromptHelper?: boolean;
  onUndo?: () => void;
  profileVersion?: number;
  transparent?: boolean; 
  
  // Mobile Specific Props
  mobileTabs?: MobileTab[]; 
  activeMobileTab?: string; // Controlled state
  onMobileTabChange?: (tabId: string) => void; // State handler
  renderMobileContent?: (tabId: string) => React.ReactNode; // Custom renderer for non-chat tabs
  
  // Resume Mode Props
  mode?: ResumeMode;
  onModeChange?: (mode: ResumeMode) => void;
}

// Types are now defined in types/speech.d.ts

// --- Icons Helper ---
const getSuggestionIcon = (text: string) => {
    // Career
    if (text.includes("裁员")) return <TrendingDown size={13} />;
    if (text.includes("行业数据")) return <LineChart size={13} />;
    if (text.includes("薪资")) return <ArrowUpCircle size={13} />;
    if (text.includes("红利") || text.includes("赛道")) return <Rocket size={13} />;
    
    // Resume
    if (text.includes("ATS")) return <ScanLine size={13} />;
    if (text.includes("润色")) return <Wand2 size={13} />;
    if (text.includes("打分")) return <Award size={13} />;
    if (text.includes("语法")) return <CheckCheck size={13} />;

    // Jobs
    if (text.includes("背调") || text.includes("公司")) return <Building size={13} />;
    if (text.includes("竞争力")) return <Radar size={13} />;
    if (text.includes("避雷")) return <AlertTriangle size={13} />;
    if (text.includes("谈判")) return <Banknote size={13} />;

    // Treehole
    if (text.includes("塔罗")) return <Sparkles size={13} />;
    if (text.includes("救心丸")) return <Coffee size={13} />;
    if (text.includes("吐槽")) return <MessageSquareDashed size={13} />;
    if (text.includes("模拟") || text.includes("面试")) return <Mic2 size={13} />;

    return <Command size={13} />;
};

// --- Markdown Component ---
const CopyButton = ({ code }: { code: string }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={handleCopy} className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-white transition-colors">
      {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
      <span>{copied ? 'COPIED' : 'COPY'}</span>
    </button>
  );
};

const MarkdownLite = ({ content }: { content: string }) => {
  return (
    <div className="text-[15px] leading-7 text-zinc-800 dark:text-zinc-300 space-y-2 w-full break-words font-sans tracking-wide">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ node, className, children, ...props }: { node?: unknown; className?: string; children?: React.ReactNode; [key: string]: unknown }) {
            const match = /language-(\w+)/.exec(className || '');
            const lang = match ? match[1] : '';
            const codeString = String(children).replace(/\n$/, '');
            const isBlock = match || codeString.includes('\n');
            
            if (isBlock) {
              return (
                <div className="bg-zinc-950 rounded-md border border-white/10 overflow-hidden my-3 w-full font-mono shadow-sm">
                  <div className="bg-white/5 px-3 py-1.5 flex justify-between items-center border-b border-white/5">
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">{lang || 'CODE'}</span>
                    <CopyButton code={codeString} />
                  </div>
                  <div className="overflow-x-auto w-full text-xs">
                    <SyntaxHighlighter
                      style={vscDarkPlus}
                      language={lang || 'text'}
                      PreTag="div"
                      customStyle={{ margin: 0, background: 'transparent', padding: '0.75rem' }}
                      {...props}
                    >
                      {codeString}
                    </SyntaxHighlighter>
                  </div>
                </div>
              );
            }
            return (
              <code className="bg-black/5 dark:bg-white/10 px-1.5 py-0.5 rounded text-[12px] font-mono text-zinc-800 dark:text-zinc-200 mx-0.5 break-all border border-black/5 dark:border-white/5" {...props}>
                {children}
              </code>
            );
          },
          pre: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
          h1: ({node, ...props}: { node?: unknown;[key: string]: unknown }) => <h1 className="text-lg font-bold text-black dark:text-white mt-4 mb-2" {...props} />,
          h2: ({node, ...props}: { node?: unknown;[key: string]: unknown }) => <h2 className="text-base font-bold text-black dark:text-white mt-3 mb-2" {...props} />,
          h3: ({node, ...props}: { node?: unknown;[key: string]: unknown }) => <h3 className="text-sm font-bold text-black dark:text-white mt-2 mb-1" {...props} />,
          ul: ({node, ...props}: { node?: unknown;[key: string]: unknown }) => <ul className="list-disc list-inside space-y-1 my-2" {...props} />,
          ol: ({node, ...props}: { node?: unknown;[key: string]: unknown }) => <ol className="list-decimal list-inside space-y-1 my-2" {...props} />,
          li: ({node, ...props}: { node?: unknown;[key: string]: unknown }) => <li className="ml-1" {...props} />,
          p: ({node, ...props}: { node?: unknown;[key: string]: unknown }) => <p className="min-h-[1.5em] my-1" {...props} />,
          strong: ({node, ...props}: { node?: unknown;[key: string]: unknown }) => <strong className="font-bold text-black dark:text-white" {...props} />,
          em: ({node, ...props}: { node?: unknown;[key: string]: unknown }) => <em className="italic text-zinc-600 dark:text-zinc-400" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  activeAgentId,
  onSendMessage,
  onSwitchAgent,
  isTyping,
  suggestions = [],
  placeholder = "输入消息...",
  rightContent,
  leftTopContent,
  showPromptHelper = true,
  onUndo,
  profileVersion = 0,
  transparent = false,
  mobileTabs,
  activeMobileTab: controlledActiveTab,
  onMobileTabChange,
  renderMobileContent,
  mode = 'copilot',
  onModeChange
}) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{name: string, type: string} | null>(null);
  const [isDesktop, setIsDesktop] = useState(true);
  
  // Tab Logic
  const defaultMobileTabs: MobileTab[] = rightContent 
    ? [{id: 'chat', label: '对话', icon: MessageSquare}, {id: 'workspace', label: '展示板', icon: LayoutDashboard}] 
    : [{id: 'chat', label: '对话', icon: MessageSquare}];

  const currentMobileTabs = mobileTabs || defaultMobileTabs;
  
  // Use controlled state if provided, otherwise internal
  const [internalActiveTab, setInternalActiveTab] = useState<string>(currentMobileTabs[0].id);
  const activeTab = controlledActiveTab !== undefined ? controlledActiveTab : internalActiveTab;
  
  const handleTabChange = (tabId: string) => {
      if (onMobileTabChange) {
          onMobileTabChange(tabId);
      } else {
          setInternalActiveTab(tabId);
      }
  };

  const [rightPanelPercentage, setRightPanelPercentage] = useState(60); 
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const location = useLocation();

  useEffect(() => {
    const checkIsDesktop = () => setIsDesktop(window.innerWidth >= 768);
    checkIsDesktop();
    window.addEventListener('resize', checkIsDesktop);
    return () => window.removeEventListener('resize', checkIsDesktop);
  }, []);

  // Generic reset safety
  useEffect(() => {
    if (!isDesktop && !renderMobileContent && !rightContent && !leftTopContent && activeTab !== 'chat') {
        handleTabChange('chat');
    }
  }, [rightContent, leftTopContent, renderMobileContent, isDesktop]);

  useEffect(() => {
    if (activeTab === 'chat' && scrollRef.current) {
        setTimeout(() => {
            scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
        }, 50);
    }
  }, [messages.length, isTyping, activeTab]);

  const handleSend = (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() && !uploadedFile) return;
    let payload = textToSend;
    if (uploadedFile) {
      payload = `[文件: ${uploadedFile.name}]\n${payload}`;
      setUploadedFile(null);
    }
    onSendMessage(payload);
    setInput('');
  };

  const MobileNav = () => (
      <div className="flex items-center justify-around w-full border-t border-zinc-200 dark:border-white/5 bg-white dark:bg-black py-2 safe-area-bottom">
          {[
              { to: "/", label: "职业", icon: LayoutDashboard },
              { to: "/resume", label: "简历", icon: FileText },
              { to: "/jobs", label: "机会", icon: Briefcase },
              { to: "/treehole", label: "树洞", icon: Coffee },
          ].map((item) => {
              const isActive = location.pathname === item.to || (item.to === '/' && location.pathname === '/career-chat');
              return (
                  <Link 
                    key={item.to}
                    to={item.to}
                    className={`flex flex-col items-center gap-1 ${isActive ? 'text-black dark:text-white' : 'text-zinc-500 dark:text-zinc-600'}`}
                  >
                      <item.icon size={20} strokeWidth={isActive ? 2.5 : 1.5} />
                      <span className="text-[10px]">{item.label}</span>
                  </Link>
              )
          })}
      </div>
  );

  // Content Rendering Logic
  const shouldShowChat = isDesktop || activeTab === 'chat';
  const shouldShowCustomMobile = !isDesktop && activeTab !== 'chat';
  const shouldShowRightPanel = isDesktop && rightContent;

  return (
    <div className={`h-full flex flex-col relative overflow-hidden transition-colors duration-300 ${transparent ? 'bg-transparent' : 'bg-white dark:bg-black'}`}>
      
      <div className={`flex-1 flex w-full min-h-0 md:p-0 gap-0 overflow-hidden ${!rightContent ? 'justify-center' : ''}`}>
        
        {/* Left Panel (Chat Column) */}
        <div 
            className={`
                flex flex-col h-full relative transition-all duration-300
                ${!isDesktop ? 'w-full' : 'bg-white dark:bg-black border-r border-zinc-200 dark:border-white/5'}
                ${shouldShowChat ? 'flex' : 'hidden'}
                ${!rightContent ? 'w-full max-w-4xl mx-auto border-x border-zinc-200 dark:border-white/5' : 'md:w-[auto]'}
            `}
            style={{ width: (isDesktop && rightContent) ? `${100 - rightPanelPercentage}%` : undefined }}
        >
          {isDesktop && leftTopContent && <div className="p-4 border-b border-zinc-100 dark:border-white/5 animate-fade-in">{leftTopContent}</div>}
          
          {/* Toolbar with Mode Toggle */}
          {onModeChange && (
            <div className="flex items-center justify-between p-4 border-b border-zinc-100 dark:border-white/5">
              <div className="flex items-center gap-4">
                <ModeToggle
                  mode={mode || 'copilot'}
                  onChange={onModeChange}
                />
              </div>
            </div>
          )}
          
          <div className="flex-1 overflow-y-auto px-4 md:px-6 pt-0 md:pt-6 pb-6 scrollbar-thin scrollbar-thumb-zinc-300 dark:scrollbar-thumb-zinc-800 scrollbar-track-transparent" ref={scrollRef}>
             {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600 opacity-50 pb-20">
                  <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-white/5 flex items-center justify-center mb-4">
                     <Zap className="w-8 h-8 text-zinc-400 dark:text-zinc-500" />
                  </div>
                  <p className="text-sm font-mono tracking-widest uppercase">System Ready</p>
                </div>
              )}

             {messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                return (
                  <div key={msg.id} className={`flex flex-col w-full mb-8 animate-slide-up`} style={{ animationDelay: `${idx * 0.05}s` }}>
                    {isUser ? (
                        <div className="flex justify-end">
                            <div className="bg-blue-50 dark:bg-zinc-900 text-zinc-900 dark:text-white px-5 py-3 rounded-2xl rounded-tr-sm max-w-[95%] md:max-w-[85%] border border-blue-100 dark:border-white/5 text-[15px] leading-relaxed shadow-sm">
                                {msg.content}
                            </div>
                        </div>
                     ) : (
                        <div className={`flex gap-2 md:gap-4 max-w-[95%] ${mode === 'autopilot' ? 'border-l-4 border-l-blue-400/50 pl-3' : ''}`}>
                            {/* Desktop Avatar - Hidden on Mobile */}
                            <div className="hidden md:flex w-6 h-6 rounded-full bg-black dark:bg-white items-center justify-center shrink-0 mt-1 shadow-md">
                                <Bot size={14} className="text-white dark:text-black" />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                                {/* Compact Header on Mobile (No Avatar, Just Name) */}
                                <div className="text-zinc-400 dark:text-zinc-500 text-[10px] font-mono mb-1 uppercase tracking-widest flex items-center gap-2">
                                    CCAI 
                                    <span className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></span>
                                    {mode === 'autopilot' && (
                                        <span className="text-[10px] text-blue-500 font-medium ml-1">自动驾驶</span>
                                    )}
                                </div>
                                
                                {msg.content ? (
                                    <div className={msg.autoApplied ? 'opacity-90' : ''}>
                                        <MarkdownLite content={msg.content} />
                                    </div>
                                ) : (
                                    <div className="h-2"></div>
                                )}
                                
                                {msg.autoApplied && (
                                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-1">
                                        <span className="w-1 h-1 bg-blue-400 rounded-full"></span>
                                        自动应用
                                    </div>
                                )}
                                
                                {msg.suggestions && msg.suggestions.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-4">
                                        {msg.suggestions.map((s, i) => (
                                            <button key={i} onClick={() => handleSend(s)} className="group flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/5 hover:bg-zinc-50 dark:hover:bg-white/10 hover:border-zinc-300 dark:hover:border-white/20 transition-all text-left shadow-sm">
                                                <span className="text-zinc-500 dark:text-zinc-500 group-hover:text-black dark:group-hover:text-white transition-colors">{getSuggestionIcon(s)}</span>
                                                <span className="text-xs text-zinc-600 dark:text-zinc-400 group-hover:text-black dark:group-hover:text-white transition-colors">{s}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                  </div>
                );
              })}
              
              {isTyping && (
                  <div className="flex gap-2 md:gap-4 max-w-[95%] animate-in fade-in duration-300">
                     <div className="hidden md:flex w-6 h-6 rounded-full bg-transparent items-center justify-center shrink-0">
                     </div>
                     <div className="flex items-center">
                        <div className="px-4 py-2 rounded-full bg-zinc-50 dark:bg-white/5 border border-zinc-100 dark:border-white/10 flex items-center gap-3 shadow-sm">
                           <div className="relative w-2 h-2">
                               <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-75"></div>
                               <div className="relative w-2 h-2 bg-emerald-500 rounded-full"></div>
                           </div>
                           <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500 tracking-widest uppercase animate-pulse">CCAI thinking...</span>
                        </div>
                     </div>
                  </div>
              )}
          </div>
        </div>

        {/* Resizer Handle (Desktop Only) */}
        {shouldShowRightPanel && (
           <div className="hidden md:flex w-[1px] bg-zinc-200 dark:bg-white/10 relative z-20 items-center justify-center group cursor-col-resize hover:w-1 hover:bg-blue-400 dark:hover:bg-white/20 transition-all">
           </div>
        )}

        {/* Custom Mobile Content (Non-Chat Tabs on Mobile) */}
        {shouldShowCustomMobile && renderMobileContent && (
             <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-[#09090b] overflow-hidden">
                 {renderMobileContent(activeTab)}
             </div>
        )}

        {/* Fallback Mobile Content (If no custom render but rightContent exists, e.g. Resume Editor) */}
        {shouldShowCustomMobile && !renderMobileContent && rightContent && (
             <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-[#09090b]">
                 {rightContent}
             </div>
        )}

        {/* Right Panel (Desktop Only) */}
        {shouldShowRightPanel && (
          <div 
             className="flex flex-col bg-slate-50 dark:bg-[#09090b] relative h-full"
             style={{ width: `${rightPanelPercentage}%` }}
          >
            {rightContent}
          </div>
        )}
      </div>

      {/* Input Area - Static Footer */}
      <div className={`shrink-0 z-50 w-full flex justify-center px-2 md:px-4 pb-2 md:pb-4 pt-2 bg-white/80 dark:bg-black/80 backdrop-blur-sm border-t border-zinc-100 dark:border-white/5`}>
         <div className="w-full max-w-3xl flex flex-col items-center gap-2">
            
            {/* Mobile Tab Switcher (Floating Pill) */}
            {!isDesktop && currentMobileTabs.length > 1 && (
                 <div className="bg-white dark:bg-zinc-900 shadow-lg border border-zinc-200 dark:border-white/10 rounded-full flex p-1 mb-1">
                    {currentMobileTabs.map(tab => (
                        <button 
                            key={tab.id}
                            onClick={() => handleTabChange(tab.id)} 
                            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${activeTab === tab.id ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm' : 'text-zinc-500 dark:text-zinc-400'}`}
                        >
                            {tab.icon && <tab.icon size={12} />}
                            {tab.label}
                        </button>
                    ))}
                 </div>
            )}

            {/* Input Capsule */}
            <div className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 rounded-[2rem] shadow-sm p-1.5 pl-4 flex flex-col gap-1 transition-all focus-within:ring-1 focus-within:ring-zinc-300 dark:focus-within:ring-white/20">
                {uploadedFile && (
                    <div className="flex items-center gap-2 py-1 px-2">
                        <FileText size={14} className="text-zinc-800 dark:text-white"/>
                        <span className="text-xs text-zinc-600 dark:text-zinc-300">{uploadedFile.name}</span>
                        <button onClick={() => setUploadedFile(null)}><X size={14} className="text-zinc-400 hover:text-black dark:text-zinc-500 dark:hover:text-white"/></button>
                    </div>
                )}
                <div className="flex items-center gap-2">
                    <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => e.target.files?.[0] && setUploadedFile({name: e.target.files[0].name, type: e.target.files[0].type})} />
                    
                    <button onClick={() => fileInputRef.current?.click()} className="text-zinc-400 hover:text-black dark:text-zinc-500 dark:hover:text-white transition-colors">
                        <Paperclip size={18} />
                    </button>

                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                        placeholder={placeholder}
                        rows={1}
                        className="flex-1 bg-transparent text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 py-2 md:py-3 text-[15px] focus:outline-none resize-none max-h-32"
                    />

                    <div className="flex items-center gap-1 pr-1">
                        <button onClick={() => setIsListening(!isListening)} className={`p-2 rounded-full transition-colors ${isListening ? 'text-red-500 animate-pulse' : 'text-zinc-400 hover:text-black dark:text-zinc-500 dark:hover:text-white'}`}>
                            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                        </button>
                        <button 
                            onClick={() => handleSend()}
                            disabled={!input.trim() && !uploadedFile} 
                            className={`p-2 rounded-full transition-all ${input.trim() || uploadedFile ? 'bg-black text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200' : 'bg-zinc-100 text-zinc-300 dark:bg-zinc-800 dark:text-zinc-600'}`}
                        >
                            <ArrowUp size={18} strokeWidth={3} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Prompt Helper - Hide on mobile if not in Chat tab to save space */}
            {isDesktop && showPromptHelper && suggestions && suggestions.length > 0 && (
                <div className="flex gap-2 overflow-x-auto w-full max-w-3xl pt-2 scrollbar-none justify-center flex-wrap animate-in fade-in slide-in-from-top-3">
                    {suggestions.map((s, i) => (
                        <button 
                            key={i} 
                            onClick={() => handleSend(s)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/80 dark:bg-zinc-800/80 hover:bg-white dark:hover:bg-zinc-700 backdrop-blur-md border border-zinc-200 dark:border-white/10 rounded-full text-xs font-medium text-zinc-600 dark:text-zinc-300 transition-all shadow-sm"
                        >
                            {getSuggestionIcon(s)}
                            <span>{s}</span>
                        </button>
                    ))}
                </div>
            )}
         </div>
      </div>
      
      {!isDesktop && <div className="md:hidden bg-white dark:bg-black border-t border-zinc-200 dark:border-white/5"><MobileNav /></div>}
    </div>
  );
};
