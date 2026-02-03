const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface ImportHistory {
  _id: string;
  importId: string;
  source: string;
  timestamp: string;
  totalFetched: number;
  totalImported: number;
  newJobs: number;
  updatedJobs: number;
  failedJobs: number;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  duration?: number;
  error?: string;
}

export interface JobStats {
  total: number;
  bySource: Record<string, number>;
}

export interface QueueStats {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  paused: number;
}

export class ApiClient {
  static async startImport(sources: string[] = ['jobicy', 'higheredjobs']) {
    const res = await fetch(`${API_BASE_URL}/import/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sources }),
    });
    return res.json();
  }

  static async getImportHistory(page: number = 1, limit: number = 20, source?: string) {
    let url = `${API_BASE_URL}/import/history?page=${page}&limit=${limit}`;
    if (source) url += `&source=${source}`;
    const res = await fetch(url);
    return res.json();
  }

  static async getImportStats() {
    const res = await fetch(`${API_BASE_URL}/import/stats`);
    return res.json();
  }

  static async getImportLog(importId: string) {
    const res = await fetch(`${API_BASE_URL}/import/log/${importId}`);
    return res.json();
  }

  static subscribeToUpdates(callback: (data: any) => void) {
    const eventSource = new EventSource(`${API_BASE_URL}/import/sse`);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        callback(data);
      } catch (error) {
        console.error('Error parsing SSE data:', error);
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
      console.error('SSE connection closed');
    };

    return () => eventSource.close();
  }

  static async getJobs(page: number = 1, limit: number = 50, filters?: {
    source?: string;
    category?: string;
    search?: string;
  }) {
    let url = `${API_BASE_URL}/jobs?page=${page}&limit=${limit}`;
    if (filters?.source) url += `&source=${filters.source}`;
    if (filters?.category) url += `&category=${filters.category}`;
    if (filters?.search) url += `&search=${encodeURIComponent(filters.search)}`;

    const res = await fetch(url);
    return res.json();
  }
}
