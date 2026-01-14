export interface Goal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  category: string;
  deadline: Date;
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
}

export interface GoalFormData {
  name: string;
  targetAmount: number;
  category: string;
  deadline: Date;
  priority: 'low' | 'medium' | 'high';
}
