'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ApiClient, ImportHistory } from '@/lib/api-client';

export function ImportHistoryComponent() {
  const [history, setHistory] = useState<ImportHistory[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<ImportHistory | null>(null);

  const limit = 10;

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const result = await ApiClient.getImportHistory(page, limit);
        setHistory(result.logs);
        setTotal(result.pagination.total);
        setPages(result.pagination.pages);
      } catch (error) {
        console.error('Error fetching history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [page]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Source</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Timestamp</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Total</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">New</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Updated</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Failed</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                    No import history found
                  </td>
                </tr>
              ) : (
                history.map((log) => (
                  <tr key={log._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{log.source}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{formatDate(log.timestamp)}</td>
                    <td className="px-6 py-4 text-sm font-semibold">{log.totalFetched}</td>
                    <td className="px-6 py-4 text-sm text-green-600">{log.newJobs}</td>
                    <td className="px-6 py-4 text-sm text-blue-600">{log.updatedJobs}</td>
                    <td className="px-6 py-4 text-sm text-red-600">{log.failedJobs}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(log.status)}`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <Button
                        onClick={() => setSelectedLog(log)}
                        variant="outline"
                        size="sm"
                        className="text-blue-600"
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="bg-white border-t px-6 py-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing page {page} of {pages} ({total} total records)
          </div>
          <div className="space-x-2">
            <Button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              variant="outline"
            >
              Previous
            </Button>
            <Button
              onClick={() => setPage(Math.min(pages, page + 1))}
              disabled={page === pages}
              variant="outline"
            >
              Next
            </Button>
          </div>
        </div>
      </Card>

      {/* Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold">Import Details</h3>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-600 text-sm">Import ID</p>
                  <p className="font-mono text-sm break-all">{selectedLog.importId}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Source</p>
                  <p className="font-semibold">{selectedLog.source}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Timestamp</p>
                  <p className="text-sm">{formatDate(selectedLog.timestamp)}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Duration</p>
                  <p className="text-sm">{selectedLog.duration ? `${selectedLog.duration}ms` : 'N/A'}</p>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-700 mb-3">Statistics</h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="text-center">
                    <p className="text-gray-600 text-xs">Total</p>
                    <p className="text-2xl font-bold text-blue-600">{selectedLog.totalFetched}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-600 text-xs">New</p>
                    <p className="text-2xl font-bold text-green-600">{selectedLog.newJobs}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-600 text-xs">Updated</p>
                    <p className="text-2xl font-bold text-blue-600">{selectedLog.updatedJobs}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-600 text-xs">Failed</p>
                    <p className="text-2xl font-bold text-red-600">{selectedLog.failedJobs}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-600 text-xs">Status</p>
                    <p className={`text-sm font-semibold ${getStatusColor(selectedLog.status)}`}>
                      {selectedLog.status}
                    </p>
                  </div>
                </div>
              </div>

              {selectedLog.error && (
                <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                  <p className="text-red-700 font-semibold mb-2">Error</p>
                  <p className="text-red-600 text-sm">{selectedLog.error}</p>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  onClick={() => setSelectedLog(null)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  Close
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
