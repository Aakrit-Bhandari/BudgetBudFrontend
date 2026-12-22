import { useEffect, useState, type FormEvent } from 'react';
import {
  addCategoryToBudget,
  createBudget,
  createCategory,
  createTransaction,
} from '../../api/budgetApi';
import type { TransactionType } from '../../api/types';
import { Button } from '../../components/landingPage/ui/Button/Button';
import { Card } from '../../components/landingPage/ui/Card/Card';
import { TextField } from '../../components/landingPage/ui/TextField/TextField';
import { monthEndInputDate, todayInputDate } from '../../utils/dates';
import styles from './TrackerForms.module.css';

interface CategoryOption {
  id: number;
  name: string;
}

interface TrackerFormsProps {
  selectedBudgetId: number | null;
  selectedBudgetName: string | null;
  categories: CategoryOption[];
  /** Reloads budgets, categories and summaries. Pass a date to point the day summary at that day. */
  onSaved: (focusDate?: string) => void;
}

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong. Try again.';
}

export function TrackerForms({
  selectedBudgetId,
  selectedBudgetName,
  categories,
  onSaved,
}: TrackerFormsProps) {
  return (
    <div className={styles.grid}>
      <BudgetForm onSaved={onSaved} />
      <CategoryForm
        selectedBudgetId={selectedBudgetId}
        selectedBudgetName={selectedBudgetName}
        onSaved={onSaved}
      />
      <TransactionForm categories={categories} onSaved={onSaved} />
    </div>
  );
}

function BudgetForm({ onSaved }: { onSaved: TrackerFormsProps['onSaved'] }) {
  const today = new Date();
  const [budgetName, setBudgetName] = useState('');
  const [amount, setAmount] = useState('');
  const [month, setMonth] = useState(String(today.getMonth() + 1));
  const [year, setYear] = useState(String(today.getFullYear()));
  const [finishDate, setFinishDate] = useState(
    monthEndInputDate(today.getFullYear(), today.getMonth() + 1),
  );
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedAmount = Number(amount);
    const parsedMonth = Number(month);
    const parsedYear = Number(year);
    if (budgetName.trim() === '') {
      setError('Enter a budget name.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter an amount greater than 0.');
      return;
    }
    if (!Number.isInteger(parsedMonth) || parsedMonth < 1 || parsedMonth > 12) {
      setError('Month must be between 1 and 12.');
      return;
    }
    if (
      !Number.isInteger(parsedYear) ||
      parsedYear < 2000 ||
      parsedYear > 2100
    ) {
      setError('Enter a year between 2000 and 2100.');
      return;
    }
    if (finishDate === '') {
      setError('Choose the day this budget finishes.');
      return;
    }

    setPending(true);
    setError('');
    setMessage('');
    try {
      await createBudget({
        budgetName: budgetName.trim(),
        amount: parsedAmount,
        month: parsedMonth,
        year: parsedYear,
        finishDate,
      });
      setBudgetName('');
      setAmount('');
      setMessage('Budget saved.');
      onSaved();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setPending(false);
    }
  };

  return (
    <Card>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <h2 className={styles.title}>New budget</h2>
        <p className={styles.hint}>
          One budget per month. Categories can be added after it exists.
        </p>
        <TextField
          id="budget-name"
          label="Budget name"
          value={budgetName}
          placeholder="December Budget"
          onChange={(event) => setBudgetName(event.target.value)}
        />
        <TextField
          id="budget-amount"
          label="Amount"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={amount}
          placeholder="2000"
          onChange={(event) => setAmount(event.target.value)}
        />
        <div className={styles.split}>
          <TextField
            id="budget-month"
            label="Month"
            type="number"
            min="1"
            max="12"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
          />
          <TextField
            id="budget-year"
            label="Year"
            type="number"
            min="2000"
            max="2100"
            value={year}
            onChange={(event) => setYear(event.target.value)}
          />
        </div>
        <TextField
          id="budget-finish"
          label="Finish date"
          type="date"
          value={finishDate}
          onChange={(event) => setFinishDate(event.target.value)}
        />
        <FormFeedback error={error} message={message} />
        <Button type="submit" className={styles.submit} disabled={pending}>
          {pending ? 'Saving…' : 'Save budget'}
        </Button>
      </form>
    </Card>
  );
}

