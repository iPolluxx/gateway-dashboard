export interface CallRecord {
  id: string;
  date: string;
  callerId: string;
  durationSeconds: number;
  status: 'Completed' | 'Failed';
  transcript: string;
  llmTokens: number;
  latencyMs: number;
  source?: string;
  inputType?: string;
  cost?: number;
}

export interface KpiMetrics {
  totalCalls: number;
  averageLatencyMs: number;
  totalLlmCostUsd: number;
}

export interface ActivityPoint {
  date: string;
  calls: number;
}

export const mockCalls: CallRecord[] = [
  {
    id: "call_1001",
    date: "2026-06-02T10:15:00Z",
    callerId: "+1 (555) 019-2834",
    durationSeconds: 145,
    status: "Completed",
    transcript: "User: Hello, I need to check my account balance.\nAgent: Sure, please provide your account number.\nUser: It's 123456789.\nAgent: Your current balance is $1,450.23. Is there anything else I can help with?\nUser: No, thank you. That's all.",
    llmTokens: 245,
    latencyMs: 1200
  },
  {
    id: "call_1002",
    date: "2026-06-02T11:30:00Z",
    callerId: "+1 (555) 837-1293",
    durationSeconds: 34,
    status: "Failed",
    transcript: "User: I want to cancel my subscription.\nAgent: I can help with that. Could you please confirm your email address?\nUser: [Audio unintelligible/disconnected]",
    llmTokens: 85,
    latencyMs: 950
  },
  {
    id: "call_1003",
    date: "2026-06-01T09:45:00Z",
    callerId: "+1 (555) 283-9912",
    durationSeconds: 420,
    status: "Completed",
    transcript: "User: Hi, I'm calling about an issue with my recent invoice.\nAgent: I apologize for the inconvenience. Let me pull up your invoice. What seems to be the problem?\nUser: I was charged twice for the same service.\nAgent: I see the duplicate charge. I will process a refund immediately. It should reflect in 3-5 business days.",
    llmTokens: 620,
    latencyMs: 1400
  },
  {
    id: "call_1004",
    date: "2026-06-01T14:20:00Z",
    callerId: "+1 (555) 774-8291",
    durationSeconds: 89,
    status: "Completed",
    transcript: "User: What are your business hours today?\nAgent: We are open from 9 AM to 6 PM EST today. How can I assist you?\nUser: That's all I needed to know, thanks.",
    llmTokens: 110,
    latencyMs: 800
  },
  {
    id: "call_1005",
    date: "2026-05-30T16:05:00Z",
    callerId: "+1 (555) 912-3345",
    durationSeconds: 215,
    status: "Completed",
    transcript: "User: I need to upgrade my plan to Premium.\nAgent: Excellent choice! I can process the upgrade for you. Your new monthly rate will be $49.99.\nUser: Sounds good, let's do it.\nAgent: All set. You now have access to all Premium features.",
    llmTokens: 315,
    latencyMs: 1150
  }
];

export const mockKpiMetrics: KpiMetrics = {
  totalCalls: 1284,
  averageLatencyMs: 1050,
  totalLlmCostUsd: 14.52
};

export const mockActivityData: ActivityPoint[] = [
  { date: "May 27", calls: 140 },
  { date: "May 28", calls: 165 },
  { date: "May 29", calls: 120 },
  { date: "May 30", calls: 190 },
  { date: "May 31", calls: 210 },
  { date: "Jun 01", calls: 245 },
  { date: "Jun 02", calls: 214 },
];
