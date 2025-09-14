'use client';

import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import SkillsInput from '@/components/SkillsInput';
import { useSkills } from '@/hooks/useSkills';

export default function Skills() {
  const { currentUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const { skills, loading: skillsLoading, addSkill, removeSkill } = useSkills();

  useEffect(() => {
    if (!authLoading && !currentUser) {
      router.push('/login');
    }
  }, [currentUser, authLoading, router]);

  if (authLoading || skillsLoading) {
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Skills</h1>
          <p className="mt-2 text-gray-600">
            Manage your skills and expertise. Add new skills or remove existing ones.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <SkillsInput
            onAddSkill={addSkill}
            onRemoveSkill={removeSkill}
            skills={skills}
            loading={skillsLoading}
          />
        </div>

        {skills.length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Skills Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {skills.map((skill) => (
                <div key={skill.id} className="bg-white rounded-lg shadow-md p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{skill.name}</h3>
                    <span className={`text-xs px-2 py-1 rounded ${
                      skill.level === 'Beginner' ? 'bg-blue-100 text-blue-800' :
                      skill.level === 'Intermediate' ? 'bg-green-100 text-green-800' :
                      skill.level === 'Advanced' ? 'bg-purple-100 text-purple-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {skill.level}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{skill.category}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
