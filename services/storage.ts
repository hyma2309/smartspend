import { Expense, Budget, Category, User } from '../types';

const EXPENSES_KEY = 'smartspend_expenses';
const BUDGETS_KEY = 'smartspend_budgets';
const USER_KEY = 'smartspend_user';

// Initialize default budgets if empty
const DEFAULT_BUDGETS: Budget[] = [
  { category: Category.FOOD, limit: 500 },
  { category: Category.TRAVEL, limit: 200 },
  { category: Category.SHOPPING, limit: 300 },
  { category: Category.UTILITIES, limit: 150 },
  { category: Category.ENTERTAINMENT, limit: 100 },
  { category: Category.OTHER, limit: 100 },
];

export const storageService = {
  // Auth Simulation
  login: (username: string): User => {
    const stored = localStorage.getItem(USER_KEY);
    if (stored) {
       const parsed = JSON.parse(stored);
       // Simple check to see if it's the same user, otherwise overwrite
       if (parsed.username === username) {
         // Ensure new fields exist if they were missing in old data
         return {
           currency: 'USD',
           monthlyIncome: 5000,
           ...parsed
         };
       }
    }

    const user: User = { 
      username, 
      token: 'mock-jwt-token-' + Date.now(),
      currency: 'USD',
      monthlyIncome: 5000
    };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  },

  logout: () => {
    localStorage.removeItem(USER_KEY);
  },

  getUser: (): User | null => {
    const data = localStorage.getItem(USER_KEY);
    return data ? JSON.parse(data) : null;
  },

  updateUser: (updates: Partial<User>): User | null => {
    const data = localStorage.getItem(USER_KEY);
    if (data) {
      const user = JSON.parse(data);
      const updatedUser = { ...user, ...updates };
      localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
      return updatedUser;
    }
    return null;
  },

  // Expense CRUD
  getExpenses: (): Expense[] => {
    const data = localStorage.getItem(EXPENSES_KEY);
    return data ? JSON.parse(data) : [];
  },

  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>): Expense => {
    const expenses = storageService.getExpenses();
    const newExpense: Expense = {
      ...expense,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    expenses.push(newExpense);
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
    return newExpense;
  },

  deleteExpense: (id: string) => {
    const expenses = storageService.getExpenses().filter(e => e.id !== id);
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
  },

  // Budget CRUD
  getBudgets: (): Budget[] => {
    const data = localStorage.getItem(BUDGETS_KEY);
    if (!data) {
      localStorage.setItem(BUDGETS_KEY, JSON.stringify(DEFAULT_BUDGETS));
      return DEFAULT_BUDGETS;
    }
    return JSON.parse(data);
  },

  updateBudget: (category: Category, limit: number) => {
    let budgets = storageService.getBudgets();
    const existingIndex = budgets.findIndex(b => b.category === category);
    if (existingIndex >= 0) {
      budgets[existingIndex].limit = limit;
    } else {
      budgets.push({ category, limit });
    }
    localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
  },
};