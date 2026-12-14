export interface CourseSchedule {
  id: string;
  courseName: string;
  defaultDate: string;
  defaultTime: string;
  isoDate: string;
}

export const COURSE_SCHEDULES: CourseSchedule[] = [
  {
    id: 'mk-1',
    courseName: 'Matematika Diskrit',
    defaultDate: '12 Mei 2026',
    defaultTime: '10.00',
    isoDate: '2026-05-12',
  },
  {
    id: 'mk-2',
    courseName: 'Fisika Dasar',
    defaultDate: '14 Mei 2026',
    defaultTime: '13.00',
    isoDate: '2026-05-14',
  },
  {
    id: 'mk-3',
    courseName: 'Pemrograman Web',
    defaultDate: '16 Mei 2026',
    defaultTime: '09.00',
    isoDate: '2026-05-16',
  },
  {
    id: 'mk-4',
    courseName: 'Basis Data',
    defaultDate: '18 Mei 2026',
    defaultTime: '13.00',
    isoDate: '2026-05-18',
  },
  {
    id: 'mk-5',
    courseName: 'Desain Interaksi',
    defaultDate: '20 Mei 2026',
    defaultTime: '14.00',
    isoDate: '2026-05-20',
  },
];