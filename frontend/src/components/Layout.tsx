import React from 'react';
import { useNavigate, useLocation } from '@tanstack/react-router';
import { Leaf, LogOut, Shield, User } from 'lucide-react';
import { getAgentSession, clearAgentSession, getManagerSession, clearManagerSession } from '../lib/auth';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const agentSession = getAgentSession();
  const managerSession = getManagerSession();

  const isManagerRoute = location.pathname.startsWith('/manager');
  const isAgentRoute = !isManagerRoute;

  const handleLogout = () => {
    if (isManagerRoute && managerSession) {
      clearManagerSession();
      navigate({ to: '/manager-login' });
    } else if (agentSession) {
      clearAgentSession();
      navigate({ to: '/agent-login' });
    }
  };

  const showHeader = agentSession || managerSession;
  const userRole = managerSession ? 'Manager' : agentSession ? 'Agent' : null;
  const userName = managerSession ? 'Manager' : agentSession?.agentName || null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-primary text-primary-foreground shadow-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Brand */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-accent rounded-lg flex items-center justify-center shadow-sm">
                <Leaf className="w-5 h-5 text-accent-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight leading-none">Farmer EKYC</h1>
                <p className="text-xs opacity-75 leading-none mt-0.5">Digital Identity Portal</p>
              </div>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
              {showHeader && userName && (
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-2 bg-primary-foreground/10 rounded-full px-3 py-1.5">
                    {userRole === 'Manager' ? (
                      <Shield className="w-3.5 h-3.5 text-accent" />
                    ) : (
                      <User className="w-3.5 h-3.5 text-accent" />
                    )}
                    <span className="text-sm font-medium">{userName}</span>
                    <span className="text-xs bg-accent text-accent-foreground px-1.5 py-0.5 rounded-full font-semibold">
                      {userRole}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 bg-primary-foreground/15 hover:bg-primary-foreground/25 transition-colors rounded-lg px-3 py-1.5 text-sm font-medium"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 text-sm opacity-80">
            <Leaf className="w-4 h-4 text-accent" />
            <span>Farmer EKYC Portal &copy; {new Date().getFullYear()}</span>
          </div>
          <p className="text-xs opacity-60 mt-1">
            Built with{' '}
            <span className="text-accent">♥</span>{' '}
            using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'farmer-ekyc')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:opacity-100 transition-opacity"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
