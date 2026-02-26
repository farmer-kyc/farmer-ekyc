import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Leaf, Eye, EyeOff, Shield, UserCheck, Phone } from 'lucide-react';
import { useActor } from '../hooks/useActor';
import { useAgentLoginMutation, useAgentLoginWithPhoneMutation } from '../hooks/useQueries';

type Tab = 'otp' | 'phone';

export default function AgentLogin() {
  const navigate = useNavigate();
  const { actor } = useActor();

  const [activeTab, setActiveTab] = useState<Tab>('otp');

  // Tab 1: Agent ID + OTP
  const [agentId, setAgentId] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);

  // Tab 2: Phone + Password
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');

  const loginMutation = useAgentLoginMutation();
  const loginWithPhoneMutation = useAgentLoginWithPhoneMutation();

  const handleOtpLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!agentId.trim() || !otp.trim()) {
      setError('Please enter both Agent ID and OTP.');
      return;
    }
    if (!actor) {
      setError('System not ready. Please try again.');
      return;
    }
    try {
      await loginMutation.mutateAsync({ agentId: agentId.trim(), otp: otp.trim(), actor });
      navigate({ to: '/agent-dashboard' });
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    }
  };

  const handlePhoneLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!phone.trim() || !password.trim()) {
      setError('Please enter both phone number and password.');
      return;
    }
    if (!actor) {
      setError('System not ready. Please try again.');
      return;
    }
    try {
      await loginWithPhoneMutation.mutateAsync({ phone: phone.trim(), password: password.trim(), actor });
      navigate({ to: '/agent-dashboard' });
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    }
  };

  const isLoading = loginMutation.isPending || loginWithPhoneMutation.isPending;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-secondary/30 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl shadow-card mb-4">
            <Leaf className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Agent Login</h1>
          <p className="text-muted-foreground mt-1">Access your Farmer EKYC portal</p>
        </div>

        {/* Card */}
        <div className="bg-card rounded-2xl shadow-card-hover border border-border overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-border">
            <button
              onClick={() => { setActiveTab('otp'); setError(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-colors ${
                activeTab === 'otp'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              Agent ID + OTP
            </button>
            <button
              onClick={() => { setActiveTab('phone'); setError(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-colors ${
                activeTab === 'phone'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <Phone className="w-4 h-4" />
              Phone + Password
            </button>
          </div>

          <div className="p-6">
            {/* Error */}
            {error && (
              <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
                {error}
              </div>
            )}

            {/* Tab 1: Agent ID + OTP */}
            {activeTab === 'otp' && (
              <form onSubmit={handleOtpLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Agent ID
                  </label>
                  <input
                    type="text"
                    value={agentId}
                    onChange={e => setAgentId(e.target.value)}
                    placeholder="Enter your Agent ID (e.g. AID...)"
                    className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    One-Time Password (OTP)
                  </label>
                  <div className="relative">
                    <input
                      type={showOtp ? 'text' : 'password'}
                      value={otp}
                      onChange={e => setOtp(e.target.value)}
                      placeholder="Enter your OTP"
                      className="w-full px-4 py-2.5 pr-10 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                      disabled={isLoading}
                      maxLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowOtp(!showOtp)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showOtp ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loginMutation.isPending ? (
                    <>
                      <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Logging in...
                    </>
                  ) : (
                    'Login with OTP'
                  )}
                </button>
              </form>
            )}

            {/* Tab 2: Phone + Password */}
            {activeTab === 'phone' && (
              <form onSubmit={handlePhoneLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="Enter your registered mobile number"
                    className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-4 py-2.5 pr-10 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                      disabled={isLoading}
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
                  disabled={isLoading}
                  className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loginWithPhoneMutation.isPending ? (
                    <>
                      <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Logging in...
                    </>
                  ) : (
                    'Login with Password'
                  )}
                </button>
              </form>
            )}

            {/* Sign up link */}
            <div className="mt-5 text-center text-sm text-muted-foreground">
              New agent?{' '}
              <button
                onClick={() => navigate({ to: '/agent-signup' })}
                className="text-primary font-semibold hover:underline"
              >
                Register here
              </button>
            </div>
          </div>

          {/* Manager Login Section */}
          <div className="border-t border-border bg-muted/40 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="w-4 h-4 text-primary" />
                <span>Are you a Manager?</span>
              </div>
              <button
                onClick={() => navigate({ to: '/manager-login' })}
                className="flex items-center gap-1.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 rounded-lg px-4 py-2 text-sm font-semibold transition-colors"
              >
                <Shield className="w-3.5 h-3.5" />
                Manager Login
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
