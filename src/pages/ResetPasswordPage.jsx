import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../lib/axios';
import logo from '../assets/logo.png';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: searchParams.get('email') || '',
    token: searchParams.get('token') || '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/reset-password', form);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'فشل إعادة تعيين كلمة المرور');
    } finally {
      setLoading(false);
    }
  };

  if (!form.token) {
    return (
      <div className="min-h-[90vh] flex items-center justify-center bg-cream px-4 py-12">
        <div className="w-full max-w-md animate-scale-in text-center">
          <div className="bg-white rounded-2xl border border-sage/10 p-8 shadow-sm">
            <h2 className="text-lg font-bold text-forest mb-2">رابط غير صالح</h2>
            <p className="text-black text-sm mb-6">رابط إعادة تعيين كلمة المرور غير صالح أو منتهي الصلاحية.</p>
            <Link to="/forgot-password" className="inline-block bg-forest text-white px-5 py-2.5 rounded-xl hover:bg-forest-light transition-all font-semibold shadow-md text-sm">
              طلب رابط جديد
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-[90vh] flex items-center justify-center bg-cream px-4 py-12">
        <div className="w-full max-w-md animate-scale-in text-center">
          <div className="bg-white rounded-2xl border border-sage/10 p-8 shadow-sm">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-forest/10 flex items-center justify-center">
              <svg className="w-8 h-8 text-forest" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-forest mb-2">تم إعادة التعيين!</h2>
            <p className="text-black text-sm mb-6">تم إعادة تعيين كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول.</p>
            <button onClick={() => navigate('/login')} className="bg-forest text-white px-5 py-2.5 rounded-xl hover:bg-forest-light transition-all font-semibold shadow-md text-sm">
              تسجيل الدخول
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[90vh] flex items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-md animate-scale-in">
        <div className="text-center mb-8">
          <img src={logo} alt="د. هالة" className="h-16 w-auto object-contain mx-auto mb-4" />
          <h1 className="text-2xl font-heading font-black text-forest">إعادة تعيين كلمة المرور</h1>
          <p className="text-forest/60 mt-1">أدخل كلمة المرور الجديدة</p>
        </div>

        <div className="bg-white rounded-2xl border border-sage/10 p-8 shadow-sm">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm mb-6 flex items-center gap-2 animate-fade-in">
              <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <input type="hidden" value={form.email} />
            <input type="hidden" value={form.token} />
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1.5">البريد الإلكتروني</label>
              <input type="email" required value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-white border border-sage/20 rounded-xl px-4 py-2.5 text-forest focus:ring-2 focus:ring-sage focus:border-sage outline-none transition-all"
                readOnly />
            </div>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1.5">كلمة المرور الجديدة</label>
              <input type="password" required value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full bg-white border border-sage/20 rounded-xl px-4 py-2.5 text-forest focus:ring-2 focus:ring-sage focus:border-sage outline-none transition-all"
                placeholder="••••••••" minLength={8} />
            </div>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1.5">تأكيد كلمة المرور</label>
              <input type="password" required value={form.password_confirmation}
                onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
                className="w-full bg-white border border-sage/20 rounded-xl px-4 py-2.5 text-forest focus:ring-2 focus:ring-sage focus:border-sage outline-none transition-all"
                placeholder="••••••••" minLength={8} />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-forest text-white py-2.5 rounded-xl hover:bg-forest-light transition-all font-semibold shadow-lg hover:shadow-forest/25 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  جارٍ الحفظ...
                </span>
              ) : 'إعادة تعيين كلمة المرور'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
