'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { ApiClient, JobStats, QueueStats } from '@/lib/api-client';

export function StatsCard() {
  const [jobStats, setJobStats] = useState<JobStats | null>(null);
  const [queueStats, setQueueStats] = useState<QueueStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const stats = await ApiClient.getImportStats();
        setJobStats(stats.jobs);
        setQueueStats(stats.queue);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <Card className="p-6 text-center">Loading...</Card>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="p-6">
        <h3 className="font-semibold text-gray-700 mb-4">Job Statistics</h3>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Total Jobs:</span>
            <span className="font-bold text-blue-600">{jobStats?.total || 0}</span>
          </div>
          {Object.entries(jobStats?.bySource || {}).map(([source, count]) => (
            <div key={source} className="flex justify-between text-sm">
              <span className="text-gray-600">{source}:</span>
              <span className="font-semibold">{count}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold text-gray-700 mb-4">Queue Status</h3>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Waiting:</span>
            <span className="font-bold">{queueStats?.waiting || 0}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Active:</span>
            <span className="font-bold text-orange-600">{queueStats?.active || 0}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Completed:</span>
            <span className="font-bold text-green-600">{queueStats?.completed || 0}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Failed:</span>
            <span className="font-bold text-red-600">{queueStats?.failed || 0}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
