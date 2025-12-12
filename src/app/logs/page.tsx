'use client';

import { useState, useEffect, Fragment } from 'react';
import { useRouter } from 'next/navigation';

interface Message {
  id: string;
  conversationId: string;
  sender: string;
  text: string;
  timestamp: string | null;
}

interface Conversation {
  id: string;
  conversationId: string;
  userId: string | null;
  title: string | null;
  createdAt: string | null;
  lastActivity: string | null;
  lastMessage: string | null;
  messageCount: number;
  messages: Message[];
}

export default function LogsPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const router = useRouter();

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      const response = await fetch('/api/logs');
      if (!response.ok) {
        throw new Error('Failed to fetch conversations');
      }
      const data = await response.json();
      setConversations(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp: string | null) => {
    if (!timestamp) return '-';
    return new Date(timestamp).toLocaleString();
  };

  const truncateText = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const toggleRowExpansion = (conversationId: string) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(conversationId)) {
        newSet.delete(conversationId);
      } else {
        newSet.add(conversationId);
      }
      return newSet;
    });
  };

  const isRowExpanded = (conversationId: string) => expandedRows.has(conversationId);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading conversations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">⚠️ Error</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Klara Conversations</h1>
            <button
              onClick={() => router.push('/')}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              ← Back to Apps
            </button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Conversations ({conversations.length})
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                All conversations from Klara
              </p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">
                      Title
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">
                      User ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">
                      Messages
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created At
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {conversations.map((conversation) => (
                    <Fragment key={conversation.id}>
                      <tr 
                        className="hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => toggleRowExpansion(conversation.id)}
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-200">
                          <div className="flex items-center">
                            {conversation.conversationId}
                            <span className="ml-2 text-gray-400">
                              {isRowExpanded(conversation.id) ? '▼' : '▶'}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 border-r border-gray-200">
                          <div className="truncate max-w-xs" title={conversation.title || ''}>
                            {conversation.title || '-'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 border-r border-gray-200">
                          {conversation.userId || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 border-r border-gray-200">
                          {conversation.messageCount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatTimestamp(conversation.createdAt)}
                        </td>
                      </tr>
                      {isRowExpanded(conversation.id) && (
                        <tr className="bg-gray-50">
                          <td colSpan={5} className="px-6 py-4 border-t border-gray-300">
                            <div className="space-y-4">
                              <h4 className="text-sm font-semibold text-gray-700 mb-3">Messages:</h4>
                              {conversation.messages.length === 0 ? (
                                <p className="text-gray-500 text-sm">No messages in this conversation</p>
                              ) : (
                                <div className="space-y-3">
                                  {conversation.messages.map((message) => (
                                    <div
                                      key={message.id}
                                      className={`p-4 rounded border-2 ${
                                        message.sender === 'user' || message.sender === 'human'
                                          ? 'bg-blue-50 border-blue-300'
                                          : 'bg-gray-50 border-gray-300'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-semibold text-gray-700 uppercase">
                                          {message.sender === 'user' || message.sender === 'human' ? 'User' : message.sender === 'ai' ? 'AI' : message.sender}
                                        </span>
                                        {message.timestamp && (
                                          <span className="text-xs text-gray-500">
                                            {formatTimestamp(message.timestamp)}
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-sm text-gray-800 whitespace-pre-wrap break-words">
                                        {message.text}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
            
            {conversations.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">No conversations found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
