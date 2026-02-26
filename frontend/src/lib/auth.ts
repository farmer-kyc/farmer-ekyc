// Session management utilities - stores only session tokens, not full data

export interface AgentSession {
  agentId: string;
  agentName: string;
  token: string;
}

export interface ManagerSession {
  token: string;
  email: string;
}

const AGENT_SESSION_KEY = 'farmer_ekyc_agent_session';
const MANAGER_SESSION_KEY = 'farmer_ekyc_manager_session';

export function saveAgentSession(session: AgentSession): void {
  sessionStorage.setItem(AGENT_SESSION_KEY, JSON.stringify(session));
}

export function getAgentSession(): AgentSession | null {
  try {
    const raw = sessionStorage.getItem(AGENT_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AgentSession;
  } catch {
    return null;
  }
}

export function clearAgentSession(): void {
  sessionStorage.removeItem(AGENT_SESSION_KEY);
}

export function saveManagerSession(session: ManagerSession): void {
  sessionStorage.setItem(MANAGER_SESSION_KEY, JSON.stringify(session));
}

export function getManagerSession(): ManagerSession | null {
  try {
    const raw = sessionStorage.getItem(MANAGER_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ManagerSession;
  } catch {
    return null;
  }
}

export function clearManagerSession(): void {
  sessionStorage.removeItem(MANAGER_SESSION_KEY);
}

export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export function generateAgentId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
  return `AID${timestamp}${random}`;
}
