
import React from 'react';
import { Site, Page } from '../types';
import { GlobeIcon, CalendarIcon, CheckCircleIcon, ListIcon } from './icons';

interface SidebarProps {
    sites: Site[];
    onSelectPage: (page: Page, siteId?: string | null) => void;
    currentPage: Page;
    selectedSiteId: string | null;
}

const Sidebar: React.FC<SidebarProps> = ({ sites, onSelectPage, currentPage, selectedSiteId }) => {
    
    const NavItem: React.FC<{
        onClick: () => void;
        isActive: boolean;
        icon: React.ReactNode;
        label: string;
    }> = ({ onClick, isActive, icon, label }) => (
        <button
            onClick={onClick}
            className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
                isActive
                    ? 'bg-black text-white dark:bg-gray-700'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
        >
            <span className="mr-3">{icon}</span>
            <span className="truncate">{label}</span>
        </button>
    );

    return (
        <aside className="hidden md:flex w-64 bg-gray-50 dark:bg-black border-r border-gray-200 dark:border-gray-800 flex-col p-4">
            <h1 className="text-3xl font-serif font-extrabold text-black dark:text-white mb-8 px-2">Notice Hub</h1>
            <nav className="flex-1 space-y-2">
                <h2 className="px-4 pt-4 pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">MAIN</h2>
                <NavItem
                    onClick={() => onSelectPage('all')}
                    isActive={currentPage === 'all'}
                    icon={<GlobeIcon className="w-5 h-5" />}
                    label="All Notices"
                />
                <NavItem
                    onClick={() => onSelectPage('calendar')}
                    isActive={currentPage === 'calendar'}
                    icon={<CalendarIcon className="w-5 h-5" />}
                    label="Calendar"
                />
                <NavItem
                    onClick={() => onSelectPage('todo')}
                    isActive={currentPage === 'todo'}
                    icon={<CheckCircleIcon className="w-5 h-5" />}
                    label="To-Do"
                />

                <h2 className="px-4 pt-8 pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">REGISTERED SITES</h2>
                <div className="space-y-2">
                    {sites.map(site => (
                        <NavItem
                            key={site.id}
                            onClick={() => onSelectPage('site', site.id)}
                            isActive={currentPage === 'site' && selectedSiteId === site.id}
                            icon={<ListIcon className="w-5 h-5" />}
                            label={site.name}
                        />
                    ))}
                </div>
                 {sites.length === 0 && (
                    <p className="px-4 text-xs text-gray-400">No sites registered. Add one using the '+' button.</p>
                )}
            </nav>
        </aside>
    );
};

export default Sidebar;
