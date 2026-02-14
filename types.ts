export interface GatewayConfig {
  baseUrl: string;
  apiKey?: string;
  webhookUrl?: string;
}

export interface SendMessagePayload {
  sessionId?: string; // Added for multi-session support
  phone: string;
  message: string;
  type: 'text' | 'media';
  mediaUrl?: string;
}

export interface DeviceSession {
  id: string; // The session ID (e.g., 'marketing', 'cs-1')
  status: 'CONNECTED' | 'DISCONNECTED' | 'SCANNING' | 'PAIRING' | 'UNKNOWN';
  qr?: string; // Base64 string
  user?: {
    name?: string;
    id?: string;
  };
}

export interface DashboardStats {
  sent: number;
  received: number;
  failed: number;
  pending: number;
}

export enum MessageTone {
  FORMAL = 'Formal',
  FRIENDLY = 'Friendly',
  URGENT = 'Urgent',
  MARKETING = 'Marketing',
  CUSTOMER_SUPPORT = 'Customer Support'
}