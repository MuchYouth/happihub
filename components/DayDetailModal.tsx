
import React, { useState, useMemo } from 'react';
import { Todo, CalendarEvent, Expense, Announcement, ExpenseCategory, expenseCategories } from '../types';
import { PlusIcon, TrashIcon, LinkIcon } from './icons';

interface DayDetailModalProps {
    date: Date;
    onClose: () => void;
    todos: Todo[];
    announcements: Announcement[];
    calendarEvents: CalendarEvent[];
    expenses: Expense[];
    onAddTodo: (text: string) => void;
    onToggleTodo: (id: string) => void;
    onDeleteTodo: (id: string) => void;
    onAddExpense: (description: string, amount: number, category: ExpenseCategory) => void;
    onDeleteExpense: (id: string) => void;
}

const DayDetailModal: React.FC<DayDetailModalProps> = ({
    date,
    onClose,
    todos,
    announcements,
    calendarEvents,
    expenses,
    onAddTodo,
    onToggleTodo,
    onDeleteTodo,
    onAddExpense,
    onDeleteExpense
}) => {
    const [newTodo, setNewTodo] = useState('');
    const [expenseDesc, setExpenseDesc] = useState('');
    const [expenseAmount, setExpenseAmount] = useState('');
    const [expenseCategory, setExpenseCategory] = useState<ExpenseCategory>('Food');
    const [amountError, setAmountError] = useState<string | null>(null);

    const handleAddTodo = (e: React.FormEvent) => {
        e.preventDefault();
        if (newTodo.trim()) {
            onAddTodo(newTodo.trim());
            setNewTodo('');
        }
    };

    const handleAddExpense = (e: React.FormEvent) => {
        e.preventDefault();
        const amount = parseFloat(expenseAmount);
        if (expenseDesc.trim() && !isNaN(amount) && amount > 0) {
            onAddExpense(expenseDesc.trim(), amount, expenseCategory);
            setExpenseDesc('');
            setExpenseAmount('');
            setExpenseCategory('Food');
            setAmountError(null);
        } else {
            if (isNaN(amount) || amount <= 0) {
                setAmountError("Please enter a positive amount.");
            } else {
                setAmountError(null); 
            }
        }
    };
    
    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // Allow only non-negative numeric strings
        if (value === '' || /^\d*\.?\d*$/.test(value)) {
            setExpenseAmount(value);
            if (amountError) {
                setAmountError(null); // Clear error when user starts correcting
            }
        }
    };

    const { completedTodos, totalTodos, progress } = useMemo(() => {
        const total = todos.length;
        const completed = todos.filter(t => t.completed).length;
        return {
            completedTodos: completed,
            totalTodos: total,
            progress: total > 0 ? (completed / total) * 100 : 0,
        };
    }, [todos]);
    
    const totalExpenses = useMemo(() => {
        return expenses.reduce((sum, expense) => sum + expense.amount, 0);
    }, [expenses]);
    
    const deadlineAnnouncements = useMemo(() => {
        return calendarEvents.map(event => {
            return announcements.find(ann => ann.id === event.announcementId);
        }).filter((ann): ann is Announcement => ann !== undefined);
    }, [calendarEvents, announcements]);

    const formattedDate = date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center flex-shrink-0">
                    <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{formattedDate}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white">&times;</button>
                </header>

                <div className="overflow-y-auto p-6 space-y-8">
                    {/* To-Do Section */}
                    <section>
                        <h3 className="text-xl font-serif font-bold mb-4">To-Do & Achievements</h3>
                        <div className="mb-4">
                            <div className="flex justify-between items-center mb-1 text-sm font-medium text-gray-600 dark:text-gray-300">
                                <span>Progress</span>
                                <span>{completedTodos} / {totalTodos} Completed</span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                                <div className="bg-black dark:bg-white h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                            </div>
                        </div>
                        <form onSubmit={handleAddTodo} className="flex mb-4">
                            <input type="text" value={newTodo} onChange={e => setNewTodo(e.target.value)} placeholder="Add a new to-do for today..." className="flex-grow p-2 border border-gray-300 dark:border-gray-600 rounded-l-md focus:ring-black focus:border-black bg-gray-50 dark:bg-gray-700" />
                            <button type="submit" className="bg-black text-white p-2 rounded-r-md"><PlusIcon className="w-5 h-5"/></button>
                        </form>
                        <div className="space-y-2">
                            {todos.map(todo => (
                                <div key={todo.id} className="flex items-center justify-between bg-gray-100 dark:bg-gray-900/50 p-3 rounded-md">
                                    <label className="flex items-center cursor-pointer">
                                        <input type="checkbox" checked={todo.completed} onChange={() => onToggleTodo(todo.id)} className="h-5 w-5 rounded border-gray-300 text-black focus:ring-black" />
                                        <span className={`ml-3 ${todo.completed ? 'line-through text-gray-500' : ''}`}>{todo.text}</span>
                                    </label>
                                    <button onClick={() => onDeleteTodo(todo.id)} className="text-gray-400 hover:text-red-500"><TrashIcon className="w-5 h-5"/></button>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Deadlines Section */}
                    <section>
                        <h3 className="text-xl font-serif font-bold mb-4">Deadlines</h3>
                        <div className="space-y-2">
                             {deadlineAnnouncements.length > 0 ? deadlineAnnouncements.map(ann => (
                                <a href={ann.link} target="_blank" rel="noopener noreferrer" key={ann.id} className="flex items-center justify-between bg-red-50 dark:bg-red-900/20 p-3 rounded-md hover:bg-red-100 dark:hover:bg-red-900/30">
                                    <div className="truncate">
                                        <p className="font-semibold text-red-800 dark:text-red-200">{ann.title}</p>
                                        <p className="text-xs text-red-600 dark:text-red-300">{ann.siteName}</p>
                                    </div>
                                    <LinkIcon className="w-5 h-5 text-red-500 ml-4 flex-shrink-0"/>
                                </a>
                            )) : <p className="text-gray-500 text-sm">No deadlines today.</p>}
                        </div>
                    </section>

                    {/* Expenses Section */}
                    <section>
                        <h3 className="text-xl font-serif font-bold mb-4">Daily Expenses</h3>
                        <form onSubmit={handleAddExpense} className="grid grid-cols-1 md:grid-cols-10 gap-2 mb-4 items-start">
                             <div className="md:col-span-5">
                                <input type="text" value={expenseDesc} onChange={e => setExpenseDesc(e.target.value)} placeholder="Expense description" className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-black focus:border-black bg-gray-50 dark:bg-gray-700" />
                             </div>
                             <div className="md:col-span-2">
                                 <input
                                    type="number"
                                    value={expenseAmount}
                                    onChange={handleAmountChange}
                                    placeholder="Amount"
                                    className={`w-full p-2 border rounded-md focus:ring-black bg-gray-50 dark:bg-gray-700 ${amountError ? 'border-red-500 focus:border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                                    min="0"
                                    step="any"
                                    aria-invalid={!!amountError}
                                    aria-describedby="amount-error"
                                 />
                                 {amountError && <p id="amount-error" className="text-red-500 text-xs mt-1">{amountError}</p>}
                             </div>
                             <div className="md:col-span-2">
                                <select
                                   value={expenseCategory}
                                   onChange={e => setExpenseCategory(e.target.value as ExpenseCategory)}
                                   className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-black focus:border-black bg-gray-50 dark:bg-gray-700"
                               >
                                   {expenseCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                               </select>
                            </div>
                            <div className="md:col-span-1">
                                <button type="submit" className="w-full bg-black text-white p-2 rounded-md flex justify-center items-center h-[42px]">
                                    <PlusIcon className="w-5 h-5"/>
                                </button>
                            </div>
                        </form>
                         <div className="space-y-2">
                            {expenses.map(expense => (
                                <div key={expense.id} className="flex items-center justify-between bg-gray-100 dark:bg-gray-900/50 p-3 rounded-md">
                                    <div>
                                        <span>{expense.description}</span>
                                        <span className="ml-2 text-xs bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">{expense.category}</span>
                                    </div>
                                    <div className="flex items-center">
                                       <span className="font-semibold mr-4">{new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(expense.amount)}</span>
                                       <button onClick={() => onDeleteExpense(expense.id)} className="text-gray-400 hover:text-red-500"><TrashIcon className="w-5 h-5"/></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 text-right font-bold text-lg">
                            Total: {new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(totalExpenses)}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default DayDetailModal;
