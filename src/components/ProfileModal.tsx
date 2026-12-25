import React, { useState, useEffect } from 'react';
import { X, Save, UserCircle2 } from 'lucide-react';
import { UserProfile } from '../types';
import { updateUserProfile } from '../services/academyService';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile | null;
  onSaved: (updated: UserProfile) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  open,
  onClose,
  profile,
  onSaved,
}) => {
  const [displayName, setDisplayName] = useState('');
  const [city, setCity] = useState('');
  const [targetCollege, setTargetCollege] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setCity(profile.city || '');
      setTargetCollege(profile.targetCollege || '');
      setWhatsappNumber(profile.whatsappNumber || '');
      setError('');
      setSaved(false);
    }
  }, [profile, open]);

  if (!open || !profile) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setError('Display name is required.');
      return;
    }
    setBusy(true);
    setError('');
    setSaved(false);
    try {
      const updates = {
        displayName: displayName.trim(),
        city: city.trim() || 'Pakistan',
        targetCollege: targetCollege.trim() || 'MBBS / BDS 2027',
        whatsappNumber: whatsappNumber.trim(),
      };
      await updateUserProfile(profile.uid, updates);
      onSaved({ ...profile, ...updates });
      setSaved(true);
      setTimeout(onClose, 700);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#041B35]/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-[#DBE2EC] max-w-md w-full overflow-hidden shadow-xl">
        <div className="bg-[#041B35] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <UserCircle2 className="w-5 h-5 text-[#F4BE3B]" />
            <h2 className="font-display font-bold text-base">Student Profile</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#CBD8E6] hover:text-white hover:bg-white/10"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
          <p className="text-xs text-[#4B6078]">
            Signed in as <strong className="text-[#041B35]">{profile.email}</strong>. Your name and city appear on
            the Daily Student Result Board. Your email and phone remain private.
          </p>

          {error && (
            <div className="text-xs text-[#A41623] bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </div>
          )}
          {saved && (
            <div className="text-xs text-[#065F46] bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
              Profile saved.
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#0F2035] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F2035] mb-1">City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Lahore, Karachi, Islamabad, Multan"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F2035] mb-1">Target Medical / Dental College</label>
            <input
              type="text"
              value={targetCollege}
              onChange={(e) => setTargetCollege(e.target.value)}
              placeholder="e.g. KEMU, DOW, AMC, RMC, Nishtar"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F2035] mb-1">WhatsApp Number (Private)</label>
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="0300-1234567"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#041B35] text-white text-sm font-bold hover:bg-[#0B4354] transition-colors disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {busy ? 'Saving…' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};
