import { ImportButton } from '@/components/ImportButton';
import { StatsCard } from '@/components/StatsCard';
import { ImportHistoryComponent } from '@/components/ImportHistory';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Job Importer</h1>
          <p className="text-gray-600 mt-1">Scalable job import system with queue processing</p>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Import Control */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <ImportButton />
            </div>
            <div className="lg:col-span-2">
              <StatsCard />
            </div>
          </div>

          {/* Import History */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Import History</h2>
            <ImportHistoryComponent />
          </div>
        </div>
      </div>
    </main>
  );
}
