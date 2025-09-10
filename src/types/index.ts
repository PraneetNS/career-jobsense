export interface User {
  uid: string;
  email: string;
  displayName: string | null;
  createdAt: Date;
  skills: Skill[];
  preferences: UserPreferences;
  savedRecommendations: string[];
}

export interface Skill {
  id: string;
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  category: string;
  addedAt: Date;
}

export interface UserPreferences {
  careerGoals: string;
  experienceLevel: string;
  interestedIndustries: string[];
  preferredLearningStyle: string;
}

export interface CareerRecommendation {
  id: string;
  userId: string;
  jobRole: string;
  matchPercentage: number;
  requiredSkills: string[];
  missingSkills: string[];
  salaryRange: {
    min: number;
    max: number;
    currency: string;
  };
  description: string;
  growthPotential: string;
  generatedAt: Date;
  saved: boolean;
}

export interface LearningResource {
  id: string;
  title: string;
  description: string;
  url: string;
  type: 'video' | 'course' | 'article' | 'tutorial';
  platform: string;
  duration?: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  skillTags: string[];
  thumbnailUrl?: string;
}

export interface SkillAnalysis {
  currentSkills: Skill[];
  skillGaps: string[];
  careerRecommendations: CareerRecommendation[];
  learningResources: LearningResource[];
  skillGraph: SkillGraphData;
}

export interface SkillGraphData {
  nodes: Array<{
    id: string;
    name: string;
    level: number;
    category: string;
  }>;
  connections: Array<{
    source: string;
    target: string;
    strength: number;
  }>;
}