function CategoryForm({
  selectedBudgetId,
  selectedBudgetName,
  onSaved,
}: {
  selectedBudgetId: number | null;
  selectedBudgetName: string | null;
  onSaved: TrackerFormsProps['onSaved'];
}) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const standalone =
      submitter instanceof HTMLButtonElement &&
      submitter.dataset.action === 'standalone';
    const parsedAmount = Number(amount);

    if (name.trim() === '') {
      setError('Enter a category name.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
      setError('Enter an allocated amount of 0 or more.');
      return;
    }
    if (!standalone && selectedBudgetId == null) {
      setError('Save a budget first, or save the category on its own.');
      return;
    }

    setPending(true);
    setError('');
    setMessage('');
    try {
      const body = { name: name.trim(), totalAllocatedAmount: parsedAmount };
      if (standalone) {
        await createCategory(body);
        setMessage(
          'Category saved. It can take transactions before it sits on a budget.',
        );
      } else if (selectedBudgetId != null) {
        await addCategoryToBudget(selectedBudgetId, body);
        setMessage(
          selectedBudgetName
            ? `Added to ${selectedBudgetName}.`
            : 'Added to this budget.',
        );
      }
      setName('');
      setAmount('');
      onSaved();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setPending(false);
    }
  };

  return (
    <Card>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <h2 className={styles.title}>Category</h2>
        <p className={styles.hint}>
          {selectedBudgetName
            ? `Add to ${selectedBudgetName} places the category on that budget. Save on its own keeps it available for transactions.`
            : 'Save a budget to place a category on it. Save on its own keeps it available for transactions.'}
        </p>
        <TextField
          id="category-name"
          label="Name"
          value={name}
          placeholder="Groceries"
          onChange={(event) => setName(event.target.value)}
        />
        <TextField
          id="category-amount"
          label="Allocated amount"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={amount}
          placeholder="500"
          onChange={(event) => setAmount(event.target.value)}
        />
        <FormFeedback error={error} message={message} />
        <Button
          type="submit"
          className={styles.submit}
          disabled={pending || selectedBudgetId == null}
        >
          {pending ? 'Saving…' : 'Add to this budget'}
        </Button>
        <Button
          type="submit"
          variant="outline"
          className={styles.submit}
          data-action="standalone"
          disabled={pending}
        >
          Save on its own
        </Button>
      </form>
    </Card>
  );
}

function TransactionForm({
  categories,
  onSaved,
}: {
  categories: CategoryOption[];
  onSaved: TrackerFormsProps['onSaved'];
}) {
  const [categoryId, setCategoryId] = useState(
    categories[0] ? String(categories[0].id) : '',
  );
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [transactionDate, setTransactionDate] = useState(todayInputDate);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (categories.some((category) => String(category.id) === categoryId))
      return;
    setCategoryId(categories[0] ? String(categories[0].id) : '');
  }, [categories, categoryId]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedAmount = Number(amount);
    const parsedCategoryId = Number(categoryId);
    if (!Number.isInteger(parsedCategoryId)) {
      setError('Create a category before adding a transaction.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter an amount greater than 0.');
      return;
    }
    if (description.trim() === '') {
      setError('Enter a description.');
      return;
    }
    if (transactionDate === '') {
      setError('Choose the day this happened.');
      return;
    }

    setPending(true);
    setError('');
    setMessage('');
    try {
      await createTransaction(parsedCategoryId, {
        amount: parsedAmount,
        description: description.trim(),
        type,
        transactionDate,
      });
      setAmount('');
      setDescription('');
      setMessage(type === 'INCOME' ? 'Income saved.' : 'Expense saved.');
      onSaved(transactionDate);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setPending(false);
    }
  };

  return (
    <Card>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <h2 className={styles.title}>Transaction</h2>
        <p className={styles.hint}>
          Recorded on the category you pick. Spending in that month counts
          toward the budget total.
        </p>
        <div>
          <label className={styles.label} htmlFor="transaction-category">
            Category
          </label>
          <select
            id="transaction-category"
            className={styles.select}
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            disabled={categories.length === 0}
          >
            {categories.length === 0 ? (
              <option value="">No categories yet</option>
            ) : (
              categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))
            )}
          </select>
        </div>
        <TextField
          id="transaction-amount"
          label="Amount"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={amount}
          placeholder="45.50"
          onChange={(event) => setAmount(event.target.value)}
        />
        <TextField
          id="transaction-description"
          label="Description"
          value={description}
          placeholder="Weekly groceries"
          onChange={(event) => setDescription(event.target.value)}
        />
        <div className={styles.split}>
          <div>
            <label className={styles.label} htmlFor="transaction-type">
              Type
            </label>
            <select
              id="transaction-type"
              className={styles.select}
              value={type}
              onChange={(event) =>
                setType(event.target.value as TransactionType)
              }
            >
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
          </div>
          <TextField
            id="transaction-date"
            label="Date"
            type="date"
            value={transactionDate}
            onChange={(event) => setTransactionDate(event.target.value)}
          />
        </div>
        <FormFeedback error={error} message={message} />
        <Button
          type="submit"
          className={styles.submit}
          disabled={pending || categories.length === 0}
        >
          {pending ? 'Saving…' : 'Save transaction'}
        </Button>
      </form>
    </Card>
  );
}

function FormFeedback({ error, message }: { error: string; message: string }) {
  if (error)
    return (
      <p className={styles.error} role="alert">
        {error}
      </p>
    );
  if (message)
    return (
      <p className={styles.message} role="status">
        {message}
      </p>
    );
  return null;
}
