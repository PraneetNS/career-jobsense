import { NextRequest, NextResponse } from 'next/server';
import { LearningResource } from '@/types';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_URL = 'https://www.googleapis.com/youtube/v3/search';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const skills = searchParams.get('skills');

    if (!skills) {
      return NextResponse.json({ error: 'Skills parameter is required' }, { status: 400 });
    }

    if (!YOUTUBE_API_KEY) {
      return NextResponse.json({ error: 'YouTube API key not configured' }, { status: 500 });
    }

    const skillsArray = skills.split(',').map(skill => skill.trim());
    const learningResources: LearningResource[] = [];

    // Fetch learning resources for each skill
    for (const skill of skillsArray) {
      try {
        const searchQuery = `${skill} tutorial course learn`;
        const response = await fetch(
          `${YOUTUBE_API_URL}?` +
          new URLSearchParams({
            part: 'snippet',
            q: searchQuery,
            type: 'video',
            order: 'relevance',
            maxResults: '5',
            key: YOUTUBE_API_KEY,
          })
        );

        if (!response.ok) {
          console.error(`YouTube API error for skill ${skill}:`, response.status);
          continue;
        }

        const data = await response.json();

        if (data.items) {
          const resources = data.items.map((item: any) => ({
            id: `youtube_${item.id.videoId}`,
            title: item.snippet.title,
            description: item.snippet.description.substring(0, 200) + '...',
            url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
            type: 'video' as const,
            platform: 'YouTube',
            level: determineLevel(item.snippet.title, item.snippet.description),
            skillTags: [skill],
            thumbnailUrl: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url,
          }));

          learningResources.push(...resources);
        }
      } catch (skillError) {
        console.error(`Error fetching resources for skill ${skill}:`, skillError);
        continue;
      }
    }

    // Add some curated learning platforms for skills
    const curatedResources = generateCuratedResources(skillsArray);
    learningResources.push(...curatedResources);

    // Remove duplicates and limit results
    const uniqueResources = learningResources.filter((resource, index, self) => 
      index === self.findIndex(r => r.title === resource.title)
    ).slice(0, 20);

    return NextResponse.json({
      success: true,
      data: uniqueResources
    });

  } catch (error) {
    console.error('Error fetching learning resources:', error);
    return NextResponse.json(
      { error: 'Failed to fetch learning resources' },
      { status: 500 }
    );
  }
}

function determineLevel(title: string, description: string): 'Beginner' | 'Intermediate' | 'Advanced' {
  const text = `${title} ${description}`.toLowerCase();
  
  if (text.includes('beginner') || text.includes('basics') || text.includes('introduction') || text.includes('getting started')) {
    return 'Beginner';
  }
  
  if (text.includes('advanced') || text.includes('expert') || text.includes('master') || text.includes('deep dive')) {
    return 'Advanced';
  }
  
  return 'Intermediate';
}

function generateCuratedResources(skills: string[]): LearningResource[] {
  const curatedPlatforms = [
    {
      platform: 'Coursera',
      baseUrl: 'https://www.coursera.org/search?query=',
      type: 'course' as const
    },
    {
      platform: 'edX',
      baseUrl: 'https://www.edx.org/search?q=',
      type: 'course' as const
    },
    {
      platform: 'Udemy',
      baseUrl: 'https://www.udemy.com/courses/search/?q=',
      type: 'course' as const
    },
    {
      platform: 'FreeCodeCamp',
      baseUrl: 'https://www.freecodecamp.org/learn/',
      type: 'course' as const
    }
  ];

  const resources: LearningResource[] = [];

  skills.slice(0, 3).forEach((skill, skillIndex) => {
    curatedPlatforms.slice(0, 2).forEach((platform, platformIndex) => {
      resources.push({
        id: `curated_${skillIndex}_${platformIndex}`,
        title: `Learn ${skill} on ${platform.platform}`,
        description: `Comprehensive ${skill} courses and tutorials on ${platform.platform}`,
        url: `${platform.baseUrl}${encodeURIComponent(skill)}`,
        type: platform.type,
        platform: platform.platform,
        level: 'Beginner',
        skillTags: [skill]
      });
    });
  });

  return resources;
}
