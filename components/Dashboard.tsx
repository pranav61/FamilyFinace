import React, { useMemo, useState } from 'react';
import { AppData, Transaction } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { Wallet, TrendingUp, TrendingDown, CreditCard as CardIcon, Sparkles } from 'lucide-react';
import { getFinancialInsights } from '../services/geminiService';

interface DashboardProps {
  data: AppData;
}

const COLORS = ['#10b981', '#ef4444', '#f59e0b', '#6366f1', '#8b5cf6', '#ec4899'];

export const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  // --- Calculations ---
  const totals = useMemo(() => {
    const income = data.transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = data.transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    const investments = data.investments.reduce((acc, i) => acc + (i.quantity * i.currentPrice), 0);
    const investmentCost = data.investments.reduce((acc, i) => acc + i.investedAmount, 0);
    const debt = data.creditCards.reduce((acc, c) => acc + c.currentBalance, 0);
    
    return {
      income,
      expense,
      savings: income - expense,
      investments,
      investmentPL: investments - investmentCost,
      debt,
      netWorth: (income - expense) + investments - debt // Simplified net worth
    };
  }, [data]);

  const expenseByCategory = useMemo(() => {
    const categories: Record<string, number> = {};
    data.transactions.filter(t => t.type === 'expense').forEach(t => {
      categories[t.category] = (categories[t.category] || 0) + t.amount;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [data.transactions]);

  const incomeVsExpense = useMemo(() => {
    // Group by month (Simplified for demo, just showing total aggregate split by member if needed, or just total)
    // Let's do a simple bar chart: Income vs Expense
    return [
      { name: 'Total', Income: totals.income, Expense: totals.expense }
    ];
  }, [totals]);


  const handleGetInsight = async () => {
    setLoadingInsight(true);
    const result = await getFinancialInsights(data);
    setInsight(result);
    setLoadingInsight(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Dashboard</h2>
        <button 
          onClick={handleGetInsight}
          disabled={loadingInsight}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 shadow-lg shadow-indigo-500/20"
        >
          <Sparkles size={18} />
          {loadingInsight ? 'Analyzing...' : 'AI Insights'}
        </button>
      </div>

      {/* AI Insight Box */}
      {insight && (
        <div className="bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-slate-800 dark:to-slate-800 border border-indigo-100 dark:border-slate-700 p-6 rounded-xl shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="text-indigo-600 dark:text-indigo-400" size={24} />
            <h3 className="font-semibold text-indigo-900 dark:text-indigo-200">Gemini Financial Analysis</h3>
          </div>
          <div className="prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 text-sm whitespace-pre-wrap">
            {insight}
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard 
          title="Total Income" 
          value={totals.income} 
          icon={<TrendingUp className="text-emerald-500" />} 
          color="bg-emerald-50 dark:bg-emerald-900/10 text-emerald-700 dark:text-emerald-400" 
        />
        <StatsCard 
          title="Total Expenses" 
          value={totals.expense} 
          icon={<TrendingDown className="text-rose-500" />} 
          color="bg-rose-50 dark:bg-rose-900/10 text-rose-700 dark:text-rose-400" 
        />
        <StatsCard 
          title="Net Savings" 
          value={totals.savings} 
          icon={<Wallet className="text-blue-500" />} 
          color="bg-blue-50 dark:bg-blue-900/10 text-blue-700 dark:text-blue-400" 
        />
        <StatsCard 
          title="Investments" 
          value={totals.investments} 
          subValue={`P/L: ${totals.investmentPL >= 0 ? '+' : ''}${totals.investmentPL.toLocaleString()}`}
          subValueColor={totals.investmentPL >= 0 ? 'text-emerald-600' : 'text-rose-600'}
          icon={<Sparkles className="text-amber-500" />} 
          color="bg-amber-50 dark:bg-amber-900/10 text-amber-700 dark:text-amber-400" 
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold mb-6 text-slate-800 dark:text-white">Expense Breakdown</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseByCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {expenseByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold mb-6 text-slate-800 dark:text-white">Income vs Expense</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incomeVsExpense}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  cursor={{fill: 'transparent'}}
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
                <Legend />
                <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatsCard = ({ title, value, subValue, subValueColor, icon, color }: any) => (
  <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900 dark:text-white">${value.toLocaleString()}</h3>
      {subValue && (
        <p className={`text-xs font-medium mt-1 ${subValueColor}`}>{subValue}</p>
      )}
    </div>
    <div className={`p-3 rounded-lg ${color}`}>
      {icon}
    </div>
  </div>
);
