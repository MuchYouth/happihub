
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Site, Announcement, CalendarEvent, Todo, Page, Expense, ExpenseCategory } from './types';
import { getSites, saveSites, getAnnouncements, saveAnnouncements, getTodos, saveTodos, getCalendarEvents, saveCalendarEvents, getExpenses, saveExpenses } from './services/storageService';
import { crawlUrlForAnnouncements, extractDeadline, getSiteName } from './services/apiService';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AnnouncementList from './components/AnnouncementList';
import CalendarView from './components/CalendarView';
import TodoView from './components/TodoView';
import AddSiteModal from './components/AddSiteModal';
import NotificationToast from './components/NotificationToast';
import BottomNav from './components/BottomNav';
import SiteListPage from './components/SiteListPage';
import DayDetailModal from './components/DayDetailModal';
import { formatDate } from './utils';

const DEADLINE_HINT_PATTERN = /(\uB9C8\uAC10|\uAE30\uD55C|\uC81C\uCD9C|\uC2E0\uCCAD|\uC811\uC218|due|deadline|20\d{2}\s*[-./]?\s*\d{1,2})/i;

const App: React.FC = () => {
    const [sites, setSites] = useState<Site[]>([]);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [todos, setTodos] = useState<Todo[]>([]);
    const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    
    const [currentPage, setCurrentPage] = useState<Page>('all');
    const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDayModalOpen, setIsDayModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [notification, setNotification] = useState<string | null>(null);

    useEffect(() => {
        setSites(getSites());
        setAnnouncements(getAnnouncements());
        setTodos(getTodos());
        setCalendarEvents(getCalendarEvents());
        setExpenses(getExpenses());
        setIsLoading(false);
        refreshAllAnnouncements(true); 
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            refreshAllAnnouncements();
        }, 300000); // Poll every 5 minutes
        return () => clearInterval(interval);
    }, [sites]);


    const handleAddSite = async (url: string) => {
        setIsLoading(true);
        try {
            const siteName = await getSiteName(url);
            const newSite: Site = { id: Date.now().toString(), name: siteName, url };
            const updatedSites = [...sites, newSite];
            setSites(updatedSites);
            saveSites(updatedSites);
            await refreshAnnouncementsForSite(newSite, true);
            handleSelectPage('site', newSite.id);
        } catch (error) {
            console.error("Error adding site:", error);
            setNotification("Failed to add site.");
        } finally {
            setIsModalOpen(false);
            setIsLoading(false);
        }
    };

    const processNewAnnouncements = useCallback(async (newAnnouncements: Announcement[], existingAnnouncements: Announcement[]) => {
        let addedAnnouncements: Announcement[] = [];
        let updatedCalendarEvents = [...getCalendarEvents()];

        for (const ann of newAnnouncements) {
             if (DEADLINE_HINT_PATTERN.test(`${ann.title} ${ann.content}`)) {
                const deadline = await extractDeadline(`${ann.title}\n${ann.content}`);
                if (deadline) {
                    ann.deadline = deadline;
                    const eventExists = updatedCalendarEvents.some(e => e.announcementId === ann.id);
                    if (!eventExists) {
                        updatedCalendarEvents.push({
                            id: `cal-${ann.id}`,
                            date: deadline,
                            title: ann.title,
                            announcementId: ann.id,
                        });
                    }
                }
            }
            addedAnnouncements.push(ann);
        }
        
        const allAnnouncements = [...addedAnnouncements, ...existingAnnouncements].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        setAnnouncements(allAnnouncements);
        saveAnnouncements(allAnnouncements);
        setCalendarEvents(updatedCalendarEvents);
        saveCalendarEvents(updatedCalendarEvents);

        return addedAnnouncements.length;
    }, []);

    const refreshAnnouncementsForSite = useCallback(async (site: Site, isInitial: boolean = false) => {
        try {
            const crawledAnns = await crawlUrlForAnnouncements(site.url);
            const existingAnns = getAnnouncements();
            const siteAnns = existingAnns.filter(a => a.siteId === site.id);
            const newAnnouncements = crawledAnns
                .filter(newAnn => !siteAnns.some(existing => existing.title === newAnn.title && existing.link === newAnn.link))
                .map(ann => ({ ...ann, id: `${site.id}-${Date.now()}-${Math.random()}`, siteId: site.id, siteName: site.name }));
            
            if (newAnnouncements.length > 0) {
                const existingWithoutSite = existingAnns.filter(a => a.siteId !== site.id);
                await processNewAnnouncements(newAnnouncements, [...siteAnns, ...existingWithoutSite]);
                if (!isInitial) {
                    setNotification(`${newAnnouncements.length} new announcements from ${site.name}!`);
                }
            }
        } catch (error) {
            console.error(`Error refreshing announcements for ${site.name}:`, error);
        }
    }, [processNewAnnouncements]);
    
    const refreshAllAnnouncements = useCallback(async (isInitial: boolean = false) => {
        if (!isInitial) setIsLoading(true);
        const currentSites = getSites();
        for (const site of currentSites) {
            await refreshAnnouncementsForSite(site, isInitial);
        }
        setIsLoading(false);
    }, [refreshAnnouncementsForSite]);

    const handleAddTodo = (text: string, date?: string) => {
        const newTodo: Todo = { id: Date.now().toString(), text, completed: false, date };
        const updatedTodos = [...todos, newTodo];
        setTodos(updatedTodos);
        saveTodos(updatedTodos);
    };

    const handleToggleTodo = (id: string) => {
        const updatedTodos = todos.map(todo => todo.id === id ? { ...todo, completed: !todo.completed } : todo);
        setTodos(updatedTodos);
        saveTodos(updatedTodos);
    };

    const handleDeleteTodo = (id: string) => {
        const updatedTodos = todos.filter(todo => todo.id !== id);
        setTodos(updatedTodos);
        saveTodos(updatedTodos);
    };
    
    const handleAddExpense = (description: string, amount: number, date: string, category: ExpenseCategory) => {
        const newExpense: Expense = { id: Date.now().toString(), description, amount, date, category };
        const updatedExpenses = [...expenses, newExpense];
        setExpenses(updatedExpenses);
        saveExpenses(updatedExpenses);
    };

    const handleDeleteExpense = (id: string) => {
        const updatedExpenses = expenses.filter(expense => expense.id !== id);
        setExpenses(updatedExpenses);
        saveExpenses(updatedExpenses);
    };

    const filteredAnnouncements = useMemo(() => {
        if (currentPage === 'site' && selectedSiteId) {
            return announcements.filter(a => a.siteId === selectedSiteId);
        }
        return announcements;
    }, [currentPage, selectedSiteId, announcements]);

    const handleSelectPage = (page: Page, siteId: string | null = null) => {
        setCurrentPage(page);
        setSelectedSiteId(siteId);
    };

    const handleDayClick = (date: Date) => {
        setSelectedDate(date);
        setIsDayModalOpen(true);
    };

    const renderContent = () => {
        switch (currentPage) {
            case 'all':
            case 'site':
                return <AnnouncementList announcements={filteredAnnouncements} isLoading={isLoading} />;
            case 'sites-list':
                return <SiteListPage sites={sites} onSelectSite={(id) => handleSelectPage('site', id)} onAddSite={() => setIsModalOpen(true)} />;
            case 'calendar':
                return <CalendarView events={calendarEvents} onDayClick={handleDayClick} todos={todos} expenses={expenses} />;
            case 'todo':
                return <TodoView todos={todos.filter(t => !t.date)} onAdd={(text) => handleAddTodo(text)} onToggle={handleToggleTodo} onDelete={handleDeleteTodo} />;
            default:
                return null;
        }
    }

    const getTitle = () => {
         switch (currentPage) {
            case 'all':
                return 'All Announcements';
            case 'site':
                 return sites.find(s => s.id === selectedSiteId)?.name || 'Announcements';
            case 'sites-list':
                return 'Sites';
            case 'calendar':
                return 'Calendar';
            case 'todo':
                return 'My To-Do List';
            default:
                return 'Notice Hub';
        }
    }

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
            <Sidebar sites={sites} onSelectPage={handleSelectPage} currentPage={currentPage} selectedSiteId={selectedSiteId} />
            
            <main className="flex-1 flex flex-col overflow-hidden md:rounded-l-2xl bg-white dark:bg-gray-800 shadow-2xl">
                <Header 
                    onAddSite={() => setIsModalOpen(true)} 
                    onRefresh={refreshAllAnnouncements} 
                    isLoading={isLoading}
                    title={getTitle()}
                    onBack={currentPage === 'site' ? () => handleSelectPage('sites-list') : undefined}
                />
                <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 pb-24 md:pb-8">
                    {renderContent()}
                </div>
                 <BottomNav onSelectPage={handleSelectPage} currentPage={currentPage} />
            </main>

            {isModalOpen && <AddSiteModal onClose={() => setIsModalOpen(false)} onAddSite={handleAddSite} />}
            {notification && <NotificationToast message={notification} onClose={() => setNotification(null)} />}
            {isDayModalOpen && selectedDate && (
                <DayDetailModal
                    date={selectedDate}
                    onClose={() => setIsDayModalOpen(false)}
                    todos={todos.filter(t => t.date === formatDate(selectedDate))}
                    announcements={announcements}
                    calendarEvents={calendarEvents.filter(e => e.date === formatDate(selectedDate))}
                    expenses={expenses.filter(e => e.date === formatDate(selectedDate))}
                    onAddTodo={(text) => handleAddTodo(text, formatDate(selectedDate))}
                    onToggleTodo={handleToggleTodo}
                    onDeleteTodo={handleDeleteTodo}
                    onAddExpense={(desc, amount, category) => handleAddExpense(desc, amount, formatDate(selectedDate), category)}
                    onDeleteExpense={handleDeleteExpense}
                />
            )}
        </div>
    );
};

export default App;
