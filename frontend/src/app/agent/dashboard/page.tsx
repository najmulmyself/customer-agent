'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { agentApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function AgentDashboardPage() {
  const router = useRouter();
  const [agent, setAgent] = useState<any>(null);
  const [waitingCustomers, setWaitingCustomers] = useState<any[]>([]);
  const [queueLength, setQueueLength] = useState(0);
  const [status, setStatus] = useState('online');
  const [loading, setLoading] = useState(true);
  const [activeSession, setActiveSession] = useState<any>(null);

  useEffect(() => {
    // Check if logged in
    const token = localStorage.getItem('agentToken');
    const agentInfo = localStorage.getItem('agentInfo');
    
    if (!token || !agentInfo) {
      router.push('/agent/login');
      return;
    }

    setAgent(JSON.parse(agentInfo));
    loadDashboard();

    // Refresh dashboard every 5 seconds
    const interval = setInterval(loadDashboard, 5000);
    return () => clearInterval(interval);
  }, [router]);

  const loadDashboard = async () => {
    try {
      const data = await agentApi.getDashboard();
      setWaitingCustomers(data.waitingCustomers);
      setQueueLength(data.queueLength);
      setStatus(data.status);
      setActiveSession(data.activeSession);
    } catch (error) {
      console.error('Load dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await agentApi.logout();
      localStorage.removeItem('agentToken');
      localStorage.removeItem('agentInfo');
      toast.success('Logged out successfully');
      router.push('/agent/login');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed');
    }
  };

  const handleAcceptCustomer = async (sessionId: string) => {
    try {
      const result = await agentApi.acceptCustomer(sessionId);
      toast.success('Customer accepted!');
      // Redirect to chat page
      router.push(`/agent/chat?sessionId=${sessionId}`);
    } catch (error) {
      console.error('Accept customer error:', error);
      toast.error('Failed to accept customer');
    }
  };

  const handleEndSession = async () => {
    if (!activeSession) return;
    
    try {
      await agentApi.endSession(activeSession.session_id);
      toast.success('Session ended successfully');
      localStorage.removeItem('currentSessionId');
      await loadDashboard();
    } catch (error) {
      console.error('End session error:', error);
      toast.error('Failed to end session');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold">Agent Dashboard</h1>
          <div className="flex items-center gap-4">
            {agent && (
              <span className="text-sm text-gray-600">
                Welcome, {agent.agent_name}
              </span>
            )}
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${
                status === 'online' ? 'bg-green-500' : 
                status === 'busy' ? 'bg-yellow-500' : 'bg-gray-500'
              }`}></div>
              <span className="text-sm text-gray-600 capitalize">{status}</span>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto p-8">
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-1 bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Waiting Queue</h2>
            <p className="text-gray-600 text-sm mb-4">
              {queueLength} customer{queueLength !== 1 ? 's' : ''} waiting
            </p>
            <div className="space-y-3">
              {waitingCustomers.length === 0 ? (
                <p className="text-center text-gray-400 py-8">
                  No customers in queue
                </p>
              ) : (
                waitingCustomers.map((customer, index) => (
                  <div
                    key={customer.session_id}
                    className="border border-gray-200 rounded-lg p-3 hover:border-primary-500 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">
                        #{customer.position} - {customer.customer_name}
                      </span>
                      <span className="text-xs text-gray-500">
                        {Math.floor(customer.waitTime / 60)}m {customer.waitTime % 60}s
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mb-2">
                      {customer.contact_type}: {customer.customer_identifier}
                    </p>
                    <button
                      onClick={() => handleAcceptCustomer(customer.session_id)}
                      disabled={status === 'busy'}
                      className="w-full bg-primary-600 text-white text-sm py-2 rounded hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Accept
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
          
          <div className="col-span-2 bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Active Chat</h2>
              {activeSession && (
                <div className="flex gap-2">
                  <button
                    onClick={() => router.push(`/agent/chat?sessionId=${activeSession.session_id}`)}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm"
                  >
                    Open Chat
                  </button>
                  <button
                    onClick={handleEndSession}
                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors text-sm"
                  >
                    End Session
                  </button>
                </div>
              )}
            </div>
            {activeSession ? (
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="mb-4">
                  <p className="text-sm text-gray-600">Customer</p>
                  <p className="font-semibold">{activeSession.customer_name}</p>
                  <p className="text-sm text-gray-600">
                    {activeSession.contact_type}: {activeSession.customer_identifier}
                  </p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded p-4 text-center">
                  <p className="text-blue-800 mb-2">Click "Open Chat" to continue the conversation</p>
                  <p className="text-sm text-blue-600">Session ID: {activeSession.session_id.substring(0, 8)}...</p>
                </div>
              </div>
            ) : (
              <p className="text-center text-gray-400 py-8">
                No active chat session
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
