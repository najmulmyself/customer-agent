'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { customerApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function CustomerPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [contactType, setContactType] = useState<'phone' | 'email'>('phone');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleStartChat = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !identifier.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    // Simple validation
    if (contactType === 'phone' && !/^\d{10,15}$/.test(identifier.replace(/\D/g, ''))) {
      toast.error('Please enter a valid phone number');
      return;
    }

    if (contactType === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      const response = await customerApi.join(identifier, name, contactType);
      
      // Store session info (only on client side)
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('chatSessionId', response.sessionId);
        sessionStorage.setItem('customerName', name);
        sessionStorage.setItem('customerId', response.customerId.toString());
      }
      
      toast.success('Joined the queue successfully!');
      
      // Redirect to queue page
      router.push('/customer/queue');
    } catch (error: any) {
      console.error('Join error:', error);
      toast.error('Failed to join queue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Auto-detect contact type
  const handleIdentifierChange = (value: string) => {
    setIdentifier(value);
    
    // Auto-detect if it looks like email or phone
    if (value.includes('@')) {
      setContactType('email');
    } else if (/^\d/.test(value)) {
      setContactType('phone');
    }
  };

  if (!mounted) {
    return null; // Prevent SSR mismatch
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold mb-4 text-primary-600">
            Customer Support Chat
          </h1>
          <p className="text-gray-600 mb-8">
            Connect with our support team
          </p>
          
          <form onSubmit={handleStartChat} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Your Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                disabled={loading}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">
                Phone or Email
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => handleIdentifierChange(e.target.value)}
                placeholder="Enter your phone or email"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                disabled={loading}
              />
              <p className="text-xs text-gray-500 mt-1">
                Detected: {contactType === 'phone' ? 'Phone Number' : 'Email Address'}
              </p>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Joining...' : 'Start Chat'}
            </button>
          </form>
          
          <p className="mt-4 text-sm text-gray-500 text-center">
            By clicking Start Chat, you agree to our Terms of Service
          </p>
        </div>
      </div>
    </div>
  );
}
