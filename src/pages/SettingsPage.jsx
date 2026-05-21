import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/axios';

export default function SettingsPage() {
  const { user, updateUser } = useAuth();

  const [email, setEmail] = useState(user?.email || '');
  const [emailPassword, setEmailPassword] = useState('');
  const [emailMsg, setEmailMsg] = useState('');
  const [emailError, setEmailError] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [passError, setPassError] = useState('');
  const [passLoading, setPassLoading] = useState(false);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setEmailMsg('');
    setEmailError('');
    setEmailLoading(true);
    try {
      const res = await api.put('/user/email', { email, password: emailPassword });
      updateUser(res.data.user);
      setEmailMsg('تم تغيير البريد الإلكتروني بنجاح');
      setEmailPassword('');
    } catch (err) {
      setEmailError(err.response?.data?.message || err.response?.data?.errors?.password?.[0] || 'حدث خطأ');
    } finally {
      setEmailLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassMsg('');
    setPassError('');
    setPassLoading(true);
    try {
      await api.put('/password', {
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: newPasswordConfirmation,
      });
      setPassMsg('تم تغيير كلمة المرور بنجاح');
      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirmation('');
    } catch (err) {
      const errors = err.response?.data?.errors;
      setPassError(errors?.current_password?.[0] || errors?.new_password?.[0] || 'حدث خطأ');
    } finally {
      setPassLoading(false);
    }
  };

  const inputClass = "w-full bg-white border border-sage/20 rounded-xl px-4 py-2.5 text-forest focus:ring-2 focus:ring-sage focus:border-sage outline-none transition-all placeholder:text-forest/40";

  return (
    <div className="min-h-[90vh] flex items-start justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-2xl animate-scale-in space-y-8">
        <div className="text-center">
          <h1 className="text-2xl font-heading font-black text-forest">الإعدادات</h1>
          <p className="text-forest/60 mt-1">تغيير البريد الإلكتروني وكلمة المرور</p>
        </div>

        <div className="bg-white rounded-2xl border border-sage/10 p-8 shadow-sm">
          <h2 className="text-lg font-heading font-bold text-forest mb-6">تغيير البريد الإلكتروني</h2>

          {emailMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 px-4 py-3 rounded-xl text-sm mb-6">
              {emailMsg}
            </div>
          )}
          {emailError && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-xl text-sm mb-6">
              {emailError}
            </div>
          )}

          <form onSubmit={handleEmailSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1.5">البريد الإلكتروني الجديد</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="example@email.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1.5">كلمة المرور الحالية للتأكيد</label>
              <input type="password" required value={emailPassword} onChange={(e) => setEmailPassword(e.target.value)} className={inputClass} placeholder="••••••••" />
            </div>
            <button
              type="submit"
              disabled={emailLoading}
              className="w-full bg-forest text-white py-2.5 rounded-xl hover:bg-forest-light transition-all font-semibold shadow-lg hover:shadow-forest/25 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {emailLoading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-2xl border border-sage/10 p-8 shadow-sm">
          <h2 className="text-lg font-heading font-bold text-forest mb-6">تغيير كلمة المرور</h2>

          {passMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 px-4 py-3 rounded-xl text-sm mb-6">
              {passMsg}
            </div>
          )}
          {passError && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-xl text-sm mb-6">
              {passError}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1.5">كلمة المرور الحالية</label>
              <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={inputClass} placeholder="••••••••" />
            </div>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1.5">كلمة المرور الجديدة</label>
              <input type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputClass} placeholder="••••••••" />
            </div>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1.5">تأكيد كلمة المرور الجديدة</label>
              <input type="password" required value={newPasswordConfirmation} onChange={(e) => setNewPasswordConfirmation(e.target.value)} className={inputClass} placeholder="••••••••" />
            </div>
            <button
              type="submit"
              disabled={passLoading}
              className="w-full bg-forest text-white py-2.5 rounded-xl hover:bg-forest-light transition-all font-semibold shadow-lg hover:shadow-forest/25 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {passLoading ? 'جاري الحفظ...' : 'تغيير كلمة المرور'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
