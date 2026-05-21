import { useState } from 'react';
import api from '../lib/axios';

export default function TelegramSubscribe({ compact = false }) {
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    setLoading(true);
    setMessage('');
    setError('');
    try {
      const res = await api.post('/telegram/subscribe', { username: username.trim() });
      setMessage(res.data.message || 'تم الاشتراك بنجاح ✅');
      setUsername('');
    } catch (err) {
      setError(err.response?.data?.message || 'فشل الاشتراك');
    } finally {
      setLoading(false);
    }
  };

  if (compact) {
    return (
      <form onSubmit={handleSubmit} className="space-y-3">
        <p className="text-sm text-forest/70">اشترك في التنبيهات عبر تيليجرام</p>
        <div dir="ltr" className="flex items-center bg-white border-2 border-sage/20 focus-within:border-sage rounded-xl overflow-hidden transition-colors">
          <span className="px-3 text-sage font-mono text-lg">@</span>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value.replace(/^@/, ''))}
            placeholder="اسم المستخدم"
            className="flex-1 py-2.5 pl-4 outline-none text-forest placeholder:text-forest/30"
            dir="auto"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !username.trim()}
          className="w-full py-2.5 rounded-xl font-semibold bg-forest text-white hover:bg-forest-light transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed shadow-md text-sm"
        >
          {loading ? 'جاري الاشتراك...' : 'اشتراك'}
        </button>
        {message && <p className="text-green-600 text-sm">{message}</p>}
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <p className="text-xs text-forest/40">
          تأكد من بدء المحادثة مع{' '}
          <a href="https://t.me/DrHallaBot" target="_blank" rel="noopener noreferrer" className="text-sage underline">@DrHallaBot</a>
        </p>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div dir="ltr" className="flex items-center bg-white border-2 border-sage/20 focus-within:border-sage rounded-xl overflow-hidden transition-colors">
        <span className="px-3 text-sage font-mono text-lg">@</span>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value.replace(/^@/, ''))}
          placeholder="اسم المستخدم"
          className="flex-1 py-3 pl-4 outline-none text-forest placeholder:text-forest/30"
          dir="auto"
        />
      </div>
      <p className="text-xs text-forest/40">
        تأكد من بدء المحادثة مع البوت أولاً:{' '}
        <a href="https://t.me/DrHallaBot" target="_blank" rel="noopener noreferrer" className="text-sage underline font-medium">@DrHallaBot</a>
      </p>
      <button
        type="submit"
        disabled={loading || !username.trim()}
        className="w-full py-3 rounded-xl font-semibold bg-forest text-white hover:bg-forest-light transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
      >
        {loading ? 'جاري الاشتراك...' : 'اشتراك'}
      </button>
      {message && <p className="text-green-600 text-sm">{message}</p>}
      {error && <p className="text-red-500 text-sm">{error}</p>}
    </form>
  );
}
