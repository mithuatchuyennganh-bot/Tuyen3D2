
import React, { useState, useRef, useEffect } from 'react';
import { 
  Plus, 
  Image as ImageIcon, 
  Box, 
  Leaf, 
  Lightbulb, 
  Wrench, 
  ChevronRight,
  Sparkles,
  RefreshCw,
  Layers,
  Zap
} from 'lucide-react';
import { processSketch } from './services/geminiService';
import { Message, AnalysisResult } from './types';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingStage, setLoadingStage] = useState<string>('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isProcessing]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!selectedImage || isProcessing) return;

    const userMessage: Message = {
      role: 'user',
      content: "Hãy biến bức vẽ này thành sản phẩm 3D và hướng dẫn tôi làm từ vật liệu tái chế ở vùng nông thôn.",
      image: selectedImage
    };

    setMessages(prev => [...prev, userMessage]);
    setIsProcessing(true);
    setLoadingStage('Đang tạo mô hình 3D...');
    setError(null);

    try {
      const result = await processSketch(selectedImage);
      const assistantMessage: Message = {
        role: 'assistant',
        content: "Tôi đã hoàn thành bản thiết kế 3D và hướng dẫn tái chế cho bạn!",
        result
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      setError("Có lỗi xảy ra trong quá trình xử lý. Vui lòng thử lại.");
      console.error(err);
    } finally {
      setIsProcessing(false);
      setLoadingStage('');
      setSelectedImage(null);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto bg-white shadow-2xl overflow-hidden relative border-x border-slate-200">
      {/* Header */}
      <header className="bg-gradient-to-r from-emerald-600 to-teal-700 p-4 text-white flex items-center justify-between sticky top-0 z-10 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm border border-white/30 shadow-inner">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Tuyen3D2</h1>
            <p className="text-[10px] text-emerald-100 uppercase tracking-widest font-semibold opacity-90">Kỹ sư tái chế tương lai</p>
          </div>
        </div>
        <div className="flex gap-2">
           <button onClick={() => window.location.reload()} className="p-2 hover:bg-white/10 rounded-full transition-all">
              <RefreshCw className="w-5 h-5" />
           </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50"
      >
        {messages.length === 0 && !isProcessing && (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-8">
            <div className="relative">
                <div className="absolute inset-0 bg-emerald-100 rounded-full scale-[1.8] animate-pulse opacity-50"></div>
                <div className="relative bg-white text-emerald-600 p-6 rounded-3xl shadow-xl border border-emerald-100 animate-float">
                    <Sparkles className="w-16 h-16" />
                </div>
            </div>
            <div className="max-w-md">
                <h2 className="text-3xl font-extrabold text-slate-800 mb-3">Chào mừng bạn!</h2>
                <p className="text-slate-600 mb-6 leading-relaxed">
                  Tuyen3D2 sẽ biến những nét vẽ phác thảo đơn giản của bạn thành <b>mô hình 3D sống động</b> và hướng dẫn bạn chế tác bằng vật liệu tái chế tại chỗ.
                </p>
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col items-center shadow-sm hover:shadow-md transition-shadow">
                        <ImageIcon className="w-6 h-6 text-emerald-500 mb-2" />
                        <span className="text-sm font-semibold">Tải Sketch</span>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col items-center shadow-sm hover:shadow-md transition-shadow">
                        <Zap className="w-6 h-6 text-amber-500 mb-2" />
                        <span className="text-sm font-semibold">Hiện thực hóa 3D</span>
                    </div>
                </div>
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
            {msg.role === 'user' ? (
              <div className="max-w-[85%] space-y-3">
                {msg.image && (
                  <div className="rounded-2xl overflow-hidden border-4 border-white shadow-xl ring-1 ring-slate-200">
                    <img src={msg.image} alt="User sketch" className="w-full h-auto object-cover max-h-64" />
                  </div>
                )}
                <div className="bg-emerald-600 text-white p-4 rounded-2xl rounded-tr-none shadow-lg">
                  <p className="text-sm italic font-medium opacity-90">"{msg.content}"</p>
                </div>
              </div>
            ) : (
              <div className="max-w-full w-full space-y-6">
                <div className="bg-white p-6 rounded-3xl rounded-tl-none shadow-xl border border-slate-200 relative">
                  <div className="flex items-center justify-between mb-6 border-b pb-3">
                    <div className="flex items-center gap-2 text-emerald-700 font-bold">
                      <Sparkles className="w-6 h-6" />
                      <span className="text-lg tracking-tight uppercase">Kết quả 3D</span>
                    </div>
                  </div>
                  
                  {/* Generated 3D Image Display */}
                  {msg.result?.generatedImage && (
                    <div className="mb-8 space-y-2">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Bản thiết kế 3D mô phỏng:</p>
                      <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-emerald-50 ring-1 ring-emerald-200 group relative">
                        <img src={msg.result.generatedImage} alt="Generated 3D Render" className="w-full h-auto transition-transform duration-700 group-hover:scale-105" />
                        <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                          Concept 3D
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mb-6">
                    <h3 className="text-emerald-800 font-bold mb-2 flex items-center gap-2">
                      <Box className="w-5 h-5" /> Tầm nhìn ý tưởng
                    </h3>
                    <p className="text-slate-700 leading-relaxed italic">{msg.result?.analysis}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-2xl border border-blue-100 shadow-sm">
                      <div className="flex items-center gap-2 mb-3 text-blue-700 font-bold">
                        <Zap className="w-4 h-4" />
                        <span className="text-sm">ĐẶC TÍNH 3D</span>
                      </div>
                      <div className="space-y-3 text-xs text-slate-600">
                        <p className="bg-white/50 p-2 rounded-lg"><strong>Bề mặt:</strong> {msg.result?.threeDDescription.textures}</p>
                        <p className="bg-white/50 p-2 rounded-lg"><strong>Đổ bóng:</strong> {msg.result?.threeDDescription.lighting}</p>
                        <p className="bg-white/50 p-2 rounded-lg"><strong>Chi tiết:</strong> {msg.result?.threeDDescription.details}</p>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-5 rounded-2xl border border-amber-100 shadow-sm">
                      <div className="flex items-center gap-2 mb-3 text-amber-700 font-bold">
                        <Leaf className="w-4 h-4" />
                        <span className="text-sm">VẬT LIỆU TÁI CHẾ</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {msg.result?.diyGuide.materials.map((m, i) => (
                          <span key={i} className="bg-white px-2 py-1 rounded-md text-[11px] font-medium border border-amber-200 text-amber-800">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 shadow-inner">
                    <div className="flex items-center gap-2 mb-6 text-emerald-700 font-bold">
                      <Wrench className="w-5 h-5" />
                      <span>HÀNH TRÌNH CHẾ TÁC (DIY)</span>
                    </div>
                    <div className="space-y-6">
                      {msg.result?.diyGuide.steps.map((step, i) => (
                        <div key={i} className="flex gap-4 group">
                          <div className="flex-shrink-0 w-8 h-8 bg-emerald-600 text-white rounded-xl flex items-center justify-center text-sm font-bold shadow-md group-hover:scale-110 transition-transform">
                            {i + 1}
                          </div>
                          <p className="text-sm text-slate-700 pt-1 leading-relaxed">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold">
                      <Lightbulb className="w-4 h-4 animate-bounce" />
                      <span>Lời khuyên của Nghệ nhân Tuyen3D2</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">ID: {Math.random().toString(36).substr(2, 6).toUpperCase()}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {isProcessing && (
          <div className="flex flex-col items-center py-12 space-y-6">
            <div className="relative w-24 h-24">
               <div className="absolute inset-0 rounded-3xl border-4 border-emerald-100 border-t-emerald-600 animate-spin"></div>
               <div className="absolute inset-4 bg-emerald-50 rounded-2xl flex items-center justify-center shadow-inner">
                  <Box className="w-8 h-8 text-emerald-600 animate-pulse" />
               </div>
            </div>
            <div className="text-center space-y-2">
               <p className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-700 animate-pulse">
                 {loadingStage || 'Đang kiến tạo...'}
               </p>
               <p className="text-xs text-slate-500 font-medium tracking-wide">Tuyen3D2 đang chuyển hóa nét vẽ thành hiện thực</p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-600 p-5 rounded-2xl border border-red-200 text-sm font-medium flex items-center gap-3">
            <span className="bg-red-500 text-white p-1 rounded-full text-[10px]">!</span>
            {error}
          </div>
        )}
      </div>

      {/* Input Section */}
      <div className="p-6 bg-white border-t border-slate-200 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
        {selectedImage && (
          <div className="mb-6 flex items-center gap-4 bg-slate-50 p-3 rounded-2xl border border-slate-200 animate-in slide-in-from-bottom-2">
            <div className="relative w-20 h-20 shrink-0">
              <img 
                src={selectedImage} 
                alt="Preview" 
                className="w-full h-full object-cover rounded-xl border-2 border-emerald-500 shadow-md" 
              />
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg hover:bg-red-600 active:scale-90 transition-all"
              >
                <Plus className="w-3 h-3 rotate-45" />
              </button>
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-slate-700">Đã chọn phác thảo</p>
              <p className="text-[10px] text-slate-400">Sẵn sàng để chuyển đổi 3D</p>
            </div>
          </div>
        )}
        
        <div className="flex items-center gap-3">
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
            accept="image/*"
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="bg-emerald-50 p-4 rounded-2xl text-emerald-600 hover:bg-emerald-100 transition-all shadow-sm border border-emerald-100 group"
            title="Tải ảnh phác thảo"
          >
            <Plus className="w-7 h-7 group-hover:rotate-90 transition-transform" />
          </button>
          
          <button 
            onClick={handleSubmit}
            disabled={!selectedImage || isProcessing}
            className={`flex-1 flex items-center justify-center gap-3 p-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-xl ${
              !selectedImage || isProcessing 
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200 shadow-none' 
              : 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:shadow-emerald-200 hover:-translate-y-1 active:translate-y-0 active:scale-95'
            }`}
          >
            {isProcessing ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <span>BIẾN HÌNH 3D</span>
                <ChevronRight className="w-6 h-6" />
              </>
            )}
          </button>
        </div>
        <p className="text-[9px] text-slate-400 mt-4 text-center uppercase tracking-[0.2em] font-bold">
           Biến phác thảo 2D thành tuyệt tác 3D tái chế
        </p>
      </div>
    </div>
  );
};

export default App;
