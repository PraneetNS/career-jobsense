import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skill, CareerRecommendation } from '@/types';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Fetch user data from Firestore
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userData = userSnap.data();
    const userSkills = userData.skills || [];

    if (userSkills.length === 0) {
      return NextResponse.json({ error: 'No skills found for analysis' }, { status: 400 });
    }

    // Generate the analysis prompt
    const skillsText = userSkills
      .map((skill: Skill) => `${skill.name} (${skill.level} in ${skill.category})`)
      .join(', ');

    const prompt = `
You are a career advisor AI. Analyze the following user skills and provide career recommendations.

User Skills: ${skillsText}

Please provide a JSON response with the following structure:
{
  "careerRecommendations": [
    {
      "jobRole": "Job Title",
      "matchPercentage": 85,
      "requiredSkills": ["skill1", "skill2"],
      "missingSkills": ["skill3", "skill4"],
      "salaryRange": {
        "min": 70000,
        "max": 120000,
        "currency": "USD"
      },
      "description": "Brief job description",
      "growthPotential": "High/Medium/Low"
    }
  ],
  "skillGaps": ["skill1", "skill2", "skill3"],
  "developmentPriorities": ["priority1", "priority2"],
  "careerPaths": ["path1", "path2", "path3"]
}

Provide 3-5 career recommendations that match the user's skills. Be specific and realistic about salary ranges and requirements.
`;

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse the AI response
    let analysisData;
    try {
      // Extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysisData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No valid JSON found in response');
      }
    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
      
      // Fallback response if parsing fails
      analysisData = {
        careerRecommendations: [
          {
            jobRole: 'Software Developer',
            matchPercentage: 75,
            requiredSkills: userSkills.slice(0, 3).map((s: Skill) => s.name),
            missingSkills: ['System Design', 'Testing'],
            salaryRange: { min: 70000, max: 120000, currency: 'USD' },
            description: 'Develop and maintain software applications',
            growthPotential: 'High'
          }
        ],
        skillGaps: ['System Design', 'Testing', 'Communication'],
        developmentPriorities: ['Technical Skills', 'Soft Skills'],
        careerPaths: ['Frontend Developer', 'Backend Developer', 'Full Stack Developer']
      };
    }

    // Format the career recommendations with proper IDs and metadata
    const formattedRecommendations: CareerRecommendation[] = analysisData.careerRecommendations.map((rec: any, index: number) => ({
      id: `${userId}_${Date.now()}_${index}`,
      userId,
      jobRole: rec.jobRole,
      matchPercentage: rec.matchPercentage || 75,
      requiredSkills: rec.requiredSkills || [],
      missingSkills: rec.missingSkills || [],
      salaryRange: rec.salaryRange || { min: 50000, max: 100000, currency: 'USD' },
      description: rec.description || 'No description available',
      growthPotential: rec.growthPotential || 'Medium',
      generatedAt: new Date(),
      saved: false
    }));

    return NextResponse.json({
      success: true,
      data: {
        currentSkills: userSkills,
        skillGaps: analysisData.skillGaps || [],
        careerRecommendations: formattedRecommendations,
        developmentPriorities: analysisData.developmentPriorities || [],
        careerPaths: analysisData.careerPaths || [],
        analysis: {
          totalSkills: userSkills.length,
          skillCategories: [...new Set(userSkills.map((s: Skill) => s.category))],
          averageLevel: userSkills.reduce((acc: number, skill: Skill) => {
            const levelMap = { 'Beginner': 1, 'Intermediate': 2, 'Advanced': 3, 'Expert': 4 };
            return acc + (levelMap[skill.level] || 1);
          }, 0) / userSkills.length
        }
      }
    });

  } catch (error) {
    console.error('Error analyzing skills:', error);
    return NextResponse.json(
      { error: 'Failed to analyze skills' },
      { status: 500 }
    );
  }
}
