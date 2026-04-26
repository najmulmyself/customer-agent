'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { customerApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { io, Socket } from 'socket.io-client';

export default function QueuePage() {
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState<string>('');
  const [position, setPosition] = useState<number>(0);
  const [queueLength, setQueueLength] = useState<number>(0);
  const [estimatedWait, setEstimatedWait] = useState<number>(0);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [status, setStatus] = useState<'waiting' | 'connected' | 'error'>('waiting');

  useEffect(() => {
    // Get session info from sessionStorage
    const storedSessionId = sessionStorage.getItem('chatSessionId');
    const storedName = sessionStorage.getItem('customerName');

    if (!storedSessionId || !storedName) {
      toast.error('No active session found');
      router.push('/customer');
      return;
    }

    setSessionId(storedSessionId);
    setCustomerName(storedName);

    // Fetch initial queue status
    fetchQueueStatus(storedSessionId);

    // Set up polling for queue updates
    const pollInterval = setInterval(() => {
      fetchQueueStatus(storedSessionId);
    }, 5000); // Poll every 5 seconds

    // Set up WebSocket connection for real-time updates
    const socketUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://192.168.0.246:3001';
    const newSocket = io(socketUrl, {
      transports: ['websocket', 'polling'],
    });

    newSocket.on('connect', () => {
      console.log('Connected to WebSocket');
    });

    newSocket.on('chat:accepted', (data) => {
      console.log('Chat accepted:', data);
      if (data.sessionId === storedSessionId) {
        setStatus('connected');
        toast.success('Agent accepted your chat!');
        // Redirect to chat page
        setTimeout(() => {
          router.push(`/customer/chat?sessionId=${storedSessionId}`);
        }, 1000);
      }
    });

    newSocket.on('queue:updated', (data) => {
      console.log('Queue updated:', data);
      if (data.sessionId === storedSessionId) {
        setPosition(data.position || 0);
      }
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from WebSocket');
    });

    setSocket(newSocket);

    // Cleanup
    return () => {
      clearInterval(pollInterval);
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, [router]);

  const fetchQueueStatus = async (sessionId: string) => {
    try {
      const response = await customerApi.getQueueStatus(sessionId);
      
      // Check if session is now active
      if (response.status === 'active') {
        setStatus('connected');
        toast.success('Agent accepted your chat!');
        // Redirect to chat page
        setTimeout(() => {
          router.push(`/customer/chat?sessionId=${sessionId}`);
        }, 1000);
        return;
      }
      
      // Check if session ended
      if (response.status === 'ended') {
        toast.error('Chat session has ended');
        router.push('/customer');
        return;
      }
      
      // Update queue position if still waiting
      if (response.status === 'waiting') {
        setPosition(response.position || 0);
        setQueueLength(response.queueLength || 0);
        setEstimatedWait(response.estimatedWaitMinutes || 0);
      }
    } catch (error) {
      console.error('Failed to fetch queue status:', error);
      setStatus('error');
    }
  };

  const handleLeaveQueue = () => {
    // TODO: Implement leave queue functionality
    sessionStorage.removeItem('chatSessionId');
    sessionStorage.removeItem('customerName');
    toast.success('You have left the queue');
    router.push('/customer');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-primary-100 rounded-full mb-4">
              <svg
                className="w-10 h-10 text-primary-600 animate-pulse"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              You're in the Queue
            </h1>
            <p className="text-gray-600">
              Hello, {customerName}! An agent will be with you shortly.
            </p>
          </div>

          {status === 'waiting' && (
            <div className="space-y-6">
              <div className="bg-primary-50 rounded-lg p-6 text-center">
                <div className="text-5xl font-bold text-primary-600 mb-2">
                  #{position}
                </div>
                <p className="text-gray-600">Your position in queue</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-semibold text-gray-800">
                    {queueLength}
                  </div>
                  <p className="text-sm text-gray-600">People in queue</p>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-semibold text-gray-800">
                    ~{estimatedWait} min
                  </div>
                  <p className="text-sm text-gray-600">Estimated wait</p>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-semibold mb-2">While you wait:</h3>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>✓ Keep this page open</li>
                  <li>✓ You'll be automatically connected when an agent is available</li>
                  <li>✓ Your session ID: <span className="font-mono text-xs">{sessionId?.slice(0, 8)}...</span></li>
                </ul>
              </div>
            </div>
          )}

          {status === 'connected' && (
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Agent Accepted!
              </h2>
              <p className="text-gray-600">Redirecting to chat...</p>
            </div>
          )}

          {status === 'error' && (
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
                <svg
                  className="w-8 h-8 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Connection Error
              </h2>
              <p className="text-gray-600 mb-4">
                Unable to fetch queue status. Please try again.
              </p>
              <button
                onClick={() => router.push('/customer')}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Go Back
              </button>
            </div>
          )}

          {status === 'waiting' && (
            <div className="mt-6 text-center">
              <button
                onClick={handleLeaveQueue}
                className="text-red-600 hover:text-red-700 text-sm font-medium"
              >
                Leave Queue
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
