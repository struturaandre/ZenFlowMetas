
import React, { useState } from 'react';
import { WeeklyGoal } from '../types';
import { supabase } from '../services/supabaseClient';

interface GoalManagerProps {
  goals: WeeklyGoal[];
  setGoals: React.Dispatch<React.SetStateAction<WeeklyGoal[]>>;
}

export const GoalManager: React.FC<GoalManagerProps> = ({ goals, setGoals }) => {
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [targetVal, setTargetVal] = useState(1);
  const [editingGoal, setEditingGoal] = useState<WeeklyGoal | null>(null);

  const syncToSupabase = async (updatedGoals: WeeklyGoal[], singleGoal?: WeeklyGoal, isDelete: boolean = false) => {
    setGoals(updatedGoals);
    if (singleGoal) {
      if (isDelete) {
        await supabase.from('goals').delete().eq('id', singleGoal.id);
      } else {
        await supabase.from('goals').upsert(singleGoal);
      }
    }
  };

  const addGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;

    const newGoal: WeeklyGoal = {
      id: Math.random().toString(36).substr(2, 9),
      title: newGoalTitle,
      current: 0,
      target: targetVal,
      completed: false
    };

    await syncToSupabase([...goals, newGoal], newGoal);
    setNewGoalTitle('');
    setTargetVal(1);
  };

  const updateProgress = async (id: string, delta: number) => {
    const updated = goals.map(g => {
      if (g.id === id) {
        const next = Math.max(0, Math.min(g.target, g.current + delta));
        return { ...g, current: next, completed: next >= g.target };
      }
      return g;
    });
    const goal = updated.find(g => g.id === id);
    await syncToSupabase(updated, goal);
  };

  const deleteGoal = async (id: string) => {
    const goalToDelete = goals.find(g => g.id === id);
    const updated = goals.filter(g => g.id !== id);
    await syncToSupabase(updated, goalToDelete, true);
  };

  const saveEdit = async () => {
    if (!editingGoal) return;
    const updated = goals.map(g => g.id === editingGoal.id ? editingGoal : g);
    await syncToSupabase(updated, editingGoal);
    setEditingGoal(null);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {editingGoal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-fadeIn">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-purple-50">
              <h3 className="text-xl font-bold text-slate-800">Editar Meta</h3>
              <button onClick={() => setEditingGoal(null)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">Título da Meta</label>
                <input
                  type="text"
                  value={editingGoal.title}
                  onChange={(e) => setEditingGoal({...editingGoal, title: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">Alvo (Target)</label>
                <input
                  type="number"
                  value={editingGoal.target}
                  onChange={(e) => setEditingGoal({...editingGoal, target: parseInt(e.target.value) || 1})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <button onClick={saveEdit} className="w-full bg-purple-600 text-white py-3 rounded-xl font-bold hover:bg-purple-700 shadow-lg shadow-purple-100 transition-colors">
                Salvar Meta
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Missões Semanais</h2>
          <p className="text-slate-500">Grandes alvos para os próximos 7 dias</p>
        </div>
        
        <form onSubmit={addGoal} className="flex gap-2">
          <input
            type="text"
            value={newGoalTitle}
            onChange={(e) => setNewGoalTitle(e.target.value)}
            placeholder="Ex: Ir à academia..."
            className="px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none w-full md:w-64"
          />
          <input
            type="number"
            value={targetVal}
            onChange={(e) => setTargetVal(parseInt(e.target.value))}
            min="1"
            className="w-20 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          <button type="submit" className="bg-purple-600 text-white px-4 py-2 rounded-xl hover:bg-purple-700 transition-colors font-medium">
            Set Goal
          </button>
        </form>
      </header>

      <div className="grid grid-cols-1 gap-6">
        {goals.map((goal) => (
          <div key={goal.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center gap-6 group">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className={`text-xl font-bold ${goal.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                  {goal.title}
                </h3>
                <span className="text-sm font-bold text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
                  {goal.current} / {goal.target}
                </span>
              </div>
              <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${goal.completed ? 'bg-emerald-500' : 'bg-purple-500'}`}
                  style={{ width: `${(goal.current / goal.target) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button onClick={() => updateProgress(goal.id, -1)} className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-500">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
              </button>
              <button onClick={() => updateProgress(goal.id, 1)} className="p-2 bg-slate-800 text-white rounded-xl hover:bg-slate-900">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              </button>
              
              <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity ml-4">
                <button onClick={() => setEditingGoal(goal)} className="text-slate-300 hover:text-indigo-500 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-5M18.364 5.364a2.121 2.121 0 013 3L11.75 18.5H8.75V15.5L18.364 5.364z" /></svg>
                </button>
                <button onClick={() => deleteGoal(goal.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
