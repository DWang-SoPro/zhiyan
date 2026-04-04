
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { ChatPanel } from '../components/ChatPanel';
import { AgentId, ChatMessage, MindMapData, MindMapNode, UserProfile } from '../types';
import { sendMessageToBackend, saveAgentState, loadAgentState, getUserProfile, getPersonalizedSuggestions, DEFAULT_FANCY_PROMPTS } from '../services/llmService';
import { ZoomIn, ZoomOut, RotateCcw, MapPin, CheckCircle2, Circle, Target, Edit2, Layout, PieChart, Aperture, ScanLine, MessageSquare, Info, Map } from 'lucide-react';

// --- Configuration ---
const COL_WIDTH = 260; 
const NODE_HEIGHT = 50; 
const VERTICAL_GAP = 90;
const CHAR_WIDTH = 14; 
const PADDING_X = 24;

const TYPE_COLORS = {
  root: 'currentColor', // Special handling
  current: '#10b981',     
  action: '#f59e0b',      
  future: '#8b5cf6'       
};

// --- Career Goal Card ---
const CareerGoalCard = ({ goal, setGoal }: { goal: string, setGoal: (g: string) => void }) => {
    const [isEditing, setIsEditing] = useState(!goal);
    const [tempGoal, setTempGoal] = useState(goal);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setTempGoal(goal);
    }, [goal]);

    const handleSave = () => {
        if (tempGoal.trim()) {
            setGoal(tempGoal);
            setIsEditing(false);
        }
    };

    return (
        <div className="bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-white/5 rounded-xl p-4 flex flex-col gap-2 relative overflow-hidden mb-4 animate-in fade-in slide-in-from-top-2 shadow-sm group">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Target size={18} className="text-purple-500 dark:text-purple-400 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-bold text-zinc-700 dark:text-neutral-300 uppercase tracking-wide">职业目标</span>
                </div>
                {!isEditing && (
                    <button onClick={() => { setIsEditing(true); setTimeout(() => inputRef.current?.focus(), 100); }} className="text-zinc-400 hover:text-black dark:text-neutral-500 dark:hover:text-white transition-colors">
                        <Edit2 size={16} />
                    </button>
                )}
             </div>
             
             {isEditing ? (
                 <div className="flex gap-2">
                     <input 
                        ref={inputRef}
                        value={tempGoal}
                        onChange={(e) => setTempGoal(e.target.value)}
                        placeholder="例如: 成为全栈架构师"
                        className="flex-1 bg-zinc-100 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-lg px-3 py-2 text-base text-zinc-900 dark:text-white focus:border-purple-500/50 outline-none"
                        onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                     />
                     <button onClick={handleSave} className="px-4 py-2 bg-black text-white dark:bg-white dark:text-black rounded-lg text-sm font-bold">保存</button>
                 </div>
             ) : (
                 <div className="text-lg font-bold text-zinc-900 dark:text-white tracking-wide pl-8 relative">
                     {goal || "未设定"}
                     <div className="absolute left-1 top-2 w-5 h-0.5 bg-purple-500/30"></div>
                 </div>
             )}
        </div>
    )
}

// --- Logic: Data Completeness (Enhanced) ---
// 优先检查结构化 Profile，其次检查对话关键词
const checkRequirements = (msgs: ChatMessage[], profile: UserProfile) => {
    // 1. Interest (Inner Drive): MBTI is the gold standard
    const hasMbti = !!(profile.mbti && profile.mbti.length >= 4);
    const hasInterestKeywords = /兴趣|喜欢|擅长|讨厌|性格|MBTI|热情|内驱力/.test(msgs.map(m=>m.content).join(' '));
    const interestReady = hasMbti || (hasInterestKeywords && msgs.length > 5); // Keywords need some conversation depth

    // 2. Ability (Competitiveness): Skills Array or Education details
    const hasSkills = !!(profile.skills && profile.skills.length > 0);
    const hasEducation = !!(profile.school || profile.education);
    const abilityReady = hasSkills && hasEducation;

    // 3. Opportunity (Goal): Career Goal
    const hasGoal = !!(profile.careerGoal && profile.careerGoal.length > 2);
    
    return {
        interest: interestReady,
        ability: abilityReady,
        goal: hasGoal,
        // Detailed flags for UI suggestions
        missingMbti: !hasMbti,
        missingSkills: !hasSkills,
        missingGoal: !hasGoal
    };
};

