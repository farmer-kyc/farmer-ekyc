import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Upload, Loader2 } from 'lucide-react';
import { useActor } from '../hooks/useActor';
import { useSubmitFarmerApplicationMutation } from '../hooks/useQueries';
import { getAgentSession } from '../lib/auth';

interface FormData {
  farmerName: string;
  mobile: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  aadhaarNumber: string;
  panNumber: string;
  otherDetails: string;
}

export default function SubmitFarmerEKYC() {
  const navigate = useNavigate();
  const { actor } = useActor();
  const submitMutation = useSubmitFarmerApplicationMutation();
  const session = getAgentSession();

  const [form, setForm] = useState<FormData>({
    farmerName: '',
    mobile: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    aadhaarNumber: '',
    panNumber: '',
    otherDetails: '',
  });

  const [identityProof, setIdentityProof] = useState<File | null>(null);
  const [addressProof, setAddressProof] = useState<File | null>(null);
  const [supportingDocs, setSupportingDocs] = useState<File | null>(null);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const validate = () => {
    if (!form.farmerName.trim()) return 'Farmer name is required.';
    if (!form.mobile.trim() || !/^\d{10}$/.test(form.mobile.trim())) return 'Enter a valid 10-digit mobile number.';
    if (!form.street.trim() || !form.city.trim() || !form.state.trim() || !form.pincode.trim()) return 'Complete address is required.';
    if (!form.aadhaarNumber.trim() || !/^\d{12}$/.test(form.aadhaarNumber.trim())) return 'Enter a valid 12-digit Aadhaar number.';
    if (!form.panNumber.trim() || !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(form.panNumber.trim().toUpperCase())) return 'Enter a valid PAN number (e.g. ABCDE1234F).';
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
    if (!actor || !session) {
      setError('Session expired. Please log in again.');
      return;
    }

    const address = `${form.street}, ${form.city}, ${form.state} - ${form.pincode}`;
    const documentReferences: string[] = [];
    if (identityProof) documentReferences.push(`Identity Proof: ${identityProof.name}`);
    if (addressProof) documentReferences.push(`Address Proof: ${addressProof.name}`);
    if (supportingDocs) documentReferences.push(`Supporting Documents: ${supportingDocs.name}`);

    try {
      const ackNumber = await submitMutation.mutateAsync({
        agentId: session.agentId,
        farmerName: form.farmerName.trim(),
        mobile: form.mobile.trim(),
        address,
        aadhaarNumber: form.aadhaarNumber.trim(),
        panNumber: form.panNumber.trim().toUpperCase(),
        otherDetails: form.otherDetails.trim(),
        documentReferences,
        actor,
      });
      navigate({ to: '/acknowledgment', search: { ack: ackNumber } });
    } catch (err: any) {
      setError(err.message || 'Submission failed. Please try again.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-secondary/20 to-background py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate({ to: '/agent-dashboard' })}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
          <h1 className="text-2xl font-bold text-foreground">Submit Farmer EKYC</h1>
          <p className="text-muted-foreground text-sm mt-1">Fill in the farmer's details for identity verification</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-card">
            <h2 className="text-base font-bold text-primary mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">1</span>
              Personal Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-foreground mb-1.5">Farmer Name *</label>
                <input
                  type="text"
                  name="farmerName"
                  value={form.farmerName}
                  onChange={handleChange}
                  placeholder="Full name of the farmer"
                  className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                  disabled={submitMutation.isPending}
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
                  disabled={submitMutation.isPending}
                  maxLength={10}
                />
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-card">
            <h2 className="text-base font-bold text-primary mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">2</span>
              Address Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-foreground mb-1.5">Street Address *</label>
                <input
                  type="text"
                  name="street"
                  value={form.street}
                  onChange={handleChange}
                  placeholder="House no., Street, Village"
                  className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                  disabled={submitMutation.isPending}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">City / Town *</label>
                <input
                  type="text"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="City or Town"
                  className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                  disabled={submitMutation.isPending}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">State *</label>
                <input
                  type="text"
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="State"
                  className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                  disabled={submitMutation.isPending}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">Pincode *</label>
                <input
                  type="text"
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  placeholder="6-digit pincode"
                  className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                  disabled={submitMutation.isPending}
                  maxLength={6}
                />
              </div>
            </div>
          </div>

          {/* Identity Documents */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-card">
            <h2 className="text-base font-bold text-primary mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">3</span>
              Identity Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">Aadhaar Number *</label>
                <input
                  type="text"
                  name="aadhaarNumber"
                  value={form.aadhaarNumber}
                  onChange={handleChange}
                  placeholder="12-digit Aadhaar number"
                  className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                  disabled={submitMutation.isPending}
                  maxLength={12}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">PAN Number *</label>
                <input
                  type="text"
                  name="panNumber"
                  value={form.panNumber}
                  onChange={handleChange}
                  placeholder="e.g. ABCDE1234F"
                  className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                  disabled={submitMutation.isPending}
                  maxLength={10}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-foreground mb-1.5">Other Details</label>
                <textarea
                  name="otherDetails"
                  value={form.otherDetails}
                  onChange={handleChange}
                  placeholder="Any additional information about the farmer..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm resize-none"
                  disabled={submitMutation.isPending}
                />
              </div>
            </div>
          </div>

          {/* Document Upload */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-card">
            <h2 className="text-base font-bold text-primary mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">4</span>
              Document Upload
            </h2>
            <div className="space-y-4">
              {[
                { label: 'Identity Proof', state: identityProof, setter: setIdentityProof },
                { label: 'Address Proof', state: addressProof, setter: setAddressProof },
                { label: 'Supporting Documents', state: supportingDocs, setter: setSupportingDocs },
              ].map(({ label, state, setter }) => (
                <div key={label}>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">{label}</label>
                  <label className="flex items-center gap-3 px-4 py-3 rounded-lg border-2 border-dashed border-border hover:border-primary/50 cursor-pointer transition-colors bg-muted/30">
                    <Upload className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {state ? state.name : `Click to upload ${label}`}
                    </span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={e => setter(e.target.files?.[0] || null)}
                      disabled={submitMutation.isPending}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitMutation.isPending}
            className="w-full py-3.5 bg-primary text-primary-foreground rounded-xl font-bold text-base hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2 shadow-card"
          >
            {submitMutation.isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Submitting Application...
              </>
            ) : (
              'Submit EKYC Application'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
