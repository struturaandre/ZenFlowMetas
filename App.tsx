
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { TaskManager } from './components/TaskManager';
import { HabitManager } from './components/HabitManager';
import { GoalManager } from './components/GoalManager';
import { AICoach } from './components/AICoach';
import { Auth } from './components/Auth';
import { View, Task, Habit, WeeklyGoal } from './types';
import { supabase } from './services/supabaseClient';

const App: React.FC = () => {
  const [session, setSession] = useState<any>(null);
  const [activeView, setActiveView] = useState<View>('Dashboard');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [goals, setGoals] = useState<WeeklyGoal[]>([]);
  const [loading, setLoading] = useState(true);

  // Monitorar estado de autenticação
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Carregar dados iniciais do Supabase quando o usuário estiver logado
  useEffect(() => {
    if (!session) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const { data: tasksData } = await supabase.from('tasks').select('*').order('createdAt', { ascending: false });
        const { data: habitsData } = await supabase.from('habits').select('*');
        const { data: goalsData } = await supabase.from('goals').select('*');

        if (tasksData) setTasks(tasksData);
        if (habitsData) setHabits(habitsData);
        if (goalsData) setGoals(goalsData);
      } catch (error) {
        console.error("Erro ao carregar dados do Supabase:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [session]);

  if (loading && !session) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!session) {
    return <Auth />;
  }

  const renderContent = () => {
    switch (activeView) {
      case 'Dashboard':
        return <Dashboard tasks={tasks} habits={habits} goals={goals} />;
      case 'Tarefas':
        return <TaskManager tasks={tasks} setTasks={setTasks} />;
      case 'Hábitos':
        return <HabitManager habits={habits} setHabits={setHabits} />;
      case 'Metas':
        return <GoalManager goals={goals} setGoals={setGoals} />;
      case 'Mentor IA':
        return <AICoach tasks={tasks} habits={habits} goals={goals} />;
      default:
        return <Dashboard tasks={tasks} habits={habits} goals={goals} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 overflow-hidden">
      <Sidebar activeView={activeView} setActiveView={setActiveView} userEmail={session.user.email} />
      <main className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-8">
        <div className="max-w-6xl mx-auto h-full">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
