import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const conversationsRef = db.collection('klara_conversations');
    const conversationsSnapshot = await conversationsRef.orderBy('createdAt', 'desc').get();

    const messagesRef = db.collection('klara_messages');
    const messagesSnapshot = await messagesRef.get();

    const messagesByConversationId = new Map();
    messagesSnapshot.docs.forEach((doc) => {
      const data = doc.data();
      const conversationId = data.conversationId;
      if (!messagesByConversationId.has(conversationId)) {
        messagesByConversationId.set(conversationId, []);
      }
      messagesByConversationId.get(conversationId).push({
        id: doc.id,
        conversationId: data.conversationId,
        sender: data.sender,
        text: data.text,
        timestamp: data.timestamp?.toDate?.()?.toISOString() || data.timestamp || null,
      });
    });

    const conversations = [];
    
    for (const doc of conversationsSnapshot.docs) {
      const data = doc.data();
      const conversationId = doc.id;
      const messages = messagesByConversationId.get(conversationId) || [];
      
      messages.sort((a: { timestamp: string | null }, b: { timestamp: string | null }) => {
        const timeA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
        const timeB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
        return timeA - timeB;
      });

      const conversation = {
        id: conversationId,
        conversationId: conversationId,
        userId: data.userId || null,
        title: data.title || null,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt || null,
        lastActivity: data.lastActivity?.toDate?.()?.toISOString() || data.lastActivity || null,
        lastMessage: data.lastMessage || null,
        messageCount: data.messageCount || messages.length,
        messages: messages,
      };
      conversations.push(conversation);
    }

    return NextResponse.json(conversations);
  } catch (error) {
    console.error('Firebase error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch conversations' },
      { status: 500 }
    );
  }
}
