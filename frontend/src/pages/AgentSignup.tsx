import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Leaf, Copy, CheckCircle, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useActor } from '../hooks/useActor';
import { useRegisterAgentMutation } from '../hooks/useQueries';
import { generateAgentId, hashPassword } from '../lib/auth';

export default function AgentSignup() {
  const navigate = useNavigate();
  const { actor } = useActor();
  const registerMutation = useRegisterAgentMutation();

  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [successAgentId, setSuccessAgentId] = useState('');
  const [copied, setCopied] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const validate = () => {
    if (!form.name.trim()) return 'Full name is required.';
    if (!form.mobile.trim() || !/^\d{10}$/.test(form.mobile.trim())) return 'Enter a valid 10-digit mobile number.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Enter a valid email address.';
    if (!form.password || form.password.length < 6) return 'Password must be at least 6 characters.';
    if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      const agentId = generateAgentId();
      const passwordHash = await hashPassword(form.password);
      await registerMutation.mutateAsync({
        agentId,
        name: form.name.trim(),
        mobile: form.mobile.trim(),
        email: form.email.trim(),
        passwordHash,
        actor,
      });
      setSuccessAgentId(agentId);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(successAgentId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (successAgentId) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-secondary/30 to-background flex items-center justify-center p-4">
        <div className="w-full max-w-md animate-fade-in">
          <div className="bg-card rounded-2xl shadow-card-hover border border-border overflow-hidden">
            {/* Success header */}
            <div className="bg-primary p-6 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-foreground/20 rounded-full mb-3">
                <CheckCircle className="w-9 h-9 text-primary-foreground" />
              </div>
              <h2 className="text-2xl font-bold text-primary-foreground">Registration Successful!</h2>
              <p className="text-primary-foreground/80 text-sm mt-1">Your account has been submitted for approval</p>
            </div>

            <div className="p-6 space-y-5">
              {/* Agent ID display */}
              <div className="bg-accent/20 border-2 border-accent rounded-xl p-4 text-center">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Your Agent ID</p>
                <p className="text-2xl font-bold text-foreground font-mono tracking-wider">{successAgentId}</p>
                <button
                  onClick={handleCopy}
                  className="mt-3 flex items-center gap-2 mx-auto bg-accent text-accent-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied!' : 'Copy Agent ID'}
                </button>
              </div>

              {/* Important notice */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-amber-800 text-sm font-medium">⚠️ Important</p>
                <p className="text-amber-700 text-sm mt-1">
                  Your account has been submitted for approval. Please wait for manager approval before logging in.
                  Save your Agent ID — you will need it to log in.
                </p>
              </div>

              <button
                onClick={() => navigate({ to: '/agent-login' })}
                className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-secondary/30 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-primary rounded-2xl shadow-card mb-3">
            <Leaf className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Create Agent Account</h1>
          <p className="text-muted-foreground text-sm mt-1">Register as a new Farmer EKYC agent</p>
        </div>

        <div className="bg-card rounded-2xl shadow-card-hover border border-border p-6">
          <button
            onClick={() => navigate({ to: '/agent-login' })}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Login
          </button>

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
                placeholder="Enter your full name"
                className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                disabled={registerMutation.isPending}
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
                disabled={registerMutation.isPending}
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
                placeholder="your@email.com"
                className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                disabled={registerMutation.isPending}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Password *</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  className="w-full px-4 py-2.5 pr-10 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                  disabled={registerMutation.isPending}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Confirm Password *</label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  className="w-full px-4 py-2.5 pr-10 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                  disabled={registerMutation.isPending}
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
            >
              {registerMutation.isPending ? (
                <>
                  <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Registering...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
