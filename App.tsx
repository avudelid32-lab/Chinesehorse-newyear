
import React, { useState, useEffect, useRef } from 'react';
import { PromptItem, AnalysisResult, AppSection } from './types';
import { GeminiService } from './services/geminiService';
import { PromptCard } from './components/PromptCard';
import { PreviewModal } from './components/PreviewModal';

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<AppSection>(AppSection.HOME);
  const [prompts, setPrompts] = useState<PromptItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [previewItem, setPreviewItem] = useState<PromptItem | null>(null);
  
  // Custom Prompt Logic
  const [customInput, setCustomInput] = useState('');
  const [isSearchingCustom, setIsSearchingCustom] = useState(false);

  // Image Reverse Logic
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const service = new GeminiService();

  useEffect(() => {
    loadInitialPrompts();
  }, []);

  const loadInitialPrompts = async () => {
    setLoading(true);
    setCustomInput('');
    try {
      const data = await service.generateTenPrompts();
      setPrompts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCustomExtend = async () => {
    if (!customInput.trim()) return;
    setLoading(true);
    setIsSearchingCustom(true);
    try {
      const data = await service.extendUserPrompt(customInput);
      setPrompts(data);
    } catch (err) {
      alert('创意延展失败，请重试');
    } finally {
      setLoading(false);
      setIsSearchingCustom(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      const base64Data = base64.split(',')[1];
      setUploadedImage(base64);
      setAnalyzing(true);
      setActiveSection(AppSection.REVERSE);

      try {
        const result = await service.analyzeImageAndExtend(base64Data, file.type);
        setAnalysisResult(result);
      } catch (err) {
        alert('图片分析失败，请检查网络或更换图片');
      } finally {
        setAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="red-packet-gradient text-white pt-12 pb-24 px-4 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <i className="fas fa-horse-head absolute top-10 left-10 text-9xl -rotate-12"></i>
          <i className="fas fa-horse-head absolute bottom-10 right-10 text-9xl rotate-12"></i>
        </div>
        
        <div className="max-w-4xl mx-auto relative z-10">
          <h1 className="text-5xl md:text-7xl font-calligraphy mb-4 tracking-widest text-amber-300 drop-shadow-lg">
            2026 丙午马年
          </h1>
          <p className="text-2xl md:text-3xl font-bold mb-6 text-amber-100">红包封面创意设计平台</p>
          <div className="flex flex-wrap justify-center gap-4 mt-8">
            <button 
              onClick={() => setActiveSection(AppSection.HOME)}
              className={`px-8 py-3 rounded-full font-bold transition-all ${activeSection === AppSection.HOME ? 'bg-amber-400 text-red-900 shadow-lg scale-105' : 'bg-red-800/40 text-white hover:bg-red-700/60'}`}
            >
              <i className="fas fa-lightbulb mr-2"></i> 创意提示词库
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className={`px-8 py-3 rounded-full font-bold transition-all ${activeSection === AppSection.REVERSE ? 'bg-amber-400 text-red-900 shadow-lg scale-105' : 'bg-red-800/40 text-white hover:bg-red-700/60'}`}
            >
              <i className="fas fa-search-plus mr-2"></i> 提示词倒推分析
            </button>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileUpload}
          />
        </div>

        {/* Decorative Wave */}
        <div className="absolute bottom-0 left-0 w-full">
          <svg viewBox="0 0 1440 120" className="fill-[#fdf2f2] w-full h-auto">
            <path d="M0,64L80,69.3C160,75,320,85,480,80C640,75,800,53,960,48C1120,43,1280,53,1360,58.7L1440,64L1440,120L1360,120C1280,120,1120,120,960,120C800,120,640,120,480,120C320,120,160,120,80,120L0,120Z"></path>
          </svg>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 -mt-12 relative z-20">
        {activeSection === AppSection.HOME && (
          <div className="space-y-8">
            {/* Custom Prompt Input Section */}
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-red-100">
              <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-1 w-full">
                  <label className="block text-gray-700 font-bold mb-2 flex items-center gap-2">
                    <i className="fas fa-pen-nib text-red-500"></i>
                    输入您的创意点 (AI 将为您延展 10 个具体方案)
                  </label>
                  <input 
                    type="text" 
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="例如：赛博朋克风的机械马、敦煌壁画里的飞天马..."
                    className="w-full px-6 py-4 bg-red-50 border-2 border-red-100 rounded-2xl focus:outline-none focus:border-red-400 text-gray-800 placeholder:text-gray-400 font-medium transition-all"
                  />
                </div>
                <button 
                  onClick={handleCustomExtend}
                  disabled={loading || !customInput.trim()}
                  className="px-10 py-4 bg-red-600 text-white font-bold rounded-2xl hover:bg-red-700 disabled:opacity-50 transition-all flex items-center gap-2 shadow-lg shadow-red-200"
                >
                  <i className={`fas ${isSearchingCustom ? 'fa-spinner animate-spin' : 'fa-magic'}`}></i>
                  开始灵感延展
                </button>
              </div>
            </div>

            {/* Prompts List Section */}
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-red-100 mb-12">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h2 className="text-3xl font-bold text-gray-800">
                    {isSearchingCustom ? '定制灵感延展' : '热门马年创意'} <span className="text-red-600">Top 10</span>
                  </h2>
                  <p className="text-gray-500 mt-2">
                    {isSearchingCustom ? `基于“${customInput}”生成的专属创意方案` : '基于2026年审美趋势，为您推荐最具年味的红包封面创意'}
                  </p>
                </div>
                <button 
                  onClick={loadInitialPrompts}
                  disabled={loading}
                  className="bg-amber-100 text-amber-700 px-6 py-3 rounded-xl font-bold border border-amber-200 hover:bg-amber-200 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  <i className={`fas fa-sync-alt ${loading && !isSearchingCustom ? 'animate-spin' : ''}`}></i>
                  刷新系统推荐
                </button>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-gray-100 animate-pulse h-80 rounded-2xl"></div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
                  {prompts.map((item) => (
                    <PromptCard key={item.id} item={item} onPreview={setPreviewItem} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeSection === AppSection.REVERSE && (
          <div className="space-y-12 mb-20">
            {/* Uploaded Image & Basic Analysis */}
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-red-100 grid md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-red-600 flex items-center gap-2">
                  <i className="fas fa-image"></i>
                  上传的创意图
                </h3>
                <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-gray-50 border-2 border-dashed border-gray-300 flex items-center justify-center relative">
                  {uploadedImage ? (
                    <img src={uploadedImage} alt="Uploaded" className="w-full h-full object-contain" />
                  ) : (
                    <div className="text-center text-gray-400">
                      <i className="fas fa-cloud-upload-alt text-5xl mb-4"></i>
                      <p>等待上传中...</p>
                    </div>
                  )}
                  {analyzing && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center p-4">
                      <div className="w-12 h-12 border-4 border-red-600 border-t-amber-400 rounded-full animate-spin mb-4"></div>
                      <p className="text-red-600 font-bold">AI 正在深度解析图像结构...</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <h3 className="text-2xl font-bold text-amber-600 mb-4 flex items-center gap-2">
                    <i className="fas fa-magic"></i>
                    倒推提示词 (Reverse Prompt)
                  </h3>
                  <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100 min-h-[150px]">
                    {analysisResult ? (
                      <p className="text-gray-700 leading-relaxed italic">"{analysisResult.reversePrompt}"</p>
                    ) : (
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-5/6 animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-4/6 animate-pulse"></div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <i className="fas fa-tags"></i>
                    核心创意关键词
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {analysisResult ? (
                      analysisResult.keywords.map((kw, idx) => (
                        <span key={idx} className="px-4 py-2 bg-red-100 text-red-700 rounded-full font-bold border border-red-200 shadow-sm">
                          {kw}
                        </span>
                      ))
                    ) : (
                      [...Array(5)].map((_, i) => (
                        <div key={i} className="h-10 w-24 bg-gray-200 rounded-full animate-pulse"></div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Extended Prompts Section */}
            <div className="bg-red-50/50 rounded-3xl p-8 border border-red-100">
              <div className="text-center mb-12">
                <h3 className="text-3xl font-bold text-red-700">基于该风格的 10 个延展创意</h3>
                <p className="text-gray-600 mt-2">AI 深度学习了您提供的风格，并针对2026马年进行了二次创作</p>
              </div>

              {analyzing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-white/50 animate-pulse h-80 rounded-2xl border border-gray-200"></div>
                  ))}
                </div>
              ) : analysisResult ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {analysisResult.extendedPrompts.map((item) => (
                    <PromptCard key={item.id} item={item} onPreview={setPreviewItem} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 text-gray-400">
                   请先上传图片以获得创意延展
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Preview Modal */}
      {previewItem && (
        <PreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />
      )}

      {/* Footer Navigation */}
      <footer className="fixed bottom-0 left-0 w-full bg-white/90 backdrop-blur-md border-t border-gray-100 py-3 px-6 md:hidden z-50 flex justify-around items-center shadow-2xl">
        <button onClick={() => setActiveSection(AppSection.HOME)} className={`flex flex-col items-center ${activeSection === AppSection.HOME ? 'text-red-600' : 'text-gray-400'}`}>
          <i className="fas fa-home text-xl"></i>
          <span className="text-[10px] mt-1">首页</span>
        </button>
        <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center -mt-8">
          <div className="w-14 h-14 rounded-full red-packet-gradient shadow-lg flex items-center justify-center text-white text-2xl border-4 border-white">
            <i className="fas fa-plus"></i>
          </div>
          <span className="text-[10px] mt-1 text-red-600 font-bold">上传创意</span>
        </button>
        <button onClick={() => setActiveSection(AppSection.REVERSE)} className={`flex flex-col items-center ${activeSection === AppSection.REVERSE ? 'text-red-600' : 'text-gray-400'}`}>
          <i className="fas fa-chart-pie text-xl"></i>
          <span className="text-[10px] mt-1">分析</span>
        </button>
      </footer>

      {/* Desktop Helper */}
      <div className="hidden md:block fixed bottom-8 right-8 z-40">
        <button 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-red-600 border border-red-100 hover:bg-red-50 transition-colors"
        >
          <i className="fas fa-arrow-up"></i>
        </button>
      </div>
    </div>
  );
};

export default App;
