'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { agentApi } from '@/lib/api';
import toast from 'react-hot-toast';

interface Message {
  id: string;
  sender: 'customer' | 'agent';
  message: string;
  timestamp: Date;
}

function AgentChatContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('sessionId');
  
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [customerInfo, setCustomerInfo] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = localStorage.getItem('agentToken');
    const agentInfo = localStorage.getItem('agentInfo');
    
    if (!token || !agentInfo) {
      router.push('/agent/login');
      return;
    }

    if (!sessionId) {
      toast.error('No session ID found');
      router.push('/agent/dashboard');
      return;
    }

    const agent = JSON.parse(agentInfo);
    
    // Load session details and chat history
    loadSessionData();

    // Set up WebSocket connection
    const socketUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://192.168.0.246:3001';
    const newSocket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      auth: {
        token: token,
        userType: 'agent',
      }
    });

    newSocket.on('connect', () => {
      console.log('Agent connected to chat');
      setIsConnected(true);
    });

    newSocket.on('connected', (data) => {
      console.log('Connection confirmed:', data);
    });

    newSocket.on('message:new', (data) => {
      console.log('Agent received message:', data);
      const newMessage: Message = {
        id: data.message_id,
        sender: data.sender_type === 'customer' ? 'customer' : 'agent',
        message: data.message_text,
        timestamp: new Date(data.created_at),
      };
      setMessages((prev) => [...prev, newMessage]);
    });

    newSocket.on('typing:indicator', (data) => {
      if (data.sessionId === sessionId && data.senderType === 'customer') {
        setIsTyping(data.isTyping);
      }
    });

    newSocket.on('chat:ended', (data) => {
      if (data.sessionId === sessionId) {
        toast.success('Chat ended');
        setTimeout(() => {
          router.push('/agent/dashboard');
        }, 2000);
      }
    });

    newSocket.on('disconnect', () => {
      console.log('Agent disconnected from chat');
      setIsConnected(false);
    });

    setSocket(newSocket);

    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, [sessionId, router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadSessionData = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://192.168.0.246:3001';
      
      // Load session details
      const sessionResponse = await fetch(`${apiUrl}/api/chat/session/${sessionId}`);
      const sessionData = await sessionResponse.json();
      if (sessionData.success) {
        setCustomerInfo({
          name: sessionData.session.customer_name,
          identifier: sessionData.session.customer_identifier,
          contact_type: sessionData.session.contact_type,
        });
      }

      // Load chat history
      const historyResponse = await fetch(`${apiUrl}/api/chat/history/${sessionId}`);
      const historyData = await historyResponse.json();
      if (historyData.success && historyData.messages) {
        const loadedMessages: Message[] = historyData.messages.map((msg: any) => ({
          id: msg.message_id,
          sender: msg.sender_type,
          message: msg.message_text,
          timestamp: new Date(msg.created_at),
        }));
        setMessages(loadedMessages);
      }
    } catch (error) {
      console.error('Failed to load session data:', error);
      toast.error('Failed to load chat data');
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();

    if (!inputMessage.trim() || !socket || !sessionId) {
      return;
    }

    const agentInfo = localStorage.getItem('agentInfo');
    if (!agentInfo) return;

    const agent = JSON.parse(agentInfo);
    const messageText = inputMessage.trim();

    // Optimistically add message to UI
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'agent',
      message: messageText,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, newMessage]);

    socket.emit('message:send', {
      sessionId,
      message: messageText,
      senderType: 'agent',
      senderId: agent.id,
    });

    setInputMessage('');
  };

  const handleTyping = () => {
    if (socket && sessionId) {
      socket.emit('typing:start', {
        sessionId,
        senderType: 'agent',
      });

      setTimeout(() => {
        socket.emit('typing:stop', {
          sessionId,
          senderType: 'agent',
        });
      }, 2000);
    }
  };

  const handleEndChat = async () => {
    if (!sessionId) return;

    try {
      await agentApi.endSession(sessionId);
      
      if (socket) {
        socket.emit('chat:end', {
          sessionId,
          endedBy: 'agent',
        });
      }

      toast.success('Chat ended successfully');
      setTimeout(() => {
        router.push('/agent/dashboard');
      }, 1500);
    } catch (error) {
      console.error('End chat error:', error);
      toast.error('Failed to end chat');
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b shadow-sm px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {customerInfo && (
              <>
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {customerInfo.name.charAt(0)}
                </div>
                <div>
                  <h2 className="font-semibold text-gray-800">{customerInfo.name}</h2>
                  <p className="text-xs text-gray-500">
                    {customerInfo.contact_type}: {customerInfo.identifier}
                  </p>
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-400'}`} />
                    <span className="text-xs text-gray-500">
                      {isConnected ? 'Connected' : 'Connecting...'}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => router.push('/agent/dashboard')}
              className="text-sm text-gray-600 hover:text-gray-800 px-3 py-2"
            >
              Back to Dashboard
            </button>
            <button
              onClick={handleEndChat}
              className="text-sm bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              End Chat
            </button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              <p>No messages yet. Start the conversation!</p>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'agent' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  msg.sender === 'agent'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-800 border'
                }`}
              >
                <p className="text-sm">{msg.message}</p>
                <p
                  className={`text-xs mt-1 ${
                    msg.sender === 'agent' ? 'text-blue-100' : 'text-gray-500'
                  }`}
                >
                  {formatTime(msg.timestamp)}
                </p>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white text-gray-800 border px-4 py-2 rounded-lg">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white border-t px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSendMessage} className="flex space-x-4">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => {
                setInputMessage(e.target.value);
                handleTyping();
              }}
              placeholder="Type your message..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={!isConnected}
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || !isConnected}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function AgentChatPage() {
  return (
    <Suspense fallback={<div>Loading chat...</div>}>
      <AgentChatContent />
    </Suspense>
  );
}
