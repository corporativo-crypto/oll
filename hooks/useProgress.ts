import { useState, useEffect } from 'react';
import { UserProgress } from '../types';

const STORAGE_KEY = 'ana_julia_progress_v2';

const INITIAL_PROGRESS: UserProgress = {
  onboardingCompleted: false,
  completedQuestions: [],
  attempts: {},
  almostCorrect: [],
  unlockedPhases: [
    'p1-1', 'p1-2', 
    'p2-1', 'p2-2', 
    'p3-1', 'p3-2', 
    'p4-1', 'p4-2', 
    'p5-1', 'p5-2'
  ], // Initial unlocked phases (Phase 1 & 2 of each subject)
  xp: 0,
  streak: 0,
  lastStudyDate: null,
  activityLog: {}
};

const getTodayString = () => new Date().toISOString().split('T')[0];

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Migration for old data structure if needed
        return { 
          ...INITIAL_PROGRESS, 
          ...parsed,
          // Ensure arrays are arrays
          unlockedPhases: Array.isArray(parsed.unlockedPhases) ? parsed.unlockedPhases : INITIAL_PROGRESS.unlockedPhases,
          completedQuestions: Array.isArray(parsed.completedQuestions) ? parsed.completedQuestions : INITIAL_PROGRESS.completedQuestions,
          almostCorrect: Array.isArray(parsed.almostCorrect) ? parsed.almostCorrect : INITIAL_PROGRESS.almostCorrect,
        };
      } catch (e) {
        console.error("Failed to parse progress", e);
        return INITIAL_PROGRESS;
      }
    }
    return INITIAL_PROGRESS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [progress]);

  // Check streak on mount
  useEffect(() => {
    const today = getTodayString();
    const lastDate = progress.lastStudyDate;

    if (lastDate && lastDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayString = yesterday.toISOString().split('T')[0];

      if (lastDate !== yesterdayString) {
        // Streak broken
        setProgress(prev => ({ ...prev, streak: 0 }));
      }
    }
  }, []);

  const completeOnboarding = () => {
    setProgress(prev => ({ ...prev, onboardingCompleted: true }));
  };

  const recordAttempt = (questionId: string, isCorrect: boolean, usedHint: boolean) => {
    setProgress(prev => ({
      ...prev,
      attempts: {
        ...prev.attempts,
        [questionId]: (prev.attempts[questionId] || 0) + 1
      }
    }));
  };

  const completeQuestion = (questionId: string, usedHint: boolean, failedAttempts: number) => {
    const today = getTodayString();
    
    setProgress(prev => {
      const isNewCompletion = !prev.completedQuestions.includes(questionId);
      
      let newXp = prev.xp;
      let newStreak = prev.streak;
      let newLastStudyDate = prev.lastStudyDate;
      const newActivityLog = { ...prev.activityLog };

      if (isNewCompletion) {
        // Calculate XP
        // Base XP: 10
        // First try bonus (0 failed attempts): +5
        // Hint penalty: -2
        let earnedXp = 10;
        if (!usedHint && failedAttempts === 0) earnedXp += 5;
        if (usedHint) earnedXp -= 2;
        
        newXp += Math.max(1, earnedXp);

        // Update Activity Log
        newActivityLog[today] = (newActivityLog[today] || 0) + 1;

        // Update Streak
        if (prev.lastStudyDate !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayString = yesterday.toISOString().split('T')[0];
            
            if (prev.lastStudyDate === yesterdayString) {
                newStreak += 1;
            } else {
                newStreak = 1;
            }
            newLastStudyDate = today;
        }
      }

      const newCompleted = isNewCompletion
        ? [...prev.completedQuestions, questionId]
        : prev.completedQuestions;
      
      const newAlmostCorrect = usedHint && !prev.almostCorrect.includes(questionId)
        ? [...prev.almostCorrect, questionId]
        : prev.almostCorrect;

      return {
        ...prev,
        completedQuestions: newCompleted,
        almostCorrect: newAlmostCorrect,
        xp: newXp,
        streak: newStreak,
        lastStudyDate: newLastStudyDate,
        activityLog: newActivityLog
      };
    });
  };

  const unlockPhase = (phaseId: string) => {
    setProgress(prev => {
      if (prev.unlockedPhases.includes(phaseId)) return prev;
      return {
        ...prev,
        unlockedPhases: [...prev.unlockedPhases, phaseId]
      };
    });
  };

  const resetProgress = () => {
    setProgress(INITIAL_PROGRESS);
  };

  return {
    progress,
    completeOnboarding,
    recordAttempt,
    completeQuestion,
    unlockPhase,
    resetProgress
  };
}
