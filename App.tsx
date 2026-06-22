import { LucideIcon } from 'lucide-react';
import React, { useState, useEffect, useRef, memo, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, Briefcase, Coffee, Settings, User, Zap, Moon, Sun, X, Menu, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { UserProfileModal } from './components/UserProfileModal';
import { AuthModal } from './components/AuthModal';
import { Logo } from './components/Logo';
import { getUserProfile } from './services/llmService';
import { AuthUser, getCurrentUser, logout } from './services/authService';
import { I18nProvider } from './i18n';

// --- Components ---

const CareerPlanningPage = React.lazy(() => import('./components/career/CareerPlanningPage'));
const CareerChatPage = React.lazy(() => import('./pages/CareerChatPage'));
const JobsPage = React.lazy(() => import('./pages/JobsPage'));
const TreeholePage = React.lazy(() => import('./pages/TreeholePage'));
const AdminPage = React.lazy(() => import('./pages/AdminPage'));
const ResumeEntryPage = React.lazy(() => import('./pages/ResumeEntryPage'));
const ResumeAnalyticsPage = React.lazy(() => import('./pages/ResumeAnalyticsPage'));
const ResumeGeneratePage = React.lazy(() => import('./pages/ResumeGeneratePage'));
const ResumeOptimizePage = React.lazy(() => import('./pages/ResumeOptimizePage'));
const ResumeDiagnosePage = React.lazy(() => import('./pages/ResumeDiagnosePage'));

const RouteLoading = () => (
  <div className="flex h-full items-center justify-center text-sm text-zinc-500 dark:text-zinc-400">
    加载中...
  </div>
);

const withSuspense = (element: React.ReactNode) => (
  <React.Suspense fallback={<RouteLoading />}>
    {element}
  </React.Suspense>
);

const NAV_ITEMS: Array<{ to: string; label: string; shortLabel: string; icon: LucideIcon }> = [
  { to: '/', label: '职业规划', shortLabel: '规划', icon: LayoutDashboard },
  { to: '/career-chat', label: '职业对话', shortLabel: '对话', icon: Zap },
  { to: '/resume', label: '简历工坊', shortLabel: '简历', icon: FileText },
  { to: '/jobs', label: '机会矩阵', shortLabel: '机会', icon: Briefcase },
  { to: '/treehole', label: '树洞时刻', shortLabel: '树洞', icon: Coffee },
];
const ADMIN_NAV_ITEM = { to: '/admin', label: '管理后台', shortLabel: '后台', icon: ShieldCheck };

const SidebarItem = memo(({ to, label, icon: Icon }: { to: string, label: string, icon: LucideIcon }) => {
  const location = useLocation();
  const isActive = location.pathname === to || (to === '/' && location.pathname === '/career');
  
  return (
    <Link 
      to={to} 
      className={`
        group flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 mb-1
        ${isActive 
          ? 'bg-black text-white shadow-lg dark:bg-white dark:text-black' 
          : 'text-zinc-500 hover:bg-zinc-200/50 hover:text-black dark:text-neutral-400 dark:hover:text-white dark:hover:bg-white/5'
        }
      `}
    >
      <Icon size={20} strokeWidth={isActive ? 2.5 : 2} className={isActive ? "text-current" : "group-hover:text-current"} />
      <span className="text-[15px] tracking-wide">{label}</span>
    </Link>
  );
});

const MobileHeader = memo(({
  onOpenProfile,
  onOpenSettings,
  onOpenAuth,
  authUser,
  onLogout,
}: {
  onOpenProfile: () => void,
  onOpenSettings: () => void,
  onOpenAuth: () => void,
  authUser: AuthUser | null,
  onLogout: () => void,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const handleOpenProfile = useCallback(() => {
    onOpenProfile();
    setIsMenuOpen(false);
  }, [onOpenProfile]);
  
  const handleOpenSettings = useCallback(() => {
    onOpenSettings();
    setIsMenuOpen(false);
  }, [onOpenSettings]);

  return (
    <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white/95 dark:bg-black/95 backdrop-blur-xl border-b border-zinc-100 dark:border-white/5 flex items-center justify-center px-4 z-50 transition-colors">
       
       {/* Center: Logo & Title */}
       <div className="flex items-center gap-2">
           <Logo className="w-6 h-6 text-black dark:text-white" />
           <span className="font-semibold tracking-tight text-black dark:text-white text-base font-sans">职言</span>
       </div>

       {/* Right: Menu Trigger */}
       <div className="absolute right-4" ref={menuRef}>
           <button 
             onClick={() => setIsMenuOpen(!isMenuOpen)} 
             className={`p-2 rounded-lg transition-colors ${isMenuOpen ? 'bg-zinc-100 dark:bg-zinc-800 text-black dark:text-white' : 'text-zinc-600 dark:text-zinc-300'}`}
           >
              <Menu size={20} />
           </button>

           {/* Dropdown Menu */}
           {isMenuOpen && (
             <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-white/10 rounded-xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right flex flex-col p-1.5">
                 {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-lg transition-colors text-left"
                  >
                    <Icon size={16} />
                    <span>{label}</span>
                  </Link>
                 ))}
                 <Link
                    to={ADMIN_NAV_ITEM.to}
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-lg transition-colors text-left"
                  >
                    <ADMIN_NAV_ITEM.icon size={16} />
                    <span>{ADMIN_NAV_ITEM.label}</span>
                  </Link>
                  <div className="h-px bg-zinc-100 dark:bg-white/5 my-1"></div>
                {authUser ? (
                  <button
                    onClick={() => { onLogout(); setIsMenuOpen(false); }}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-lg transition-colors text-left"
                  >
                    <LogOut size={16} />
                    <span>退出登录</span>
                  </button>
                ) : (
                  <button
                    onClick={() => { onOpenAuth(); setIsMenuOpen(false); }}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-lg transition-colors text-left"
                  >
                    <LogIn size={16} />
                    <span>登录 / 注册</span>
                  </button>
                )}
                <div className="h-px bg-zinc-100 dark:bg-white/5 my-1"></div>
                 <button 
                    onClick={handleOpenProfile}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-lg transition-colors text-left"
                >
                    <User size={16} />
                    <span>我的档案</span>
                </button>
                <div className="h-px bg-zinc-100 dark:bg-white/5 my-1"></div>
                <button 
                   onClick={() => { onOpenSettings(); setIsMenuOpen(false); }}
                   className="flex items-center gap-3 px-3 py-2.5 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-lg transition-colors text-left"
                >
                    <Settings size={16} />
                    <span>系统设置</span>
                </button>
             </div>
            )}
        </div>
     </div>
  );
});

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: string;
  setTheme: (theme: string) => void;
  showPromptHelper: boolean;
  setShowPromptHelper: (show: boolean) => void;
}

