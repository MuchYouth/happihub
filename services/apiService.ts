import { Announcement } from '../types';

const API_BASE_URL = '/api';

const readErrorDetail = async (response: Response): Promise<string> => {
    try {
        const body = await response.json();
        if (body?.detail) return String(body.detail);
    } catch {
        // ignore JSON parse error
    }
    return `${response.status} ${response.statusText}`;
};

export const getSiteName = async (url: string): Promise<string> => {
    const response = await fetch(`${API_BASE_URL}/get-site-name`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch site name: ${await readErrorDetail(response)}`);
    }

    const data = await response.json();
    return data.site_name;
};

export const crawlUrlForAnnouncements = async (url: string): Promise<Omit<Announcement, 'id' | 'siteId' | 'siteName'>[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/crawl`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url }),
        });

        if (!response.ok) {
            throw new Error(`Failed to crawl announcements: ${await readErrorDetail(response)}`);
        }

        const data = await response.json();
        return Array.isArray(data.announcements) ? data.announcements : [];
    } catch (error) {
        console.error('API Error:', error);
        return [];
    }
};

export const extractDeadline = async (text: string): Promise<string | null> => {
    try {
        const response = await fetch(`${API_BASE_URL}/extract-deadline`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text }),
        });

        if (!response.ok) return null;

        const data = await response.json();
        return data.deadline ?? null;
    } catch (error) {
        console.error('API Error:', error);
        return null;
    }
};
