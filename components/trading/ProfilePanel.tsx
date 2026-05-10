import React, { useState, useRef } from 'react';
import { X, Check, User, Mail, Wallet, Globe, LogOut, FileSignature, Users, Copy, Camera, Trash2, Phone, MapPin, Flag, Save } from 'lucide-react';
import { Language } from '../../App';
import { translations } from '../../translations';
import { getServerUrl } from '../../config';
import { DepositPanel } from './DepositPanel';
import { ConfirmDialog } from './ConfirmDialog';
import { toast } from 'sonner';

interface ProfilePanelProps {
  language: Language;
  user?: { credit_agreement_signed_at?: string | null; [k: string]: any };
  onClose: () => void;
  onLogout?: () => void;
  setLanguage?: (lang: Language) => void;
  token?: string;
  onUserUpdated?: () => void; // optional: refetch /me after signing credit agreement
}

export const ProfilePanel: React.FC<ProfilePanelProps> = ({ 
  language, 
  user, 
  onClose, 
  onLogout,
  setLanguage,
  token,
  onUserUpdated
}) => {
  const t = translations[language]?.trading?.profile || translations['en'].trading.profile;
  const tDeposit = translations[language]?.trading?.deposit || translations['en'].trading.deposit;
  
  const [activeTab, setActiveTab] = useState<'profile' | 'deposit' | 'credit' | 'referral' | 'settings'>('profile');
  const [copyFeedback, setCopyFeedback] = useState<'code' | 'link' | null>(null);
  const [agreeChecked, setAgreeChecked] = useState(false);
  const [signing, setSigning] = useState(false);
  const [signedAt, setSignedAt] = useState<string | null>(user?.credit_agreement_signed_at ?? null);
  const [avatarTs, setAvatarTs] = useState(() => Date.now());
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [personalPhone, setPersonalPhone] = useState(user?.phone || '');
  const [personalCity, setPersonalCity] = useState(user?.city || '');
  const [personalCountry, setPersonalCountry] = useState(user?.country || '');
  const [personalCitizenship, setPersonalCitizenship] = useState(user?.citizenship || '');
  const [personalSaving, setPersonalSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const creditSignedAt = signedAt ?? user?.credit_agreement_signed_at ?? null;

  const handleSignAgreement = async () => {
    if (!agreeChecked || !token) return;
    setSigning(true);
    try {
      const res = await fetch(`${getServerUrl()}/api/auth/credit-agreement/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.credit_agreement_signed_at) {
        setSignedAt(data.credit_agreement_signed_at);
        onUserUpdated?.();
      } else {
        toast.error(t.creditSignError || 'Failed to sign agreement');
      }
    } catch {
      toast.error(t.creditSignError || 'Failed to sign agreement');
    } finally {
      setSigning(false);
    }
  };
  
  const hasAvatar = !!user?.avatar_url;
  const avatarSrc = hasAvatar ? `${getServerUrl()}${user.avatar_url}?token=${token || ''}&t=${avatarTs}` : null;
  const userInitial = (user?.username || '?')[0].toUpperCase();

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t.avatarMaxSize || 'Max file size: 5 MB');
      return;
    }
    setAvatarUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${getServerUrl()}/api/user/avatar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      if (res.ok) {
        setAvatarTs(Date.now());
        onUserUpdated?.();
      } else {
        toast.error(t.avatarError || 'Failed to upload avatar');
      }
    } catch {
      toast.error(t.avatarError || 'Failed to upload avatar');
    } finally {
      setAvatarUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSavePersonalInfo = async () => {
    if (!token) return;
    setPersonalSaving(true);
    try {
      const res = await fetch(`${getServerUrl()}/api/auth/me`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          phone: personalPhone,
          city: personalCity,
          country: personalCountry,
          citizenship: personalCitizenship,
        })
      });
      if (res.ok) {
        toast.success(t.personalInfoSaved || 'Personal info saved');
        onUserUpdated?.();
      } else {
        toast.error(t.personalInfoError || 'Failed to save');
      }
    } catch {
      toast.error(t.personalInfoError || 'Failed to save');
    } finally {
      setPersonalSaving(false);
    }
  };

  const handleAvatarDelete = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${getServerUrl()}/api/user/avatar`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setAvatarTs(Date.now());
        onUserUpdated?.();
      }
    } catch { /* ignore */ }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="profile-title" onClick={(e) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    }}>
      <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
        {/* Header with gradient */}
        <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 px-6 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-sm overflow-hidden bg-white/20">
              {avatarSrc ? (
                <img src={avatarSrc} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-white font-bold text-lg">{userInitial}</span>
              )}
            </div>
            <h2 id="profile-title" className="text-xl font-bold text-white">{t.profileSettings}</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white hover:bg-white/20 rounded-lg p-2 transition-all"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 bg-white/50 backdrop-blur-sm">
          <div className="flex space-x-1 px-4">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex-1 px-4 py-3 text-sm font-semibold transition-all relative ${
                activeTab === 'profile'
                  ? 'text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <User className="w-4 h-4" />
                <span>{t.userInformation || 'Profile'}</span>
              </div>
              {activeTab === 'profile' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab('deposit')}
              className={`flex-1 px-4 py-3 text-sm font-semibold transition-all relative ${
                activeTab === 'deposit'
                  ? 'text-green-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <Wallet className="w-4 h-4" />
                <span>{tDeposit?.depositTitle || 'Deposit'}</span>
              </div>
              {activeTab === 'deposit' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-green-500 to-emerald-600"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab('credit')}
              className={`flex-1 px-4 py-3 text-sm font-semibold transition-all relative ${
                activeTab === 'credit'
                  ? 'text-amber-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <FileSignature className="w-4 h-4" />
                <span>{t.creditTab || 'Credit'}</span>
              </div>
              {activeTab === 'credit' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-500 to-orange-600"></div>
              )}
            </button>
            {user?.referral_program_enabled && (
            <button
              onClick={() => setActiveTab('referral')}
              className={`flex-1 px-4 py-3 text-sm font-semibold transition-all relative ${
                activeTab === 'referral'
                  ? 'text-emerald-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <Users className="w-4 h-4" />
                <span>{t.referralTab}</span>
              </div>
              {activeTab === 'referral' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-600"></div>
              )}
            </button>
            )}
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex-1 px-4 py-3 text-sm font-semibold transition-all relative ${
                activeTab === 'settings'
                  ? 'text-purple-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <Globe className="w-4 h-4" />
                <span>{t.preferredLanguage || 'Settings'}</span>
              </div>
              {activeTab === 'settings' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-indigo-600"></div>
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* Profile Tab */}
          {activeTab === 'profile' && user && (
            <div className="space-y-6">
              {/* Avatar section */}
              <div className="flex flex-col items-center gap-3">
                <div className="relative group">
                  <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-blue-100 to-indigo-100 border-2 border-blue-200 flex items-center justify-center">
                    {avatarSrc ? (
                      <img src={avatarSrc} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-3xl font-bold text-blue-400">{userInitial}</span>
                    )}
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={avatarUploading}
                    className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <Camera className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                </div>
                <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleAvatarUpload} />
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={avatarUploading}
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                  >
                    {avatarUploading ? '...' : (t.changeAvatar || 'Change avatar')}
                  </button>
                  {hasAvatar && (
                    <button
                      onClick={handleAvatarDelete}
                      className="text-xs text-red-500 hover:text-red-700 font-medium flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      {t.removeAvatar || 'Remove'}
                    </button>
                  )}
                </div>
                <p className="tt-text-meta text-gray-400 dark:text-gray-500">{t.avatarMaxSize || 'Max file size: 5 MB'}</p>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100 shadow-sm">
                <div className="flex items-center space-x-2 mb-4">
                  <User className="w-5 h-5 text-blue-600" />
                  <h3 className="text-sm font-semibold text-gray-800">{t.userInformation}</h3>
                </div>
                <div className="space-y-3">
                  <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3 border border-white/80">
                    <div className="flex items-center space-x-2 mb-1">
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t.username}</span>
                    </div>
                    <p className="text-base font-semibold text-gray-900 mt-1">{user.username}</p>
                  </div>
                  {user.email && (
                    <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3 border border-white/80">
                      <div className="flex items-center space-x-2 mb-1">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t.email}</span>
                      </div>
                      <p className="text-base font-semibold text-gray-900 mt-1">{user.email}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Personal Information */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-100 shadow-sm">
                <div className="flex items-center space-x-2 mb-4">
                  <Globe className="w-5 h-5 text-green-600" />
                  <h3 className="text-sm font-semibold text-gray-800">{t.personalInfo || 'Personal Information'}</h3>
                </div>
                <div className="space-y-3">
                  <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3 border border-white/80">
                    <div className="flex items-center space-x-2 mb-1">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t.phone || 'Phone'}</span>
                    </div>
                    <input
                      type="tel"
                      value={personalPhone}
                      onChange={(e) => setPersonalPhone(e.target.value)}
                      placeholder="+1 234 567 890"
                      className="w-full mt-1 text-sm text-gray-900 bg-transparent border-b border-gray-200 focus:border-green-500 focus:outline-none pb-1 transition-colors"
                    />
                  </div>
                  <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3 border border-white/80">
                    <div className="flex items-center space-x-2 mb-1">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t.city || 'City'}</span>
                    </div>
                    <input
                      type="text"
                      value={personalCity}
                      onChange={(e) => setPersonalCity(e.target.value)}
                      className="w-full mt-1 text-sm text-gray-900 bg-transparent border-b border-gray-200 focus:border-green-500 focus:outline-none pb-1 transition-colors"
                    />
                  </div>
                  <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3 border border-white/80">
                    <div className="flex items-center space-x-2 mb-1">
                      <Globe className="w-4 h-4 text-gray-400" />
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t.country || 'Country'}</span>
                    </div>
                    <input
                      type="text"
                      value={personalCountry}
                      onChange={(e) => setPersonalCountry(e.target.value)}
                      className="w-full mt-1 text-sm text-gray-900 bg-transparent border-b border-gray-200 focus:border-green-500 focus:outline-none pb-1 transition-colors"
                    />
                  </div>
                  <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3 border border-white/80">
                    <div className="flex items-center space-x-2 mb-1">
                      <Flag className="w-4 h-4 text-gray-400" />
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t.citizenship || 'Citizenship'}</span>
                    </div>
                    <input
                      type="text"
                      value={personalCitizenship}
                      onChange={(e) => setPersonalCitizenship(e.target.value)}
                      className="w-full mt-1 text-sm text-gray-900 bg-transparent border-b border-gray-200 focus:border-green-500 focus:outline-none pb-1 transition-colors"
                    />
                  </div>
                </div>
                <button
                  onClick={handleSavePersonalInfo}
                  disabled={personalSaving}
                  className="w-full mt-4 flex items-center justify-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>{personalSaving ? (t.savingPersonalInfo || 'Saving...') : (t.savePersonalInfo || 'Save')}</span>
                </button>
              </div>

              {onLogout && (
                <button
                  onClick={() => setShowLogoutConfirm(true)}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl font-semibold hover:from-red-600 hover:to-rose-700 transition-all transform hover:scale-[1.02] shadow-lg shadow-red-500/30"
                >
                  <LogOut className="w-5 h-5" />
                  <span>{t.logout}</span>
                </button>
              )}
            </div>
          )}

          {/* Deposit Tab */}
          {activeTab === 'deposit' && token && (
            <DepositPanel language={language} token={token} />
          )}

          {/* Referral Tab — только если реферальная программа включена в админке */}
          {activeTab === 'referral' && user?.referral_program_enabled && user && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-5 border border-emerald-100 shadow-sm">
                <div className="flex items-center space-x-2 mb-4">
                  <Users className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-sm font-semibold text-gray-800">{t.referralTitle}</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  {t.referralDescription}
                </p>
                {user?.referral_conditions && (
                  <div className="text-sm text-gray-700 mb-4 rounded-lg bg-white/80 px-3 py-2 border border-emerald-100">
                    {(() => {
                      const c = user.referral_conditions as { default_pct_from_deposit?: number; default_pct_from_profit?: number; levels?: Array<{ min_refs?: number; max_refs?: number; pct_from_deposit?: number; pct_from_profit?: number }> };
                      const levels = (c.levels && Array.isArray(c.levels) && c.levels.length > 0) ? c.levels : null;
                      const defDep = Number(c.default_pct_from_deposit ?? 0);
                      const defProf = Number(c.default_pct_from_profit ?? 0);
                      const refCount = user?.referral_count ?? 0;
                      const findCurrentLevel = () => {
                        if (!levels?.length) return null;
                        for (let i = 0; i < levels.length; i++) {
                          const lev = levels[i];
                          const min = lev.min_refs ?? 0;
                          const max = lev.max_refs ?? 99999;
                          if (refCount >= min && refCount <= max) return { lev, i };
                        }
                        return null;
                      };
                      const currentLevel = findCurrentLevel();
                      const firstLevel = levels?.[0];
                      const nextLevelMin = firstLevel ? (firstLevel.min_refs ?? 0) : 0;
                      if (levels && levels.length > 0) {
                        return (
                          <div className="space-y-1.5">
                            <p className="font-medium text-emerald-700">
                              {currentLevel ? (
                                (() => {
                                  const min = currentLevel.lev.min_refs ?? 0;
                                  const max = currentLevel.lev.max_refs ?? 99999;
                                  const range = max >= 99999 ? `${min}+ ${t.refs}` : `${min}–${max} ${t.refs}`;
                                  return `${t.yourLevel}: ${range} (${t.invitedCount} ${refCount})`;
                                })()
                              ) : (
                                `${t.invitedCount} ${refCount}. ${t.inviteForLevel} ${nextLevelMin} ${t.people}.`
                              )}
                            </p>
                            <span className="font-medium">{t.termsByLevel}</span>
                            <ul className="list-disc list-inside space-y-0.5 text-xs">
                              {levels.map((lev: { min_refs?: number; max_refs?: number; pct_from_deposit?: number; pct_from_profit?: number }, i: number) => {
                                const min = lev.min_refs ?? 0;
                                const max = lev.max_refs ?? 99999;
                                const pd = lev.pct_from_deposit ?? 0;
                                const pp = lev.pct_from_profit ?? 0;
                                const range = max >= 99999 ? `${min}+ ${t.refs}` : `${min}–${max} ${t.refs}`;
                                const isCurrent = currentLevel?.i === i;
                                return (
                                  <li key={i} className={isCurrent ? 'font-semibold text-emerald-700' : ''}>
                                    {range}: {pd}% {t.fromDeposit}, {pp}% {t.fromProfit}
                                    {isCurrent ? ` ${t.yourLevelLabel}` : ''}
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        );
                      }
                      return (
                        <p>
                          {t.defaultTerms} <strong>{defDep}%</strong> {t.fromDeposit}, <strong>{defProf}%</strong> {t.fromProfit}.
                          {refCount >= 0 && <span className="block mt-1 text-emerald-700">({t.invitedCount}: {refCount})</span>}
                        </p>
                      );
                    })()}
                  </div>
                )}
                {(user.referral_code != null && user.referral_code !== '') ? (
                  <>
                    <div className="mb-4">
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t.referralCode}</span>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xl font-mono font-bold text-gray-900 bg-white/80 px-3 py-2 rounded-lg border border-emerald-200">{user.referral_code}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(user.referral_code || '');
                            setCopyFeedback('code');
                            setTimeout(() => setCopyFeedback(null), 2000);
                          }}
                          className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 text-sm font-medium"
                        >
                          <Copy className="w-4 h-4" />
                          {copyFeedback === 'code' ? t.copied : t.copyCode}
                        </button>
                      </div>
                    </div>
                    <div className="mb-4">
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t.referralLink}</span>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-sm font-mono text-gray-700 bg-white/80 px-2 py-1.5 rounded border border-emerald-200 break-all">
                          {typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname || '/'}?ref=${user.referral_code}` : `?ref=${user.referral_code}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const link = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname || '/'}?ref=${user.referral_code}` : `?ref=${user.referral_code}`;
                            navigator.clipboard?.writeText(link);
                            setCopyFeedback('link');
                            setTimeout(() => setCopyFeedback(null), 2000);
                          }}
                          className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 text-sm font-medium flex-shrink-0"
                        >
                          <Copy className="w-4 h-4" />
                          {copyFeedback === 'link' ? t.copied : t.copyLink}
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/80 rounded-lg p-3 border border-emerald-100">
                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t.referralCount}</span>
                        <p className="text-lg font-bold text-gray-900 mt-1">{user.referral_count ?? 0}</p>
                      </div>
                      <div className="bg-white/80 rounded-lg p-3 border border-emerald-100">
                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t.referralEarnings}</span>
                        <p className="text-lg font-bold text-emerald-700 mt-1">${Number(user.referral_earnings ?? 0).toFixed(2)}</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-gray-500">{t.referralLoading}</p>
                )}
              </div>
            </div>
          )}

          {/* Credit Tab: показываем раздел «Условия кредитования» только если кредит включён */}
          {activeTab === 'credit' && (
            <div className="space-y-6">
              {user?.credit_enabled ? (
                <>
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-5 border border-amber-100 shadow-sm">
                    <div className="flex items-center space-x-2 mb-4">
                      <FileSignature className="w-5 h-5 text-amber-600" />
                      <h3 className="text-sm font-semibold text-gray-800">{t.creditConditionsTitle}</h3>
                    </div>
                    <div className="rounded-lg bg-white/80 backdrop-blur-sm p-4 border border-amber-100 text-sm text-gray-700 leading-relaxed whitespace-pre-line mb-4">
                      {t.creditConditionsText}
                    </div>
                    {creditSignedAt ? (
                      <div className="flex items-center space-x-2 text-amber-700 bg-amber-100/60 rounded-lg px-3 py-2 text-sm">
                        <Check className="w-4 h-4 flex-shrink-0" />
                        <span>{t.creditSignedOn}: {new Date(creditSignedAt).toLocaleDateString(language, { dateStyle: 'medium', timeStyle: 'short' })}</span>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={agreeChecked}
                            onChange={(e) => setAgreeChecked(e.target.checked)}
                            className="mt-1 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                          />
                          <span className="text-sm text-gray-700">{t.creditAgreeLabel}</span>
                        </label>
                        <button
                          onClick={handleSignAgreement}
                          disabled={!agreeChecked || signing}
                          className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl font-semibold hover:from-amber-600 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-amber-500/30"
                        >
                          <FileSignature className="w-5 h-5" />
                          <span>{signing ? t.signing : t.creditSignButton}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="rounded-xl bg-gray-100 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 p-5 text-center">
                  <FileSignature className="w-10 h-10 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {t.creditDisabled}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-100 shadow-sm">
                <div className="flex items-center space-x-2 mb-4">
                  <Globe className="w-5 h-5 text-purple-600" />
                  <h3 className="text-sm font-semibold text-gray-800">{t.preferredLanguage}</h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { code: 'en' as Language, name: 'English', flag: '🇬🇧' },
                    { code: 'ru' as Language, name: 'Русский', flag: '🇷🇺' },
                    { code: 'es' as Language, name: 'Español', flag: '🇪🇸' },
                    { code: 'pl' as Language, name: 'Polski', flag: '🇵🇱' }
                  ].map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        if (setLanguage) {
                          setLanguage(lang.code);
                          localStorage.setItem('preferred_language', lang.code);
                        }
                      }}
                      className={`relative flex items-center justify-center space-x-2 px-4 py-3 rounded-xl border-2 transition-all transform hover:scale-105 ${
                        language === lang.code
                          ? 'border-purple-500 bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/30'
                          : 'border-purple-200 bg-white/80 hover:border-purple-300 hover:bg-purple-50 text-gray-700'
                      }`}
                    >
                      <span className="text-2xl">{lang.flag}</span>
                      <span className={`text-sm font-semibold ${language === lang.code ? 'text-white' : 'text-gray-700'}`}>
                        {lang.name}
                      </span>
                      {language === lang.code && (
                        <div className="absolute top-1 right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-purple-600" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={showLogoutConfirm}
        title={t.logout || 'Logout'}
        message={t.logoutConfirm || 'Are you sure you want to logout?'}
        danger
        confirmLabel={t.logout || 'Logout'}
        cancelLabel={translations[language]?.trading?.cancel || 'Cancel'}
        onConfirm={() => { setShowLogoutConfirm(false); onLogout?.(); onClose(); }}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </div>
  );
};
