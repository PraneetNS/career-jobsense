import { NextRequest, NextResponse } from 'next/server';
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove, collection, addDoc, deleteDoc, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { CareerRecommendation } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Query saved recommendations for this user
    const recommendationsRef = collection(db, 'recommendations');
    const q = query(recommendationsRef, where('userId', '==', userId), where('saved', '==', true));
    const querySnapshot = await getDocs(q);

    const savedRecommendations: CareerRecommendation[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      savedRecommendations.push({
        ...data,
        id: doc.id,
        generatedAt: typeof data.generatedAt?.toDate === 'function' ? data.generatedAt.toDate() : data.generatedAt,
      } as CareerRecommendation);
    });

    return NextResponse.json({
      success: true,
      data: savedRecommendations
    });

  } catch (error) {
    console.error('Error fetching saved recommendations:', error);
    return NextResponse.json({ error: 'Failed to fetch saved recommendations' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, recommendation } = body;

    if (!userId || !recommendation) {
      return NextResponse.json({ error: 'User ID and recommendation are required' }, { status: 400 });
    }

    // Save recommendation to recommendations collection
    const recommendationData = {
      ...recommendation,
      userId,
      saved: true,
      savedAt: new Date(),
    };

    const docRef = await addDoc(collection(db, 'recommendations'), recommendationData);

    // Also add to user's saved recommendations array for quick access
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      await updateDoc(userRef, {
        savedRecommendations: arrayUnion(docRef.id),
        updatedAt: new Date(),
      });
    }

    return NextResponse.json({
      success: true,
      data: { id: docRef.id, ...recommendationData },
      message: 'Recommendation saved successfully'
    });

  } catch (error) {
    console.error('Error saving recommendation:', error);
    return NextResponse.json({ error: 'Failed to save recommendation' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const recommendationId = searchParams.get('recommendationId');

    if (!userId || !recommendationId) {
      return NextResponse.json({ error: 'User ID and recommendation ID are required' }, { status: 400 });
    }

    // Delete recommendation from recommendations collection
    const recommendationRef = doc(db, 'recommendations', recommendationId);
    const recommendationSnap = await getDoc(recommendationRef);

    if (!recommendationSnap.exists()) {
      return NextResponse.json({ error: 'Recommendation not found' }, { status: 404 });
    }

    const recommendationData = recommendationSnap.data();
    
    // Verify the recommendation belongs to the user
    if (recommendationData.userId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await deleteDoc(recommendationRef);

    // Also remove from user's saved recommendations array
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      await updateDoc(userRef, {
        savedRecommendations: arrayRemove(recommendationId),
        updatedAt: new Date(),
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Recommendation deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting recommendation:', error);
    return NextResponse.json({ error: 'Failed to delete recommendation' }, { status: 500 });
  }
}
