import { NextRequest, NextResponse } from 'next/server';
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skill } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userData = userSnap.data();
    return NextResponse.json({
      success: true,
      data: userData.skills || []
    });
  } catch (error) {
    console.error('Error fetching skills:', error);
    return NextResponse.json({ error: 'Failed to fetch skills' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, skill } = body;

    if (!userId || !skill) {
      return NextResponse.json({ error: 'User ID and skill are required' }, { status: 400 });
    }

    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const newSkill: Skill = {
      ...skill,
      id: Date.now().toString(),
      addedAt: new Date(),
    };

    await updateDoc(userRef, {
      skills: arrayUnion(newSkill),
      updatedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      data: newSkill,
      message: 'Skill added successfully'
    });
  } catch (error) {
    console.error('Error adding skill:', error);
    // Return the actual error message if available for better debugging
    const errorMessage = error instanceof Error ? error.message : 'Failed to add skill';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const skillId = searchParams.get('skillId');

    if (!userId || !skillId) {
      return NextResponse.json({ error: 'User ID and skill ID are required' }, { status: 400 });
    }

    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userData = userSnap.data();
    const skills = userData.skills || [];
    const skillToRemove = skills.find((skill: Skill) => skill.id === skillId);

    if (!skillToRemove) {
      return NextResponse.json({ error: 'Skill not found' }, { status: 404 });
    }

    await updateDoc(userRef, {
      skills: arrayRemove(skillToRemove),
      updatedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      message: 'Skill removed successfully'
    });
  } catch (error) {
    console.error('Error removing skill:', error);
    return NextResponse.json({ error: 'Failed to remove skill' }, { status: 500 });
  }
}
