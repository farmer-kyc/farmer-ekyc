import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Agent, FarmerEKYCApplication } from '../backend';
import { ApplicationStatus } from '../backend';
import { saveAgentSession, saveManagerSession } from '../lib/auth';

export type AgentStatusType = 'pending' | 'approved' | 'rejected';
export type ApplicationStatusType = 'pending' | 'approved' | 'rejected';

function toApplicationStatus(s: ApplicationStatusType): ApplicationStatus {
  if (s === 'approved') return ApplicationStatus.approved;
  if (s === 'rejected') return ApplicationStatus.rejected;
  return ApplicationStatus.pending;
}

// Agent status comes back as a string enum from the backend
export function getStatusString(status: unknown): AgentStatusType {
  if (typeof status === 'string') {
    if (status === 'approved') return 'approved';
    if (status === 'rejected') return 'rejected';
    return 'pending';
  }
  // Handle object variant shape just in case
  if (typeof status === 'object' && status !== null) {
    const keys = Object.keys(status);
    if (keys.includes('approved')) return 'approved';
    if (keys.includes('rejected')) return 'rejected';
  }
  return 'pending';
}

// ── Agent list query ─────────────────────────────────────────────────────────

export function useAgentListQuery() {
  const { actor, isFetching } = useActor();

  return useQuery<Agent[]>({
    queryKey: ['agents'],
    queryFn: async () => {
      if (!actor) return [];
      const result = await actor.listAllAgents();
      return result as unknown as Agent[];
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Application list query ───────────────────────────────────────────────────

export function useApplicationListQuery() {
  const { actor, isFetching } = useActor();

  return useQuery<FarmerEKYCApplication[]>({
    queryKey: ['applications'],
    queryFn: async () => {
      if (!actor) return [];
      const result = await actor.listAllApplications();
      return result as unknown as FarmerEKYCApplication[];
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Agent login mutation (Agent ID + OTP) ────────────────────────────────────

export function useAgentLoginMutation() {
  return useMutation({
    mutationFn: async ({ agentId, otp, actor }: { agentId: string; otp: string; actor: any }) => {
      const result = await actor.agentLogin(agentId, otp);
      if (result.__kind__ === 'err') {
        throw new Error(result.err);
      }
      return result.ok as Agent;
    },
    onSuccess: (agent: Agent) => {
      saveAgentSession({
        agentId: agent.id,
        agentName: agent.name,
        token: `agent-${agent.id}-${Date.now()}`,
      });
    },
  });
}

// ── Agent login mutation (Phone + Password) ──────────────────────────────────

export function useAgentLoginWithPhoneMutation() {
  return useMutation({
    mutationFn: async ({ phone, password, actor }: { phone: string; password: string; actor: any }) => {
      const result = await actor.agentLoginWithPhone(phone, password);
      if (result.__kind__ === 'err') {
        throw new Error(result.err);
      }
      return result.ok as Agent;
    },
    onSuccess: (agent: Agent) => {
      saveAgentSession({
        agentId: agent.id,
        agentName: agent.name,
        token: `agent-${agent.id}-${Date.now()}`,
      });
    },
  });
}

// ── Register agent mutation ──────────────────────────────────────────────────

export function useRegisterAgentMutation() {
  return useMutation({
    mutationFn: async ({
      agentId,
      name,
      mobile,
      email,
      passwordHash,
      actor,
    }: {
      agentId: string;
      name: string;
      mobile: string;
      email: string;
      passwordHash: string;
      actor: any;
    }) => {
      await actor.registerAgent(agentId, name, mobile, email, passwordHash);
      return agentId;
    },
  });
}

// ── Create agent by manager mutation ────────────────────────────────────────

export function useCreateAgentByManagerMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      name,
      mobile,
      email,
      passwordHash,
      actor,
    }: {
      name: string;
      mobile: string;
      email: string;
      passwordHash: string | null;
      actor: any;
    }) => {
      const result = await actor.createAgentByManager(name, mobile, email, passwordHash);
      return result as Agent;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
    },
  });
}

// ── Submit farmer application mutation ──────────────────────────────────────

export function useSubmitFarmerApplicationMutation() {
  return useMutation({
    mutationFn: async ({
      agentId,
      farmerName,
      mobile,
      address,
      aadhaarNumber,
      panNumber,
      otherDetails,
      documentReferences,
      actor,
    }: {
      agentId: string;
      farmerName: string;
      mobile: string;
      address: string;
      aadhaarNumber: string;
      panNumber: string;
      otherDetails: string;
      documentReferences: string[];
      actor: any;
    }) => {
      const ackNumber = await actor.submitFarmerApplication(
        agentId,
        farmerName,
        mobile,
        address,
        aadhaarNumber,
        panNumber,
        otherDetails,
        documentReferences,
      );
      return ackNumber as string;
    },
  });
}

// ── Get application by ack number query ─────────────────────────────────────

export function useGetApplicationByAckNumberQuery(ackNumber: string) {
  const { actor, isFetching } = useActor();

  return useQuery<FarmerEKYCApplication | null>({
    queryKey: ['application', ackNumber],
    queryFn: async () => {
      if (!actor || !ackNumber) return null;
      const result = await actor.getApplicationByAckNumber(ackNumber);
      return (result ?? null) as FarmerEKYCApplication | null;
    },
    enabled: !!actor && !isFetching && !!ackNumber,
  });
}

// ── Update agent status mutation ─────────────────────────────────────────────

export function useUpdateAgentStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      agentId,
      status,
      actor,
    }: {
      agentId: string;
      status: AgentStatusType;
      actor: any;
    }) => {
      // Backend AgentStatus is a Motoko variant; pass as object variant
      const statusVariant =
        status === 'approved'
          ? { approved: null }
          : status === 'rejected'
          ? { rejected: null }
          : { pending: null };
      await actor.updateAgentStatus(agentId, statusVariant as any);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
    },
  });
}

// ── Update application status mutation ──────────────────────────────────────

export function useUpdateApplicationStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      ackNumber,
      status,
      actor,
    }: {
      ackNumber: string;
      status: ApplicationStatusType;
      actor: any;
    }) => {
      await actor.updateApplicationStatus(ackNumber, toApplicationStatus(status));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
  });
}

// ── Manager OTP mutations ────────────────────────────────────────────────────

export function useRequestManagerOtpMutation() {
  return useMutation({
    mutationFn: async ({ email, actor }: { email: string; actor: any }) => {
      await actor.requestManagerOtp(email);
    },
  });
}

export function useVerifyManagerOtpMutation() {
  return useMutation({
    mutationFn: async ({ email, otp, actor }: { email: string; otp: string; actor: any }) => {
      const result = await actor.verifyManagerOtp(email, otp);
      if (result.__kind__ === 'err') {
        throw new Error(result.err);
      }
      return result.ok as string;
    },
    onSuccess: (token: string, variables: { email: string; otp: string; actor: any }) => {
      saveManagerSession({ token, email: variables.email });
    },
  });
}
