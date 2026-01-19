import React, { useState, useMemo } from 'react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, AreaChart, Area
} from 'recharts';
import { 
  User, Mail, Phone, MapPin, Calendar, BookOpen, 
  TrendingUp, AlertCircle, Award, Clock, FileText, 
  MessageSquare, MoreHorizontal, Search, Bell, ChevronLeft,
  HeartPulse, Users, Target, ShieldAlert, Activity, ClipboardList,
  PenTool, CheckSquare, Save, Sliders, GraduationCap, Star, Users2, ArrowRight, ChevronDown
} from 'lucide-react';

// --- 模擬數據庫 (Mock Database) ---
// 這裡存放了不同學生的詳細資料，用於切換展示
const mockStudentsDB = {
  "S109001": {
    info: {
      id: "S109001",
      name: "林小美 (Lin Xiao-mei)",
      grade: "8年級 3班",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
      senStatus: "IEP 個案 (情緒行為)", 
      tags: ["數學資優", "需關注出席", "情緒敏感"],
      status: "At Risk"
    },
    capScores: [
      { name: 'C - Creativity (創新)', score: 85, color: 'text-purple-600', bg: 'bg-purple-100' },
      { name: 'A - AI / Art (科技藝術)', score: 92, color: 'text-blue-600', bg: 'bg-blue-100' },
      { name: 'P - Patriotism (愛國)', score: 78, color: 'text-red-600', bg: 'bg-red-100' },
    ],
    sixArts: [
      { subject: '創新能力', A: 85, fullMark: 100 },
      { subject: '批判性思維', A: 70, fullMark: 100 },
      { subject: '公民素養', A: 88, fullMark: 100 },
      { subject: '合作交流', A: 65, fullMark: 100 },
      { subject: '自我發展', A: 90, fullMark: 100 },
      { subject: '信息素養', A: 95, fullMark: 100 },
    ],
    logs: [
      { id: 1, date: '10/18', subject: '視覺藝術', type: '堂課', attendance: '準時', performance: 90, classwork: 95, test: '-', tags: ['C', 'A', '創新能力'], note: '使用 AI 生成工具進行創作' },
      { id: 2, date: '10/18', subject: '歷史', type: '測驗', attendance: '準時', performance: 80, classwork: '-', test: 85, tags: ['P', '公民素養'], note: '近代史單元測驗' },
    ],
    sensitive: {
      familyBackground: { structure: "單親家庭 (父兼母職)", economic: "小康，但父親工時長" },
      medicalHistory: { condition: "輕度焦慮傾向", alerts: "考試壓力大時容易出現過度換氣症狀。" }
    }
  },
  "S109002": {
    info: {
      id: "S109002",
      name: "王大明 (Wang Da-ming)",
      grade: "8年級 3班",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jack",
      senStatus: null, 
      tags: ["體育校隊", "人緣佳"],
      status: "Normal"
    },
    capScores: [
      { name: 'C - Creativity (創新)', score: 65, color: 'text-purple-600', bg: 'bg-purple-100' },
      { name: 'A - AI / Art (科技藝術)', score: 70, color: 'text-blue-600', bg: 'bg-blue-100' },
      { name: 'P - Patriotism (愛國)', score: 95, color: 'text-red-600', bg: 'bg-red-100' },
    ],
    sixArts: [
      { subject: '創新能力', A: 60, fullMark: 100 },
      { subject: '批判性思維', A: 75, fullMark: 100 },
      { subject: '公民素養', A: 90, fullMark: 100 },
      { subject: '合作交流', A: 95, fullMark: 100 },
      { subject: '自我發展', A: 85, fullMark: 100 },
      { subject: '信息素養', A: 70, fullMark: 100 },
    ],
    logs: [
      { id: 1, date: '10/18', subject: '視覺藝術', type: '堂課', attendance: '準時', performance: 70, classwork: 75, test: '-', tags: ['C', '創新能力'], note: '作品中規中矩' },
      { id: 2, date: '10/17', subject: '體育', type: '堂課', attendance: '準時', performance: 98, classwork: 100, test: '-', tags: ['合作交流', '自我發展'], note: '帶領分組暖身，表現優異' },
    ],
    sensitive: {
      familyBackground: { structure: "核心家庭", economic: "小康" },
      medicalHistory: { condition: "無特殊狀況", alerts: "無" }
    }
  }
};

