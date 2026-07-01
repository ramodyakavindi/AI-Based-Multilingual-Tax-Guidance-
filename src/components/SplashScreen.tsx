import { useEffect } from 'react';
import { Shield, Sparkles } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export default function SplashScreen() {
  const { setCurrentPage } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage('welcome');
    }, 3000);
    return () => clearTimeout(timer);
  }, [setCurrentPage]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#005BAC] via-[#0369a1] to-[#0F766E]" />

      {/* Decorative circles */}
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 rounded-full bg-white/5 blur-3xl" />
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 rounded-full bg-white/5 blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/3 blur-3xl" />

      {/* Animated grid */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center animate-fade-in">
        {/* Logo */}
        <div className="relative mb-8">
          <div className="w-28 h-28 bg-white/15 backdrop-blur-sm rounded-3xl flex items-center justify-center border border-white/20 shadow-2xl">
            <Shield className="w-14 h-14 text-white" strokeWidth={1.5} />
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-[#F59E0B] rounded-full flex items-center justify-center shadow-lg">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
        </div>

        {/* Project name */}
        <div className="text-center mb-2">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="px-3 py-1 bg-white/20 rounded-full text-white/90 text-xs font-medium tracking-widest uppercase font-inter">
              Sri Lanka IRD
            </span>
          </div>
          <h1 className="font-poppins font-bold text-white text-3xl md:text-4xl leading-tight max-w-sm text-center">
            AI-Based Multilingual
          </h1>
          <h1 className="font-poppins font-bold text-[#F59E0B] text-3xl md:text-4xl leading-tight">
            Tax Guidance System
          </h1>
        </div>

        <p className="text-white/70 font-inter text-sm mt-3 tracking-wide">
          Powered by Artificial Intelligence & NLP
        </p>

        {/* Loading indicator */}
        <div className="mt-14 flex flex-col items-center gap-4">
          <div className="flex gap-2">
            {[0, 1, 2, 3, 4].map(i => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-white/60"
                style={{
                  animation: `pulse 1.5s ease-in-out ${i * 0.15}s infinite`,
                }}
              />
            ))}
          </div>
          <p className="text-white/50 text-xs font-inter">Initializing secure connection...</p>
        </div>
      </div>

      {/* Bottom badges */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-6 px-4">
        {['Secure', 'Multilingual', 'AI-Powered'].map(badge => (
          <div key={badge} className="flex items-center gap-1.5 text-white/50 text-xs font-inter">
            <div className="w-1.5 h-1.5 rounded-full bg-[#0F766E]" />
            {badge}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
}
