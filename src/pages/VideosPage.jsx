import { useState, useEffect } from 'react';
import api from '../lib/axios';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import VideoPlayerModal from '../components/VideoPlayerModal';
import logo from '../assets/logo.png';

function PlayIcon({ className = 'text-white' }) {
  return (
    <svg className={`w-6 h-6 ${className}`} fill="currentColor" viewBox="0 0 24 24">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function getYoutubeId(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

export default function VideosPage() {
  const { t } = useTranslation();
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);

  useEffect(() => {
    api.get('/cms/videos').then((r) => setVideos(Array.isArray(r.data) ? r.data : [])).catch(() => {});
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll('.scroll-reveal');
    if (els.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  });

  return (
    <div className="min-h-screen bg-white py-10 px-4">
      <div className="max-w-7xl mx-auto animate-slide-up">
        <div className="text-center mb-10">
          <img src={logo} alt="د. هالة" className="h-16 w-auto object-contain mx-auto mb-4" />
          <h1 className="text-3xl md:text-4xl font-heading font-black text-forest mt-2">{t('videos.title')}</h1>
          <p className="text-forest/60 mt-2">{t('videos.description')}</p>
        </div>

        {videos.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-forest/50">{t('videos.empty')}</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {videos.map((video, idx) => {
              const videoUrl = video.file_url || video.url;
              const youtubeId = getYoutubeId(videoUrl);
              const thumb = youtubeId
                ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
                : video.cover_url || null;
              const canPlay = !!videoUrl;
              return (
                <div
                  key={video.id}
                  onClick={canPlay ? () => setSelectedVideo(video) : undefined}
                  className={`scroll-reveal scroll-reveal-up bg-cream rounded-2xl overflow-hidden shadow-sm card-hover ${canPlay ? 'cursor-pointer group' : ''}`}
                  style={{ transitionDelay: `${idx * 100}ms` }}
                >
                  <div className="relative h-48 bg-gradient-to-br from-sage/30 to-forest/30 overflow-hidden">
                    {thumb ? (
                      <img src={thumb} alt={video.title} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <PlayIcon className="w-12 h-12 text-white/30" />
                      </div>
                    )}
                    {canPlay && (
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none">
                        <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                          <PlayIcon className="text-forest w-5 h-5" />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-forest">{video.title}</h3>
                    {video.description && (
                      <p className="text-forest/60 text-sm mt-1 line-clamp-2">{video.description}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {selectedVideo && (
          <VideoPlayerModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />
        )}

        <div className="text-center mt-14">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-forest text-white hover:bg-forest-light font-semibold transition-all px-6 py-2.5 rounded-full shadow-md hover:shadow-forest/25 active:scale-[0.98]"
          >
            <ChevronLeftIcon />
            {t('videos.back_home')}
          </Link>
          </div>
        </div>
    </div>
  );
}
