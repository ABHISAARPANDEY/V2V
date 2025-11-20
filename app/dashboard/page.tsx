'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { adminApi, detectionsApi } from '@/lib/api';
import { format } from 'date-fns';

interface Overview {
  totalVehicles: number;
  totalDetections: number;
  detectionsToday: number;
  detectionsThisWeek: number;
  statusBreakdown: {
    new: number;
    underReview: number;
    confirmed: number;
    ignored: number;
  };
}

interface Detection {
  id: string;
  unregisteredIdentifier: string;
  detectedAt: string;
  latitude?: number;
  longitude?: number;
  status: string;
  detectedByVehicle: {
    id: string;
    registrationNumber?: string;
    user: {
      name: string;
      email: string;
    };
  };
}

export default function DashboardPage() {
  const router = useRouter();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check auth
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
      return;
    }

    loadData();
  }, [router]);

  const loadData = async () => {
    try {
      const [overviewData, detectionsData] = await Promise.all([
        adminApi.getOverview(),
        detectionsApi.getAll({ limit: 10 }),
      ]);
      setOverview(overviewData);
      setDetections(detectionsData.data || []);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">V2V Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Cards */}
        {overview && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500">Total Vehicles</h3>
              <p className="mt-2 text-3xl font-semibold text-gray-900">{overview.totalVehicles}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500">Detections Today</h3>
              <p className="mt-2 text-3xl font-semibold text-gray-900">{overview.detectionsToday}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500">Detections This Week</h3>
              <p className="mt-2 text-3xl font-semibold text-gray-900">{overview.detectionsThisWeek}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500">New Detections</h3>
              <p className="mt-2 text-3xl font-semibold text-primary-600">{overview.statusBreakdown.new}</p>
            </div>
          </div>
        )}

        {/* Status Breakdown */}
        {overview && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Status Breakdown</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-500">New</p>
                <p className="text-2xl font-semibold text-blue-600">{overview.statusBreakdown.new}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Under Review</p>
                <p className="text-2xl font-semibold text-yellow-600">{overview.statusBreakdown.underReview}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Confirmed</p>
                <p className="text-2xl font-semibold text-green-600">{overview.statusBreakdown.confirmed}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Ignored</p>
                <p className="text-2xl font-semibold text-gray-600">{overview.statusBreakdown.ignored}</p>
              </div>
            </div>
          </div>
        )}

        {/* Recent Detections */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Detections</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Identifier
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Detected At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Detected By
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {detections.map((detection) => (
                  <tr key={detection.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      {detection.unregisteredIdentifier.substring(0, 16)}...
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {format(new Date(detection.detectedAt), 'MMM dd, yyyy HH:mm')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {detection.latitude && detection.longitude ? (
                        `${detection.latitude.toFixed(4)}, ${detection.longitude.toFixed(4)}`
                      ) : (
                        <span className="text-gray-400">N/A</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {detection.detectedByVehicle.registrationNumber || detection.detectedByVehicle.user.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          detection.status === 'NEW'
                            ? 'bg-blue-100 text-blue-800'
                            : detection.status === 'UNDER_REVIEW'
                            ? 'bg-yellow-100 text-yellow-800'
                            : detection.status === 'CONFIRMED'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {detection.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <Link
                        href={`/detections/${detection.id}`}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

