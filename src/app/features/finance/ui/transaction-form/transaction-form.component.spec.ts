import { TestBed } from '@angular/core/testing';

import { TransactionFormComponent } from './transaction-form.component';

describe('TransactionFormComponent', () => {
  it('validates required fields and a positive amount', async () => {
    await TestBed.configureTestingModule({
      imports: [TransactionFormComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(TransactionFormComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    expect(component.form.invalid).toBe(true);
    component.form.patchValue({
      description: 'Monthly service',
      type: 'Income',
      category: 'Services',
      amount: 0,
      date: '2026-12-01',
      paymentMethod: 'Bank Transfer',
      status: 'Pending',
    });
    expect(component.form.controls.amount.hasError('min')).toBe(true);
    expect(component.form.invalid).toBe(true);

    component.form.controls.amount.setValue(125);
    const invalidControls = Object.entries(component.form.controls)
      .filter(([, control]) => control.invalid)
      .map(([name, control]) => `${name}: ${JSON.stringify(control.errors)}`);
    expect(component.form.valid, invalidControls.join(', ')).toBe(true);
  });

  it('switches category options and clears the previous type category', async () => {
    await TestBed.configureTestingModule({
      imports: [TransactionFormComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(TransactionFormComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.form.patchValue({
      description: 'Monthly service',
      type: 'Income',
      category: 'Sales',
      amount: 125,
      date: '2026-12-01',
      paymentMethod: 'Bank Transfer',
      status: 'Pending',
    });
    expect(component.categoryOptions()).toContain('Sales');

    component.form.controls.type.setValue('Expense');
    expect(component.categoryOptions()).toContain('Technology');
    expect(component.categoryOptions()).not.toContain('Sales');
    expect(component.form.controls.category.value).toBe('');
    expect(component.form.controls.category.invalid).toBe(true);
  });
});