const calculateScore = (reqs: { interest: boolean, ability: boolean, goal: boolean }) => {
    let s = 10; // Base score
    if (reqs.interest) s += 30;
    if (reqs.ability) s += 30;
    if (reqs.goal) s += 30;
    return Math.min(s, 100);
};

// --- Component: Career Model Visualization (Tech HUD Style - ENLARGED) ---
const CareerModelView = ({ messages, profile }: { messages: ChatMessage[], profile: UserProfile }) => {
    const reqs = useMemo(() => checkRequirements(messages, profile), [messages, profile]);
    const score = calculateScore(reqs);

    // Visual Constants (Upscaled)
    const width = 340;  // Enlarged
    const height = 320; // Enlarged
    const center = { x: 170, y: 170 };
    const radius = 75;  // Enlarged radius
    
    // Triangle Vertices (Upscaled)
    const top = { x: 170, y: 90 }; // Interest
    const left = { x: 100, y: 210 }; // Ability
    const right = { x: 240, y: 210 }; // Opportunity

    // Fonts: Optimized Chinese Stack
    const svgFont = { fontFamily: '"PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", sans-serif' };

    return (
        <div className="h-full flex flex-col bg-slate-50 dark:bg-[#09090b] animate-in fade-in duration-500 overflow-y-auto relative">
            {/* Background Grid Effect */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05]" 
                 style={{ backgroundImage: `linear-gradient(#888 1px, transparent 1px), linear-gradient(90deg, #888 1px, transparent 1px)`, backgroundSize: '20px 20px' }}>
            </div>

            {/* Header */}
            <div className="p-6 pb-2 relative z-10">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2 uppercase tracking-widest font-mono">
                        <Aperture size={20} className="text-zinc-500" />
                        CCAI 职业定位罗盘
                    </h3>
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10">
                        <div className={`w-2 h-2 rounded-full ${score === 100 ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></div>
                        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 font-bold">{score === 100 ? '定位完成' : '扫描中...'}</span>
                    </div>
                </div>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 font-mono pl-7">
                    三维定位系统 // v3.1 MAX
                </p>
            </div>

            {/* The Model Diagram */}
            <div className="relative w-full aspect-square max-h-[360px] mx-auto flex items-center justify-center my-4 select-none z-10">
                 <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="drop-shadow-2xl" style={svgFont}>
                    <defs>
                        <filter id="glow-tech" x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur stdDeviation="3" result="blur" />
                            <feComposite in="SourceGraphic" in2="blur" operator="over" />
                        </filter>
                        <linearGradient id="grad-interest" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.05" />
                        </linearGradient>
                        <linearGradient id="grad-ability" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.05" />
                        </linearGradient>
                        <linearGradient id="grad-opp" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#10b981" stopOpacity="0.05" />
                        </linearGradient>
                    </defs>

                    {/* HUD Elements */}
                    <circle cx={center.x} cy={center.y} r="150" fill="none" stroke="currentColor" strokeOpacity="0.05" strokeWidth="1" className="text-zinc-500" strokeDasharray="4 4" />
                    <line x1={center.x} y1="20" x2={center.x} y2="300" stroke="currentColor" strokeOpacity="0.05" className="text-zinc-500" />
                    <line x1="20" y1={center.y} x2="300" y2={center.y} stroke="currentColor" strokeOpacity="0.05" className="text-zinc-500" />
                    
                    {/* Rotating Scanner Ring - Speed up if analyzing */}
                    <g className={`origin-center ${score < 100 ? 'animate-[spin_4s_linear_infinite]' : 'animate-[spin_20s_linear_infinite]'} opacity-10`}>
                         <circle cx={center.x} cy={center.y} r="140" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="20 40" className="text-zinc-500" />
                    </g>

                    {/* Connecting Triangle (System) */}
                    <path d={`M${top.x} ${top.y} L${left.x} ${left.y} L${right.x} ${right.y} Z`} fill="none" stroke="currentColor" strokeWidth="0.5" className="text-zinc-400 dark:text-zinc-600" />

                    {/* Vertices Labels - HUD Style */}
                    <g transform={`translate(${top.x}, ${top.y - 85})`}>
                         <text y="0" textAnchor="middle" className="text-[12px] font-mono font-bold fill-zinc-400 dark:fill-zinc-500 tracking-widest">核心_01</text>
                         <text y="14" textAnchor="middle" className="text-[14px] font-bold fill-zinc-700 dark:fill-zinc-200">一致性</text>
                    </g>
                     <g transform={`translate(${left.x - 65}, ${left.y + 15})`}>
                         <text y="0" textAnchor="middle" className="text-[12px] font-mono font-bold fill-zinc-400 dark:fill-zinc-500 tracking-widest">核心_02</text>
                         <text y="14" textAnchor="middle" className="text-[14px] font-bold fill-zinc-700 dark:fill-zinc-200">整合度</text>
                    </g>
                    <g transform={`translate(${right.x + 65}, ${right.y + 15})`}>
                         <text y="0" textAnchor="middle" className="text-[12px] font-mono font-bold fill-zinc-400 dark:fill-zinc-500 tracking-widest">核心_03</text>
                         <text y="14" textAnchor="middle" className="text-[14px] font-bold fill-zinc-700 dark:fill-zinc-200">匹配度</text>
                    </g>

                    {/* 1. Interest Circle (Top) - Inner Drive */}
                    <g className={`transition-all duration-700 ${reqs.interest ? 'opacity-100' : 'opacity-50 grayscale'}`}>
                        <circle cx={top.x} cy={top.y} r={radius} fill="url(#grad-interest)" className="" />
                        <circle cx={top.x} cy={top.y} r={radius} stroke="#f43f5e" strokeWidth={reqs.interest ? 2 : 1} fill="none" className="" />
                        
                        {/* Scanning Effect if missing */}
                        {!reqs.interest && <circle cx={top.x} cy={top.y} r={radius - 15} stroke="#f43f5e" strokeWidth="1" fill="none" strokeDasharray="3 6" className="animate-ping opacity-20" />}
                        {reqs.interest && <circle cx={top.x} cy={top.y} r={radius + 6} stroke="#f43f5e" strokeWidth="1" fill="none" strokeDasharray="6 3" className="animate-[spin_20s_linear_infinite]" />}
                        
                        <text x={top.x} y={top.y - 16} textAnchor="middle" className="text-[12px] font-mono fill-rose-500 font-bold tracking-wider">内驱力</text>
                        <text x={top.x} y={top.y + 6} textAnchor="middle" className="text-[14px] font-bold fill-zinc-800 dark:fill-white">兴趣/性格</text>
                        <text x={top.x} y={top.y + 20} textAnchor="middle" className="text-[10px] fill-zinc-500 dark:fill-zinc-400">{profile.mbti || "MBTI & Values"}</text>
                    </g>

                    {/* 2. Ability Circle (Left) - Competitiveness */}
                    <g className={`transition-all duration-700 ${reqs.ability ? 'opacity-100' : 'opacity-50 grayscale'}`}>
                        <circle cx={left.x} cy={left.y} r={radius} fill="url(#grad-ability)" className="" />
                        <circle cx={left.x} cy={left.y} r={radius} stroke="#0ea5e9" strokeWidth={reqs.ability ? 2 : 1} fill="none" className="" />
                        
                        {!reqs.ability && <circle cx={left.x} cy={left.y} r={radius - 15} stroke="#0ea5e9" strokeWidth="1" fill="none" strokeDasharray="3 6" className="animate-ping opacity-20" />}
                        {reqs.ability && <circle cx={left.x} cy={left.y} r={radius + 6} stroke="#0ea5e9" strokeWidth="1" fill="none" strokeDasharray="6 3" className="animate-[spin_15s_linear_infinite_reverse]" />}

                        <text x={left.x} y={left.y - 16} textAnchor="middle" className="text-[12px] font-mono fill-sky-500 font-bold tracking-wider">竞争力</text>
                        <text x={left.x} y={left.y + 6} textAnchor="middle" className="text-[14px] font-bold fill-zinc-800 dark:fill-white">能力/背景</text>
                        <text x={left.x} y={left.y + 20} textAnchor="middle" className="text-[10px] fill-zinc-500 dark:fill-zinc-400">{profile.education ? "Education & Skills" : "Skills Pending"}</text>
                    </g>

                    {/* 3. Opportunity Circle (Right) - Market */}
                    <g className={`transition-all duration-700 ${reqs.goal ? 'opacity-100' : 'opacity-50 grayscale'}`}>
                        <circle cx={right.x} cy={right.y} r={radius} fill="url(#grad-opp)" className="" />
                        <circle cx={right.x} cy={right.y} r={radius} stroke="#10b981" strokeWidth={reqs.goal ? 2 : 1} fill="none" className="" />
                        
                        {!reqs.goal && <circle cx={right.x} cy={right.y} r={radius - 15} stroke="#10b981" strokeWidth="1" fill="none" strokeDasharray="3 6" className="animate-ping opacity-20" />}
                        {reqs.goal && <circle cx={right.x} cy={right.y} r={radius + 6} stroke="#10b981" strokeWidth="1" fill="none" strokeDasharray="6 3" className="animate-[spin_25s_linear_infinite]" />}

                        <text x={right.x} y={right.y - 16} textAnchor="middle" className="text-[12px] font-mono fill-emerald-500 font-bold tracking-wider">宏观面</text>
                        <text x={right.x} y={right.y + 6} textAnchor="middle" className="text-[14px] font-bold fill-zinc-800 dark:fill-white">机会/目标</text>
                        <text x={right.x} y={right.y + 20} textAnchor="middle" className="text-[10px] fill-zinc-500 dark:fill-zinc-400">{profile.careerGoal ? "Goal Locked" : "Defining..."}</text>
                    </g>

                    {/* Center Sweet Spot - The Core */}
                    {score === 100 && (
                         <g className="animate-in zoom-in fade-in duration-700 delay-300">
                             {/* Glowing Core */}
                             <circle cx={center.x} cy={center.y + 10} r="32" className="fill-amber-500 opacity-20 animate-pulse" filter="url(#glow-tech)" />
                             <circle cx={center.x} cy={center.y + 10} r="32" stroke="#f59e0b" strokeWidth="2" fill="none" />
                             
                             {/* Crosshair */}
                             <line x1={center.x - 6} y1={center.y + 10} x2={center.x + 6} y2={center.y + 10} stroke="#f59e0b" strokeWidth="1.5" />
                             <line x1={center.x} y1={center.y + 4} x2={center.x} y2={center.y + 16} stroke="#f59e0b" strokeWidth="1.5" />

                             <text x={center.x} y={center.y + 50} textAnchor="middle" className="text-[10px] font-bold font-mono fill-amber-500 tracking-widest">已锁定</text>
                             <text x={center.x} y={center.y + 64} textAnchor="middle" className="text-[12px] font-bold fill-amber-600 dark:fill-amber-400">定位区</text>
                         </g>
                    )}
                 </svg>
            </div>

            {/* Progress Board - Tech Style (Enlarged) */}
            <div className="px-6 flex-1 z-10 pb-6">
                <div className="bg-white/50 dark:bg-black/40 rounded-xl border border-zinc-200 dark:border-white/10 p-6 backdrop-blur-sm shadow-sm">
                    <div className="flex justify-between items-end mb-5 border-b border-zinc-100 dark:border-white/5 pb-3">
                        <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest font-mono">数据完整度</span>
                        <span className={`text-2xl font-mono font-bold ${score >= 90 ? 'text-emerald-500' : 'text-zinc-900 dark:text-white'}`}>
                            {score}<span className="text-sm align-top opacity-50 ml-0.5">%</span>
                        </span>
                    </div>

                    <div className="space-y-3">
                         {/* Item 1: Interest */}
                         <div className={`group flex items-center gap-4 p-4 rounded-lg border transition-all ${reqs.interest ? 'bg-rose-50/50 dark:bg-rose-900/10 border-rose-200/50 dark:border-rose-900/30' : 'bg-transparent border-zinc-100 dark:border-white/5'}`}>
                             <div className={`w-2 h-2 rounded-full ${reqs.interest ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]' : 'bg-zinc-300 dark:bg-zinc-800'}`}></div>
                             <div className="flex-1 flex justify-between items-center">
                                 <div>
                                     <div className={`text-sm font-bold font-mono ${reqs.interest ? 'text-rose-600 dark:text-rose-400' : 'text-zinc-500'}`}>内驱力 (Interest)</div>
                                     <div className="text-xs text-zinc-400 mt-0.5">
                                         {profile.mbti ? `MBTI: ${profile.mbti}` : "需补充性格/MBTI"}
                                     </div>
                                 </div>
                                 {reqs.interest ? <CheckCircle2 size={20} className="text-rose-500" /> : <span className="text-xs text-zinc-400 animate-pulse font-mono">Scanning...</span>}
                             </div>
                         </div>

                         {/* Item 2: Ability */}
                         <div className={`group flex items-center gap-4 p-4 rounded-lg border transition-all ${reqs.ability ? 'bg-sky-50/50 dark:bg-sky-900/10 border-sky-200/50 dark:border-sky-900/30' : 'bg-transparent border-zinc-100 dark:border-white/5'}`}>
                             <div className={`w-2 h-2 rounded-full ${reqs.ability ? 'bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.5)]' : 'bg-zinc-300 dark:bg-zinc-800'}`}></div>
                             <div className="flex-1 flex justify-between items-center">
                                 <div>
                                     <div className={`text-sm font-bold font-mono ${reqs.ability ? 'text-sky-600 dark:text-sky-400' : 'text-zinc-500'}`}>竞争力 (Ability)</div>
                                     <div className="text-xs text-zinc-400 mt-0.5">
                                         {profile.skills?.length ? `已识别 ${profile.skills.length} 项技能` : "需补充学历/技能栈"}
                                     </div>
                                 </div>
                                 {reqs.ability ? <CheckCircle2 size={20} className="text-sky-500" /> : <span className="text-xs text-zinc-400 animate-pulse font-mono">Scanning...</span>}
                             </div>
                         </div>

                         {/* Item 3: Opportunity */}
                         <div className={`group flex items-center gap-4 p-4 rounded-lg border transition-all ${reqs.goal ? 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-200/50 dark:border-emerald-900/30' : 'bg-transparent border-zinc-100 dark:border-white/5'}`}>
                             <div className={`w-2 h-2 rounded-full ${reqs.goal ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-zinc-300 dark:bg-zinc-800'}`}></div>
                             <div className="flex-1 flex justify-between items-center">
                                 <div>
                                     <div className={`text-sm font-bold font-mono ${reqs.goal ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500'}`}>宏观面 (Goal)</div>
                                     <div className="text-xs text-zinc-400 mt-0.5">
                                         {profile.careerGoal ? "目标已明确" : "需补充职业目标/薪资"}
                                     </div>
                                 </div>
                                 {reqs.goal ? <CheckCircle2 size={20} className="text-emerald-500" /> : <span className="text-xs text-zinc-400 animate-pulse font-mono">Scanning...</span>}
                             </div>
                         </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Helper: Auto Layout Algorithm (Existing) ---
const calculateLayout = (rawNodes: MindMapNode[]) => {
  if (rawNodes.length === 0) return [];
  const cols = {
    current_role: [] as MindMapNode[],
    root: [] as MindMapNode[],
    action: [] as MindMapNode[],
    future_role: [] as MindMapNode[]
  };
  rawNodes.forEach(n => {
    if (cols[n.type]) cols[n.type].push(n);
    else cols.action.push(n); 
  });
  const layoutNodes: any[] = [];
  const colOrder = ['current_role', 'root', 'action', 'future_role'];
  colOrder.forEach((type, colIdx) => {
    const nodesInCol = cols[type as keyof typeof cols];
    const totalHeight = (nodesInCol.length - 1) * VERTICAL_GAP;
    const startY = -totalHeight / 2;
    nodesInCol.forEach((node, idx) => {
       const width = Math.max(140, node.label.length * CHAR_WIDTH + PADDING_X * 2);
       layoutNodes.push({
         ...node,
         x: (colIdx - 1.5) * COL_WIDTH, 
         y: startY + idx * VERTICAL_GAP,
         width,
         height: NODE_HEIGHT
       });
    });
  });
  return layoutNodes;
};

// --- Existing MindMapVisualizer ---
const MindMapVisualizer = ({ data }: { data: MindMapData }) => {
  const [scale, setScale] = useState(0.85);
  const [offset, setOffset] = useState({ x: 400, y: 300 });
  const [isDragging, setIsDragging] = useState(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);
  const layoutNodes = useMemo(() => calculateLayout(data.nodes), [data.nodes]);

  useEffect(() => {
    if (layoutNodes.length > 0 && svgRef.current) {
        setOffset({ x: svgRef.current.clientWidth / 2, y: svgRef.current.clientHeight / 2 });
    }
  }, [layoutNodes.length]);

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    lastPos.current = { x: clientX, y: clientY };
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const dx = clientX - lastPos.current.x;
    const dy = clientY - lastPos.current.y;
    setOffset(p => ({ x: p.x + dx, y: p.y + dy }));
    lastPos.current = { x: clientX, y: clientY };
  };

  // Fonts for MindMap: Consistent with HUD
  const svgFont = { fontFamily: '"PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", sans-serif' };

  return (
    <div className="w-full h-full relative overflow-hidden bg-slate-50 dark:bg-[#0c0c0e] select-none group transition-colors duration-300 touch-none">
       <div className="absolute inset-0 pointer-events-none text-zinc-300 dark:text-zinc-800 opacity-60 dark:opacity-20" 
            style={{ 
                backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)', 
                backgroundSize: '30px 30px',
                transform: `translate(${offset.x%30}px, ${offset.y%30}px)` 
            }}>
       </div>

       <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => setScale(s => Math.min(s * 1.2, 2))} className="p-2 bg-white dark:bg-black border border-zinc-200 dark:border-white/10 rounded-lg text-zinc-600 dark:text-white hover:bg-zinc-100 dark:hover:bg-white/10 shadow-sm"><ZoomIn size={16}/></button>
          <button onClick={() => setScale(s => Math.max(s / 1.2, 0.4))} className="p-2 bg-white dark:bg-black border border-zinc-200 dark:border-white/10 rounded-lg text-zinc-600 dark:text-white hover:bg-zinc-100 dark:hover:bg-white/10 shadow-sm"><ZoomOut size={16}/></button>
          <button onClick={() => setOffset({ x: svgRef.current?.clientWidth!/2, y: svgRef.current?.clientHeight!/2 })} className="p-2 bg-white dark:bg-black border border-zinc-200 dark:border-white/10 rounded-lg text-zinc-600 dark:text-white hover:bg-zinc-100 dark:hover:bg-white/10 shadow-sm"><RotateCcw size={16}/></button>
       </div>

       {layoutNodes.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600 gap-4 h-full">
             <div className="w-12 h-12 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-full flex items-center justify-center animate-[spin_10s_linear_infinite]">
                 <MapPin size={20} className="text-zinc-400 dark:text-zinc-500" />
             </div>
             <span className="text-xs font-mono uppercase tracking-widest">Waiting for plan generation...</span>
          </div>
       ) : (
          <svg 
            ref={svgRef} 
            className="w-full h-full cursor-grab active:cursor-grabbing"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={() => setIsDragging(false)}
            onMouseLeave={() => setIsDragging(false)}
            onTouchStart={handleMouseDown}
            onTouchMove={handleMouseMove}
            onTouchEnd={() => setIsDragging(false)}
            onWheel={(e) => { e.preventDefault(); setScale(s => e.deltaY < 0 ? Math.min(s*1.1, 2) : Math.max(s/1.1, 0.4)); }}
            style={svgFont} // Apply font
          >
             <g transform={`translate(${offset.x}, ${offset.y}) scale(${scale})`} style={{ transition: isDragging ? 'none' : 'transform 0.1s' }}>
                {data.edges.map(edge => {
                   const src = layoutNodes.find(n => n.id === edge.source);
                   const tgt = layoutNodes.find(n => n.id === edge.target);
                   if (!src || !tgt) return null;
                   
                   const sx = src.x + src.width/2; const sy = src.y;
                   const tx = tgt.x - tgt.width/2; const ty = tgt.y;
                   const c = Math.abs(tx-sx) * 0.6;
                   const d = `M ${sx} ${sy} C ${sx+c} ${sy}, ${tx-c} ${ty}, ${tx} ${ty}`;

                   return (
                     <g key={edge.id}>
                       <path d={d} strokeWidth="1" fill="none" className="stroke-zinc-300 dark:stroke-zinc-600" />
                       {edge.label && (
                         <g>
                           <rect x={(sx+tx)/2 - (edge.label.length*6+4)} y={(sy+ty)/2 - 10} width={edge.label.length*12+8} height="20" rx="4" 
                                 className="fill-white dark:fill-black stroke-zinc-300 dark:stroke-zinc-700" />
                           <text x={(sx+tx)/2} y={(sy+ty)/2 + 4} textAnchor="middle" className="fill-zinc-500 dark:fill-zinc-400 font-sans" fontSize="10">{edge.label}</text>
                         </g>
                       )}
                     </g>
                   );
                })}
                
                {layoutNodes.map(node => {
                    const typeColor = TYPE_COLORS[node.type as keyof typeof TYPE_COLORS] || TYPE_COLORS.root;
                    return (
                        <g key={node.id} className="hover:scale-105 transition-transform duration-200 cursor-pointer text-zinc-900 dark:text-white">
                            <rect 
                                x={node.x - node.width/2} 
                                y={node.y - node.height/2} 
                                width={node.width} 
                                height={node.height} 
                                rx={4} 
                                className="fill-white dark:fill-black transition-colors"
                                stroke={typeColor} 
                                strokeWidth="1.5"
                            />
                            <text 
                                x={node.x} 
                                y={node.y + 5} 
                                textAnchor="middle" 
                                className="text-[14px] font-sans font-medium fill-zinc-800 dark:fill-zinc-200 pointer-events-none"
                            >{node.label}</text>
                        </g>
                    );
                })}
             </g>
          </svg>
       )}
    </div>
  );
};

