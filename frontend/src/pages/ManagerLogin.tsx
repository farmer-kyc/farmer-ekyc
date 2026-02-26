import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Shield, Mail, Eye, EyeOff, ArrowLeft, Loader2 } from 'lucide-react';
import { useActor } from '../hooks/useActor';
import { useRequestManagerOtpMutation, useVerifyManagerOtpMutation } from '../hooks/useQueries';

type Step = 'email' | 'otp';

export default function ManagerLogin() {
  const navigate = useNavigate();
  const { actor } = useActor();

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('sansubasu34@gmail.com');
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [error, setError] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const requestOtpMutation = useRequestManagerOtpMutation();
  const verifyOtpMutation = useVerifyManagerOtpMutation();

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!actor) {
      setError('System not ready. Please try again.');
      return;
    }
    try {
      await requestOtpMutation.mutateAsync({ email: email.trim(), actor });
      setOtpSent(true);
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please check your email.');
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!otp.trim() || otp.trim().length !== 6) {
      setError('Please enter the 6-digit OTP.');
      return;
    }
    if (!actor) {
      setError('System not ready. Please try again.');
      return;
    }
    try {
      await verifyOtpMutation.mutateAsync({ email: email.trim(), otp: otp.trim(), actor });
      navigate({ to: '/manager-dashboard' });
    } catch (err: any) {
      setError(err.message || 'Invalid OTP. Please try again.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-secondary/30 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl shadow-card mb-4">
            <Shield className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Manager Login</h1>
          <p className="text-muted-foreground mt-1">Secure access for authorized managers</p>
        </div>

        <div className="bg-card rounded-2xl shadow-card-hover border border-border overflow-hidden">
          {/* Step indicator */}
          <div className="flex border-b border-border">
            <div className={`flex-1 py-3 text-center text-sm font-semibold ${step === 'email' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
              Step 1: Email
            </div>
            <div className={`flex-1 py-3 text-center text-sm font-semibold ${step === 'otp' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
              Step 2: Verify OTP
            </div>
          </div>

          <div className="p-6">
            {error && (
              <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
                {error}
              </div>
            )}

            {/* Step 1: Email */}
            {step === 'email' && (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Manager Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                      disabled={requestOtpMutation.isPending}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">An OTP will be sent to this email address</p>
                </div>
                <button
                  type="submit"
                  disabled={requestOtpMutation.isPending}
                  className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {requestOtpMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending OTP...
                    </>
                  ) : (
                    'Send OTP'
                  )}
                </button>
              </form>
            )}

            {/* Step 2: OTP */}
            {step === 'otp' && (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="bg-accent/20 border border-accent/40 rounded-lg p-3 text-sm text-accent-foreground">
                  OTP has been sent to <strong>{email}</strong>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Enter 6-digit OTP
                  </label>
                  <div className="relative">
                    <input
                      type={showOtp ? 'text' : 'password'}
                      value={otp}
                      onChange={e => setOtp(e.target.value)}
                      placeholder="Enter the OTP sent to your email"
                      className="w-full px-4 py-2.5 pr-10 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                      disabled={verifyOtpMutation.isPending}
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
                  disabled={verifyOtpMutation.isPending}
                  className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {verifyOtpMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    'Verify OTP & Login'
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => { setStep('email'); setOtp(''); setError(''); }}
                  className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Back to email
                </button>
              </form>
            )}
          </div>

          {/* Back to agent login */}
          <div className="border-t border-border bg-muted/40 p-4 text-center">
            <button
              onClick={() => navigate({ to: '/agent-login' })}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mx-auto"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Agent Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
