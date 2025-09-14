import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Skill } from '@/types';

export const useSkills = () => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { currentUser } = useAuth();

  const fetchSkills = async () => {
    if (!currentUser) return;

    try {
      setLoading(true);
      const response = await fetch(`/api/skills?userId=${currentUser.uid}`);
      const result = await response.json();

      if (result.success) {
        setSkills(result.data);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to fetch skills');
      console.error('Error fetching skills:', err);
    } finally {
      setLoading(false);
    }
  };

  const addSkill = async (skillData: Omit<Skill, 'id' | 'addedAt'>) => {
    if (!currentUser) return;

    try {
      const response = await fetch('/api/skills', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: currentUser.uid,
          skill: skillData,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSkills(prev => [...prev, result.data]);
        return result.data;
      } else {
        const errorMessage = typeof result.error === 'string' ? result.error : 'Failed to add skill';
        throw new Error(errorMessage);
      }
    } catch (err) {
      setError('Failed to add skill');
      console.error('Error adding skill:', err);
      throw err;
    }
  };

  const removeSkill = async (skillId: string) => {
    if (!currentUser) return;

    try {
      const response = await fetch(`/api/skills?userId=${currentUser.uid}&skillId=${skillId}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (result.success) {
        setSkills(prev => prev.filter(skill => skill.id !== skillId));
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      setError('Failed to remove skill');
      console.error('Error removing skill:', err);
      throw err;
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchSkills();
    }
  }, [currentUser]);

  return {
    skills,
    loading,
    error,
    addSkill,
    removeSkill,
    refetch: fetchSkills,
  };
};