// --- Main Page Component ---
const CareerChatPage: React.FC<{ showPromptHelper?: boolean, profileVersion?: number }> = ({ showPromptHelper, profileVersion }) => {
  const [careerGoal, setCareerGoal] = useState(() => loadAgentState(AgentId.CAREER_PLANNER)?.careerGoal || "");
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = loadAgentState(AgentId.CAREER_PLANNER);
    return saved?.messages || [{
      id: 'welcome', role: 'assistant', agentId: AgentId.CAREER_PLANNER, timestamp: Date.now(),
      content: "以终为始，你要去的地方决定了前进的方向。如果你有清晰的职业目标，请告诉我。如果你对未来还有点模糊，我来陪你一起探索吧。",
      suggestions: ["测测我的MBTI", "评估我的技能", "设定职业目标"]
    }];
  });

  const [mindMapData, setMindMapData] = useState<MindMapData>(() => {
    const saved = loadAgentState(AgentId.CAREER_PLANNER);
    return saved?.mindMapData || { nodes: [], edges: [] };
  });

  const [suggestions, setSuggestions] = useState<string[]>(() => {
      const saved = loadAgentState(AgentId.CAREER_PLANNER);
      return saved?.suggestions || ["测测我的MBTI", "评估我的技能", "设定职业目标"];
  });

  const [profileData, setProfileData] = useState<UserProfile>({});
  const [isTyping, setIsTyping] = useState(false);
  
  // --- View Control ---
  const [viewMode, setViewMode] = useState<'model' | 'map'>('model');
  const [mobileTab, setMobileTab] = useState('chat'); // 'chat' | 'info' | 'path'

  useEffect(() => {
     const updateSuggestions = async () => {
         const profile = await getUserProfile();
         if (profile) {
             setProfileData(profile); // Save profile to local state for score calc
             if (profile.careerGoal && !careerGoal) {
                 setCareerGoal(profile.careerGoal);
             }
             const isWelcomeState = messages.length === 1 && messages[0].id === 'welcome';
             if (!isWelcomeState) {
                 // Dynamic suggestions based on missing data
                 const reqs = checkRequirements(messages, profile);
                 let dynamicSugs = [];
                 if (reqs.missingMbti) dynamicSugs.push("测测我的 MBTI");
                 if (reqs.missingSkills) dynamicSugs.push("评估我的技术竞争力");
                 if (reqs.missingGoal) dynamicSugs.push("分析行业红利赛道");
                 
                 // Fallback if full
                 if (dynamicSugs.length === 0) dynamicSugs = ["生成我的职业地图", "未来5年规划", "35岁危机推演"];
                 
                 setSuggestions(dynamicSugs);
             }
         }
     };
     updateSuggestions();
  }, [profileVersion]);

  useEffect(() => {
    saveAgentState(AgentId.CAREER_PLANNER, { messages, mindMapData, suggestions, careerGoal });
  }, [messages, mindMapData, suggestions, careerGoal]);

  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: text, timestamp: Date.now() };
    const newMessages = [...messages, userMsg];
    
    // Add temporary AI placeholder message for streaming
    const aiMsgId = (Date.now() + 1).toString();
    const aiPlaceholder: ChatMessage = { 
        id: aiMsgId, 
        role: 'assistant', 
        content: "", 
        agentId: AgentId.CAREER_PLANNER, 
        timestamp: Date.now() 
    };
    
    setMessages([...newMessages, aiPlaceholder]);
    setIsTyping(true);

    try {
      // Use Streaming Version
      const response = await sendMessageToBackend(newMessages, AgentId.CAREER_PLANNER, null, (partialText) => {
          // Update the last message (AI placeholder) with partial text
          setMessages(prev => {
              const updated = [...prev];
              const lastIdx = updated.length - 1;
              if (updated[lastIdx].id === aiMsgId) {
                  updated[lastIdx] = { ...updated[lastIdx], content: partialText };
              }
              return updated;
          });
      });

      // After stream completes, handle Data Updates (XML parsing happens inside sendMessageToBackend logic, but we need to update local state if present)
      const dataMatch = response.reply.match(/<data_mindmap>([\s\S]*?)<\/data_mindmap>/);

      if (dataMatch && dataMatch[1]) {
         try {
           setMindMapData(JSON.parse(dataMatch[1]));
         } catch (e) { console.error("Mindmap Parse Error", e); }
      }
      
      // Final update to ensure suggestions are attached and text is clean
      setMessages(prev => {
          const updated = [...prev];
          const lastIdx = updated.length - 1;
          if (updated[lastIdx].id === aiMsgId) {
             updated[lastIdx] = { 
                 ...updated[lastIdx], 
                 content: response.reply, // Use the final parsed clean reply
                 suggestions: response.suggestions 
             };
          }
          return updated;
      });
      
    } finally { setIsTyping(false); }
  };

  // Custom Mobile Content Renderer
  const renderMobileContent = (tabId: string) => {
      if (tabId === 'info') {
          return (
              <div className="flex flex-col h-full bg-slate-50 dark:bg-[#09090b] overflow-hidden">
                  <div className="flex-1 overflow-y-auto">
                      <div className="p-4">
                          <CareerGoalCard goal={careerGoal} setGoal={setCareerGoal} />
                      </div>
                      <div className="h-[400px]">
                          <CareerModelView messages={messages} profile={profileData} />
                      </div>
                  </div>
              </div>
          );
      }
      if (tabId === 'path') {
          return (
              <div className="w-full h-full bg-slate-50 dark:bg-[#09090b]">
                  <MindMapVisualizer data={mindMapData} />
              </div>
          );
      }
      return null;
  };

  // Desktop Right Panel
  const RightPanel = () => (
      <div className="h-full flex flex-col border-l border-zinc-200 dark:border-white/5 bg-slate-50 dark:bg-[#09090b]">
          {/* Top Toolbar */}
          <div className="h-14 border-b border-zinc-200 dark:border-white/5 flex items-center justify-end px-4 shrink-0 bg-white/50 dark:bg-black/20 backdrop-blur-sm z-20">
             <div className="flex gap-1 bg-zinc-100 dark:bg-zinc-800/50 p-1 rounded-lg border border-zinc-200 dark:border-white/5">
                <button 
                    onClick={() => setViewMode('model')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-all text-xs font-medium ${viewMode === 'model' ? 'bg-white dark:bg-black text-black dark:text-white shadow-sm' : 'text-zinc-500 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'}`}
                >
                    <Aperture size={14} />
                    <span>定位</span>
                </button>
                <button 
                    onClick={() => setViewMode('map')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-all text-xs font-medium ${viewMode === 'map' ? 'bg-white dark:bg-black text-black dark:text-white shadow-sm' : 'text-zinc-500 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'}`}
                >
                    <Layout size={14} />
                    <span>规划</span>
                </button>
             </div>
          </div>

          <div className="flex-1 overflow-hidden relative">
              {viewMode === 'model' && <CareerModelView messages={messages} profile={profileData} />}
              {viewMode === 'map' && <MindMapVisualizer data={mindMapData} />}
          </div>
      </div>
  );

  return (
    <div className="relative h-full">
        <ChatPanel 
            messages={messages} activeAgentId={AgentId.CAREER_PLANNER} onSwitchAgent={() => {}} onSendMessage={handleSendMessage}
            isTyping={isTyping} suggestions={suggestions} placeholder="输入你的背景、兴趣与野心..." showPromptHelper={showPromptHelper}
            leftTopContent={<CareerGoalCard goal={careerGoal} setGoal={setCareerGoal} />}
            rightContent={<RightPanel />}
            profileVersion={profileVersion}
            
            // Mobile Specific Props
            mobileTabs={[
                { id: 'chat', label: '对话', icon: MessageSquare },
                { id: 'info', label: '信息', icon: Info },
                { id: 'path', label: '路径', icon: Map }
            ]}
            activeMobileTab={mobileTab}
            onMobileTabChange={setMobileTab}
            renderMobileContent={renderMobileContent}
        />
    </div>
  );
};

export default CareerChatPage;
