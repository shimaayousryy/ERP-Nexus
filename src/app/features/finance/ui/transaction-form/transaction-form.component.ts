import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnChanges,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzSelectModule } from 'ng-zorro-antd/select';

import {
  EXPENSE_CATEGORIES,
  FinancePaymentMethod,
  FinanceTransactionCategory,
  FinanceTransactionRecord,
  FinanceTransactionStatus,
  FinanceTransactionType,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  TransactionPayload,
} from '../../models/transactions.models';

export type TransactionFormMode = 'add' | 'edit' | 'view';

const validDate: ValidatorFn = (control) => {
  const value = control.value;
  if (typeof value !== 'string' || value.length === 0) {
    return null;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value
    ? { invalidDate: true }
    : null;
};

@Component({
  selector: 'app-transaction-form',
  imports: [
    ReactiveFormsModule,
    NzButtonModule,
    NzFormModule,
    NzInputModule,
    NzInputNumberModule,
    NzSelectModule,
  ],
  templateUrl: './transaction-form.component.html',
  styleUrl: './transaction-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionFormComponent implements OnChanges {
  readonly transaction = input<FinanceTransactionRecord | null>(null);
  readonly mode = input<TransactionFormMode>('add');
  readonly saving = input(false);
  readonly submitted = output<TransactionPayload>();
  readonly cancelled = output<void>();
  readonly paymentMethods = PAYMENT_METHODS;
  readonly statuses: readonly FinanceTransactionStatus[] = [
    'Completed',
    'Pending',
    'Overdue',
    'Cancelled',
  ];
  readonly form = new FormGroup({
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(120)],
    }),
    type: new FormControl<FinanceTransactionType | ''>('', { nonNullable: true }),
    category: new FormControl<FinanceTransactionCategory | ''>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    amount: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(0.01)],
    }),
    date: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, validDate],
    }),
    paymentMethod: new FormControl<FinancePaymentMethod | ''>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    status: new FormControl<FinanceTransactionStatus | ''>('', { nonNullable: true }),
    referenceNumber: new FormControl('', { nonNullable: true }),
    notes: new FormControl('', { nonNullable: true }),
  });
  private readonly transactionType = toSignal(this.form.controls.type.valueChanges, {
    initialValue: this.form.controls.type.value,
  });
  readonly categoryOptions = computed(() => {
    const type = this.transactionType();
    return type === 'Income' ? INCOME_CATEGORIES : type === 'Expense' ? EXPENSE_CATEGORIES : [];
  });
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.form.controls.type.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.form.controls.category.setValue(''));
  }

  ngOnChanges(): void {
    const transaction = this.transaction();
    this.form.enable({ emitEvent: false });
    this.form.reset({
      description: transaction?.description ?? '',
      type: transaction?.type ?? '',
      category: transaction?.category ?? '',
      amount: transaction?.amount ?? null,
      date: transaction?.date.slice(0, 10) ?? '',
      paymentMethod: transaction?.paymentMethod ?? '',
      status: transaction?.status ?? '',
      referenceNumber: transaction?.referenceNumber ?? '',
      notes: transaction?.notes ?? '',
    });
    this.form.controls.category.setValue(transaction?.category ?? '');
    if (this.mode() === 'view') {
      this.form.disable({ emitEvent: false });
    }
  }

  save(): void {
    if (this.mode() === 'view') {
      return;
    }
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    const values = this.form.getRawValue();
    if (
      !values.type ||
      !values.category ||
      values.amount === null ||
      !values.paymentMethod ||
      !values.status
    ) {
      return;
    }
    this.submitted.emit({
      description: values.description,
      type: values.type,
      category: values.category,
      amount: values.amount,
      paymentMethod: values.paymentMethod,
      status: values.status,
      referenceNumber: values.referenceNumber,
      notes: values.notes,
      date: new Date(`${values.date}T12:00:00.000Z`).toISOString(),
    });
  }
}
