
import React from 'react';
import { Site } from '../types';
import { ChevronRightIcon, PlusIcon } from './icons';

interface SiteListPageProps {
    sites: Site[];
    onSelectSite: (id: string) => void;
    onAddSite: () => void;
}

const SiteListPage: React.FC<SiteListPageProps> = ({ sites, onSelectSite, onAddSite }) => {
    return (
        <div className="relative h-full">
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {sites.map(site => (
                    <button
                        key={site.id}
                        onClick={() => onSelectSite(site.id)}
                        className="w-full flex items-center justify-between p-4 text-left bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                        <span className="font-medium text-lg">{site.name}</span>
                        <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                    </button>
                ))}
            </div>
            {sites.length === 0 && (
                <div className="text-center py-16 text-gray-500">
                    <p>No sites have been added yet.</p>
                    <p className="text-sm mt-2">Add a new site using the '+' button below.</p>
                </div>
            )}
            <button
                onClick={onAddSite}
                className="absolute bottom-6 right-6 bg-black hover:bg-gray-800 text-white dark:bg-white dark:text-black dark:hover:bg-gray-200 rounded-full p-4 shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black transition-transform transform hover:scale-110"
                aria-label="Add new site"
            >
                <PlusIcon className="w-6 h-6" />
            </button>
        </div>
    );
};

export default SiteListPage;
