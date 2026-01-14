import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { GoalService } from '../../core/services/goal.service';
import { Goal } from '../../shared/models/goal.model';

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './goals.component.html',
  styleUrls: ['./goals.component.scss']
})
export class GoalsComponent implements OnInit {
  form!: FormGroup;
  goals: Goal[] = [];
  showForm = false;
  editingId: string | null = null;
  updatingAmount: { [key: string]: number } = {};

  priorities = ['low', 'medium', 'high'];

  constructor(
    private fb: FormBuilder,
    private goalService: GoalService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadGoals();
  }

  private initForm(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      targetAmount: ['', [Validators.required, Validators.min(0.01)]],
      category: ['', Validators.required],
      deadline: ['', Validators.required],
      priority: ['medium', Validators.required]
    });
  }

  private loadGoals(): void {
    this.goalService.getGoals().subscribe((goals: Goal[]) => {
      this.goals = goals.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.editingId = null;
      this.initForm();
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const formData = this.form.value;

    if (this.editingId) {
      this.goalService.updateGoal(this.editingId, {
        ...formData,
        deadline: new Date(formData.deadline)
      });
    } else {
      this.goalService.addGoal(
        formData.name,
        parseFloat(formData.targetAmount),
        formData.category,
        new Date(formData.deadline),
        formData.priority
      );
    }

    this.initForm();
    this.showForm = false;
    this.editingId = null;
  }

  editGoal(goal: Goal): void {
    this.editingId = goal.id;
    this.showForm = true;
    this.form.patchValue({
      name: goal.name,
      targetAmount: goal.targetAmount,
      category: goal.category,
      deadline: new Date(goal.deadline).toISOString().split('T')[0],
      priority: goal.priority
    });
  }

  deleteGoal(id: string): void {
    if (confirm('Tem certeza que deseja deletar essa meta?')) {
      this.goalService.deleteGoal(id);
    }
  }

  updateProgress(goalId: string): void {
    const amount = this.updatingAmount[goalId];
    if (amount && amount > 0) {
      this.goalService.updateGoalProgress(goalId, amount);
      this.updatingAmount[goalId] = 0;
    }
  }

  getProgress(goal: Goal): number {
    return (goal.currentAmount / goal.targetAmount) * 100;
  }

  daysUntilDeadline(deadline: Date): number {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diff = deadlineDate.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  }

  getPriorityLabel(priority: string): string {
    const labels: { [key: string]: string } = {
      low: 'Baixa',
      medium: 'Média',
      high: 'Alta'
    };
    return labels[priority];
  }
}
