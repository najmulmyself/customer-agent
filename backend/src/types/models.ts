export interface Agent {
  id: number;
  agent_code: string;
  agent_name: string;
  email: string | null;
  phone: string | null;
  is_active: boolean;
  last_login: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface Customer {
  id: number;
  customer_identifier: string;
  customer_name: string | null;
  contact_type: 'phone' | 'email';
  first_seen: Date;
  last_seen: Date;
  total_chats: number;
  created_at: Date;
}

export interface ChatSession {
  id: number;
  session_id: string;
  customer_id: number;
  agent_id: number | null;
  status: 'waiting' | 'active' | 'ended';
  started_at: Date | null;
  ended_at: Date | null;
  duration_seconds: number | null;
  queue_position: number | null;
  queue_wait_time_seconds: number | null;
  ended_by: 'customer' | 'agent' | 'system' | null;
  created_at: Date;
  updated_at: Date;
}

export interface Message {
  id: number;
  message_id: string;
  session_id: string;
  sender_type: 'customer' | 'agent';
  sender_id: number;
  message_text: string;
  message_type: string;
  is_read: boolean;
  created_at: Date;
}

export interface AgentSession {
  id: number;
  agent_id: number;
  session_token: string;
  status: 'online' | 'busy' | 'offline';
  current_chat_session_id: string | null;
  login_time: Date;
  logout_time: Date | null;
  last_activity: Date;
}
