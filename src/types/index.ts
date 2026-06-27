export type Page = 'landing' | 'dashboard' | 'upload' | 'course' | 'profile';

export interface Course {
  id: number;
  title: string;
  description: string;
  thumbnail: string;
  duration: string;
  lectures: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  progress: number;
  category: string;
}

export interface ProcessingJob {
  id: number;
  title: string;
  status: string;
  progress: number;
  stages: Record<string, number>;
}
