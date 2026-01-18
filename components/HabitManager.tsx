
import React, { useState } from 'react';
import { Habit } from '../types';
import { supabase } from '../services/supabaseClient';

interface HabitManagerProps {
  habits: Habit[];
  setHabits: React.Dispatch<React.SetStateAction<Habit[]>>;
}

export const HabitManager: React.FC<HabitManagerProps> = ({ habits, setHabits }) => {
  const [newHabitName, setNewHabitName] = useState('');
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  
  const syncToSupabase = async (updatedHabits: Habit[], singleHabit?: Habit, isDelete: boolean = false) => {
    setHabits(updatedHabits);
    if (singleHabit) {
      if (isDelete) {
        await supabase.from('habits').delete().eq('id', singleHabit.id);
      } else {
        await supabase.from('habits').upsert(singleHabit);
      }
    }
  };

  const addHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    
    const newHabit: Habit = {
      id: Math.random().toString(36).substr(2, 9),
      name: newHabitName,
      streak: 0,
      completedToday: false,
      history: []
    };
    
    await syncToSupabase([...habits, newHabit], newHabit);
    setNewHabitName('');
  };

  const toggleHabit = async (id: string) => {
    const today = new Date().toISOString().split('T')[0];
    const updated = habits.map(h => {
      if (h.id === id) {
        const isCurrentlyCompleted = h.completedToday;
        const newHistory = isCurrentlyCompleted 
          ? h.history.filter(d => d !== today)
          : [...h.history, today];
        const newStreak = isCurrentlyCompleted ? Math.max(0, h.streak - 1) : h.streak + 1;
        return { ...h, completedToday: !isCurrentlyCompleted, streak: newStreak, history: newHistory };
      }
      return h;
    });
    const habit = updated.find(h => h.id === id);
    await syncToSupabase(updated, habit);
  };

  const deleteHabit = async (id: string) => {
    const habitToDelete = habits.find(h => h.id === id);
    const updated = habits.filter(h => h.id !== id);
    await syncToSupabase(updated, habitToDelete, true);
  };

  const saveEdit = async () => {
    if (!editingHabit) return;
    const updated = habits.map(h => h.id === editingHabit.id ? editingHabit : h);
    await syncToSupabase(updated, editingHabit);
    setEditingHabit(null);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {editingHabit && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-fadeIn">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-emerald-50">
              <h3 className="text-xl font-bold text-slate-800">Editar Hábito</h3>
              <button onClick={() => setEditingHabit(null)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">Nome do Hábito</label>
                <input
                  type="text"
                  value={editingHabit.name}
                  onChange={(e) => setEditingHabit({...editingHabit, name: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">Sequência Atual (Streak)</label>
                <input
                  type="number"
                  value={editingHabit.streak}
                  onChange={(e) => setEditingHabit({...editingHabit, streak: parseInt(e.target.value) || 0})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
              <button onClick={saveEdit} className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-100 transition-colors">
                Salvar Hábito
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Hábitos Atômicos</h2>
          <p className="text-slate-500">Pequenos passos levam a grandes resultados</p>
        </div>
        
        <form onSubmit={addHabit} className="flex gap-2">
          <input
            type="text"
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            placeholder="Nome do novo hábito..."
            className="px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none w-full md:w-64"
          />
          <button type="submit" className="bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors font-medium">
            Rastrear
          </button>
        </form>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {habits.map((habit) => (
          <div key={habit.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between group">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-800">{habit.name}</h3>
                <p className="text-orange-500 font-bold flex items-center mt-1">
                  <span className="mr-2">🔥</span> Sequência de {habit.streak} Dias
                </p>
              </div>
              <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => setEditingHabit(habit)} className="text-slate-300 hover:text-indigo-500 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-5M18.364 5.364a2.121 2.121 0 013 3L11.75 18.5H8.75V15.5L18.364 5.364z" /></svg>
                </button>
                <button onClick={() => deleteHabit(habit.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>

            <button
              onClick={() => toggleHabit(habit.id)}
              className={`w-full py-4 rounded-xl font-bold transition-all transform active:scale-95 ${
                habit.completedToday 
                  ? 'bg-emerald-50 text-emerald-600 border-2 border-emerald-500' 
                  : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-100'
              }`}
            >
              {habit.completedToday ? 'Concluído Hoje!' : 'Marcar como Feito'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
