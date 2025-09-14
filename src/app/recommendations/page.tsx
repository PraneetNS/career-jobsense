'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { CareerRecommendation } from '@/types';

export default function Recommendations() {
  const { currentUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const [recommendations, setRecommendations] = useState<CareerRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      router.push('/login');
    }
  }, [currentUser, authLoading, router]);

  useEffect(() => {
    if (currentUser) {
      fetchRecommendations();
    }
  }, [currentUser]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/recommendations?userId=${currentUser!.uid}`);
      const result = await response.json();

      if (result.success) {
        setRecommendations(result.data);
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteRecommendation = async (recommendationId: string) => {
    if (!currentUser) return;

    try {
      setDeletingId(recommendationId);
      const response = await fetch(
        `/api/recommendations?userId=${currentUser.uid}&recommendationId=${recommendationId}`,
        { method: 'DELETE' }
      );

      const result = await response.json();
      if (result.success) {
        setRecommendations(prev => prev.filter(rec => rec.id !== recommendationId));
      }
    } catch (error) {
      console.error('Error deleting recommendation:', error);
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Saved Recommendations</h1>
          <p className="mt-2 text-gray-600">
            Your saved career recommendations and job opportunities.
          </p>
        </div>

        {recommendations.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No saved recommendations yet</h3>
            <p className="text-gray-500 mb-6">
              Start by analyzing your skills on the dashboard to get personalized career recommendations.
            </p>
            <button
              onClick={() => router.push('/dashboard')}
              className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Go to Dashboard
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map((rec) => (
              <div key={rec.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{rec.jobRole}</h3>
                  <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
                    {rec.matchPercentage}% match
                  </span>
                </div>

                <p className="text-gray-600 text-sm mb-4">{rec.description}</p>

                <div className="space-y-3">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Required Skills:</h4>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {rec.requiredSkills.slice(0, 3).map((skill, index) => (
                        <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {rec.missingSkills.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">Skills to Learn:</h4>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {rec.missingSkills.slice(0, 3).map((skill, index) => (
                          <span key={index} className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                    <span className="text-sm text-gray-600">
                      ${rec.salaryRange.min.toLocaleString()} - ${rec.salaryRange.max.toLocaleString()}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      rec.growthPotential === 'High' ? 'bg-green-100 text-green-800' :
                      rec.growthPotential === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {rec.growthPotential} Growth
                    </span>
                  </div>

                  <div className="mt-4">
                    <button
                      onClick={() => deleteRecommendation(rec.id)}
                      disabled={deletingId === rec.id}
                      className="w-full px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {deletingId === rec.id ? 'Deleting...' : 'Remove from Saved'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
