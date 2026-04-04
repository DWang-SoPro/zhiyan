
import React, { useState } from 'react';
import { X, Save, User, BookOpen, Target, Calendar, School, Sparkles, SkipForward } from 'lucide-react';
import { UserProfile } from '../types';
import { saveUserProfile } from '../services/llmService';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  isForceRequired?: boolean; 
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ isOpen, onClose, isForceRequired = false }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<UserProfile>({
    name: '',
    gender: '',
    birthDate: '',
    education: '',
    school: '',
    major: '',
    mbti: '',
    careerGoal: ''
  });

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name && isForceRequired) return; 
    
    setLoading(true);
    await saveUserProfile(formData);
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 dark:bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-[95vw] md:max-w-lg bg-white dark:bg-[#0f0f0f] border border-zinc-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden relative transition-colors flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/50 shrink-0">
          <div className="flex items-center gap-2">
              {isForceRequired && <Sparkles size={14} className="text-emerald-500 animate-pulse" />}
              <h2 className="text-base font-bold text-zinc-900 dark:text-white tracking-wide">
                  {isForceRequired ? "欢迎来到职言" : "档案设置"}
              </h2>
          </div>
          {!isForceRequired && (
            <button onClick={onClose} className="text-zinc-400 hover:text-black dark:text-neutral-500 dark:hover:text-white transition-colors">
              <X size={18} />
            </button>
          )}
        </div>
        
        {/* Scrollable Form Content */}
        <div className="overflow-y-auto p-4 flex-1">
            {isForceRequired && (
                <div className="mb-4 text-xs text-zinc-500 dark:text-neutral-400 leading-snug">
                    为了提供精准建议，请完善基础档案。
                </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-3">
            
            {/* Row 1: Name & MBTI (Compact Side-by-Side) */}
            <div className="flex gap-3">
                <div className="flex-[1.4] space-y-1">
                    <label className="text-[10px] text-zinc-500 dark:text-neutral-500 font-medium ml-1">姓名 <span className="text-red-500">*</span></label>
                    <div className="relative">
                        <User size={14} className="absolute left-2.5 top-2.5 text-zinc-400 dark:text-neutral-600" />
                        <input 
                        name="name" 
                        value={formData.name || ''} 
                        onChange={handleChange}
                        className="w-full bg-zinc-50 dark:bg-neutral-900/50 border border-zinc-200 dark:border-neutral-800 rounded-lg py-2 pl-8 pr-2 text-sm text-zinc-900 dark:text-white focus:border-zinc-400 dark:focus:border-neutral-600 focus:outline-none transition-all placeholder-zinc-400"
                        placeholder="称呼"
                        required
                        />
                    </div>
                </div>
                <div className="flex-1 space-y-1">
                    <label className="text-[10px] text-zinc-500 dark:text-neutral-500 font-medium ml-1">MBTI</label>
                    <input 
                        name="mbti"
                        value={formData.mbti || ''}
                        onChange={handleChange}
                        className="w-full bg-zinc-50 dark:bg-neutral-900/50 border border-zinc-200 dark:border-neutral-800 rounded-lg py-2 px-3 text-sm text-zinc-900 dark:text-white focus:border-zinc-400 dark:focus:border-neutral-600 focus:outline-none transition-all uppercase placeholder-zinc-400 text-center"
                        placeholder="如 INTJ"
                        maxLength={4}
                    />
                </div>
            </div>

            {/* Row 2: Education & BirthDate (Side-by-Side) */}
            <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                    <label className="text-[10px] text-zinc-500 dark:text-neutral-500 font-medium ml-1">学历</label>
                    <select 
                        name="education"
                        value={formData.education || ''}
                        onChange={handleChange}
                        className="w-full bg-zinc-50 dark:bg-neutral-900/50 border border-zinc-200 dark:border-neutral-800 rounded-lg py-2 px-2 text-sm text-zinc-900 dark:text-white focus:border-zinc-400 dark:focus:border-neutral-600 focus:outline-none transition-all appearance-none"
                    >
                        <option value="">请选择</option>
                        <option value="本科">本科</option>
                        <option value="硕士">硕士</option>
                        <option value="博士">博士</option>
                        <option value="专科">专科</option>
                    </select>
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] text-zinc-500 dark:text-neutral-500 font-medium ml-1">出生年月</label>
                    <div className="relative">
                        {/* Compact Calendar Icon or just remove it for space */}
                        <input 
                        name="birthDate"
                        type="month"
                        value={formData.birthDate || ''} 
                        onChange={handleChange}
                        className="w-full bg-zinc-50 dark:bg-neutral-900/50 border border-zinc-200 dark:border-neutral-800 rounded-lg py-2 px-2 text-sm text-zinc-900 dark:text-white focus:border-zinc-400 dark:focus:border-neutral-600 focus:outline-none transition-all placeholder-zinc-400"
                        />
                    </div>
                </div>
            </div>

            {/* Row 3: School & Major (Side-by-Side on mobile too for compactness) */}
            <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                    <label className="text-[10px] text-zinc-500 dark:text-neutral-500 font-medium ml-1">院校</label>
                    <div className="relative">
                        <School size={14} className="absolute left-2.5 top-2.5 text-zinc-400 dark:text-neutral-600" />
                        <input 
                        name="school"
                        value={formData.school || ''}
                        onChange={handleChange}
                        className="w-full bg-zinc-50 dark:bg-neutral-900/50 border border-zinc-200 dark:border-neutral-800 rounded-lg py-2 pl-8 pr-2 text-sm text-zinc-900 dark:text-white focus:border-zinc-400 dark:focus:border-neutral-600 focus:outline-none transition-all placeholder-zinc-400"
                        placeholder="院校名称"
                        />
                    </div>
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] text-zinc-500 dark:text-neutral-500 font-medium ml-1">专业</label>
                    <div className="relative">
                        <BookOpen size={14} className="absolute left-2.5 top-2.5 text-zinc-400 dark:text-neutral-600" />
                        <input 
                        name="major"
                        value={formData.major || ''}
                        onChange={handleChange}
                        className="w-full bg-zinc-50 dark:bg-neutral-900/50 border border-zinc-200 dark:border-neutral-800 rounded-lg py-2 pl-8 pr-2 text-sm text-zinc-900 dark:text-white focus:border-zinc-400 dark:focus:border-neutral-600 focus:outline-none transition-all placeholder-zinc-400"
                        placeholder="专业名称"
                        />
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
                {isForceRequired && (
                    <button 
                        type="button" 
                        onClick={onClose}
                        className="flex-1 font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 text-xs bg-zinc-100 hover:bg-zinc-200 text-zinc-600 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-white"
                    >
                        <SkipForward size={14} />
                        <span>跳过</span>
                    </button>
                )}
                
                <button 
                    type="submit" 
                    disabled={loading}
                    className={`flex-1 font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 text-xs ${isForceRequired ? 'bg-emerald-500 hover:bg-emerald-400 text-white' : 'bg-black text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200'}`}
                >
                    {loading ? <span className="animate-spin text-sm">⟳</span> : <Save size={14} />}
                    <span>{isForceRequired ? "开始体验" : "保存"}</span>
                </button>
            </div>
            </form>
        </div>
      </div>
    </div>
  );
};
