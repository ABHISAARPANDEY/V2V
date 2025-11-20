'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { detectionsApi } from '@/lib/api';
import { format } from 'date-fns';

interface Detection {
  id: string;
  unregisteredIdentifier: string;
  detectedAt: string;
  rssi?: number;
  latitude?: number;
  longitude?: number;
  status: string;
  detectedByVehicle: {
    id: string;
    registrationNumber?: string;
    make?: string;
    model?: string;
    user: {
      name: string;
      email: string;
    };
  };
  detectedByDevice: {
    id: string;
    deviceIdentifier: string;
  };
  adminActions: Array<{
    id: string;
    action: string;
    notes?: string;
    createdAt: string;
    adminUser: {
      name: string;
      email: string;
    };
  }>;
}

export default function DetectionDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [detection, setDetection] = useState<Detection | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
      return;
    }

    loadDetection();
  }, [params.id, router]);

  const loadDetection = async () => {
    try {
      const data = await detectionsApi.getOne(params.id as string);
      setDetection(data);
      setNewStatus(data.status);
    } catch (error) {
      console.error('Failed to load detection:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!newStatus || newStatus === detection?.status) return;

    setUpdating(true);
    try {
      await detectionsApi.updateStatus(params.id as string, newStatus, notes);
      await loadDetection();
      setNotes('');
      alert('Status updated successfully');
    } catch (error) {
      console.error('Failed to update status:', error);
      alert('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!detection) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Detection not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="text-gray-600 hover:text-gray-900"
            >
              ← Back
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Detection Details</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Detection Information</h2>
              <dl className="grid grid-cols-1 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Unregistered Identifier</dt>
                  <dd className="mt-1 text-sm text-gray-900 font-mono">{detection.unregisteredIdentifier}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Detected At</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {format(new Date(detection.detectedAt), 'PPpp')}
                  </dd>
                </div>
                {detection.rssi && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">RSSI</dt>
                    <dd className="mt-1 text-sm text-gray-900">{detection.rssi} dBm</dd>
                  </div>
                )}
                {detection.latitude && detection.longitude && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Location</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {detection.latitude.toFixed(6)}, {detection.longitude.toFixed(6)}
                    </dd>
                    <div className="mt-2">
                      <a
                        href={`https://www.google.com/maps?q=${detection.latitude},${detection.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:text-primary-900 text-sm"
                      >
                        View on Google Maps
                      </a>
                    </div>
                  </div>
                )}
              </dl>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Detected By</h2>
              <dl className="grid grid-cols-1 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Vehicle</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {detection.detectedByVehicle.registrationNumber || 'N/A'}
                    {detection.detectedByVehicle.make && detection.detectedByVehicle.model && (
                      <span className="text-gray-500 ml-2">
                        ({detection.detectedByVehicle.make} {detection.detectedByVehicle.model})
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">User</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {detection.detectedByVehicle.user.name} ({detection.detectedByVehicle.user.email})
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Device ID</dt>
                  <dd className="mt-1 text-sm text-gray-900 font-mono">
                    {detection.detectedByDevice.deviceIdentifier.substring(0, 24)}...
                  </dd>
                </div>
              </dl>
            </div>

            {detection.adminActions.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Admin Actions</h2>
                <div className="space-y-4">
                  {detection.adminActions.map((action) => (
                    <div key={action.id} className="border-l-4 border-primary-500 pl-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{action.action}</p>
                          {action.notes && (
                            <p className="mt-1 text-sm text-gray-500">{action.notes}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">
                            {format(new Date(action.createdAt), 'MMM dd, yyyy HH:mm')}
                          </p>
                          <p className="text-xs text-gray-400">{action.adminUser.name}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Status Update */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Update Status</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Current Status</label>
                  <div
                    className={`px-3 py-2 rounded-md text-sm font-semibold ${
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
                  </div>
                </div>
                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                    New Status
                  </label>
                  <select
                    id="status"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="NEW">NEW</option>
                    <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="IGNORED">IGNORED</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                    Notes (optional)
                  </label>
                  <textarea
                    id="notes"
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Add notes about this detection..."
                  />
                </div>
                <button
                  onClick={handleUpdateStatus}
                  disabled={updating || newStatus === detection.status}
                  className="w-full px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {updating ? 'Updating...' : 'Update Status'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