// 班級名單列表 (用於切換選單)
const classList = [
  { id: "S109001", name: "林小美" },
  { id: "S109002", name: "王大明" },
  { id: "S109003", name: "陳小華" },
  { id: "S109004", name: "張志豪" },
  { id: "S109005", name: "李雅婷" },
];

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState('overview'); 
  const [currentStudentId, setCurrentStudentId] = useState("S109001"); // 控制當前顯示的學生
  const [isStudentMenuOpen, setIsStudentMenuOpen] = useState(false);

  // 根據 ID 獲取當前學生資料，若無資料則回傳預設值以防報錯
  const currentStudent = useMemo(() => {
    return mockStudentsDB[currentStudentId] || mockStudentsDB["S109001"];
  }, [currentStudentId]);

  // 老師批量入分狀態
  const [batchSettings, setBatchSettings] = useState({
    subject: '視覺藝術',
    classType: '堂課',
    date: new Date().toISOString().split('T')[0],
    selectedTags: ['C (Creativity)', 'A (AI/Art)', '創新能力']
  });

  const handleTagToggle = (tag) => {
    setBatchSettings(prev => {
      const tags = prev.selectedTags.includes(tag) 
        ? prev.selectedTags.filter(t => t !== tag)
        : [...prev.selectedTags, tag];
      return { ...prev, selectedTags: tags };
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
      
      {/* 側邊導航欄 */}
      <aside className="w-64 bg-slate-900 text-white hidden md:flex flex-col flex-shrink-0 transition-all duration-300">
        <div className="p-6 text-xl font-bold flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-indigo-400" />
          EduCare+
        </div>
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <div 
            onClick={() => setActiveTab('overview')}
            className={`p-3 rounded-lg cursor-pointer flex items-center gap-3 transition ${activeTab === 'overview' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <TrendingUp size={18} /> 總覽與素養 (CAP)
          </div>
          <div 
            onClick={() => setActiveTab('input')}
            className={`p-3 rounded-lg cursor-pointer flex items-center gap-3 transition ${activeTab === 'input' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <Users2 size={18} /> 班級批量入分
          </div>
          <div 
            onClick={() => setActiveTab('records')}
            className={`p-3 rounded-lg cursor-pointer flex items-center gap-3 transition ${activeTab === 'records' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <ClipboardList size={18} /> 詳細課堂紀錄
          </div>
          <div 
            onClick={() => setActiveTab('profile')}
            className={`p-3 rounded-lg cursor-pointer flex items-center gap-3 transition ${activeTab === 'profile' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <HeartPulse size={18} /> 個案與輔導
          </div>
        </nav>
      </aside>

      {/* 主要內容區 */}
      <main className="flex-1 overflow-y-auto h-screen flex flex-col relative">
        
        {/* Header - 包含學生切換器 */}
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-4">
            
            {activeTab === 'input' ? (
              // 批量入分模式顯示班級
              <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <PenTool className="text-indigo-600" /> 批量數據輸入
                <span className="text-sm font-normal text-slate-500 bg-slate-100 px-3 py-1 rounded-full">8年級 3班</span>
              </h1>
            ) : (
              // 個人檔案模式顯示學生切換器
              <div className="relative">
                <button 
                  onClick={() => setIsStudentMenuOpen(!isStudentMenuOpen)}
                  className="group flex items-center gap-3 p-1 pr-3 rounded-lg hover:bg-slate-50 transition border border-transparent hover:border-slate-200"
                >
                  <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    {currentStudent.info.name}
                    <ChevronDown size={20} className={`text-slate-400 transition-transform ${isStudentMenuOpen ? 'rotate-180' : ''}`} />
                  </h1>
                  <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-1 rounded-full group-hover:bg-white">{currentStudent.info.id}</span>
                </button>

                {/* 學生切換下拉選單 */}
                {isStudentMenuOpen && (
                  <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-40 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">切換學生 (8年級3班)</div>
                    <div className="max-h-64 overflow-y-auto">
                      {classList.map(student => (
                        <button
                          key={student.id}
                          onClick={() => {
                            setCurrentStudentId(student.id);
                            setIsStudentMenuOpen(false);
                          }}
                          className={`w-full text-left px-4 py-3 text-sm flex items-center justify-between hover:bg-indigo-50 transition ${currentStudentId === student.id ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-700'}`}
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${student.id === currentStudentId ? 'bg-indigo-600' : 'bg-slate-300'}`}></div>
                            {student.name}
                          </div>
                          {student.id === currentStudentId && <CheckSquare size={14} className="text-indigo-600" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* IEP 狀態標籤 (僅在有資料時顯示) */}
            {activeTab !== 'input' && currentStudent.info.senStatus && (
              <span className="hidden md:flex bg-purple-100 text-purple-700 border border-purple-200 text-xs px-2 py-1 rounded-full font-bold items-center gap-1">
                <ShieldAlert size={12} /> {currentStudent.info.senStatus}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
             {/* 遮罩背景 (當選單開啟時點擊關閉) */}
             {isStudentMenuOpen && (
               <div className="fixed inset-0 z-20 cursor-default" onClick={() => setIsStudentMenuOpen(false)}></div>
             )}
             <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">T</div>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto w-full space-y-6 flex-1">

          {/* Tab 1: 總覽 (Overview) */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              {/* CAP 指數卡片 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {currentStudent.capScores.map(cap => (
                  <div key={cap.name} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between relative overflow-hidden">
                    <div className={`absolute right-0 top-0 w-24 h-full opacity-10 ${cap.bg}`} style={{transform: 'skewX(-20deg)'}}></div>
                    <div>
                      <div className={`text-sm font-bold uppercase tracking-wider ${cap.color}`}>{cap.name}</div>
                      <div className="text-4xl font-bold text-slate-800 mt-2">{cap.score}</div>
                    </div>
                    <div className={`h-12 w-12 rounded-full ${cap.bg} flex items-center justify-center ${cap.color}`}>
                      <Star size={24} fill="currentColor" className="opacity-20" />
                      <span className="absolute font-bold text-lg">{cap.name[0]}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 新六藝雷達圖 */}
                <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                      <GraduationCap className="text-indigo-500" size={20} />
                      新六藝能力指數
                    </h3>
                  </div>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="75%" data={currentStudent.sixArts}>
                        <PolarGrid stroke="#e2e8f0" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 13, fontWeight: 500 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar name="能力值" dataKey="A" stroke="#818cf8" strokeWidth={3} fill="#818cf8" fillOpacity={0.4} />
                        <Tooltip />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 學生概況與預警 (保留) */}
                <div className="lg:col-span-2 space-y-6">
                  {/* 出缺勤小卡 */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                      <div className="flex justify-between items-start mb-2">
                        <div className="text-slate-500 text-sm font-medium">缺席/遲到 (本月)</div>
                        <AlertCircle className="text-red-500" size={18} />
                      </div>
                      <div className="text-3xl font-bold text-red-600">3<span className="text-sm text-slate-400 font-normal"> 節</span></div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                      <div className="flex justify-between items-start mb-2">
                        <div className="text-slate-500 text-sm font-medium">輔導晤談</div>
                        <HeartPulse className="text-purple-500" size={18} />
                      </div>
                      <div className="text-3xl font-bold text-slate-800">6<span className="text-sm text-slate-400 font-normal"> 次</span></div>
                    </div>
                  </div>

                  {/* 最近關注事項 */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-full">
                    <h3 className="font-bold text-slate-800 text-lg mb-4">導師關注筆記</h3>
                    <div className="space-y-4">
                       <div className="flex gap-3">
                          <div className="w-1.5 bg-yellow-400 rounded-full flex-shrink-0"></div>
                          <div>
                            <p className="text-sm font-bold text-slate-700">新六藝：合作與交流能力偏低</p>
                            <p className="text-xs text-slate-500 mt-1">最近在分組活動中較為退縮，建議社工介入觀察人際互動。</p>
                          </div>
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: 班級批量入分 (Batch Input Mode) */}
          {activeTab === 'input' && (
            <div className="animate-in fade-in duration-500 space-y-6">
              
              {/* 1. 課程設定 (Lesson Context) */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-100">
                  <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Sliders className="text-indigo-600" size={20} />
                    課程與素養設定 (Lesson Settings)
                  </h2>
                  <div className="flex gap-3">
                    <select className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-700">
                      <option>8年級 3班</option>
                      <option>8年級 4班</option>
                    </select>
                    <input type="date" className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700" defaultValue={batchSettings.date} />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* 左側：基本資訊 */}
                  <div className="lg:col-span-3 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">科目 Subject</label>
                      <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" value={batchSettings.subject} onChange={e => setBatchSettings({...batchSettings, subject: e.target.value})}>
                        <option>視覺藝術</option><option>國文</option><option>數學</option><option>歷史</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">類型 Type</label>
                      <div className="flex bg-slate-100 p-1 rounded-lg">
                        <button 
                          className={`flex-1 py-1.5 text-sm rounded-md transition ${batchSettings.classType === '堂課' ? 'bg-white shadow text-indigo-600 font-bold' : 'text-slate-500'}`}
                          onClick={() => setBatchSettings({...batchSettings, classType: '堂課'})}
                        >
                          堂課
                        </button>
                        <button 
                          className={`flex-1 py-1.5 text-sm rounded-md transition ${batchSettings.classType === '測驗' ? 'bg-white shadow text-indigo-600 font-bold' : 'text-slate-500'}`}
                          onClick={() => setBatchSettings({...batchSettings, classType: '測驗'})}
                        >
                          測驗
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 右側：全班共用素養標籤 */}
                  <div className="lg:col-span-9 bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <div className="flex items-start gap-2 mb-2">
                       <div className="bg-indigo-600 text-white text-xs px-2 py-0.5 rounded font-bold">重要</div>
                       <p className="text-xs text-slate-500 mt-0.5">請勾選本堂課涉及的素養指標。以下分數將自動權重至所有學生的對應指數中。</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-3">
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">CAP 指數關聯</h4>
                        <div className="flex flex-wrap gap-2">
                          {['C (Creativity)', 'A (AI/Art)', 'P (Patriotism)'].map(tag => (
                            <button 
                              key={tag}
                              onClick={() => handleTagToggle(tag)}
                              className={`px-3 py-1.5 rounded border text-sm font-medium transition flex items-center gap-2 ${batchSettings.selectedTags.includes(tag) ? 'bg-indigo-100 text-indigo-700 border-indigo-200' : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-200'}`}
                            >
                              {batchSettings.selectedTags.includes(tag) && <CheckSquare size={14} />}
                              {tag}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">新六藝關聯</h4>
                        <div className="flex flex-wrap gap-2">
                           {['創新能力', '批判性思維', '公民素養', '合作與交流', '信息素養'].map(tag => (
                            <button 
                              key={tag}
                              onClick={() => handleTagToggle(tag)}
                              className={`px-3 py-1.5 rounded border text-sm font-medium transition flex items-center gap-2 ${batchSettings.selectedTags.includes(tag) ? 'bg-green-100 text-green-700 border-green-200' : 'bg-white text-slate-500 border-slate-200 hover:border-green-200'}`}
                            >
                              {batchSettings.selectedTags.includes(tag) && <CheckSquare size={14} />}
                              {tag}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. 學生名單與快速填分 (Batch Grid) */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                  <h3 className="font-bold text-slate-700 text-sm">學生名單列表 ({classList.length} 人)</h3>
                  <div className="flex gap-2">
                     <button className="text-xs px-3 py-1.5 bg-white border border-slate-300 rounded hover:bg-slate-50 text-slate-600">全部設為準時</button>
                     <button className="text-xs px-3 py-1.5 bg-white border border-slate-300 rounded hover:bg-slate-50 text-slate-600">下載 Excel 範本</button>
                  </div>
                </div>
                
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                      <th className="px-4 py-3 font-bold w-16">座號</th>
                      <th className="px-4 py-3 font-bold w-32">姓名</th>
                      <th className="px-4 py-3 font-bold w-32">出席 Attendance</th>
                      <th className="px-4 py-3 font-bold w-32 text-center">表現分 (0-100)</th>
                      <th className="px-4 py-3 font-bold w-32 text-center">{batchSettings.classType === '堂課' ? '堂課分' : '測驗分'}</th>
                      <th className="px-4 py-3 font-bold">個別備註 (選填)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {classList.map((student, idx) => (
                      <tr key={student.id} className="hover:bg-indigo-50 transition group">
                        <td className="px-4 py-3 text-slate-500 font-mono text-sm">{idx + 1}</td>
                        <td className="px-4 py-3 font-bold text-slate-700">
                           {student.name} 
                           {student.id === 'S109001' && <span className="ml-2 text-[10px] px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded border border-purple-200">IEP</span>}
                        </td>
                        <td className="px-4 py-3">
                          <select className="w-full p-1.5 rounded border border-slate-200 text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 bg-white">
                            <option value="準時">🟢 準時</option>
                            <option value="遲到">🟡 遲到</option>
                            <option value="缺席">🔴 缺席</option>
                            <option value="公假">🔵 公假</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <input type="number" className="w-20 p-1.5 text-center border border-slate-200 rounded focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="-" />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <input type="number" className="w-20 p-1.5 text-center border border-slate-200 rounded focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="-" />
                        </td>
                        <td className="px-4 py-3">
                          <input type="text" className="w-full p-1.5 border-b border-transparent bg-transparent focus:bg-white focus:border-indigo-300 outline-none text-sm placeholder-slate-300 transition" placeholder="輸入備註..." />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 底部按鈕 */}
              <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                <div className="text-sm text-slate-500">
                   已填寫 <span className="font-bold text-indigo-600">0</span> / {classList.length} 位學生
                </div>
                <div className="flex gap-4">
                  <button className="px-6 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-50 transition">
                    取消
                  </button>
                  <button className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition flex items-center gap-2">
                    <Save size={18} /> 確認送出 ({classList.length}筆)
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* Tab 3: 詳細課堂紀錄 (Records Table) */}
          {activeTab === 'records' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="font-bold text-slate-800 text-lg">課堂與測驗流水帳</h3>
                  <div className="flex gap-2">
                    <button className="text-slate-500 border border-slate-200 px-3 py-1 rounded text-sm">篩選科目</button>
                    <button className="text-slate-500 border border-slate-200 px-3 py-1 rounded text-sm">篩選日期</button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 font-medium">
                      <tr>
                        <th className="px-6 py-4">日期</th>
                        <th className="px-6 py-4">科目/類型</th>
                        <th className="px-6 py-4">出席</th>
                        <th className="px-6 py-4 text-center">表現分</th>
                        <th className="px-6 py-4 text-center">堂課/測驗分</th>
                        <th className="px-6 py-4">關聯素養 (CAP/新六藝)</th>
                        <th className="px-6 py-4">備註</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {currentStudent.logs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4 font-medium text-slate-700">{log.date}</td>
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-700">{log.subject}</div>
                            <span className={`text-xs px-2 py-0.5 rounded ${log.type === '測驗' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-500'}`}>{log.type}</span>
                          </td>
                          <td className="px-6 py-4">
                             <span className={`flex items-center gap-1 ${log.attendance === '缺席' ? 'text-red-500 font-bold' : 'text-green-600'}`}>
                              {log.attendance}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center font-mono">{log.performance}</td>
                          <td className="px-6 py-4 text-center font-mono">
                            {log.type === '測驗' ? <span className="font-bold text-indigo-600">{log.test}</span> : log.classwork}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1">
                              {log.tags.map(tag => (
                                <span key={tag} className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded border border-blue-100">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-500 max-w-xs truncate">{log.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: 個案與輔導 */}
          {activeTab === 'profile' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              {/* 機密資料警告 */}
              <div className="bg-slate-800 text-slate-300 p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ShieldAlert className="text-yellow-500" />
                  <div>
                    <h3 className="font-bold text-white text-sm">個案機密資料區 (Confidential)</h3>
                    <p className="text-xs mt-0.5">此頁面包含家庭背景與醫療紀錄，僅限授權人員閱覽。</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
                    <Users className="text-indigo-500" size={20} />
                    <h3 className="font-bold text-slate-800">家庭背景與支持系統</h3>
                  </div>
                  <div className="space-y-4">
                    <div>
                       <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">家庭結構</span>
                       <p className="text-slate-700 mt-1">{currentStudent.sensitive.familyBackground.structure}</p>
                    </div>
                    <div>
                       <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">經濟狀況</span>
                       <p className="text-slate-700 mt-1">{currentStudent.sensitive.familyBackground.economic}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
                    <HeartPulse className="text-rose-500" size={20} />
                    <h3 className="font-bold text-slate-800">身心狀況與輔導紀錄</h3>
                  </div>
                  <div className="space-y-4">
                    <div>
                       <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">診斷/狀況</span>
                       <p className="text-slate-700 mt-1">{currentStudent.sensitive.medicalHistory.condition}</p>
                    </div>
                    {currentStudent.sensitive.medicalHistory.alerts && currentStudent.sensitive.medicalHistory.alerts !== "無" && (
                      <div className="bg-rose-50 p-3 rounded-lg border border-rose-100 flex gap-3">
                         <AlertCircle className="text-rose-500 flex-shrink-0 mt-0.5" size={16} />
                         <div>
                           <span className="text-xs font-bold text-rose-700 block mb-1">緊急應對注意</span>
                           <p className="text-sm text-rose-800">{currentStudent.sensitive.medicalHistory.alerts}</p>
                         </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}