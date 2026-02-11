
import { Site, Announcement, Todo, CalendarEvent, Expense } from '../types';

const SITES_KEY = 'noticeHub_sites';
const ANNOUNCEMENTS_KEY = 'noticeHub_announcements';
const TODOS_KEY = 'noticeHub_todos';
const CALENDAR_EVENTS_KEY = 'noticeHub_calendarEvents';
const EXPENSES_KEY = 'noticeHub_expenses';

// Sites
export const getSites = (): Site[] => {
    const sitesJson = localStorage.getItem(SITES_KEY);
    return sitesJson ? JSON.parse(sitesJson) : [];
};

export const saveSites = (sites: Site[]): void => {
    localStorage.setItem(SITES_KEY, JSON.stringify(sites));
};

// Announcements
export const getAnnouncements = (): Announcement[] => {
    const announcementsJson = localStorage.getItem(ANNOUNCEMENTS_KEY);
    return announcementsJson ? JSON.parse(announcementsJson) : [];
};

export const saveAnnouncements = (announcements: Announcement[]): void => {
    localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(announcements));
};

// Todos
export const getTodos = (): Todo[] => {
    const todosJson = localStorage.getItem(TODOS_KEY);
    return todosJson ? JSON.parse(todosJson) : [];
};

export const saveTodos = (todos: Todo[]): void => {
    localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
};

// Calendar Events
export const getCalendarEvents = (): CalendarEvent[] => {
    const eventsJson = localStorage.getItem(CALENDAR_EVENTS_KEY);
    return eventsJson ? JSON.parse(eventsJson) : [];
};

export const saveCalendarEvents = (events: CalendarEvent[]): void => {
    localStorage.setItem(CALENDAR_EVENTS_KEY, JSON.stringify(events));
};

// Expenses
export const getExpenses = (): Expense[] => {
    const expensesJson = localStorage.getItem(EXPENSES_KEY);
    return expensesJson ? JSON.parse(expensesJson) : [];
};

export const saveExpenses = (expenses: Expense[]): void => {
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
};
