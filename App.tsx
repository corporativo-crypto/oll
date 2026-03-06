import React, { useState, useMemo } from 'react';
import { Dashboard } from './components/Dashboard';
import { QuestionView } from './components/QuestionView';
import { PhaseSummary } from './components/PhaseSummary';
import { questionsData } from './data/questionsData';
import { useProgress } from './hooks/useProgress';

function App() {
  // Puxa as funções do seu useProgress perfeitamente
  const { progress, recordAttempt, completeQuestion, resetProgress } = useProgress();

  // Estados de Navegação
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(null);
  const [activePhaseId, setActivePhaseId] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showSummary, setShowSummary] = useState(false);

  const handleSelectPhase = (subjectId: string, phaseId: string) => {
    setActiveSubjectId(subjectId);
    setActivePhaseId(phaseId);
    setCurrentQuestionIndex(0);
    setShowSummary(false);
  };

  const handleBackToDashboard = () => {
    setActiveSubjectId(null);
    setActivePhaseId(null);
    setCurrentQuestionIndex(0);
    setShowSummary(false);
  };

  // Função Mestre para salvar o progresso
  const handleNextQuestion = (isCorrect: boolean, usedHint: boolean) => {
    const currentSubject = questionsData.subjects.find(s => s.id === activeSubjectId);
    const currentPhase = currentSubject?.phases.find(p => p.id === activePhaseId);
    
    if (!currentPhase) return;

    const currentQuestion = currentPhase.questions[currentQuestionIndex];
    
    // Pega as tentativas acumuladas ANTES desta resposta para o cálculo de XP do hook
    const failedAttempts = progress.attempts[currentQuestion.id] || 0;

    // 🚀 LÓGICA DE SALVAMENTO REAL:
    if (isCorrect) {
      // Se acertou, chama completeQuestion (isso dá XP, Streak e marca como concluído)
      completeQuestion(currentQuestion.id, usedHint, failedAttempts);
    } else {
      // Se errou, apenas registra a tentativa (incrementa o contador de erros)
      recordAttempt(currentQuestion.id, isCorrect, usedHint);
    }

    // Avança para a próxima ou mostra o resumo
    if (currentQuestionIndex < currentPhase.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setShowSummary(true);
    }
  };

  // 🚀 CÁLCULO DE FASES CONCLUÍDAS:
  // Filtra quais fases da questionsData têm TODAS as suas perguntas dentro de progress.completedQuestions
  const completedPhasesIds = useMemo(() => {
    return questionsData.subjects
      .flatMap(s => s.phases)
      .filter(p => 
        p.questions.length > 0 && 
        p.questions.every(q => progress.completedQuestions.includes(q.id))
      )
      .map(p => p.id);
  }, [progress.completedQuestions]);

  // Junta o progresso com as fases calculadas para o Dashboard mostrar "Reações Concluídas"
  const safeProgress: any = {
    ...progress,
    completedPhases: completedPhasesIds, 
  };

  if (activeSubjectId && activePhaseId) {
    const currentSubject = questionsData.subjects.find(s => s.id === activeSubjectId);
    const currentPhase = currentSubject?.phases.find(p => p.id === activePhaseId);

    if (currentSubject && currentPhase) {
      
      // TELA DE RESUMO
      if (showSummary) {
        return (
          <PhaseSummary 
            title={currentPhase.title}
            questions={currentPhase.questions}
            completedQuestions={progress.completedQuestions}
            attempts={progress.attempts}
            onBack={handleBackToDashboard}
            onRetry={() => {
              setCurrentQuestionIndex(0);
              setShowSummary(false);
            }}
          />
        );
      }

      // TELA DE QUESTÕES
      const currentQuestion = currentPhase.questions[currentQuestionIndex];

      return (
         <QuestionView 
            question={currentQuestion}
            onComplete={handleNextQuestion}
            onBack={handleBackToDashboard}
            phase={currentPhase}
            subject={currentSubject}
         />
      );
    }
  }

  return (
    <div className="min-h-screen bg-black">
      <Dashboard 
        subjects={questionsData.subjects || []} 
        progress={safeProgress}
        onSelectPhase={handleSelectPhase}
        onReset={resetProgress}
      />
    </div>
  );
}

export default App;