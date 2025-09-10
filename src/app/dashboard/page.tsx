'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import SkillsInput from '@/components/SkillsInput';
import { useSkills } from '@/hooks/useSkills';
import { CareerRecommendation, LearningResource } from '@/types';

export default function Dashboard() {
  const { currentUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const { skills, loading: skillsLoading, addSkill, removeSkill } = useSkills();
  const [recommendations, setRecommendations] = useState<CareerRecommendation[]>([]);
  const [learningResources, setLearningResources] = useState<LearningResource[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [savingRecommendation, setSavingRecommendation] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      router.push('/login');
    }
  }, [currentUser, authLoading, router]);

  const analyzeSkills = async () => {
    if (!currentUser || skills.length === 0) return;

    try {
      setIsAnalyzing(true);
      
      // Analyze skills with AI
      const analysisResponse = await fetch('/api/analyze-skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.uid }),
      });

      const analysisResult = await analysisResponse.json();
      
      if (analysisResult.success) {
        setRecommendations(analysisResult.data.careerRecommendations);
        
        // Fetch learning resources for missing skills
        const missingSkills = analysisResult.data.skillGaps;
        if (missingSkills.length > 0) {
          const resourcesResponse = await fetch(
            `/api/learning-resources?skills=${missingSkills.join(',')}`
          );
          const resourcesResult = await resourcesResponse.json();
          
          if (resourcesResult.success) {
            setLearningResources(resourcesResult.data);
          }
        }
        
        setAnalysisComplete(true);
      }
    } catch (error) {
      console.error('Error analyzing skills:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const saveRecommendation = async (recommendation: CareerRecommendation) => {
    if (!currentUser) return;

    try {
      setSavingRecommendation(recommendation.id);
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.uid,
          recommendation,
        }),
      });

      const result = await response.json();
      if (result.success) {
        // Update the recommendation in the local state to show it's saved
        setRecommendations(prev => 
          prev.map(rec => 
            rec.id === recommendation.id 
              ? { ...rec, saved: true }
              : rec
          )
        );
      }
    } catch (error) {
      console.error('Error saving recommendation:', error);
    } finally {
      setSavingRecommendation(null);
    }
  };

  if (authLoading) {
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
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {currentUser.displayName || 'User'}!
          </h1>
          <p className="mt-2 text-gray-600">
            Let's analyze your skills and find your perfect career path.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Skills Section */}
          <div className="lg:col-span-2">
            <SkillsInput
              onAddSkill={addSkill}
              onRemoveSkill={removeSkill}
              skills={skills}
              loading={skillsLoading}
            />

            {skills.length > 0 && !analysisComplete && (
              <div className="mt-6 text-center">
                <button
                  onClick={analyzeSkills}
                  disabled={isAnalyzing}
                  className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isAnalyzing ? 'Analyzing Your Skills...' : 'Get Career Recommendations'}
                </button>
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Profile</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Skills:</span>
                  <span className="font-medium">{skills.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Categories:</span>
                  <span className="font-medium">
                    {new Set(skills.map(s => s.category)).size}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Expert Level Skills:</span>
                  <span className="font-medium">
                    {skills.filter(s => s.level === 'Expert').length}
                  </span>
                </div>
              </div>
            </div>

            {analysisComplete && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Analysis Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Career Matches:</span>
                    <span className="font-medium">{recommendations.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Learning Resources:</span>
                    <span className="font-medium">{learningResources.length}</span>
                  </div>
                  <button
                    onClick={analyzeSkills}
                    disabled={isAnalyzing}
                    className="w-full mt-4 px-4 py-2 bg-indigo-100 text-indigo-700 font-medium rounded-lg hover:bg-indigo-200 transition-colors disabled:opacity-50"
                  >
                    Refresh Analysis
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Career Recommendations */}
        {analysisComplete && recommendations.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Career Recommendations</h2>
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
                      {rec.saved ? (
                        <span className="w-full flex items-center justify-center px-4 py-2 bg-green-100 text-green-800 text-sm font-medium rounded-md">
                          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          Saved
                        </span>
                      ) : (
                        <button
                          onClick={() => saveRecommendation(rec)}
                          disabled={savingRecommendation === rec.id}
                          className="w-full px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {savingRecommendation === rec.id ? 'Saving...' : 'Save Recommendation'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Learning Resources */}
        {analysisComplete && learningResources.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Recommended Learning Resources</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {learningResources.slice(0, 9).map((resource) => (
                <div key={resource.id} className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
                  <div className="flex items-start space-x-3">
                    {resource.thumbnailUrl && (
                      <img
                        src={resource.thumbnailUrl}
                        alt={resource.title}
                        className="w-16 h-12 object-cover rounded"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {resource.title}
                      </h3>
                      <p className="text-xs text-gray-600 mt-1">{resource.platform}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-xs px-2 py-1 rounded ${
                          resource.level === 'Beginner' ? 'bg-blue-100 text-blue-800' :
                          resource.level === 'Advanced' ? 'bg-purple-100 text-purple-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {resource.level}
                        </span>
                        <span className="text-xs text-gray-500">{resource.type}</span>
                      </div>
                    </div>
                  </div>
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full mt-3 px-3 py-2 bg-indigo-600 text-white text-sm font-medium rounded hover:bg-indigo-700 transition-colors text-center"
                  >
                    Start Learning
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
