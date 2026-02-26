import React, { useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { CheckCircle, Copy, Check, LayoutDashboard, Leaf } from 'lucide-react';

export default function AcknowledgmentScreen() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { ack?: string };
  const ackNumber = search?.ack || '';
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (ackNumber) {
      navigator.clipboard.writeText(ackNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-secondary/20 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="bg-card rounded-2xl shadow-card-hover border border-border overflow-hidden">
          {/* Success header */}
          <div className="bg-primary p-8 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-primary-foreground/20 rounded-full mb-4">
              <CheckCircle className="w-11 h-11 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-primary-foreground">Application Submitted!</h1>
            <p className="text-primary-foreground/75 text-sm mt-2">
              The farmer EKYC application has been successfully submitted
            </p>
          </div>

          <div className="p-6 space-y-5">
            {/* Acknowledgment Number */}
            <div className="bg-accent/20 border-2 border-accent rounded-xl p-5 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Leaf className="w-4 h-4 text-primary" />
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  Acknowledgment Number
                </p>
              </div>
              <p className="text-3xl font-bold text-foreground font-mono tracking-wider">
                {ackNumber || '—'}
              </p>
              <button
                onClick={handleCopy}
                className="mt-3 inline-flex items-center gap-2 bg-accent text-accent-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Number'}
              </button>
            </div>

            {/* Info */}
            <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground">
              <p className="font-semibold text-foreground mb-1">What's next?</p>
              <ul className="space-y-1 list-disc list-inside">
                <li>Save this acknowledgment number for future reference</li>
                <li>The manager will review and approve/reject the application</li>
                <li>You can check the status using this number</li>
              </ul>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => navigate({ to: '/check-status' })}
                className="py-2.5 border-2 border-primary text-primary rounded-lg font-semibold text-sm hover:bg-primary/10 transition-colors"
              >
                Check Status
              </button>
              <button
                onClick={() => navigate({ to: '/agent-dashboard' })}
                className="py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5"
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
