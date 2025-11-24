
import { Expense, Budget, Category, User } from '../types';

const EXPENSES_KEY = 'smartspend_expenses';
const BUDGETS_KEY = 'smartspend_budgets';
const USER_KEY = 'smartspend_user';

// --- CONFIGURATION ---
// Set this to TRUE when your Django backend is running
const USE_API = false;
const API_URL = 'http://localhost:8000/api';

const DEFAULT_BUDGETS: Budget[] = [
  { category: Category.FOOD, limit: 500 },
  { category: Category.TRAVEL, limit: 200 },
  { category: Category.SHOPPING, limit: 300 },
  { category: Category.UTILITIES, limit: 150 },
  { category: Category.ENTERTAINMENT, limit: 100 },
  { category: Category.OTHER, limit: 100 },
];

// Helper for API calls
const apiCall = async (endpoint: string, method: string = 'GET', body?: any) => {
  const user = localStorage.getItem(USER_KEY);
  const token = user ? JSON.parse(user).token : '';
  
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) throw new Error('API Request Failed');
  return response.json();
};

export const storageService = {
  // --- AUTH ---
  login: async (username: string): Promise<User> => {
    if (USE_API) {
      // In a real app, you'd send password too
      const res = await apiCall('/login/', 'POST', { username, password: 'password123' });
      const user = { ...res.user, token: res.access };
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      return user;
    }

    // Local Mock
    const stored = localStorage.getItem(USER_KEY);
    if (stored) {
       const parsed = JSON.parse(stored);
       if (parsed.username === username) {
         return { currency: 'USD', monthlyIncome: 5000, ...parsed };
       }
    }
    const user: User = { 
      username, 
      token: 'mock-jwt-' + Date.now(),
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

  updateUser: async (updates: Partial<User>): Promise<User | null> => {
    if (USE_API) {
      const res = await apiCall('/profile/', 'PATCH', updates);
      const currentUser = storageService.getUser();
      const updated = { ...currentUser, ...res };
      localStorage.setItem(USER_KEY, JSON.stringify(updated));
      return updated;
    }

    const data = localStorage.getItem(USER_KEY);
    if (data) {
      const user = JSON.parse(data);
      const updatedUser = { ...user, ...updates };
      localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
      return updatedUser;
    }
    return null;
  },

  // --- EXPENSES ---
  getExpenses: async (): Promise<Expense[]> => {
    if (USE_API) return apiCall('/expenses/');

    const data = localStorage.getItem(EXPENSES_KEY);
    return data ? JSON.parse(data) : [];
  },

  addExpense: async (expense: Omit<Expense, 'id' | 'createdAt'>): Promise<Expense> => {
    if (USE_API) return apiCall('/expenses/', 'POST', expense);

    const expenses = await storageService.getExpenses();
    const newExpense: Expense = {
      ...expense,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    expenses.push(newExpense);
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
    return newExpense;
  },

  deleteExpense: async (id: string): Promise<void> => {
    if (USE_API) {
      await apiCall(`/expenses/${id}/`, 'DELETE');
      return;
    }

    const expenses = (await storageService.getExpenses()).filter(e => e.id !== id);
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
  },

  // --- BUDGETS ---
  getBudgets: async (): Promise<Budget[]> => {
    if (USE_API) return apiCall('/budgets/');

    const data = localStorage.getItem(BUDGETS_KEY);
    if (!data) {
      localStorage.setItem(BUDGETS_KEY, JSON.stringify(DEFAULT_BUDGETS));
      return DEFAULT_BUDGETS;
    }
    return JSON.parse(data);
  },

  updateBudget: async (category: Category, limit: number): Promise<void> => {
    if (USE_API) {
      await apiCall('/budgets/update_limit/', 'POST', { category, limit });
      return;
    }

    let budgets = await storageService.getBudgets();
    const existingIndex = budgets.findIndex(b => b.category === category);
    if (existingIndex >= 0) {
      budgets[existingIndex].limit = limit;
    } else {
      budgets.push({ category, limit });
    }
    localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
  },
};
