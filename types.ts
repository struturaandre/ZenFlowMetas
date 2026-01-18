
export type Category = 'Trabalho' | 'Pessoal' | 'Saúde' | 'Finanças' | 'Outro';

export interface SubTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  category: Category;
  completed: boolean;
  subtasks: SubTask[];
  createdAt: number;
}

export interface Habit {
  id: string;
  name: string;
  streak: number;
  completedToday: boolean;
  history: string[]; // ISO date strings of completed days
}

export interface WeeklyGoal {
  id: string;
  title: string;
  current: number;
  target: number;
  completed: boolean;
}

export type View = 'Dashboard' | 'Tarefas' | 'Hábitos' | 'Metas' | 'Mentor IA';
