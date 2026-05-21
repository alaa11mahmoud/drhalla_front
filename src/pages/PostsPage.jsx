import { useState, useEffect } from 'react';
import api from '../lib/axios';
import TelegramSubscribe from '../components/TelegramSubscribe';
import logo from '../assets/logo.png';

const WHATSAPP_NUMBER = '201207273558';

function ClockIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function UsersIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function CoinIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

export default function PostsPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/cms/posts')
      .then((r) => setPosts(Array.isArray(r.data) ? r.data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    return dateStr.substring(11, 16);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-white">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-forest" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-10 px-4" dir="rtl">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <img src={logo} alt="د. هالة" className="h-16 w-auto object-contain mx-auto mb-4" />
          <h1 className="text-3xl md:text-4xl font-heading font-black text-forest">منشورات د. هالة</h1>
          <p className="text-forest/60 mt-2">جلسات وبرامج وفعاليات</p>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-20 bg-cream rounded-2xl border border-sage/10 shadow-sm">
            <p className="text-forest/40 text-lg">لا توجد منشورات حالياً</p>
          </div>
        ) : (
          <div className="space-y-10">
            {posts.map((post) => (
              <div key={post.id} className="bg-cream rounded-3xl border-2 border-sage/20 shadow-md overflow-hidden">
                <div className="p-6 pb-0">
                  <h2 className="text-2xl font-bold text-forest mb-3">{post.title}</h2>
                </div>

                {post.image_url && (
                  <div className="w-full bg-white">
                    <img
                      src={post.image_url}
                      alt={post.title}
                      className="w-full object-cover aspect-video"
                    />
                  </div>
                )}

                <div className="p-6">
                  <p className="text-forest/70 leading-relaxed whitespace-pre-line mb-5">{post.content}</p>

                  <div className="flex flex-wrap gap-3 mb-5">
                    {post.max_members && (
                      <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full text-sm font-medium border border-blue-200">
                        <UsersIcon className="w-4 h-4" />
                        {post.max_members} مقعد
                      </span>
                    )}
                    {post.price !== null && post.price !== undefined && (
                      <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full text-sm font-medium border border-amber-200">
                        <CoinIcon className="w-4 h-4" />
                        {post.price} ج.م
                      </span>
                    )}
                  </div>

                  {post.start_date && post.end_date && (
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <div className="flex items-center gap-2 bg-sage/10 border border-sage/20 rounded-xl px-4 py-3 flex-1 min-w-[200px]">
                        <ClockIcon className="w-5 h-5 text-sage shrink-0" />
                        <span className="text-forest font-medium text-sm">
                          {formatDate(post.start_date)}
                          {' — '}
                          {formatDate(post.end_date)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 bg-forest/5 border border-forest/10 rounded-xl px-4 py-3">
                        <ClockIcon className="w-4 h-4 text-forest/60 shrink-0" />
                        <span className="text-forest/70 text-sm font-medium">
                          {formatTime(post.start_date)} — {formatTime(post.end_date)}
                        </span>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => window.open(`https://wa.me/${WHATSAPP_NUMBER}`, '_blank')}
                    className="w-full bg-forest text-white py-3 rounded-xl font-semibold hover:bg-forest-light transition-all active:scale-[0.99] shadow-md hover:shadow-forest/25 text-sm flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    تواصل معنا للحجز
                  </button>


                </div>
              </div>
            ))}
          </div>
        )}

        {/* ─── Telegram Subscription ─── */}
        <div className="mt-12 mb-6">
          <div className="bg-cream rounded-3xl border-2 border-sage/20 shadow-md p-6">
            <div className="text-center mb-4">
              <h3 className="text-lg font-bold text-forest">اشترك في التنبيهات</h3>
              <p className="text-forest/60 text-sm">احصل على إشعار فوري عند إضافة منشور جديد</p>
            </div>
            <TelegramSubscribe compact />
          </div>
        </div>
      </div>
    </div>
  );
}
