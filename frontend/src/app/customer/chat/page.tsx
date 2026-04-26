'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import toast from 'react-hot-toast';

interface Message {
  id: string;
  sender: 'customer' | 'agent';
  message: string;
  timestamp: Date;
}

function ChatContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('sessionId');
  
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [agentName, setAgentName] = useState('Agent');
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sessionId) {
      toast.error('No session ID found');
      router.push('/customer');
      return;
    }

    // Load chat history first
    loadChatHistory();

    // Set up WebSocket connection
    const socketUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://192.168.0.246:3001';
    const customerId = sessionStorage.getItem('customerId');
    
    const newSocket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      auth: {
        userType: 'customer',
        sessionId: sessionId,
      }
    });

    newSocket.on('connect', () => {
      console.log('Connected to chat');
      setIsConnected(true);
    });

    newSocket.on('connected', (data) => {
      console.log('Connection confirmed:', data);
    });

    newSocket.on('message:new', (data) => {
      console.log('Received message:', data);
      const newMessage: Message = {
        id: data.message_id,
        sender: data.sender_type === 'customer' ? 'customer' : 'agent',
        message: data.message_text,
        timestamp: new Date(data.created_at),
      };
      setMessages((prev) => [...prev, newMessage]);
    });

    newSocket.on('typing:indicator', (data) => {
      if (data.sessionId === sessionId && data.senderType === 'agent') {
        setIsTyping(data.isTyping);
      }
    });

    newSocket.on('chat:ended', (data) => {
      if (data.sessionId === sessionId) {
        toast.success('Chat ended by agent');
        setTimeout(() => {
          sessionStorage.removeItem('chatSessionId');
          sessionStorage.removeItem('customerName');
          sessionStorage.removeItem('customerId');
          router.push('/customer');
        }, 2000);
      }
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from chat');
      setIsConnected(false);
    });

    setSocket(newSocket);

    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, [sessionId, router]);

  const loadChatHistory = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://192.168.0.246:3001';
      const response = await fetch(`${apiUrl}/api/chat/history/${sessionId}`);
      const data = await response.json();
      
      if (data.success && data.messages) {
        const loadedMessages: Message[] = data.messages.map((msg: any) => ({
          id: msg.message_id,
          sender: msg.sender_type,
          message: msg.message_text,
          timestamp: new Date(msg.created_at),
        }));
        setMessages(loadedMessages);
      }
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  };

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();

    if (!inputMessage.trim() || !socket || !sessionId) {
      return;
    }

    const customerId = sessionStorage.getItem('customerId');
    if (!customerId) {
      toast.error('Customer ID not found');
      return;
    }

    const messageText = inputMessage.trim();

    // Optimistically add message to UI
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'customer',
      message: messageText,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, newMessage]);

    // Send via WebSocket
    socket.emit('message:send', {
      sessionId,
      message: messageText,
      senderType: 'customer',
      senderId: parseInt(customerId),
    });

    setInputMessage('');
  };

  const handleTyping = () => {
    if (socket && sessionId) {
      socket.emit('typing:start', {
        sessionId,
        senderType: 'customer',
      });

      // Clear typing indicator after 2 seconds
      setTimeout(() => {
        socket.emit('typing:stop', {
          sessionId,
          senderType: 'customer',
        });
      }, 2000);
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
            <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-semibold">
              {agentName.charAt(0)}
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">{agentName}</h2>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-400'}`} />
                <span className="text-xs text-gray-500">
                  {isConnected ? 'Connected' : 'Connecting...'}
                </span>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => router.push('/customer')}
            className="text-sm text-gray-600 hover:text-gray-800"
          >
            End Chat
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              <p>Chat started. Send a message to begin.</p>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'customer' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  msg.sender === 'customer'
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-800 border'
                }`}
              >
                <p className="text-sm">{msg.message}</p>
                <p
                  className={`text-xs mt-1 ${
                    msg.sender === 'customer' ? 'text-primary-100' : 'text-gray-500'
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
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              disabled={!isConnected}
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || !isConnected}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ChatContent />
    </Suspense>
  );
}
