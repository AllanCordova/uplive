export type Task = {
  id: number;
  title: string;
  description: string | null;
  position: number;
  created_at: string;
  updated_at: string;
};

export type TaskInput = {
  title: string;
  description?: string;
};
