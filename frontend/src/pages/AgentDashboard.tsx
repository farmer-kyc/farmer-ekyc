import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { FileText, Search, LogOut, Leaf, User, ChevronRight } from 'lucide-react';
import { getAgentSession, clearAgentSession } from '../lib/auth';

export default function AgentDashboard() {
  const navigate = useNavigate();
  const session = getAgentSession();

  const handleLogout = () => {
    clearAgentSession();
    navigate({ to: '/agent-login' });
  };

  if (!session) {
    navigate({ to: '/agent-login' });
    return null;
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-secondary/20 to-background">
      {/* Welcome Banner */}
      <div className="bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-primary-foreground/20 rounded-2xl flex items-center justify-center flex-shrink-0">
              <User className="w-7 h-7 text-primary-foreground" />
            </div>
            <div>
              <p className="text-primary-foreground/70 text-sm font-medium">Welcome back,</p>
              <h1 className="text-3xl font-bold mt-0.5">{session.agentName}</h1>
              <div className="mt-2 inline-flex items-center gap-2 bg-accent text-accent-foreground px-3 py-1 rounded-full text-sm font-semibold">
                <Leaf className="w-3.5 h-3.5" />
                Agent ID: {session.agentId}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <h2 className="text-lg font-semibold text-foreground mb-5">What would you like to do?</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {/* Submit EKYC Card */}
          <button
            onClick={() => navigate({ to: '/submit-ekyc' })}
            className="group bg-card border border-border rounded-2xl p-6 text-left hover:shadow-card-hover hover:border-primary/40 transition-all duration-200"
          >
            <div className="w-12 h-12 bg-primary/15 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary/25 transition-colors">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-bold text-foreground">Submit New Farmer EKYC</h3>
            <p className="text-muted-foreground text-sm mt-1">Register a new farmer's identity verification application</p>
            <div className="flex items-center gap-1 text-primary text-sm font-semibold mt-4">
              Get Started <ChevronRight className="w-4 h-4" />
            </div>
          </button>

          {/* Check Status Card */}
          <button
            onClick={() => navigate({ to: '/check-status' })}
            className="group bg-card border border-border rounded-2xl p-6 text-left hover:shadow-card-hover hover:border-accent/40 transition-all duration-200"
          >
            <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center mb-4 group-hover:bg-accent/30 transition-colors">
              <Search className="w-6 h-6 text-accent-foreground" />
            </div>
            <h3 className="text-lg font-bold text-foreground">Check Application Status</h3>
            <p className="text-muted-foreground text-sm mt-1">Track the status of submitted farmer EKYC applications</p>
            <div className="flex items-center gap-1 text-accent-foreground text-sm font-semibold mt-4">
              Check Now <ChevronRight className="w-4 h-4" />
            </div>
          </button>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-destructive hover:text-destructive/80 text-sm font-medium transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out of your account
        </button>
      </div>
    </div>
  );
}
