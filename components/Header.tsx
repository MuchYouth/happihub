
import React from 'react';
import { PlusIcon, RefreshIcon, ChevronLeftIcon } from './icons';

interface HeaderProps {
    title: string;
    onAddSite: () => void;
    onRefresh: () => void;
    isLoading: boolean;
    onBack?: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, onAddSite, onRefresh, isLoading, onBack }) => {
    return (
        <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm sticky top-0 z-10 flex-shrink-0">
            <div className="flex items-center">
                {onBack && (
                     <button
                        onClick={onBack}
                        className="p-2 -ml-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 mr-2 md:hidden"
                        title="Back"
                    >
                        <ChevronLeftIcon className="w-6 h-6" />
                    </button>
                )}
                <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-gray-100 truncate">{title}</h2>
            </div>
            <div className="flex items-center space-x-3">
                <button
                    onClick={onRefresh}
                    disabled={isLoading}
                    className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50 disabled:cursor-not-allowed transition-transform duration-300"
                    title="Refresh"
                >
                    <RefreshIcon className={`w-6 h-6 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
                <button
                    onClick={onAddSite}
                    className="hidden md:flex items-center justify-center bg-black hover:bg-gray-800 text-white dark:bg-white dark:text-black dark:hover:bg-gray-200 font-bold py-2 px-4 rounded-full shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
                    title="Add New Site"
                >
                    <PlusIcon className="w-5 h-5" />
                    <span className="hidden md:inline ml-2">Add Site</span>
                </button>
            </div>
        </header>
    );
};

export default Header;
