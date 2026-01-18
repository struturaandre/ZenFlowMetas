
import React from 'react';
import { Task, Habit, WeeklyGoal } from '../types';

interface DashboardProps {
  tasks: Task[];
  habits: Habit[];
  goals: WeeklyGoal[];
}

export const Dashboard: React.FC<DashboardProps> = ({ tasks, habits, goals }) => {
  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = tasks.length - completedTasks;
  const streakAvg = habits.length > 0 ? habits.reduce((acc, h) => acc + h.streak, 0) / habits.length : 0;
  
  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-8 animate-fadeIn">
      <header>
        <h2 className="text-3xl font-bold text-slate-800">Bem-vindo de volta!</h2>
        <p className="text-slate-500 capitalize">{today}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            </div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full uppercase">Hoje</span>
          </div>
          <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Tarefas</h3>
          <p className="text-2xl font-bold text-slate-800 mt-1">{pendingTasks} Pendentes</p>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-4">
            <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${tasks.length ? (completedTasks / tasks.length) * 100 : 0}%` }}></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full uppercase">Rotina</span>
          </div>
          <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Hábitos</h3>
          <p className="text-2xl font-bold text-slate-800 mt-1">{streakAvg.toFixed(1)} Dias de Sequência</p>
          <p className="text-xs text-slate-400 mt-2">Média em {habits.length} hábitos</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            </div>
            <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-full uppercase">Semanal</span>
          </div>
          <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Metas</h3>
          <p className="text-2xl font-bold text-slate-800 mt-1">{goals.filter(g => g.completed).length}/{goals.length} Batidas</p>
          <p className="text-xs text-slate-400 mt-2">Objetivos ativos nesta semana</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Tarefas de Foco</h3>
          <div className="space-y-3">
            {tasks.filter(t => !t.completed).slice(0, 4).map(task => (
              <div key={task.id} className="flex items-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-2 h-2 rounded-full bg-indigo-500 mr-3"></div>
                <span className="text-slate-700 flex-1 font-medium">{task.title}</span>
                <span className="text-xs text-slate-400 font-semibold uppercase">{task.category}</span>
              </div>
            ))}
            {tasks.filter(t => !t.completed).length === 0 && (
              <p className="text-slate-400 italic py-4">Tudo em dia! Hora de planejar novas tarefas.</p>
            )}
          </div>
        </section>

        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Hábitos de Hoje</h3>
          <div className="space-y-3">
            {habits.slice(0, 4).map(habit => (
              <div key={habit.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100">
                <span className="text-slate-700 font-medium">{habit.name}</span>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-orange-500 font-bold">🔥 {habit.streak}</span>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${habit.completedToday ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-300'}`}>
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                </div>
              </div>
            ))}
            {habits.length === 0 && <p className="text-slate-400 italic py-4">Nenhum hábito rastreado ainda.</p>}
          </div>
        </section>
      </div>
    </div>
  );
};
