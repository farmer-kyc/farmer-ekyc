import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Users, FileText, Clock, CheckCircle, UserPlus, LogOut, ChevronRight, Shield } from 'lucide-react';
import { useAgentListQuery, useApplicationListQuery, getStatusString } from '../hooks/useQueries';
import { clearManagerSession } from '../lib/auth';

export default function ManagerDashboard() {
  const navigate = useNavigate();
  const { data: agents = [], isLoading: agentsLoading } = useAgentListQuery();
  const { data: applications = [], isLoading: appsLoading } = useApplicationListQuery();

  const totalAgents = agents.length;
  const pendingAgents = agents.filter(a => getStatusString(a.status) === 'pending').length;
  const totalApplications = applications.length;
  const pendingApplications = applications.filter(a => getStatusString(a.status) === 'pending').length;

  const handleLogout = () => {
    clearManagerSession();
    navigate({ to: '/manager-login' });
  };

  const stats = [
    { label: 'Total Agents', value: totalAgents, icon: Users, color: 'bg-primary/15 text-primary', loading: agentsLoading },
    { label: 'Agents Pending Approval', value: pendingAgents, icon: Clock, color: 'bg-amber-100 text-amber-700', loading: agentsLoading },
    { label: 'Total Applications', value: totalApplications, icon: FileText, color: 'bg-primary/15 text-primary', loading: appsLoading },
    { label: 'Applications Pending', value: pendingApplications, icon: Clock, color: 'bg-amber-100 text-amber-700', loading: appsLoading },
  ];

  const navCards = [
    {
      title: 'Agent Approval',
      description: 'Review and approve or reject agent registration requests',
      icon: Users,
      path: '/agent-approval',
      badge: pendingAgents > 0 ? pendingAgents : null,
      color: 'border-primary/30 hover:border-primary/60',
      iconBg: 'bg-primary/15',
      iconColor: 'text-primary',
    },
    {
      title: 'Farmer Application Approval',
      description: 'Review and process farmer EKYC applications',
      icon: FileText,
      path: '/application-approval',
      badge: pendingApplications > 0 ? pendingApplications : null,
      color: 'border-accent/40 hover:border-accent/70',
      iconBg: 'bg-accent/20',
      iconColor: 'text-accent-foreground',
    },
    {
      title: 'Create Agent Account',
      description: 'Create a new pre-approved agent account directly',
      icon: UserPlus,
      path: '/create-agent',
      badge: null,
      color: 'border-border hover:border-primary/40',
      iconBg: 'bg-secondary',
      iconColor: 'text-primary',
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-secondary/20 to-background">
      {/* Welcome Banner */}
      <div className="bg-primary text-primary-foreground">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-primary-foreground/20 rounded-2xl flex items-center justify-center flex-shrink-0">
              <Shield className="w-7 h-7 text-primary-foreground" />
            </div>
            <div>
              <p className="text-primary-foreground/70 text-sm font-medium">Manager Portal</p>
              <h1 className="text-3xl font-bold mt-0.5">Dashboard</h1>
              <p className="text-primary-foreground/70 text-sm mt-1">Manage agents and farmer EKYC applications</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map(({ label, value, icon: Icon, color, loading }) => (
            <div key={label} className="bg-card rounded-2xl border border-border p-5 shadow-card">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              {loading ? (
                <div className="h-8 w-12 bg-muted rounded animate-pulse mb-1" />
              ) : (
                <p className="text-3xl font-bold text-foreground">{value}</p>
              )}
              <p className="text-xs text-muted-foreground font-medium mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Navigation Cards */}
        <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {navCards.map(({ title, description, icon: Icon, path, badge, color, iconBg, iconColor }) => (
            <button
              key={path}
              onClick={() => navigate({ to: path })}
              className={`group bg-card border-2 ${color} rounded-2xl p-6 text-left hover:shadow-card-hover transition-all duration-200`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 ${iconBg} rounded-xl flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${iconColor}`} />
                </div>
                {badge !== null && (
                  <span className="bg-accent text-accent-foreground text-xs font-bold px-2 py-0.5 rounded-full">
                    {badge}
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-foreground">{title}</h3>
              <p className="text-muted-foreground text-sm mt-1">{description}</p>
              <div className="flex items-center gap-1 text-primary text-sm font-semibold mt-4">
                Open <ChevronRight className="w-4 h-4" />
              </div>
            </button>
          ))}
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-destructive hover:text-destructive/80 text-sm font-medium transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out of Manager Portal
        </button>
      </div>
    </div>
  );
}
