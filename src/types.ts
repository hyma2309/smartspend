
export enum Category {
  FOOD = 'Food',
  TRAVEL = 'Travel',
  SHOPPING = 'Shopping',
  UTILITIES = 'Utilities',
  ENTERTAINMENT = 'Entertainment',
  OTHER = 'Other',
}

export interface ExpenseItem {
  name: string;
  price: number;
}

export interface Expense {
  id: string;
  merchant: string;
  date: string;
  amount: number;
  category: Category;
  items?: ExpenseItem[];
  receiptUrl?: string;
  createdAt: number;
}

export interface Budget {
  id?: string;
  category: Category;
  limit: number;
}

export interface User {
  username: string;
  token?: string; // Optional because backend handles session
  currency: string;
  monthlyIncome: number;
}

export interface OCRResult {
  merchant: string;
  date: string;
  amount: number;
  category: string;
  items: ExpenseItem[];
}
