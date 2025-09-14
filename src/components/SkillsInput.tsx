'use client';

import { useState } from 'react';
import { Skill } from '@/types';

interface SkillsInputProps {
  onAddSkill: (skill: Omit<Skill, 'id' | 'addedAt'>) => Promise<void>;
  onRemoveSkill: (skillId: string) => Promise<void>;
  skills: Skill[];
  loading?: boolean;
}

const skillCategories = [
  'Programming',
  'Web Development',
  'Mobile Development',
  'Data Science',
  'Machine Learning',
  'DevOps',
  'Design',
  'Marketing',
  'Management',
  'Communication',
  'Other'
];

const skillLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'] as const;

export default function SkillsInput({ onAddSkill, onRemoveSkill, skills, loading }: SkillsInputProps) {
  const [newSkill, setNewSkill] = useState<{
    name: string;
    level: typeof skillLevels[number];
    category: string;
  }>({
    name: '',
    level: 'Beginner',
    category: 'Programming',
  });
  const [isAdding, setIsAdding] = useState(false);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newSkill.name.trim()) return;

    try {
      setIsAdding(true);
      await onAddSkill(newSkill);
      setNewSkill({
        name: '',
        level: 'Beginner' as const,
        category: 'Programming',
      });
    } catch (error) {
      console.error('Error adding skill:', error);
      alert(error instanceof Error ? error.message : 'Failed to add skill');
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveSkill = async (skillId: string) => {
    try {
      await onRemoveSkill(skillId);
    } catch (error) {
      console.error('Error removing skill:', error);
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Beginner': return 'bg-blue-100 text-blue-800';
      case 'Intermediate': return 'bg-green-100 text-green-800';
      case 'Advanced': return 'bg-yellow-100 text-yellow-800';
      case 'Expert': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Skill Form */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Skill</h3>
        <form onSubmit={handleAddSkill} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="skillName" className="block text-sm font-medium text-gray-700 mb-1">
                Skill Name
              </label>
              <input
                id="skillName"
                type="text"
                value={newSkill.name}
                onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="e.g., JavaScript, Python, Marketing..."
                required
              />
            </div>

            <div>
              <label htmlFor="skillLevel" className="block text-sm font-medium text-gray-700 mb-1">
                Proficiency Level
              </label>
              <select
                id="skillLevel"
                value={newSkill.level}
                onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value as typeof skillLevels[number] })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {skillLevels.map(level => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="skillCategory" className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                id="skillCategory"
                value={newSkill.category}
                onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {skillCategories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isAdding || !newSkill.name.trim()}
            className="w-full md:w-auto px-6 py-2 bg-indigo-600 text-white font-medium rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAdding ? 'Adding...' : 'Add Skill'}
          </button>
        </form>
      </div>

      {/* Skills List */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Skills</h3>
        
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : skills.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No skills added yet. Add your first skill above to get started!
          </p>
        ) : (
          <div className="space-y-3">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{skill.name}</h4>
                    <p className="text-sm text-gray-600">{skill.category}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(skill.level)}`}>
                    {skill.level}
                  </span>
                </div>
                <button
                  onClick={() => handleRemoveSkill(skill.id)}
                  className="ml-4 p-1 text-red-600 hover:text-red-800 hover:bg-red-100 rounded transition-colors"
                  title="Remove skill"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
