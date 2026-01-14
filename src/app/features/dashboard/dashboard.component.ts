import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChartConfiguration } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { TransactionService } from '../../core/services/transaction.service';
import { GoalService } from '../../core/services/goal.service';
import { Transaction } from '../../shared/models/transaction.model';
import { Goal } from '../../shared/models/goal.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  @ViewChild('categoryChart') categoryChart!: BaseChartDirective<'doughnut'>;
  @ViewChild('monthlyChart') monthlyChart!: BaseChartDirective<'bar'>;

  balance = 0;
  totalIncome = 0;
  totalExpense = 0;
  transactions: Transaction[] = [];
  goals: Goal[] = [];

  selectedMonth = new Date();

  // Chart configurations
  categoryChartConfig!: ChartConfiguration<'doughnut'>;
  monthlyChartConfig!: ChartConfiguration<'bar'>;

  constructor(
    private transactionService: TransactionService,
    private goalService: GoalService
  ) {}

  ngOnInit(): void {
    this.loadData();
    this.setupCharts();
  }

  private loadData(): void {
    // Carregando transações
    this.transactionService.getTransactions().subscribe((transactions: Transaction[]) => {
      this.transactions = transactions;
      this.updateCharts();
    });

    // Carregando saldos
    this.transactionService.getBalance().subscribe((balance: number) => {
      this.balance = balance;
    });

    this.transactionService.getTotalIncome().subscribe((income: number) => {
      this.totalIncome = income;
    });

    this.transactionService.getTotalExpense().subscribe((expense: number) => {
      this.totalExpense = expense;
    });

    // Carregando metas
    this.goalService.getGoals().subscribe((goals: Goal[]) => {
      this.goals = goals;
    });
  }

  private setupCharts(): void {
    this.categoryChartConfig = {
      type: 'doughnut',
      data: {
        labels: [],
        datasets: [
          {
            data: [],
            backgroundColor: [
              '#667eea',
              '#764ba2',
              '#f093fb',
              '#4facfe',
              '#00f2fe',
              '#43e97b',
              '#fa709a',
              '#fee140'
            ],
            borderColor: '#fff',
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: this.getChartLabelColor(),
              padding: 15,
              font: {
                size: 12
              }
            }
          }
        }
      }
    };

    this.monthlyChartConfig = {
      type: 'bar',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Receitas',
            data: [],
            backgroundColor: '#43e97b',
            borderRadius: 4
          },
          {
            label: 'Despesas',
            data: [],
            backgroundColor: '#fa709a',
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: this.getChartLabelColor()
            },
            grid: {
              color: this.getChartGridColor()
            }
          },
          x: {
            ticks: {
              color: this.getChartLabelColor()
            },
            grid: {
              color: this.getChartGridColor()
            }
          }
        },
        plugins: {
          legend: {
            labels: {
              color: this.getChartLabelColor()
            }
          }
        }
      }
    };
  }

  private updateCharts(): void {
    this.updateCategoryChart();
    this.updateMonthlyChart();
  }

  private updateCategoryChart(): void {
    const expensesByCategory: { [key: string]: number } = {};

    this.transactions.forEach(t => {
      if (t.type === 'expense') {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
      }
    });

    const labels = Object.keys(expensesByCategory);
    const data = Object.values(expensesByCategory);

    if (this.categoryChartConfig) {
      this.categoryChartConfig.data.labels = labels;
      this.categoryChartConfig.data.datasets[0].data = data;
      if (this.categoryChart) {
        this.categoryChart.chart?.update();
      }
    }
  }

  private updateMonthlyChart(): void {
    // Últimos 6 meses
    const last6Months: Date[] = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      last6Months.push(date);
    }

    const labels = last6Months.map(d =>
      new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit' }).format(d)
    );

    const incomeByMonth = last6Months.map(month => {
      return this.transactions
        .filter(t => {
          const tDate = new Date(t.date);
          return t.type === 'income' &&
                 tDate.getMonth() === month.getMonth() &&
                 tDate.getFullYear() === month.getFullYear();
        })
        .reduce((sum, t) => sum + t.amount, 0);
    });

    const expenseByMonth = last6Months.map(month => {
      return this.transactions
        .filter(t => {
          const tDate = new Date(t.date);
          return t.type === 'expense' &&
                 tDate.getMonth() === month.getMonth() &&
                 tDate.getFullYear() === month.getFullYear();
        })
        .reduce((sum, t) => sum + t.amount, 0);
    });

    if (this.monthlyChartConfig) {
      this.monthlyChartConfig.data.labels = labels;
      this.monthlyChartConfig.data.datasets[0].data = incomeByMonth;
      this.monthlyChartConfig.data.datasets[1].data = expenseByMonth;
      if (this.monthlyChart) {
        this.monthlyChart.chart?.update();
      }
    }
  }

  getRecentTransactions(): Transaction[] {
    return this.transactions.slice(0, 5);
  }

  getActivateGoals(): Goal[] {
    return this.goals.slice(0, 3);
  }

  private getChartLabelColor(): string {
    return document.body.classList.contains('dark-mode') ? '#e0e0e0' : '#333';
  }

  private getChartGridColor(): string {
    return document.body.classList.contains('dark-mode') ? '#444' : '#eee';
  }

  onMonthChange(): void {
    // Recarregar dados para o mês selecionado
    this.transactionService.getTransactionsByMonth(this.selectedMonth).subscribe(() => {
      // Dashboard é atualizado automaticamente via transações observáveis
    });
  }
}
