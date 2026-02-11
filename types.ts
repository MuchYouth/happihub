
export interface Site {
    id: string;
    name: string;
    url: string;
}

export interface Announcement {
    id: string;
    siteId: string;
    siteName: string;
    title: string;
    link: string;
    date: string;
    content: string;
    deadline?: string;
}

export interface Todo {
    id: string;
    text: string;
    completed: boolean;
    date?: string; // YYYY-MM-DD for daily todos
}

export interface CalendarEvent {
    id: string;
    date: string; // YYYY-MM-DD
    title: string;
    announcementId: string;
}

export type ExpenseCategory = 'Food' | 'Transport' | 'Utilities' | 'Entertainment' | 'Other';

export const expenseCategories: ExpenseCategory[] = ['Food', 'Transport', 'Utilities', 'Entertainment', 'Other'];

export interface Expense {
    id: string;
    date: string; // YYYY-MM-DD
    description: string;
    amount: number;
    category: ExpenseCategory;
}

export type Page = 'all' | 'site' | 'calendar' | 'todo' | 'sites-list';
