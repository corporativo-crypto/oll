import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Star, AlertTriangle, XCircle, Flame } from 'lucide-react';

interface PhaseSummaryProps {
  correct: number;
  incorrect: number;
  accuracy: number;
  title: string;
  onClose: () => void;
}

export function PhaseSummary({ correct, incorrect, accuracy, title, onClose }: PhaseSummaryProps) {
  
  // O cálculo do total garante que a tela nunca fique branca, mesmo se a prop faltar!
  const totalQuestions = correct + incorrect;

  // 🧠 SISTEMA DE FEEDBACK GIGANTE E PERSONALIZADO DA ANA JÚLIA
  const getFeedback = (acc: number) => {
    if (acc === 100) return {
      headline: "Nobel da Química!",
      sub: "Perfeito, Ana! Gabaritou tudo! O jaleco já é praticamente seu. O Melo (e o Ryan) tão orgulhosos demais de você, futura Doutora!",
      color: "text-emerald-500",
      borderColor: "border-emerald-500",
      glow: "bg-emerald-500/20",
      shadow: "shadow-[0_0_40px_rgba(16,185,129,0.6)]",
      Icon: Trophy
    };
    if (acc >= 80) return {
      headline: "Desempenho Absurdo!",
      sub: "Quase a perfeição, Ana Júlia! Já dá até pra ser Enfermeira, hein? Brincadeira, o foco é a Medicina! Continue assim!",
      color: "text-emerald-400",
      borderColor: "border-emerald-400",
      glow: "bg-emerald-400/10",
      shadow: "shadow-[0_0_30px_rgba(52,211,153,0.3)]",
      Icon: Star
    };
    if (acc >= 50) return {
      headline: "No Caminho Certo!",
      sub: "Você tem a base, Ana! Faltou só um pouquinho pra excelência. O Melo tá de olho, então bora revisar esses errinhos e amassar na próxima!",
      color: "text-amber-400",
      borderColor: "border-amber-400",
      glow: "bg-amber-400/10",
      shadow: "shadow-[0_0_30px_rgba(251,191,36,0.3)]",
      Icon: AlertTriangle
    };
    if (acc > 0) return {
      headline: "Eita, Ana...",
      sub: "Essa fase deu uma complicada, né? Não desanima não! O Ryan sabe que você consegue melhorar. Usa esses erros pra fortalecer a mente!",
      color: "text-red-400",
      borderColor: "border-red-400",
      glow: "bg-red-400/10",
      shadow: "shadow-[0_0_30px_rgba(248,113,113,0.3)]",
      Icon: Flame
    };
    return {
      headline: "O Lab Explodiu!",
      sub: "Zerou, Ana? Vish... O jaleco vai ter que esperar um cadinho. Respira fundo, toma uma água e volta pros livros com o Melo agora!",
      color: "text-red-600",
      borderColor: "border-red-600",
      glow: "bg-red-600/20",
      shadow: "shadow-[0_0_40px_rgba(220,38,38,0.5)]",
      Icon: XCircle
    };
  };

  const feedback = getFeedback(accuracy);
  const Icon = feedback.Icon;

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 text-white overflow-y-auto">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="max-w-md w-full bg-zinc-900 border border-zinc-800 p-10 rounded-[3rem] text-center shadow-2xl relative"
      >
        {/* Ícone Dinâmico com a cor correspondente à nota */}
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-zinc-900 border-2 rounded-full flex items-center justify-center ${feedback.borderColor} ${feedback.shadow}`}>
          <Icon className={feedback.color} size={36} />
        </div>

        {/* Textos Personalizados e Engraçados */}
        <div className="mt-8 mb-8">
            <h2 className={`text-3xl font-black italic uppercase tracking-tighter ${feedback.color}`}>
                {feedback.headline}
            </h2>
            <p className="text-zinc-400 text-sm mt-4 font-medium px-2 leading-relaxed">
               "{feedback.sub}"
            </p>
            <div className="w-12 h-1 bg-zinc-800 mx-auto mt-6 rounded-full" />
            <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mt-4">{title}</p>
        </div>

        {/* Porcentagem com Brilho Dinâmico */}
        <div className="bg-black/40 rounded-3xl p-8 mb-8 border border-white/5 relative overflow-hidden">
          <div className="text-6xl font-black text-white mb-2 relative z-10">{accuracy}%</div>
          <div className="text-[10px] text-zinc-500 font-black uppercase tracking-widest relative z-10">Precisão da Análise</div>
          <div className={`absolute inset-0 blur-3xl ${feedback.glow}`} />
        </div>

        {/* Placar de Acertos/Erros */}
        <div className="space-y-3 mb-10 text-left">
          <div className="flex justify-between items-center bg-zinc-800/50 p-4 rounded-2xl border border-white/5">
            <span className="text-zinc-500 text-xs font-bold uppercase">Acertos Limpos:</span>
            <span className="text-emerald-400 font-black text-lg">{correct}</span>
          </div>
          <div className="flex justify-between items-center bg-zinc-800/50 p-4 rounded-2xl border border-white/5">
            <span className="text-zinc-500 text-xs font-bold uppercase">Erros de Percurso:</span>
            <span className="text-red-400 font-black text-lg">{incorrect}</span>
          </div>
          <div className="flex justify-between items-center bg-zinc-800/50 p-4 rounded-2xl border border-white/5">
            <span className="text-zinc-500 text-xs font-bold uppercase">Total de Questões:</span>
            <span className="text-white font-black text-lg">{totalQuestions}</span>
          </div>
        </div>

        {/* Botão de Voltar */}
        <button 
          onClick={onClose}
          className="w-full py-5 rounded-2xl bg-emerald-500 text-black font-black uppercase hover:bg-emerald-400 transition-all text-lg shadow-[0_10px_20px_rgba(16,185,129,0.2)] active:scale-95"
        >
          Retornar ao Painel
        </button>
      </motion.div>
    </div>
  );
}