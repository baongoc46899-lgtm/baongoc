/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Library, 
  PenTool, 
  ShieldAlert, 
  MessageSquare, 
  Users, 
  Settings, 
  ChevronRight, 
  Search, 
  Bell, 
  User,
  Cpu,
  ShieldCheck,
  Copyright,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Download,
  Upload,
  Save,
  Key,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Send,
  Loader2,
  Award,
  Clock,
  TrendingUp,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppData, INITIAL_DATA, Subject, Resource, Question, Session } from './types';
import { callGeminiAI, SYSTEM_PROMPTS } from './services/geminiService';
import Markdown from 'react-markdown';

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      active 
        ? 'bg-primary text-white shadow-md shadow-primary/20' 
        : 'text-slate-600 hover:bg-slate-100'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const Card = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, variant = 'primary' }: { children: React.ReactNode, variant?: 'primary' | 'success' | 'warning' | 'error' | 'slate' }) => {
  const variants = {
    primary: 'bg-primary/10 text-primary',
    success: 'bg-emerald-100 text-emerald-700',
    warning: 'bg-amber-100 text-amber-700',
    error: 'bg-rose-100 text-rose-700',
    slate: 'bg-slate-100 text-slate-700',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${variants[variant]}`}>
      {children}
    </span>
  );
};

// --- Main App ---

export default function App() {
  const [data, setData] = useState<AppData>(() => {
    const saved = localStorage.getItem('edu_ai_data');
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(data.settings.apiKey);
  const [showPassword, setShowPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiResponse, setAiResponse] = useState('');
  
  // Workspace state
  const [workspaceInput, setWorkspaceInput] = useState('');
  const [copyrightInput, setCopyrightInput] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', content: string}[]>([]);

  useEffect(() => {
    localStorage.setItem('edu_ai_data', JSON.stringify(data));
  }, [data]);

  const updateSettings = (updates: Partial<AppData['settings']>) => {
    setData(prev => ({
      ...prev,
      settings: { ...prev.settings, ...updates }
    }));
  };

  const handleSaveApiKey = () => {
    updateSettings({ apiKey: tempApiKey });
    setShowApiKeyModal(false);
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `edu-ai-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        setData(imported);
        alert('Nhập dữ liệu thành công!');
      } catch (err) {
        alert('Lỗi: File không đúng định dạng.');
      }
    };
    reader.readAsText(file);
  };

  const handleAiAction = async (prompt: string, systemPrompt: string, target: 'workspace' | 'copyright' | 'chat') => {
    if (!data.settings.apiKey) {
      setShowApiKeyModal(true);
      return;
    }

    setIsProcessing(true);
    try {
      const fullPrompt = `${systemPrompt}\n\nNgười dùng yêu cầu: ${prompt}`;
      const response = await callGeminiAI(fullPrompt, {
        apiKey: data.settings.apiKey,
        modelIndex: data.settings.selectedModelIndex
      });

      if (target === 'workspace') setAiResponse(response);
      if (target === 'copyright') setAiResponse(response);
      if (target === 'chat') {
        setChatHistory(prev => [...prev, { role: 'ai', content: response }]);
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- Views ---

  const DashboardView = () => (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Chào mừng trở lại! 👋</h1>
          <p className="text-slate-500">Hôm nay bạn muốn sáng tạo điều gì mới?</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-slate-200">
            <Clock size={18} className="text-primary" />
            <span className="text-sm font-medium">Chuỗi học: {data.progress.streakDays} ngày</span>
          </div>
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-slate-200">
            <Award size={18} className="text-secondary" />
            <span className="text-sm font-medium">Điểm TB: {data.progress.averageScore}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.subjects.map(subject => {
          const Icon = { Cpu, ShieldCheck, Copyright, PenTool }[subject.icon] || BookOpen;
          return (
            <Card key={subject.id} className="p-5 hover:border-primary/50 transition-colors cursor-pointer group">
              <div className={`w-12 h-12 ${subject.color} rounded-xl flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
                <Icon size={24} />
              </div>
              <h3 className="font-bold text-lg mb-1">{subject.name}</h3>
              <p className="text-sm text-slate-500 mb-4 line-clamp-2">{subject.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{subject.questionsCount} bài học</span>
                <ChevronRight size={16} className="text-slate-300 group-hover:text-primary transition-colors" />
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <TrendingUp size={20} className="text-primary" />
              Tiến độ học tập
            </h2>
            <select className="text-sm border-none bg-slate-100 rounded-lg px-2 py-1 outline-none">
              <option>7 ngày qua</option>
              <option>30 ngày qua</option>
            </select>
          </div>
          <div className="h-64 flex items-end justify-between gap-2 px-2">
            {[40, 70, 55, 90, 65, 85, 75].map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: `${val}%` }}
                  className="w-full bg-primary/20 hover:bg-primary rounded-t-lg transition-colors relative group"
                >
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                    {val}%
                  </div>
                </motion.div>
                <span className="text-[10px] text-slate-400 font-medium">T{i+2}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Bell size={20} className="text-secondary" />
            Thông báo mới
          </h2>
          <div className="space-y-4">
            {[
              { title: 'Khóa học mới: AI Video', time: '2 giờ trước', type: 'new' },
              { title: 'Bạn đã nhận chứng chỉ Đạo đức số', time: '1 ngày trước', type: 'award' },
              { title: 'Cập nhật tài nguyên miễn phí', time: '3 ngày trước', type: 'update' },
            ].map((noti, i) => (
              <div key={i} className="flex gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  noti.type === 'new' ? 'bg-blue-100 text-blue-600' : 
                  noti.type === 'award' ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-600'
                }`}>
                  {noti.type === 'new' ? <BookOpen size={18} /> : 
                   noti.type === 'award' ? <Award size={18} /> : <Library size={18} />}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-800">{noti.title}</h4>
                  <p className="text-xs text-slate-400">{noti.time}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-2 text-sm font-medium text-primary hover:bg-primary/5 rounded-xl transition-colors">
            Xem tất cả
          </button>
        </Card>
      </div>
    </div>
  );

  const LibraryView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Thư viện tài nguyên số</h1>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Tìm kiếm tài nguyên..." 
            className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none w-64"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.resources.map(res => (
          <Card key={res.id} className="group">
            <div className="aspect-video bg-slate-100 relative overflow-hidden">
              <img 
                src={`https://picsum.photos/seed/${res.id}/400/225`} 
                alt={res.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-3 right-3">
                <Badge variant="slate">{res.type.toUpperCase()}</Badge>
              </div>
            </div>
            <div className="p-5">
              <h3 className="font-bold text-lg mb-2">{res.title}</h3>
              <p className="text-sm text-slate-500 mb-4">{res.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-emerald-600 flex items-center gap-1">
                  <ShieldCheck size={14} />
                  {res.license}
                </span>
                <a 
                  href={res.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
                >
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );

  const WorkspaceView = () => (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Không gian thực hành sáng tạo</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Card className="p-6">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <PenTool size={20} className="text-primary" />
              Trợ lý sáng tạo AI
            </h2>
            <textarea 
              value={workspaceInput}
              onChange={(e) => setWorkspaceInput(e.target.value)}
              placeholder="Nhập ý tưởng của bạn tại đây (ví dụ: Viết kịch bản video ngắn về bảo vệ môi trường)..."
              className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none resize-none mb-4"
            />
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-400 italic">
                * AI sẽ giúp bạn lên ý tưởng và nhắc nhở về đạo đức số.
              </p>
              <button 
                onClick={() => handleAiAction(workspaceInput, SYSTEM_PROMPTS.CREATIVE_ASSISTANT, 'workspace')}
                disabled={isProcessing || !workspaceInput}
                className="flex items-center gap-2 bg-primary text-white px-6 py-2 rounded-xl font-bold hover:bg-primary-dark disabled:opacity-50 transition-all"
              >
                {isProcessing ? <Loader2 className="animate-spin" size={18} /> : <Cpu size={18} />}
                Tạo ý tưởng
              </button>
            </div>
          </Card>

          <Card className="p-6 bg-amber-50 border-amber-200">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-amber-800">
              <ShieldAlert size={20} />
              Kiểm tra bản quyền & Đạo đức
            </h2>
            <p className="text-sm text-amber-700 mb-4">
              Dán mô tả hoặc đường dẫn tài nguyên bạn định sử dụng để AI kiểm tra tính hợp lệ.
            </p>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={copyrightInput}
                onChange={(e) => setCopyrightInput(e.target.value)}
                placeholder="Ví dụ: Sử dụng nhạc nền bài 'See Tình' cho video học tập..."
                className="flex-1 px-4 py-2 bg-white border border-amber-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-500/20"
              />
              <button 
                onClick={() => handleAiAction(copyrightInput, SYSTEM_PROMPTS.COPYRIGHT_CHECKER, 'copyright')}
                disabled={isProcessing || !copyrightInput}
                className="bg-amber-500 text-white px-4 py-2 rounded-xl hover:bg-amber-600 transition-colors"
              >
                Kiểm tra
              </button>
            </div>
          </Card>
        </div>

        <Card className="p-6 flex flex-col h-[600px]">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Eye size={20} className="text-emerald-500" />
            Kết quả & Gợi ý từ AI
          </h2>
          <div className="flex-1 bg-slate-50 rounded-xl p-6 overflow-y-auto border border-slate-200">
            {isProcessing ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-4">
                <Loader2 className="animate-spin" size={48} />
                <p className="font-medium">AI đang suy nghĩ và phân tích...</p>
              </div>
            ) : aiResponse ? (
              <div className="markdown-body">
                <Markdown>{aiResponse}</Markdown>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-300 text-center px-10">
                <PenTool size={64} className="mb-4 opacity-20" />
                <p className="text-lg font-medium">Kết quả sáng tạo sẽ hiển thị tại đây</p>
                <p className="text-sm">Hãy nhập yêu cầu ở bảng bên trái để bắt đầu.</p>
              </div>
            )}
          </div>
          {aiResponse && (
            <div className="mt-4 flex gap-2">
              <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-50 transition-colors">
                <Save size={16} /> Lưu bản nháp
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-50 transition-colors">
                <Download size={16} /> Xuất nội dung
              </button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );

  const MentoringView = () => (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Cố vấn (Mentoring)</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <Card className="p-6">
            <h2 className="text-lg font-bold mb-4">Chuyên gia trực tuyến</h2>
            <div className="space-y-4">
              {[
                { name: 'Thầy Minh Quân', role: 'Chuyên gia AI', status: 'Online' },
                { name: 'Cô Thanh Hà', role: 'Đạo đức số', status: 'Offline' },
                { name: 'Anh Đức Việt', role: 'Luật bản quyền', status: 'Online' },
              ].map((mentor, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {mentor.name[0]}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold">{mentor.name}</h4>
                      <p className="text-xs text-slate-500">{mentor.role}</p>
                    </div>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${mentor.status === 'Online' ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-6 bg-primary text-white">
            <h3 className="font-bold mb-2">Đặt lịch hẹn 1:1</h3>
            <p className="text-xs opacity-80 mb-4">Kết nối trực tiếp với chuyên gia để được giải đáp chuyên sâu về dự án của bạn.</p>
            <button className="w-full py-2 bg-white text-primary rounded-xl font-bold text-sm hover:bg-slate-100 transition-colors">
              Đăng ký ngay
            </button>
          </Card>
        </div>

        <Card className="lg:col-span-2 p-6 flex flex-col h-[600px]">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <MessageSquare size={20} className="text-primary" />
            Chat với Cố vấn AI
          </h2>
          <div className="flex-1 bg-slate-50 rounded-xl p-4 overflow-y-auto mb-4 space-y-4 border border-slate-200">
            {chatHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-300 text-center px-10">
                <Users size={64} className="mb-4 opacity-20" />
                <p className="text-lg font-medium">Bạn có thắc mắc gì về đạo đức số?</p>
                <p className="text-sm">Hãy hỏi tôi, tôi sẽ giúp bạn hiểu rõ hơn về cách hành xử văn minh trên mạng.</p>
              </div>
            ) : (
              chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-2xl ${
                    msg.role === 'user' 
                      ? 'bg-primary text-white rounded-tr-none' 
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                  }`}>
                    <div className="markdown-body text-sm">
                      <Markdown>{msg.content}</Markdown>
                    </div>
                  </div>
                </div>
              ))
            )}
            {isProcessing && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tl-none shadow-sm">
                  <Loader2 className="animate-spin text-primary" size={18} />
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && chatInput && (
                setChatHistory(prev => [...prev, { role: 'user', content: chatInput }]),
                handleAiAction(chatInput, SYSTEM_PROMPTS.ETHICS_ADVISOR, 'chat'),
                setChatInput('')
              )}
              placeholder="Nhập câu hỏi của bạn..."
              className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20"
            />
            <button 
              onClick={() => {
                if (!chatInput) return;
                setChatHistory(prev => [...prev, { role: 'user', content: chatInput }]);
                handleAiAction(chatInput, SYSTEM_PROMPTS.ETHICS_ADVISOR, 'chat');
                setChatInput('');
              }}
              disabled={isProcessing || !chatInput}
              className="bg-primary text-white p-3 rounded-xl hover:bg-primary-dark disabled:opacity-50 transition-all"
            >
              <Send size={20} />
            </button>
          </div>
        </Card>
      </div>
    </div>
  );

  const SettingsView = () => (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Cài đặt hệ thống</h1>
      
      <Card className="p-6">
        <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
          <Key size={20} className="text-primary" />
          Cấu hình Gemini AI
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">API Key</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"}
                value={data.settings.apiKey}
                onChange={(e) => updateSettings({ apiKey: e.target.value })}
                className="w-full pl-4 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Nhập Gemini API Key của bạn..."
              />
              <button 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              API Key được lưu an toàn trong LocalStorage của trình duyệt.
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Mô hình AI (Model)</label>
            <select 
              value={data.settings.selectedModelIndex}
              onChange={(e) => updateSettings({ selectedModelIndex: parseInt(e.target.value) })}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value={0}>Gemini 3 Flash (Nhanh & Tiết kiệm)</option>
              <option value={1}>Gemini 3.1 Pro (Thông minh nhất)</option>
              <option value={2}>Gemini 2.5 Flash (Ổn định)</option>
            </select>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
          <Save size={20} className="text-secondary" />
          Dữ liệu & Sao lưu
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            onClick={exportData}
            className="flex items-center justify-center gap-2 py-3 bg-white border border-slate-200 rounded-xl font-bold hover:bg-slate-50 transition-colors"
          >
            <Download size={18} /> Xuất dữ liệu (JSON)
          </button>
          <label className="flex items-center justify-center gap-2 py-3 bg-white border border-slate-200 rounded-xl font-bold hover:bg-slate-50 transition-colors cursor-pointer">
            <Upload size={18} /> Nhập dữ liệu
            <input type="file" accept=".json" onChange={importData} className="hidden" />
          </label>
        </div>
        <button 
          onClick={() => {
            if (confirm('Bạn có chắc chắn muốn xóa tất cả dữ liệu và đặt lại về mặc định?')) {
              setData(INITIAL_DATA);
              localStorage.removeItem('edu_ai_data');
              window.location.reload();
            }
          }}
          className="w-full mt-4 py-3 text-rose-600 font-bold hover:bg-rose-50 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          <Trash2 size={18} /> Xóa tất cả dữ liệu
        </button>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold mb-4">Thông tin ứng dụng</h2>
        <div className="space-y-2 text-sm text-slate-500">
          <div className="flex justify-between">
            <span>Phiên bản</span>
            <span className="font-medium text-slate-900">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span>Tình trạng API</span>
            <span className={data.settings.apiKey ? 'text-emerald-600 font-medium' : 'text-rose-600 font-medium'}>
              {data.settings.apiKey ? 'Đã cấu hình' : 'Chưa cấu hình'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Font chữ</span>
            <span className="font-medium text-slate-900">Be Vietnam Pro</span>
          </div>
        </div>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transition-transform duration-300 lg:relative lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col p-4">
          <div className="flex items-center gap-3 px-2 mb-8">
            <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <Cpu size={24} />
            </div>
            <div>
              <h2 className="font-bold text-lg leading-tight">EduAI</h2>
              <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Sáng tạo văn minh</p>
            </div>
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden ml-auto p-1 text-slate-400 hover:text-slate-600"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 space-y-1">
            <SidebarItem icon={LayoutDashboard} label="Tổng quan" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
            <SidebarItem icon={BookOpen} label="Khóa học AI" active={activeTab === 'courses'} onClick={() => setActiveTab('courses')} />
            <SidebarItem icon={Library} label="Thư viện số" active={activeTab === 'library'} onClick={() => setActiveTab('library')} />
            <SidebarItem icon={PenTool} label="Không gian sáng tạo" active={activeTab === 'workspace'} onClick={() => setActiveTab('workspace')} />
            <SidebarItem icon={Users} label="Cố vấn & Chat" active={activeTab === 'mentoring'} onClick={() => setActiveTab('mentoring')} />
            <SidebarItem icon={ShieldCheck} label="Đạo đức số" active={activeTab === 'ethics'} onClick={() => setActiveTab('ethics')} />
          </nav>

          <div className="mt-auto pt-4 border-t border-slate-100">
            <SidebarItem icon={Settings} label="Cài đặt" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
            <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                  <User size={16} />
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-bold truncate">Học sinh EduAI</p>
                  <p className="text-[10px] text-slate-400">Cấp độ: Người mới</p>
                </div>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                <div className="bg-primary h-full w-1/3" />
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
            >
              <Menu size={20} />
            </button>
            <div className="hidden md:flex items-center gap-2 text-sm text-slate-400">
              <span>Trang chủ</span>
              <ChevronRight size={14} />
              <span className="text-slate-900 font-medium capitalize">{activeTab}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!data.settings.apiKey && (
              <button 
                onClick={() => setShowApiKeyModal(true)}
                className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 border border-amber-200 rounded-xl text-xs font-bold hover:bg-amber-100 transition-colors"
              >
                <AlertTriangle size={14} />
                Cấu hình API Key
              </button>
            )}
            <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-xl transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
            </button>
            <div className="w-px h-6 bg-slate-200 mx-1" />
            <button className="flex items-center gap-2 p-1 pl-3 hover:bg-slate-100 rounded-xl transition-colors">
              <span className="text-sm font-bold hidden sm:inline">Học sinh</span>
              <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center text-white font-bold text-xs shadow-md">
                HS
              </div>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 p-4 md:p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && <DashboardView />}
              {activeTab === 'library' && <LibraryView />}
              {activeTab === 'workspace' && <WorkspaceView />}
              {activeTab === 'mentoring' && <MentoringView />}
              {activeTab === 'settings' && <SettingsView />}
              {['courses', 'ethics'].includes(activeTab) && (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                    <Clock size={40} />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 mb-2">Tính năng đang phát triển</h2>
                  <p className="text-center max-w-md">Chúng tôi đang nỗ lực hoàn thiện nội dung bài giảng và khóa học. Hãy quay lại sau nhé!</p>
                  <button 
                    onClick={() => setActiveTab('dashboard')}
                    className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark transition-colors"
                  >
                    Quay lại Tổng quan
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* API Key Modal */}
      <AnimatePresence>
        {showApiKeyModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowApiKeyModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mb-6">
                  <Key size={32} />
                </div>
                <h2 className="text-2xl font-bold mb-2">Cấu hình Gemini API</h2>
                <p className="text-slate-500 mb-6">Để sử dụng các tính năng AI, bạn cần nhập API Key từ Google AI Studio.</p>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Gemini API Key</label>
                    <div className="relative">
                      <input 
                        type={showPassword ? "text" : "password"}
                        value={tempApiKey}
                        onChange={(e) => setTempApiKey(e.target.value)}
                        className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20"
                        placeholder="Dán API Key tại đây..."
                      />
                      <button 
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                  <a 
                    href="https://aistudio.google.com/app/apikey" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs text-primary font-bold flex items-center gap-1 hover:underline"
                  >
                    Lấy API Key miễn phí tại đây <ExternalLink size={12} />
                  </a>
                </div>

                <div className="flex gap-3 mt-8">
                  <button 
                    onClick={() => setShowApiKeyModal(false)}
                    className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                  >
                    Hủy bỏ
                  </button>
                  <button 
                    onClick={handleSaveApiKey}
                    className="flex-1 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark shadow-lg shadow-primary/20 transition-all"
                  >
                    Lưu cấu hình
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
