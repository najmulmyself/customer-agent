'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { agentApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function AgentLoginPage() {
  const router = useRouter();
  const [agentCode, setAgentCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!agentCode.trim()) {
      toast.error('Please enter your agent code');
      return;
    }

    setLoading(true);

    try {
      const response = await agentApi.login(agentCode);
      
      // Store token and agent info
      localStorage.setItem('agentToken', response.token);
      localStorage.setItem('agentInfo', JSON.stringify(response.agent));
      
      toast.success(`Welcome, ${response.agent.agent_name}!`);
      
      // Redirect to dashboard
      router.push('/agent/dashboard');
    } catch (error: any) {
      console.error('Login error:', error);
      if (error.response?.status === 401) {
        toast.error('Invalid agent code. Please try again.');
      } else {
        toast.error('Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Agent Login
            </h1>
            <p className="text-gray-600">
              Enter your secret access code
            </p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Access Code
              </label>
              <input
                type="text"
                value={agentCode}
                onChange={(e) => setAgentCode(e.target.value.toUpperCase())}
                placeholder="Enter your agent code"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                disabled={loading}
                autoFocus
              />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
          
          <p className="mt-6 text-sm text-gray-500 text-center">
            Default codes for testing:<br/>
            <span className="font-mono">AGENT001, AGENT002, AGENT003</span>
          </p>
        </div>
      </div>
    </div>
  );
}
