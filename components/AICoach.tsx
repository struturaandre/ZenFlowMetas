
import React, { useState, useEffect } from 'react';
import { Task, Habit, WeeklyGoal } from '../types';
import { getAIPerformanceReview, generateRoutinePlan } from '../services/geminiService';

interface AICoachProps {
  tasks: Task[];
  habits: Habit[];
  goals: WeeklyGoal[];
}

export const AICoach: React.FC<AICoachProps> = ({ tasks, habits, goals }) => {
  const [review, setReview] = useState<{ summary: string; tips: string[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [focusInput, setFocusInput] = useState('');
  const [routine, setRoutine] = useState<{ step: string; duration: string }[] | null>(null);

  const fetchReview = async () => {
    setLoading(true);
    const data = await getAIPerformanceReview(tasks, habits, goals);
    setReview(data);
    setLoading(false);
  };

  const fetchRoutine = async () => {
    if (!focusInput.trim()) return;
    setLoading(true);
    const data = await generateRoutinePlan(focusInput);
    setRoutine(data.routine);
    setLoading(false);
  };

  useEffect(() => {
    fetchReview();
  }, []);

  return (
    <div className="space-y-8 animate-fadeIn">
      <header>
        <h2 className="text-2xl font-bold text-slate-800">Mentor de Produtividade IA</h2>
        <p className="text-slate-500">Impulsionado pelo Gemini para otimização inteligente</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <section className="lg:col-span-2 bg-indigo-900 text-white p-8 rounded-3xl shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center space-x-2 mb-6">
              <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.989-2.386l-.548-.547z" /></svg>
              </div>
              <h3 className="text-xl font-bold">Auditoria de Desempenho</h3>
            </div>

            {loading && !review ? (
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-indigo-800 rounded w-3/4"></div>
                <div className="h-4 bg-indigo-800 rounded w-1/2"></div>
                <div className="h-4 bg-indigo-800 rounded w-5/6"></div>
              </div>
            ) : review ? (
              <div className="space-y-6">
                <p className="text-indigo-100 text-lg leading-relaxed">{review.summary}</p>
                <div className="space-y-3">
                  <h4 className="font-bold text-indigo-300 uppercase tracking-widest text-xs">Dicas Práticas</h4>
                  {review.tips.map((tip, i) => (
                    <div key={i} className="flex items-center bg-indigo-800 bg-opacity-50 p-3 rounded-xl">
                      <span className="w-6 h-6 bg-indigo-600 rounded-lg flex items-center justify-center text-xs font-bold mr-3">{i + 1}</span>
                      <p className="text-indigo-50">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            
            <button 
              onClick={fetchReview}
              className="mt-8 text-sm font-bold bg-white text-indigo-900 px-6 py-2 rounded-xl hover:bg-indigo-50 transition-colors"
            >
              Recalcular Auditoria
            </button>
          </div>
          
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-800 rounded-full -mr-20 -mt-20 opacity-20"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-800 rounded-full -ml-10 -mb-10 opacity-20"></div>
        </section>

        <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Planejador de Rotina</h3>
          <p className="text-sm text-slate-500 mb-4">Peça à IA para desenhar uma rotina baseada no seu foco atual.</p>
          
          <div className="space-y-4">
            <input
              type="text"
              value={focusInput}
              onChange={(e) => setFocusInput(e.target.value)}
              placeholder="Ex: Estudar IA, Fitness, Alívio de estresse"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            />
            <button
              onClick={fetchRoutine}
              disabled={loading || !focusInput}
              className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors disabled:opacity-50"
            >
              {loading ? 'Pensando...' : 'Gerar Plano'}
            </button>
          </div>

          {routine && (
            <div className="mt-6 space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Passos Recomendados</h4>
              {routine.map((item, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-sm text-slate-700 font-medium">{item.step}</span>
                  <span className="text-xs font-bold text-indigo-600">{item.duration}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
