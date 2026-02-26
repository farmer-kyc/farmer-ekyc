import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Search, CheckCircle, XCircle, Loader2, ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { useActor } from '../hooks/useActor';
import { useApplicationListQuery, useUpdateApplicationStatusMutation, getStatusString } from '../hooks/useQueries';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime } from '../lib/utils';
import type { FarmerEKYCApplication } from '../backend';

export default function FarmerApplicationApproval() {
  const navigate = useNavigate();
  const { actor } = useActor();
  const { data: applications = [], isLoading } = useApplicationListQuery();
  const updateStatusMutation = useUpdateApplicationStatusMutation();
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [actioningId, setActioningId] = useState<string | null>(null);

  const filtered = applications.filter(app => {
    const q = search.toLowerCase();
    return (
      app.farmerName.toLowerCase().includes(q) ||
      app.acknowledgmentNumber.includes(q) ||
      app.agentId.toLowerCase().includes(q) ||
      app.mobile.includes(q)
    );
  });

  const handleAction = async (app: FarmerEKYCApplication, status: 'approved' | 'rejected') => {
    if (!actor) return;
    setActioningId(app.acknowledgmentNumber);
    try {
      await updateStatusMutation.mutateAsync({ ackNumber: app.acknowledgmentNumber, status, actor });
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
              <h1 className="text-2xl font-bold text-foreground">Farmer Application Approval</h1>
              <p className="text-muted-foreground text-sm mt-1">Review and process farmer EKYC applications</p>
            </div>
            <span className="bg-primary/15 text-primary text-sm font-semibold px-3 py-1 rounded-full">
              {applications.length} Total Applications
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
              placeholder="Search by farmer name, ack number, agent ID, or mobile..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
            />
          </div>
        </div>

        {/* List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-card rounded-2xl border border-border p-10 text-center shadow-card">
            <p className="text-muted-foreground">
              {search ? 'No applications match your search.' : 'No applications submitted yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(app => {
              const status = getStatusString(app.status);
              const isExpanded = expandedId === app.acknowledgmentNumber;
              const isActioning = actioningId === app.acknowledgmentNumber;

              return (
                <div key={app.acknowledgmentNumber} className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
                  {/* Row */}
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : app.acknowledgmentNumber)}
                    className="w-full flex items-center justify-between px-5 py-4 hover:bg-muted/20 transition-colors text-left"
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="w-9 h-9 bg-primary/15 rounded-lg flex items-center justify-center flex-shrink-0">
                        <FileText className="w-4 h-4 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground text-sm truncate">{app.farmerName}</p>
                        <p className="text-xs text-muted-foreground font-mono">{app.acknowledgmentNumber}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                      <StatusBadge status={status} />
                      <span className="text-xs text-muted-foreground hidden sm:block">
                        {formatDateTime(app.submittedAt)}
                      </span>
                      {isExpanded
                        ? <ChevronUp className="w-4 h-4 text-muted-foreground" />
                        : <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      }
                    </div>
                  </button>

                  {/* Expanded Detail */}
                  {isExpanded && (
                    <div className="border-t border-border px-5 py-5 bg-muted/20">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                        {[
                          { label: 'Farmer Name', value: app.farmerName },
                          { label: 'Mobile', value: app.mobile },
                          { label: 'Aadhaar Number', value: app.aadhaarNumber },
                          { label: 'PAN Number', value: app.panNumber },
                          { label: 'Agent ID', value: app.agentId },
                          { label: 'Submitted At', value: formatDateTime(app.submittedAt) },
                        ].map(({ label, value }) => (
                          <div key={label}>
                            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">{label}</p>
                            <p className="text-foreground font-semibold mt-0.5 text-sm">{value}</p>
                          </div>
                        ))}
                        <div className="sm:col-span-2">
                          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Address</p>
                          <p className="text-foreground font-semibold mt-0.5 text-sm">{app.address}</p>
                        </div>
                        {app.otherDetails && (
                          <div className="sm:col-span-2">
                            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Other Details</p>
                            <p className="text-foreground font-semibold mt-0.5 text-sm">{app.otherDetails}</p>
                          </div>
                        )}
                        {app.documentReferences.length > 0 && (
                          <div className="sm:col-span-2">
                            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Documents</p>
                            <div className="flex flex-wrap gap-2">
                              {app.documentReferences.map((doc, i) => (
                                <span key={i} className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-lg font-medium">
                                  {doc}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Action buttons */}
                      {status === 'pending' && (
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleAction(app, 'approved')}
                            disabled={isActioning || updateStatusMutation.isPending}
                            className="flex items-center gap-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                          >
                            {isActioning ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircle className="w-4 h-4" />
                            )}
                            Approve Application
                          </button>
                          <button
                            onClick={() => handleAction(app, 'rejected')}
                            disabled={isActioning || updateStatusMutation.isPending}
                            className="flex items-center gap-2 bg-red-100 hover:bg-red-200 text-red-800 px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                          >
                            {isActioning ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <XCircle className="w-4 h-4" />
                            )}
                            Reject Application
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
