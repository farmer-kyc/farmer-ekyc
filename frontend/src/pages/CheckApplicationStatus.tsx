import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Search, ArrowLeft, Loader2 } from 'lucide-react';
import { useActor } from '../hooks/useActor';
import { useGetApplicationByAckNumberQuery, getStatusString } from '../hooks/useQueries';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime } from '../lib/utils';

export default function CheckApplicationStatus() {
  const navigate = useNavigate();
  const { actor } = useActor();
  const [inputAck, setInputAck] = useState('');
  const [searchAck, setSearchAck] = useState('');

  const { data: application, isLoading, isFetched } = useGetApplicationByAckNumberQuery(searchAck);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputAck.trim()) {
      setSearchAck(inputAck.trim());
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-secondary/20 to-background py-8 px-4">
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate({ to: '/agent-dashboard' })}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
          <h1 className="text-2xl font-bold text-foreground">Check Application Status</h1>
          <p className="text-muted-foreground text-sm mt-1">Enter the acknowledgment number to track your application</p>
        </div>

        {/* Search Form */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-card mb-6">
          <form onSubmit={handleSearch} className="flex gap-3">
            <input
              type="text"
              value={inputAck}
              onChange={e => setInputAck(e.target.value)}
              placeholder="Enter 14-digit acknowledgment number"
              className="flex-1 px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              maxLength={14}
            />
            <button
              type="submit"
              disabled={isLoading || !inputAck.trim()}
              className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search
            </button>
          </form>
        </div>

        {/* Results */}
        {searchAck && isFetched && (
          <>
            {application ? (
              <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden animate-fade-in">
                <div className="bg-primary/10 border-b border-border px-6 py-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-foreground">Application Details</h2>
                    <StatusBadge status={getStatusString(application.status)} />
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Farmer Name</p>
                      <p className="text-foreground font-semibold mt-0.5">{application.farmerName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Mobile</p>
                      <p className="text-foreground font-semibold mt-0.5">{application.mobile}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Submitted On</p>
                      <p className="text-foreground font-semibold mt-0.5">{formatDateTime(application.submittedAt)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Agent ID</p>
                      <p className="text-foreground font-semibold mt-0.5 font-mono text-sm">{application.agentId}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Acknowledgment Number</p>
                      <p className="text-foreground font-bold mt-0.5 font-mono">{application.acknowledgmentNumber}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Address</p>
                      <p className="text-foreground font-semibold mt-0.5">{application.address}</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-card rounded-2xl border border-border p-8 text-center shadow-card animate-fade-in">
                <div className="w-14 h-14 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
                  <Search className="w-7 h-7 text-muted-foreground" />
                </div>
                <h3 className="font-bold text-foreground">No Application Found</h3>
                <p className="text-muted-foreground text-sm mt-1">
                  No application found for acknowledgment number <span className="font-mono font-semibold">{searchAck}</span>.
                  Please check the number and try again.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
