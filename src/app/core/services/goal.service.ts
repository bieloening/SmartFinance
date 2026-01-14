import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Goal } from '../../shared/models/goal.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class GoalService {
  private goalsSubject = new BehaviorSubject<Goal[]>([]);
  public goals$ = this.goalsSubject.asObservable();

  constructor(private authService: AuthService) {
    this.loadGoals();
  }

  private loadGoals(): void {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId) return;

    const stored = localStorage.getItem(`goals_${userId}`);
    const goals = stored ? JSON.parse(stored) : [];
    this.goalsSubject.next(goals);
  }

  getGoals(): Observable<Goal[]> {
    return this.goals$;
  }

  addGoal(name: string, targetAmount: number, category: string, deadline: Date, priority: 'low' | 'medium' | 'high'): void {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId) return;

    const newGoal: Goal = {
      id: this.generateId(),
      userId,
      name,
      targetAmount,
      currentAmount: 0,
      category,
      deadline: new Date(deadline),
      priority,
      createdAt: new Date()
    };

    const current = this.goalsSubject.value;
    const updated = [...current, newGoal];

    localStorage.setItem(`goals_${userId}`, JSON.stringify(updated));
    this.goalsSubject.next(updated);
  }

  updateGoal(id: string, updates: Partial<Goal>): void {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId) return;

    const updated = this.goalsSubject.value.map(g =>
      g.id === id ? { ...g, ...updates } : g
    );

    localStorage.setItem(`goals_${userId}`, JSON.stringify(updated));
    this.goalsSubject.next(updated);
  }

  deleteGoal(id: string): void {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId) return;

    const updated = this.goalsSubject.value.filter(g => g.id !== id);
    localStorage.setItem(`goals_${userId}`, JSON.stringify(updated));
    this.goalsSubject.next(updated);
  }

  updateGoalProgress(goalId: string, amount: number): void {
    const goal = this.goalsSubject.value.find(g => g.id === goalId);
    if (goal) {
      this.updateGoal(goalId, {
        currentAmount: goal.currentAmount + amount
      });
    }
  }

  getGoalProgress(goalId: string): Observable<number> {
    return new Observable(observer => {
      this.goals$.subscribe((goals: Goal[]) => {
        const goal = goals.find(g => g.id === goalId);
        if (goal) {
          const progress = (goal.currentAmount / goal.targetAmount) * 100;
          observer.next(Math.min(progress, 100));
        } else {
          observer.next(0);
        }
      });
    });
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}
