
import React, { useState } from 'react';
import { Task, Category, SubTask } from '../types';
import { supabase } from '../services/supabaseClient';

interface TaskManagerProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

export const TaskManager: React.FC<TaskManagerProps> = ({ tasks, setTasks }) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newCategory, setNewCategory] = useState<Category>('Trabalho');
  const [activeTab, setActiveTab] = useState<'Todas' | Category>('Todas');
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const syncToSupabase = async (updatedTasks: Task[], singleTask?: Task, isDelete: boolean = false) => {
    setTasks(updatedTasks);
    if (singleTask) {
      if (isDelete) {
        await supabase.from('tasks').delete().eq('id', singleTask.id);
      } else {
        await supabase.from('tasks').upsert(singleTask);
      }
    }
  };

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title: newTaskTitle,
      category: newCategory,
      completed: false,
      subtasks: [],
      createdAt: Date.now()
    };
    
    await syncToSupabase([newTask, ...tasks], newTask);
    setNewTaskTitle('');
  };

  const toggleTask = async (id: string) => {
    const updated = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    const task = updated.find(t => t.id === id);
    await syncToSupabase(updated, task);
  };

  const deleteTask = async (id: string) => {
    const taskToDelete = tasks.find(t => t.id === id);
    const updated = tasks.filter(t => t.id !== id);
    await syncToSupabase(updated, taskToDelete, true);
  };

  const saveEdit = async () => {
    if (!editingTask) return;
    const updated = tasks.map(t => t.id === editingTask.id ? editingTask : t);
    await syncToSupabase(updated, editingTask);
    setEditingTask(null);
  };

  const filteredTasks = activeTab === 'Todas' ? tasks : tasks.filter(t => t.category === activeTab);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Modal de Edição */}
      {editingTask && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-fadeIn">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-indigo-50">
              <h3 className="text-xl font-bold text-slate-800">Editar Tarefa</h3>
              <button onClick={() => setEditingTask(null)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">Título</label>
                <input
                  type="text"
                  value={editingTask.title}
                  onChange={(e) => setEditingTask({...editingTask, title: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">Categoria</label>
                <select
                  value={editingTask.category}
                  onChange={(e) => setEditingTask({...editingTask, category: e.target.value as Category})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                >
                  <option value="Trabalho">Trabalho</option>
                  <option value="Pessoal">Pessoal</option>
                  <option value="Saúde">Saúde</option>
                  <option value="Finanças">Finanças</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              <button
                onClick={saveEdit}
                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
              >
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Lista Mestra</h2>
          <p className="text-slate-500">Gerencie seu foco diário</p>
        </div>
        
        <form onSubmit={addTask} className="flex gap-2">
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Adicionar nova tarefa..."
            className="px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none w-full md:w-64"
          />
          <button type="submit" className="bg-indigo-600 text-white p-2 rounded-xl hover:bg-indigo-700 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          </button>
        </form>
      </header>

      <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
        {['Todas', 'Trabalho', 'Pessoal', 'Saúde', 'Finanças', 'Outro'].map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveTab(cat as any)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === cat ? 'bg-indigo-600 text-white' : 'bg-white text-slate-500 hover:bg-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredTasks.map((task) => (
          <div key={task.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 group transition-all hover:shadow-md">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <button
                  onClick={() => toggleTask(task.id)}
                  className={`mt-1 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-colors ${
                    task.completed ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-300'
                  }`}
                >
                  {task.completed && <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                </button>
                <div>
                  <h4 className={`text-lg font-semibold ${task.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                    {task.title}
                  </h4>
                  <div className="flex items-center space-x-3 mt-1">
                    <span className="text-xs font-bold px-2 py-1 rounded bg-slate-100 text-slate-500 uppercase">{task.category}</span>
                    <span className="text-xs text-slate-400">{new Date(task.createdAt).toLocaleDateString('pt-BR')}</span>
                  </div>
                </div>
              </div>
              <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => setEditingTask(task)} className="text-slate-300 hover:text-indigo-500 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-5M18.364 5.364a2.121 2.121 0 013 3L11.75 18.5H8.75V15.5L18.364 5.364z" /></svg>
                </button>
                <button onClick={() => deleteTask(task.id)} className="text-slate-300 hover:text-red-500 transition-colors">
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
