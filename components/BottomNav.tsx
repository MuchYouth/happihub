
import React from 'react';
import { Page } from '../types';
import { HomeIcon, ListIcon, CalendarIcon, CheckCircleIcon } from './icons';

interface BottomNavProps {
    onSelectPage: (page: Page) => void;
    currentPage: Page;
}

const BottomNav: React.FC<BottomNavProps> = ({ onSelectPage, currentPage }) => {
    const navItems = [
        { page: 'all', label: 'All', icon: HomeIcon },
        { page: 'sites-list', label: 'Sites', icon: ListIcon },
        { page: 'calendar', label: 'Calendar', icon: CalendarIcon },
        { page: 'todo', label: 'To-Do', icon: CheckCircleIcon },
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 shadow-lg md:hidden z-20">
            <div className="flex justify-around items-center h-full">
                {navItems.map(item => {
                    const isActive = currentPage === item.page || (item.page === 'sites-list' && currentPage === 'site');
                    return (
                        <button
                            key={item.page}
                            onClick={() => onSelectPage(item.page as Page)}
                            className={`flex flex-col items-center justify-center w-full h-full text-xs font-medium transition-colors duration-200 ${
                                isActive
                                    ? 'text-black dark:text-white'
                                    : 'text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white'
                            }`}
                        >
                            <item.icon className="w-6 h-6 mb-1" />
                            <span>{item.label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default BottomNav;
