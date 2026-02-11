
import React, { useMemo } from 'react';
import { Todo, Expense, ExpenseCategory } from '../types';

interface MonthlySummaryProps {
    currentDate: Date;
    todos: Todo[];
    expenses: Expense[];
}

const categoryColors: { [key in ExpenseCategory]: string } = {
    Food: 'bg-blue-500',
    Transport: 'bg-green-500',
    Utilities: 'bg-yellow-500',
    Entertainment: 'bg-purple-500',
    Other: 'bg-gray-500',
};

const MonthlySummary: React.FC<MonthlySummaryProps> = ({ currentDate, todos, expenses }) => {
    const summaryData = useMemo(() => {
        const month = currentDate.getMonth();
        const year = currentDate.getFullYear();

        // Filter data for the current month
        const monthlyTodos = todos.filter(t => {
            if (!t.date) return false;
            const todoDate = new Date(t.date);
            return todoDate.getMonth() === month && todoDate.getFullYear() === year;
        });
        const monthlyExpenses = expenses.filter(e => {
            const expenseDate = new Date(e.date);
            return expenseDate.getMonth() === month && expenseDate.getFullYear() === year;
        });

        // Calculate To-Do stats
        const totalTodos = monthlyTodos.length;
        const completedTodos = monthlyTodos.filter(t => t.completed).length;
        const completionRate = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

        // Calculate Expense stats
        const totalExpenseAmount = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);
        
        const spendingByCategory = monthlyExpenses.reduce((acc, expense) => {
            if (!acc[expense.category]) {
                acc[expense.category] = 0;
            }
            acc[expense.category] += expense.amount;
            return acc;
        }, {} as Record<ExpenseCategory, number>);

        const sortedCategories = (Object.keys(spendingByCategory) as ExpenseCategory[]).sort((a, b) => spendingByCategory[b] - spendingByCategory[a]);


        return {
            totalTodos,
            completedTodos,
            completionRate,
            totalExpenseAmount,
            spendingByCategory,
            sortedCategories
        };
    }, [currentDate, todos, expenses]);

    const monthName = currentDate.toLocaleString('en-US', { month: 'long' });

    return (
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-2xl font-serif font-bold text-gray-800 dark:text-white mb-6">{monthName} Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* To-Do Insights */}
                <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-lg">
                    <h4 className="text-lg font-serif font-bold mb-4">To-Do Insights</h4>
                    <div className="space-y-4">
                        <div className="flex justify-between items-baseline">
                            <span className="text-gray-600 dark:text-gray-300">Total Tasks</span>
                            <span className="font-bold text-2xl">{summaryData.totalTodos}</span>
                        </div>
                        <div className="flex justify-between items-baseline">
                            <span className="text-gray-600 dark:text-gray-300">Completed</span>
                            <span className="font-bold text-2xl">{summaryData.completedTodos}</span>
                        </div>
                        <div>
                            <div className="flex justify-between mb-1">
                                <span className="text-base font-medium text-gray-600 dark:text-gray-300">Completion Rate</span>
                                <span className="text-sm font-medium text-gray-800 dark:text-white">{summaryData.completionRate}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-4 dark:bg-gray-700">
                                <div className="bg-black dark:bg-white h-4 rounded-full" style={{ width: `${summaryData.completionRate}%` }}></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Spending Overview */}
                <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-lg">
                    <div className="flex justify-between items-baseline mb-4">
                      <h4 className="text-lg font-serif font-bold">Spending Overview</h4>
                      <span className="font-bold text-2xl">{new Intl.NumberFormat('ko-KR').format(summaryData.totalExpenseAmount)}원</span>
                    </div>
                    
                    <div className="space-y-3">
                        {summaryData.sortedCategories.length > 0 ? summaryData.sortedCategories.map(category => {
                            const amount = summaryData.spendingByCategory[category];
                            const percentage = summaryData.totalExpenseAmount > 0 ? (amount / summaryData.totalExpenseAmount) * 100 : 0;
                            return (
                                <div key={category}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="font-medium text-gray-600 dark:text-gray-300">{category}</span>
                                        <span className="font-semibold">{new Intl.NumberFormat('ko-KR').format(amount)}원</span>
                                    </div>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                        <div className={`${categoryColors[category]} h-2 rounded-full`} style={{ width: `${percentage}%` }}></div>
                                    </div>
                                </div>
                            );
                        }) : <p className="text-sm text-gray-500">No expenses recorded for this month.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MonthlySummary;
