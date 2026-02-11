
import React from 'react';
import { Announcement } from '../types';
import { CalendarIcon, GlobeIcon } from './icons';

interface AnnouncementListProps {
    announcements: Announcement[];
    isLoading: boolean;
}

const AnnouncementCard: React.FC<{ announcement: Announcement }> = ({ announcement }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border border-gray-200 dark:border-gray-700">
        <div className="p-6">
            <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-semibold uppercase tracking-wide bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 px-2 py-1 rounded-full">{announcement.siteName}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">{announcement.date}</span>
            </div>
            <a href={announcement.link} target="_blank" rel="noopener noreferrer" className="block mt-1 text-lg leading-tight font-bold text-black dark:text-white hover:underline">
                {announcement.title}
            </a>
            <p className="mt-2 text-gray-600 dark:text-gray-300 text-sm">{announcement.content}</p>
            {announcement.deadline && (
                <div className="mt-4 flex items-center text-sm text-red-600 dark:text-red-400 font-semibold">
                    <CalendarIcon className="w-4 h-4 mr-2" />
                    <span>Deadline: {announcement.deadline}</span>
                </div>
            )}
        </div>
    </div>
);

const SkeletonCard: React.FC = () => (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700 animate-pulse">
        <div className="flex justify-between items-start mb-2">
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/4"></div>
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/5"></div>
        </div>
        <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-3/4 mt-2"></div>
        <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full mt-3"></div>
        <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-2/3 mt-1"></div>
    </div>
);


const AnnouncementList: React.FC<AnnouncementListProps> = ({ announcements, isLoading }) => {
    if (isLoading && announcements.length === 0) {
        return (
            <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
                {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
        );
    }

    if (announcements.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 dark:text-gray-400">
                <GlobeIcon className="w-16 h-16 mb-4 text-gray-400" />
                <h3 className="text-xl font-semibold">No Announcements Yet</h3>
                <p className="mt-2">Add a new site to start collecting announcements.</p>
            </div>
        );
    }

    return (
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
            {announcements.map(announcement => (
                <AnnouncementCard key={announcement.id} announcement={announcement} />
            ))}
        </div>
    );
};

export default AnnouncementList;
