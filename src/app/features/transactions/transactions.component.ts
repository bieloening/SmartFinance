import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TransactionService } from '../../core/services/transaction.service';
import { Transaction, TransactionType, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../shared/models/transaction.model';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.scss']
})
export class TransactionsComponent implements OnInit {
  form!: FormGroup;
  transactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  showForm = false;
  editingId: string | null = null;

  filterType: TransactionType | 'all' = 'all';
  searchTerm = '';

  expenseCategories = EXPENSE_CATEGORIES;
  incomeCategories = INCOME_CATEGORIES;

  constructor(
    private fb: FormBuilder,
    private transactionService: TransactionService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadTransactions();
  }

  private initForm(): void {
    this.form = this.fb.group({
      type: ['expense', Validators.required],
      amount: ['', [Validators.required, Validators.min(0.01)]],
      category: ['', Validators.required],
      description: ['', Validators.required],
      date: [new Date().toISOString().split('T')[0], Validators.required]
    });
  }

  private loadTransactions(): void {
    this.transactionService.getTransactions().subscribe((transactions: Transaction[]) => {
      this.transactions = transactions.sort((a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      this.applyFilters();
    });
  }

  applyFilters(): void {
    this.filteredTransactions = this.transactions.filter((t: Transaction) => {
      const matchType = this.filterType === 'all' || t.type === this.filterType;
      const matchSearch = t.category.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                         t.description.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchType && matchSearch;
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.editingId = null;
      this.initForm();
    }
  }

  onTypeChange(): void {
    const type = this.form.get('type')?.value;
    this.form.patchValue({ category: '' });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const formData = this.form.value;

    if (this.editingId) {
      this.transactionService.updateTransaction(this.editingId, {
        ...formData,
        date: new Date(formData.date)
      });
    } else {
      this.transactionService.addTransaction(
        formData.type,
        parseFloat(formData.amount),
        formData.category,
        formData.description,
        new Date(formData.date)
      );
    }

    this.initForm();
    this.showForm = false;
    this.editingId = null;
  }

  editTransaction(transaction: Transaction): void {
    this.editingId = transaction.id;
    this.showForm = true;
    this.form.patchValue({
      type: transaction.type,
      amount: transaction.amount,
      category: transaction.category,
      description: transaction.description,
      date: new Date(transaction.date).toISOString().split('T')[0]
    });
  }

  deleteTransaction(id: string): void {
    if (confirm('Tem certeza que deseja deletar essa transação?')) {
      this.transactionService.deleteTransaction(id);
    }
  }

  getCategories(): string[] {
    const type: TransactionType | string = this.form.get('type')?.value;
    return type === 'income' ? this.incomeCategories : this.expenseCategories;
  }

  getTypeLabel(type: TransactionType): string {
    return type === 'income' ? 'Receita' : 'Despesa';
  }
}
