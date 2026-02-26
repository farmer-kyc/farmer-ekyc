import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { UserPlus, Copy, CheckCircle, ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useActor } from '../hooks/useActor';
import { useCreateAgentByManagerMutation } from '../hooks/useQueries';
import { hashPassword } from '../lib/auth';
import type { Agent } from '../backend';

export default function CreateAgentAccount() {
  const navigate = useNavigate();
  const { actor } = useActor();
  const createMutation = useCreateAgentByManagerMutation();

  const [form, setForm] = useState({ name: '', mobile: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [createdAgent, setCreatedAgent] = useState<Agent | null>(null);
  const [copied, setCopied] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const validate = () => {
    if (!form.name.trim()) return 'Full name is required.';
    if (!form.mobile.trim() || !/^\d{10}$/.test(form.mobile.trim())) return 'Enter a valid 10-digit mobile number.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Enter a valid email address.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    if (!actor) {
      setError('System not ready. Please try again.');
      return;
    }
    try {
      const passwordHash = form.password ? await hashPassword(form.password) : null;
      const result = await createMutation.mutateAsync({
        name: form.name.trim(),
        mobile: form.mobile.trim(),
        email: form.email.trim(),
        passwordHash,
        actor,
      });
      setCreatedAgent(result);
    } catch (err: any) {
      setError(err.message || 'Failed to create agent account. Please try again.');
    }
  };

  const handleCopy = () => {
    if (createdAgent) {
      navigator.clipboard.writeText(createdAgent.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReset = () => {
    setCreatedAgent(null);
    setForm({ name: '', mobile: '', email: '', password: '' });
    setError('');
    setCopied(false);
  };

  if (createdAgent) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-secondary/20 to-background flex items-center justify-center p-4">
        <div className="w-full max-w-md animate-fade-in">
          <div className="bg-card rounded-2xl shadow-card-hover border border-border overflow-hidden">
            {/* Success header */}
            <div className="bg-primary p-6 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-foreground/20 rounded-full mb-3">
                <CheckCircle className="w-9 h-9 text-primary-foreground" />
              </div>
              <h2 className="text-2xl font-bold text-primary-foreground">Agent Account Created!</h2>
              <p className="text-primary-foreground/80 text-sm mt-1">Account is pre-approved and ready to use</p>
            </div>

            <div className="p-6 space-y-4">
              {/* Agent details */}
              <div className="space-y-3">
                <div className="bg-muted/50 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Name</p>
                  <p className="text-foreground font-semibold mt-0.5">{createdAgent.name}</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Mobile</p>
                  <p className="text-foreground font-semibold mt-0.5">{createdAgent.mobile}</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Email</p>
                  <p className="text-foreground font-semibold mt-0.5">{createdAgent.email}</p>
                </div>
              </div>

              {/* Agent ID */}
              <div className="bg-accent/20 border-2 border-accent rounded-xl p-4 text-center">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Agent ID</p>
                <p className="text-2xl font-bold text-foreground font-mono tracking-wider">{createdAgent.id}</p>
                <button
                  onClick={handleCopy}
                  className="mt-3 inline-flex items-center gap-2 bg-accent text-accent-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied!' : 'Copy Agent ID'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleReset}
                  className="py-2.5 border-2 border-primary text-primary rounded-lg font-semibold text-sm hover:bg-primary/10 transition-colors"
                >
                  Create Another
                </button>
                <button
                  onClick={() => navigate({ to: '/manager-dashboard' })}
                  className="py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity"
                >
                  Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-secondary/20 to-background py-8 px-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate({ to: '/manager-dashboard' })}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
          <h1 className="text-2xl font-bold text-foreground">Create Agent Account</h1>
          <p className="text-muted-foreground text-sm mt-1">Create a pre-approved agent account directly</p>
        </div>

        <div className="bg-card rounded-2xl border border-border p-6 shadow-card">
          {error && (
            <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Full Name *</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Agent's full name"
                className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                disabled={createMutation.isPending}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Mobile Number *</label>
              <input
                type="tel"
                name="mobile"
                value={form.mobile}
                onChange={handleChange}
                placeholder="10-digit mobile number"
                className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                disabled={createMutation.isPending}
                maxLength={10}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Email Address *</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="agent@example.com"
                className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                disabled={createMutation.isPending}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Password <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Leave blank for default password"
                  className="w-full px-4 py-2.5 pr-10 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                  disabled={createMutation.isPending}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={createMutation.isPending}
              className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Create Agent Account
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
