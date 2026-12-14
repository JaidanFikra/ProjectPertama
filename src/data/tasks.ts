export interface TaskItem {
  id: string;
  title: string;
  course: string;
  deadlineDate: string;
  deadlineTime: string;
  description?: string;
  priority: 'Rendah' | 'Sedang' | 'Tinggi';
  dotColor: string;
}

type Listener = (tasks: TaskItem[]) => void;

const PRIORITY_COLORS: Record<TaskItem['priority'], string> = {
  Tinggi: '#FF3B30',
  Sedang: '#007AFF',
  Rendah: '#34C759',
};

let tasks: TaskItem[] = [
  {
    id: 'task-1',
    title: 'Tugas Matematika Diskrit',
    course: 'Matematika Diskrit',
    deadlineDate: '12 Mei 2026',
    deadlineTime: '10.00',
    priority: 'Sedang',
    dotColor: '#007AFF',
  },
  {
    id: 'task-2',
    title: 'Laporan Praktikum Fisika',
    course: 'Fisika Dasar',
    deadlineDate: '14 Mei 2026',
    deadlineTime: '13.00',
    priority: 'Rendah',
    dotColor: '#34C759',
  },
  {
    id: 'task-3',
    title: 'Tugas Pemrograman Web',
    course: 'Pemrograman Web',
    deadlineDate: '16 Mei 2026',
    deadlineTime: '09.00',
    priority: 'Sedang',
    dotColor: '#FF9500',
  },
  {
    id: 'task-4',
    title: 'Presentasi Basis Data',
    course: 'Basis Data',
    deadlineDate: '18 Mei 2026',
    deadlineTime: '13.00',
    priority: 'Rendah',
    dotColor: '#8E8E93',
  },
  {
    id: 'task-5',
    title: 'Tugas Desain UI/UX',
    course: 'Desain Interaksi',
    deadlineDate: '20 Mei 2026',
    deadlineTime: '14.00',
    priority: 'Sedang',
    dotColor: '#007AFF',
  },
];

const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((listener) => listener([...tasks]));
}

export function getTasks(): TaskItem[] {
  return [...tasks];
}

export function addTask(input: Omit<TaskItem, 'id' | 'dotColor'>): TaskItem {
  const newTask: TaskItem = {
    ...input,
    id: `task-${Date.now()}`,
    dotColor: PRIORITY_COLORS[input.priority],
  };
  tasks = [newTask, ...tasks];
  notify();
  return newTask;
}

export function subscribeTasks(listener: Listener): () => void {
  listeners.add(listener);
  listener([...tasks]);
  return () => {
    listeners.delete(listener);
  };
}