const SettingsModal = memo(({ 
  isOpen, onClose, 
  theme, setTheme, 
  showPromptHelper, setShowPromptHelper 
}: SettingsModalProps) => {
  if (!isOpen) return null;

  return (
    <>
        {/* Invisible Backdrop for click-outside */}
        <div className="fixed inset-0 z-[60]" onClick={onClose}></div>

        {/* Popout Window (Desktop: Bottom Left, Mobile: Top Right - Adjusted for new layout) */}
        <div className="fixed bottom-20 left-4 md:left-72 md:bottom-20 md:top-auto top-16 right-4 z-[70] w-[60vw] md:w-72 bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-white/10 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-black/50 overflow-hidden animate-in zoom-in-95 fade-in duration-200 origin-top-right md:origin-bottom-left">
            <div className="px-4 py-3 border-b border-zinc-100 dark:border-white/5 flex items-center justify-between bg-zinc-50/50 dark:bg-white/5">
                <span className="font-bold text-zinc-900 dark:text-white text-xs tracking-wider uppercase flex items-center gap-2">
                    <Settings size={14} /> Preferences
                </span>
                <button onClick={onClose} className="text-zinc-400 hover:text-black dark:text-neutral-500 dark:hover:text-white transition-colors">
                    <X size={14}/>
                </button>
            </div>
            
            <div className="p-2 space-y-1">
                {/* Theme Item */}
                <button 
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    className="w-full flex items-center justify-between p-2.5 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-xl transition-colors group"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 dark:text-zinc-400 group-hover:text-black dark:group-hover:text-white transition-colors">
                            {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
                        </div>
                        <div className="text-left">
                            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-200">界面外观</div>
                            <div className="text-[10px] text-zinc-500 dark:text-zinc-500">{theme === 'dark' ? '深色模式' : '浅色模式'}</div>
                        </div>
                    </div>
                    {/* Toggle Switch Visual */}
                    <div className={`w-9 h-5 rounded-full relative transition-colors border border-transparent ${theme === 'dark' ? 'bg-zinc-800 dark:bg-white' : 'bg-zinc-200'}`}>
                        <div className={`absolute top-0.5 w-3.5 h-3.5 rounded-full transition-all duration-200 shadow-sm ${theme === 'dark' ? 'bg-white dark:bg-black left-[18px]' : 'bg-white left-0.5'}`}></div>
                    </div>
                </button>

                {/* Prompt Helper Item */}
                <button 
                    onClick={() => setShowPromptHelper(!showPromptHelper)}
                    className="w-full flex items-center justify-between p-2.5 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-xl transition-colors group"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 dark:text-zinc-400 group-hover:text-black dark:group-hover:text-white transition-colors">
                            <Zap size={16} />
                        </div>
                        <div className="text-left">
                            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-200">提示词助手</div>
                            <div className="text-[10px] text-zinc-500 dark:text-zinc-500">{showPromptHelper ? '已开启' : '已关闭'}</div>
                        </div>
                    </div>
                    <div className={`w-9 h-5 rounded-full relative transition-colors ${showPromptHelper ? 'bg-emerald-500' : 'bg-zinc-200 dark:bg-zinc-700'}`}>
                        <div className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white shadow-sm transition-all duration-200 ${showPromptHelper ? 'left-[18px]' : 'left-0.5'}`}></div>
                    </div>
                </button>
            </div>
            
            <div className="bg-zinc-50 dark:bg-white/5 p-2 text-center border-t border-zinc-100 dark:border-white/5">
                <span className="text-[9px] text-zinc-400 dark:text-zinc-600 font-mono">CCAI v1.0.0 (Alpha)</span>
            </div>
        </div>
    </>
  );
});

const MobileBottomNav = memo(() => {
  const location = useLocation();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] pt-1.5 backdrop-blur-xl dark:border-white/10 dark:bg-black/95">
      <div className="grid grid-cols-5">
        {NAV_ITEMS.map(({ to, shortLabel, icon: Icon }) => {
          const isActive = location.pathname === to || (to === '/' && location.pathname === '/career');

          return (
            <Link
              key={to}
              to={to}
              className={`flex min-w-0 flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-[10px] transition-colors ${
                isActive
                  ? 'text-black dark:text-white'
                  : 'text-zinc-500 dark:text-zinc-500'
              }`}
            >
              <Icon size={18} strokeWidth={isActive ? 2.5 : 1.8} />
              <span className="truncate">{shortLabel}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
});


const App: React.FC = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileRequired, setIsProfileRequired] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  // Default to false as requested
  const [showPromptHelper, setShowPromptHelper] = useState(false);
  const [profileVersion, setProfileVersion] = useState(0);
  
  // Theme State
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  // Apply Theme
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
        root.classList.add('dark');
        root.classList.remove('light');
    } else {
        root.classList.remove('dark');
        root.classList.add('light');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Init Profile Check
  useEffect(() => {
     const checkProfile = async () => {
        try {
            const user = await getCurrentUser();
            setAuthUser(user);
            const profile = await getUserProfile();
            const isAdminRoute = window.location.pathname === '/admin';
            if (!isAdminRoute && (!profile || !profile.name)) {
                setIsProfileRequired(true);
                setIsProfileOpen(true);
            }
        } catch (e) { console.warn("Failed to check profile", e); }
     };
     checkProfile();
  }, []);

  const handleCloseProfile = () => {
      setIsProfileOpen(false);
      setIsProfileRequired(false);
      setProfileVersion(v => v + 1); // Trigger update in pages
  };

  const handleAuthenticated = (user: AuthUser) => {
      setAuthUser(user);
      setIsAuthOpen(false);
      setProfileVersion(v => v + 1);
  };

  const handleLogout = async () => {
      await logout();
      setAuthUser(null);
      setProfileVersion(v => v + 1);
  };

  return (
    <I18nProvider>
      <Router>
        <div className="flex h-screen w-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-neutral-200 overflow-hidden font-sans transition-colors duration-300">
          
          {/* Left Sidebar (Desktop Only) */}
          <aside className="hidden md:flex flex-col w-64 h-full border-r border-zinc-200 dark:border-white/5 bg-white dark:bg-black z-50 shrink-0 p-5 transition-colors duration-300 relative">
            {/* Logo */}
            <div className="mb-10 pl-2 pt-2">
              <Link to="/" className="flex items-center gap-3 group w-fit">
                <Logo className="w-8 h-8 text-black dark:text-white" />
                <span className="font-bold tracking-tight text-zinc-900 dark:text-white text-xl">职言</span>
              </Link>
            </div>

            {/* Navigation */}
             <nav className="flex-1 flex flex-col gap-1">
                <div className="text-[11px] font-bold text-zinc-400 dark:text-neutral-600 uppercase tracking-widest px-3 mb-2 font-mono">Tools</div>
               {NAV_ITEMS.map(({ to, label, icon }) => (
                 <SidebarItem key={to} to={to} label={label} icon={icon} />
               ))}
               <SidebarItem to={ADMIN_NAV_ITEM.to} label={ADMIN_NAV_ITEM.label} icon={ADMIN_NAV_ITEM.icon} />
            </nav>

            {/* Bottom Actions */}
            <div className="mt-auto pt-6 border-t border-zinc-100 dark:border-white/5 flex flex-col gap-2">
               <button 
                  onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-left w-full group ${isSettingsOpen ? 'bg-zinc-100 dark:bg-white/10 text-black dark:text-white' : 'text-zinc-500 hover:text-black hover:bg-zinc-100 dark:text-neutral-400 dark:hover:text-white dark:hover:bg-white/5'}`}
               >
                  <Settings size={20} className={`transition-transform duration-500 ${isSettingsOpen ? 'rotate-90' : 'group-hover:rotate-90'}`} />
                  <span className="text-[14px]">设置</span>
               </button>
               
               {authUser ? (
                <>
                  <button onClick={() => setIsProfileOpen(true)} className="mt-2 flex w-full items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-100 p-2 text-left transition-all hover:bg-zinc-200 dark:border-white/5 dark:bg-white/5 dark:hover:border-white/20 dark:hover:bg-white/10 group">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-emerald-500 to-cyan-500 text-xs font-bold text-white shadow-inner transition-transform group-hover:scale-105">ME</div>
                    <div className="flex min-w-0 flex-col items-start">
                      <span className="w-full truncate text-[14px] font-medium text-zinc-800 group-hover:text-black dark:text-neutral-200 dark:group-hover:text-white">我的档案</span>
                      <span className="w-full truncate text-[11px] text-zinc-500 dark:text-neutral-500">Free Plan</span>
                    </div>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-zinc-100 px-3 py-2 text-xs text-zinc-600 transition-colors hover:bg-zinc-200 hover:text-zinc-950 dark:border-white/5 dark:bg-white/5 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <LogOut size={14} />
                    退出登录
                  </button>
                </>
               ) : (
                <button
                  onClick={() => setIsAuthOpen(true)}
                  className="mt-2 flex w-full items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-100 p-2 text-left transition-all hover:bg-zinc-200 dark:border-white/5 dark:bg-white/5 dark:hover:border-white/20 dark:hover:bg-white/10 group"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-emerald-500 to-cyan-500 text-white shadow-inner transition-transform group-hover:scale-105">
                    <LogIn size={16} />
                  </div>
                  <div className="flex min-w-0 flex-col items-start">
                    <span className="w-full truncate text-[14px] font-medium text-zinc-800 group-hover:text-black dark:text-neutral-200 dark:group-hover:text-white">登录 / 注册</span>
                    <span className="w-full truncate text-[11px] text-zinc-500 dark:text-neutral-500">保存个人档案</span>
                  </div>
                </button>
               )}
            </div>
          </aside>

          {/* Right Content */}
          <div className="flex-1 flex flex-col h-full relative min-w-0">
             <MobileHeader
                onOpenProfile={() => setIsProfileOpen(true)}
                onOpenSettings={() => setIsSettingsOpen(!isSettingsOpen)}
                onOpenAuth={() => setIsAuthOpen(true)}
                authUser={authUser}
                onLogout={handleLogout}
             />
             <main className="flex-1 relative overflow-hidden pb-16 pt-14 md:pb-0 md:pt-0 bg-white dark:bg-[#09090b] transition-colors duration-300">
                 <Routes>
                    <Route path="/" element={withSuspense(<CareerPlanningPage />)} />
                    <Route path="/career" element={withSuspense(<CareerPlanningPage />)} />
                    <Route path="/career-chat" element={withSuspense(<CareerChatPage showPromptHelper={showPromptHelper} profileVersion={profileVersion} />)} />
                   <Route path="/resume" element={withSuspense(<ResumeEntryPage />)} />
                  <Route path="/resume/analytics" element={withSuspense(<ResumeAnalyticsPage />)} />
                  <Route path="/resume/generate" element={withSuspense(<ResumeGeneratePage />)} />
                  <Route path="/resume/optimize" element={withSuspense(<ResumeOptimizePage />)} />
                  <Route path="/resume/diagnose" element={withSuspense(<ResumeDiagnosePage />)} />
                  <Route path="/jobs" element={withSuspense(<JobsPage showPromptHelper={showPromptHelper} profileVersion={profileVersion} />)} />
                  <Route path="/treehole" element={withSuspense(<TreeholePage showPromptHelper={showPromptHelper} profileVersion={profileVersion} />)} />
                  <Route path="/admin" element={withSuspense(<AdminPage authUser={authUser} onOpenAuth={() => setIsAuthOpen(true)} />)} />
                </Routes>
             </main>
             <MobileBottomNav />
          </div>
          
          {/* Modals */}
          <UserProfileModal 
              isOpen={isProfileOpen} 
              onClose={handleCloseProfile} 
              isForceRequired={isProfileRequired}
          />
          <AuthModal
              isOpen={isAuthOpen}
              onClose={() => setIsAuthOpen(false)}
              onAuthenticated={handleAuthenticated}
          />
          <SettingsModal 
              isOpen={isSettingsOpen}
              onClose={() => setIsSettingsOpen(false)}
              theme={theme} setTheme={setTheme}
              showPromptHelper={showPromptHelper} setShowPromptHelper={setShowPromptHelper}
          />
        </div>
      </Router>
    </I18nProvider>
  );
};

export default App;
