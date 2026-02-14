import { MessageTone } from "./types";

export const DEFAULT_API_URL = "http://localhost:3000";

export const TONE_OPTIONS = [
  { label: 'Formal', value: MessageTone.FORMAL },
  { label: 'Friendly', value: MessageTone.FRIENDLY },
  { label: 'Urgent', value: MessageTone.URGENT },
  { label: 'Marketing', value: MessageTone.MARKETING },
  { label: 'Customer Support', value: MessageTone.CUSTOMER_SUPPORT },
];

export const MOCK_STATS = [
  { name: 'Mon', sent: 400, failed: 24 },
  { name: 'Tue', sent: 300, failed: 13 },
  { name: 'Wed', sent: 200, failed: 98 },
  { name: 'Thu', sent: 278, failed: 39 },
  { name: 'Fri', sent: 189, failed: 48 },
  { name: 'Sat', sent: 239, failed: 38 },
  { name: 'Sun', sent: 349, failed: 43 },
];