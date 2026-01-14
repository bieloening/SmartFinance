import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Transaction, TransactionType } from '../../shared/models/transaction.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {
  private transactionsSubject = new BehaviorSubject<Transaction[]>([]);
  public transactions$ = this.transactionsSubject.asObservable();

  constructor(private authService: AuthService) {
    this.loadTransactions();
  }

  private loadTransactions(): void {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId) return;

    const stored = localStorage.getItem(`transactions_${userId}`);
    const transactions = stored ? JSON.parse(stored) : [];
    this.transactionsSubject.next(transactions);
  }

  getTransactions(): Observable<Transaction[]> {
    return this.transactions$;
  }

  addTransaction(type: TransactionType, amount: number, category: string, description: string, date: Date): void {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId) return;

    const newTransaction: Transaction = {
      id: this.generateId(),
      userId,
      type,
      amount,
      category,
      description,
      date: new Date(date),
      createdAt: new Date()
    };

    const current = this.transactionsSubject.value;
    const updated = [...current, newTransaction];

    localStorage.setItem(`transactions_${userId}`, JSON.stringify(updated));
    this.transactionsSubject.next(updated);
  }

  updateTransaction(id: string, updates: Partial<Transaction>): void {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId) return;

    const updated = this.transactionsSubject.value.map(t =>
      t.id === id ? { ...t, ...updates } : t
    );

    localStorage.setItem(`transactions_${userId}`, JSON.stringify(updated));
    this.transactionsSubject.next(updated);
  }

  deleteTransaction(id: string): void {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId) return;

    const updated = this.transactionsSubject.value.filter(t => t.id !== id);
    localStorage.setItem(`transactions_${userId}`, JSON.stringify(updated));
    this.transactionsSubject.next(updated);
  }

  getTransactionsByMonth(month: Date): Observable<Transaction[]> {
    return new Observable(observer => {
      this.transactions$.subscribe((transactions: Transaction[]) => {
        const filtered = transactions.filter((t: Transaction) => {
          const tDate = new Date(t.date);
          return tDate.getMonth() === month.getMonth() &&
                 tDate.getFullYear() === month.getFullYear();
        });
        observer.next(filtered);
      });
    });
  }

  getBalance(): Observable<number> {
    return new Observable(observer => {
      this.transactions$.subscribe((transactions: Transaction[]) => {
        const balance = transactions.reduce((acc, t) => {
          return acc + (t.type === 'income' ? t.amount : -t.amount);
        }, 0);
        observer.next(balance);
      });
    });
  }

  getTotalIncome(): Observable<number> {
    return new Observable(observer => {
      this.transactions$.subscribe((transactions: Transaction[]) => {
        const total = transactions
          .filter(t => t.type === 'income')
          .reduce((acc, t) => acc + t.amount, 0);
        observer.next(total);
      });
    });
  }

  getTotalExpense(): Observable<number> {
    return new Observable(observer => {
      this.transactions$.subscribe((transactions: Transaction[]) => {
        const total = transactions
          .filter(t => t.type === 'expense')
          .reduce((acc, t) => acc + t.amount, 0);
        observer.next(total);
      });
    });
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}
