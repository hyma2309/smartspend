
import React, { useEffect, useState, useCallback } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ReceiptUploader } from './components/ReceiptUploader';
import { ExpenseList } from './components/ExpenseList';
import { BudgetView } from './components/BudgetView';
import { Profile } from './components/Profile';
import { Auth } from './components/Auth';
import { storageService } from './services/storage';
import { Expense, Budget, User } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activePage, setActivePage] = useState('dashboard');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const currentUser = storageService.getUser();
    if (currentUser) {
      setUser(currentUser);
      refreshData();
    }
  }, []);

  const refreshData = async () => {
    if (!storageService.getUser()) return;
    setIsLoading(true);
    try {
      const [fetchedExpenses, fetchedBudgets] = await Promise.all([
        storageService.getExpenses(),
        storageService.getBudgets()
      ]);
      setExpenses(fetchedExpenses);
      setBudgets(fetchedBudgets);
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (username: string) => {
    try {
      const user = await storageService.login(username);
      setUser(user);
      refreshData();
    } catch (err) {
      alert("Login failed");
    }
  };

  const handleLogout = () => {
    storageService.logout();
    setUser(null);
    setActivePage('dashboard');
  };

  const handleDeleteExpense = async (id: string) => {
    await storageService.deleteExpense(id);
    refreshData();
  };

  const handleUpdateUser = async (updates: Partial<User>) => {
    const updatedUser = await storageService.updateUser(updates);
    if (updatedUser) {
      setUser(updatedUser);
    }
  };

  // Currency Formatter Helper
  const formatCurrency = useCallback((amount: number, currencyCode?: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode || user?.currency || 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  }, [user?.currency]);

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <Layout 
      activePage={activePage} 
      onNavigate={setActivePage} 
      onLogout={handleLogout}
    >
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <>
          {activePage === 'dashboard' && (
            <Dashboard expenses={expenses} budgets={budgets} currency={user.currency} formatCurrency={formatCurrency} />
          )}
          
          {activePage === 'upload' && (
            <ReceiptUploader 
              onExpenseAdded={() => {
                refreshData();
                setActivePage('expenses');
              }} 
              currency={user.currency}
            />
          )}
          
          {activePage === 'expenses' && (
            <ExpenseList expenses={expenses} onDelete={handleDeleteExpense} formatCurrency={formatCurrency} />
          )}
          
          {activePage === 'budgets' && (
            <BudgetView budgets={budgets} expenses={expenses} onUpdate={refreshData} formatCurrency={formatCurrency} />
          )}

          {activePage === 'profile' && (
            <Profile user={user} expenses={expenses} onUpdateUser={handleUpdateUser} formatCurrency={formatCurrency} />
          )}
        </>
      )}
    </Layout>
  );
};

export default App;
