import apiClient from './apiClient';

export interface AgentLoginResponse {
  success: boolean;
  token: string;
  agent: {
    id: number;
    agent_code: string;
    agent_name: string;
    email: string | null;
  };
}

export interface CustomerJoinResponse {
  success: boolean;
  sessionId: string;
  position: number;
  message: string;
}

export interface QueueStatusResponse {
  success: boolean;
  position: number;
  queueLength: number;
  estimatedWaitMinutes: number;
}

export interface DashboardResponse {
  success: boolean;
  agent: any;
  waitingCustomers: any[];
  queueLength: number;
  status: string;
}

// Agent API
export const agentApi = {
  login: async (agentCode: string): Promise<AgentLoginResponse> => {
    const response = await apiClient.post('/api/agent/login', { agentCode });
    return response.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/api/agent/logout');
  },

  getDashboard: async (): Promise<DashboardResponse> => {
    const response = await apiClient.get('/api/agent/dashboard');
    return response.data;
  },

  acceptCustomer: async (sessionId: string): Promise<any> => {
    const response = await apiClient.post('/api/agent/accept-customer', { sessionId });
    return response.data;
  },

  endSession: async (sessionId: string): Promise<any> => {
    const response = await apiClient.post('/api/agent/end-session', { sessionId });
    return response.data;
  },
};

// Customer API
export const customerApi = {
  join: async (
    customerIdentifier: string,
    customerName: string,
    contactType: 'phone' | 'email'
  ): Promise<CustomerJoinResponse> => {
    const response = await apiClient.post('/api/customer/join', {
      customerIdentifier,
      customerName,
      contactType,
    });
    return response.data;
  },

  getQueueStatus: async (sessionId: string): Promise<QueueStatusResponse> => {
    const response = await apiClient.get(`/api/customer/queue-status/${sessionId}`);
    return response.data;
  },
};
