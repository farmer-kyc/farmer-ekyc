import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Search, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useActor } from '../hooks/useActor';
import { useAgentListQuery, useUpdateAgentStatusMutation, getStatusString } from '../hooks/useQueries';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../lib/utils';
import type { Agent } from '../backend';

export default function AgentApproval() {
  const navigate = useNavigate();
  const { actor } = useActor();
  const { data: agents = [], isLoading } = useAgentListQuery();
  const updateStatusMutation = useUpdateAgentStatusMutation();
  const [search, setSearch] = useState('');
  const [actioningId, setActioningId] = useState<string | null>(null);

  const filtered = agents.filter(agent => {
    const q = search.toLowerCase();
    return (
      agent.name.toLowerCase().includes(q) ||
      agent.mobile.includes(q) ||
      agent.email.toLowerCase().includes(q) ||
      agent.id.toLowerCase().includes(q)
    );
  });

  const handleAction = async (agent: Agent, status: 'approved' | 'rejected') => {
    if (!actor) return;
    setActioningId(agent.id);
    try {
      await updateStatusMutation.mutateAsync({ agentId: agent.id, status, actor });
    } finally {
      setActioningId(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-secondary/20 to-background py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate({ to: '/manager-dashboard' })}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Agent Approval</h1>
              <p className="text-muted-foreground text-sm mt-1">Review and manage agent registration requests</p>
            </div>
            <span className="bg-primary/15 text-primary text-sm font-semibold px-3 py-1 rounded-full">
              {agents.length} Total Agents
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="bg-card rounded-xl border border-border p-4 mb-5 shadow-card">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, mobile, email, or Agent ID..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
            />
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-card rounded-2xl border border-border p-10 text-center shadow-card">
            <p className="text-muted-foreground">{search ? 'No agents match your search.' : 'No agents registered yet.'}</p>
          </div>
        ) : (
          <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-primary text-primary-foreground">
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider">Agent</th>
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider hidden sm:table-cell">Contact</th>
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider hidden md:table-cell">Agent ID</th>
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider">Status</th>
                    <th className="text-right px-4 py-3 text-xs font-bold uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map(agent => {
                    const status = getStatusString(agent.status);
                    const isActioning = actioningId === agent.id;
                    return (
                      <tr key={agent.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-foreground text-sm">{agent.name}</p>
                          <p className="text-xs text-muted-foreground sm:hidden">{agent.mobile}</p>
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell">
                          <p className="text-sm text-foreground">{agent.mobile}</p>
                          <p className="text-xs text-muted-foreground">{agent.email}</p>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <span className="font-mono text-xs text-muted-foreground">{agent.id}</span>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={status} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            {status !== 'approved' && (
                              <button
                                onClick={() => handleAction(agent, 'approved')}
                                disabled={isActioning || updateStatusMutation.isPending}
                                className="flex items-center gap-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                              >
                                {isActioning ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                                Approve
                              </button>
                            )}
                            {status !== 'rejected' && (
                              <button
                                onClick={() => handleAction(agent, 'rejected')}
                                disabled={isActioning || updateStatusMutation.isPending}
                                className="flex items-center gap-1 bg-red-100 hover:bg-red-200 text-red-800 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                              >
                                {isActioning ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
