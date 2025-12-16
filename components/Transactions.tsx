import React, { useState } from 'react';
import { AppData, Transaction, TransactionType, Category } from '../types';
import { MEMBERS, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../constants';
import { Plus, Trash2, Filter, Download } from 'lucide-react';

interface TransactionsProps {
  data: AppData;
  onAddTransaction: (t: Omit<Transaction, 'id'>) => void;
  onDeleteTransaction: (id: string) => void;
}

export const Transactions: React.FC<TransactionsProps> = ({ data, onAddTransaction, onDeleteTransaction }) => {
  const [showForm, setShowForm] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterMember, setFilterMember] = useState<string>('all');

  const filteredTransactions = data.transactions.filter(t => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (filterMember !== 'all' && t.memberId !== filterMember) return false;
    return true;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const exportCSV = () => {
    const headers = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Member'];
    const rows = filteredTransactions.map(t => [
      t.date,
      t.type,
      t.category,
      `"${t.description}"`, // Quote description to handle commas
      t.amount,
      MEMBERS.find(m => m.id === t.memberId)?.name || 'Unknown'
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "transactions.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Transactions</h2>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 rounded-lg" title="Export CSV">
            <Download size={20} />
          </button>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md"
          >
            <Plus size={18} /> Add New
          </button>
        </div>
      </div>

      {showForm && (
        <TransactionForm 
          onSave={(t) => { onAddTransaction(t); setShowForm(false); }} 
          onCancel={() => setShowForm(false)} 
        />
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-4 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2 text-slate-500">
          <Filter size={18} />
          <span className="text-sm font-medium">Filters:</span>
        </div>
        <select 
          value={filterType} 
          onChange={(e) => setFilterType(e.target.value as any)}
          className="bg-slate-50 dark:bg-slate-700 border-none text-sm rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select 
          value={filterMember} 
          onChange={(e) => setFilterMember(e.target.value)}
          className="bg-slate-50 dark:bg-slate-700 border-none text-sm rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">All Members</option>
          {MEMBERS.map(m => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
      </div>

      {/* List */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs uppercase font-semibold text-slate-500">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Member</th>
                <th className="px-6 py-4 text-right">Amount</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filteredTransactions.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">{t.date}</td>
                  <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{t.description}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      t.type === 'income' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400'
                    }`}>
                      {t.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 flex items-center gap-2">
                    <span>{MEMBERS.find(m => m.id === t.memberId)?.avatar}</span>
                    <span>{MEMBERS.find(m => m.id === t.memberId)?.name}</span>
                  </td>
                  <td className={`px-6 py-4 text-right font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-slate-700 dark:text-slate-200'}`}>
                    {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={() => onDeleteTransaction(t.id)}
                      className="text-slate-400 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- Sub-component: Form ---
const TransactionForm = ({ onSave, onCancel }: { onSave: (t: Omit<Transaction, 'id'>) => void, onCancel: () => void }) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>(EXPENSE_CATEGORIES[0]);
  const [memberId, setMemberId] = useState(MEMBERS[0].id);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description) return;
    onSave({
      date,
      type,
      amount: parseFloat(amount),
      category,
      description,
      memberId
    });
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-700/50 p-6 rounded-xl border border-indigo-100 dark:border-slate-600 animate-in fade-in zoom-in-95 duration-200">
      <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">Add Transaction</h3>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2 flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="type" checked={type === 'income'} onChange={() => { setType('income'); setCategory(INCOME_CATEGORIES[0]); }} className="text-indigo-600 focus:ring-indigo-500" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Income</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="type" checked={type === 'expense'} onChange={() => { setType('expense'); setCategory(EXPENSE_CATEGORIES[0]); }} className="text-rose-600 focus:ring-rose-500" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Expense</span>
          </label>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Amount</label>
          <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" placeholder="0.00" />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value as Category)} className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white">
            {(type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Assigned To</label>
          <select value={memberId} onChange={(e) => setMemberId(e.target.value)} className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white">
            {MEMBERS.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-500 mb-1">Description</label>
          <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" placeholder="e.g. Monthly Grocery" />
        </div>

        <div className="md:col-span-2 flex justify-end gap-2 mt-2">
          <button type="button" onClick={onCancel} className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-lg text-sm">Cancel</button>
          <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm shadow-sm">Save Transaction</button>
        </div>
      </form>
    </div>
  );
};