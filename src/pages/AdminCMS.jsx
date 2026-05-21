import { useState, useEffect } from 'react';
import api from '../lib/axios';
import { useTranslation } from 'react-i18next';
import logo from '../assets/logo.png';

export default function AdminCMS() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('about');
  const [about, setAbout] = useState({ title: '', content: '', image_url: '', stats: [] });
  const [videos, setVideos] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState({ title: '', content: '', start_date: '', end_date: '', start_time: '', end_time: '', price: '', max_members: '', image_url: '', sort_order: '' });
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('success');
  const [saving, setSaving] = useState(false);
  const [initialAbout, setInitialAbout] = useState(null);
  const [dirtyIds, setDirtyIds] = useState(new Set());
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [newVideo, setNewVideo] = useState({ title: '', file_url: '', cover_url: '', description: '', sort_order: '' });
  const [showCertModal, setShowCertModal] = useState(false);
  const [newCert, setNewCert] = useState({ title: '', image_url: '', issuer: '', issue_date: '', description: '', sort_order: '' });
  const [showPostModal, setShowPostModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const sortByOrder = (arr) => [...arr].sort((a, b) => (a.sort_order || 999) - (b.sort_order || 999));
  const [confirmMsg, setConfirmMsg] = useState('');
  const [onConfirm, setOnConfirm] = useState(null);

  const isAboutDirty = initialAbout && (
    about.title !== initialAbout.title ||
    about.content !== initialAbout.content ||
    about.image_url !== initialAbout.image_url ||
    JSON.stringify(about.stats) !== JSON.stringify(initialAbout.stats)
  );

  const hasDirty = isAboutDirty || dirtyIds.size > 0;

  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => setMsg(''), 3000);
      return () => clearTimeout(t);
    }
  }, [msg]);

  useEffect(() => {
    api.get('/cms/about').then((r) => {
      if (r.data) {
        const d = { title: r.data.title || '', content: r.data.content || '', image_url: r.data.image_url || '', stats: r.data.stats || [] };
        setAbout(d);
        setInitialAbout(d);
      }
    }).catch(() => {});
    api.get('/cms/videos').then((r) => setVideos(Array.isArray(r.data) ? sortByOrder(r.data) : [])).catch(() => {});
    api.get('/cms/certifications').then((r) => setCertifications(Array.isArray(r.data) ? sortByOrder(r.data) : [])).catch(() => {});
    api.get('/cms/posts').then((r) => setPosts(Array.isArray(r.data) ? sortByOrder(r.data) : [])).catch(() => {});
  }, []);

  const switchTab = (tab) => {
    if (hasDirty) {
      if (!window.confirm(t('admin_cms.confirm_unsaved'))) return;
    }
    setActiveTab(tab);
  };

  const saveAbout = async () => {
    setSaving(true);
    try {
      await api.put('/cms/about', about);
      localStorage.removeItem('landing_about');
      setInitialAbout({ ...about });
      setMsg(t('admin_cms.success_about')); setMsgType('success');
    } catch (err) {
      setMsg(err.response?.data?.message || t('admin_cms.failed')); setMsgType('error');
    } finally { setSaving(false); }
  };

  const [savingId, setSavingId] = useState(null);

  const addVideo = () => {
    setNewVideo({ title: '', file_url: '', cover_url: '', description: '', sort_order: videos.length + 1 });
    setShowVideoModal(true);
  };

  const handleAddVideo = async () => {
    try {
      const res = await api.post('/cms/videos', {
        title: newVideo.title || 'New Video',
        file_url: newVideo.file_url,
        cover_url: newVideo.cover_url,
        description: newVideo.description,
        is_active: true,
        sort_order: newVideo.sort_order || videos.length + 1
      });
      setVideos(sortByOrder([res.data, ...videos]));
      setShowVideoModal(false);
      setNewVideo({ title: '', file_url: '', cover_url: '', description: '', sort_order: '' });
      setMsg(t('admin_cms.success_video_added')); setMsgType('success');
    } catch (err) { setMsg(err.response?.data?.message || t('admin_cms.failed')); setMsgType('error'); }
  };

  const updateVideo = async (id, data) => {
    setSavingId(id);
    try {
      const res = await api.put(`/cms/videos/${id}`, data);
      setVideos(sortByOrder(videos.map((v) => v.id === id ? res.data : v)));
      setDirtyIds((prev) => { const n = new Set(prev); n.delete(id); return n; });
      setMsg(t('admin_cms.success_video_updated')); setMsgType('success');
    } catch (err) { setMsg(err.response?.data?.message || t('admin_cms.failed')); setMsgType('error'); }
    finally { setSavingId(null); }
  };

  const setVideoField = (id, field, value) => {
    setVideos(videos.map((v) => v.id === id ? { ...v, [field]: value } : v));
    setDirtyIds((prev) => { const n = new Set(prev); n.add(id); return n; });
  };

  const deleteVideo = async (id) => {
    try {
      await api.delete(`/cms/videos/${id}`);
      setVideos(videos.filter((v) => v.id !== id));
      setDirtyIds((prev) => { const n = new Set(prev); n.delete(id); return n; });
      setMsg(t('admin_cms.success_video_deleted')); setMsgType('success');
    } catch (err) { setMsg(err.response?.data?.message || t('admin_cms.failed')); setMsgType('error'); }
  };

  const addCertification = () => {
    setNewCert({ title: '', image_url: '', issuer: '', issue_date: '', description: '', sort_order: certifications.length + 1 });
    setShowCertModal(true);
  };

  const handleAddCertification = async () => {
    try {
      const res = await api.post('/cms/certifications', {
        title: newCert.title || 'شهادة جديدة',
        image_url: newCert.image_url,
        issuer: newCert.issuer,
        issue_date: newCert.issue_date,
        description: newCert.description,
        is_active: true,
        sort_order: newCert.sort_order || certifications.length + 1
      });
      setCertifications(sortByOrder([res.data, ...certifications]));
      setShowCertModal(false);
      setNewCert({ title: '', image_url: '', issuer: '', issue_date: '', description: '', sort_order: '' });
      setMsg(t('admin_cms.success_certification_added')); setMsgType('success');
    } catch (err) { setMsg(err.response?.data?.message || t('admin_cms.failed')); setMsgType('error'); }
  };

  const updateCertification = async (id, data) => {
    setSavingId(id);
    try {
      const res = await api.put(`/cms/certifications/${id}`, data);
      setCertifications(sortByOrder(certifications.map((c) => c.id === id ? res.data : c)));
      setDirtyIds((prev) => { const n = new Set(prev); n.delete(id); return n; });
      setMsg(t('admin_cms.success_certification_updated')); setMsgType('success');
    } catch (err) { setMsg(err.response?.data?.message || t('admin_cms.failed')); setMsgType('error'); }
    finally { setSavingId(null); }
  };

  const setCertField = (id, field, value) => {
    setCertifications(certifications.map((c) => c.id === id ? { ...c, [field]: value } : c));
    setDirtyIds((prev) => { const n = new Set(prev); n.add(id); return n; });
  };

  const deleteCertification = async (id) => {
    try {
      await api.delete(`/cms/certifications/${id}`);
      setCertifications(certifications.filter((c) => c.id !== id));
      setDirtyIds((prev) => { const n = new Set(prev); n.delete(id); return n; });
      setMsg(t('admin_cms.success_certification_deleted')); setMsgType('success');
    } catch (err) { setMsg(err.response?.data?.message || t('admin_cms.failed')); setMsgType('error'); }
  };

  const addPost = async () => {
    try {
      const payload = {
        title: newPost.title,
        content: newPost.content,
        start_date: `${newPost.start_date}T${newPost.start_time || '00:00'}`,
        end_date: `${newPost.end_date}T${newPost.end_time || '00:00'}`,
        price: newPost.price || undefined,
        max_members: parseInt(newPost.max_members),
        image_url: newPost.image_url || undefined,
        is_active: true,
        sort_order: newPost.sort_order || posts.length + 1,
      };
      const res = await api.post('/cms/posts', payload);
      setPosts(sortByOrder([res.data, ...posts]));
      setNewPost({ title: '', content: '', start_date: '', end_date: '', start_time: '', end_time: '', price: '', max_members: '', image_url: '', sort_order: '' });
      setMsg('تم إضافة المنشور'); setMsgType('success');
    } catch (err) { setMsg(err.response?.data?.message || 'فشل الإضافة'); setMsgType('error'); }
  };

  const updatePost = async (id, data) => {
    setSavingId(id);
    try {
      const res = await api.put(`/cms/posts/${id}`, data);
      setPosts(sortByOrder(posts.map((p) => p.id === id ? res.data : p)));
      setDirtyIds((prev) => { const n = new Set(prev); n.delete(id); return n; });
      setMsg('تم تحديث المنشور'); setMsgType('success');
    } catch (err) { setMsg(err.response?.data?.message || 'فشل التحديث'); setMsgType('error'); }
    finally { setSavingId(null); }
  };

  const setPostField = (id, field, value) => {
    setPosts(posts.map((p) => p.id === id ? { ...p, [field]: value } : p));
    setDirtyIds((prev) => { const n = new Set(prev); n.add(id); return n; });
  };

  const deletePost = async (id) => {
    try {
      await api.delete(`/cms/posts/${id}`);
      setPosts(posts.filter((p) => p.id !== id));
      setDirtyIds((prev) => { const n = new Set(prev); n.delete(id); return n; });
      setMsg('تم حذف المنشور'); setMsgType('success');
    } catch (err) { setMsg(err.response?.data?.message || 'فشل الحذف'); setMsgType('error'); }
  };

  const confirmDelete = (msg, cb) => {
    setConfirmMsg(msg);
    setOnConfirm(() => cb);
  };

  const TabButton = ({ tab, children }) => (
    <button
      onClick={() => switchTab(tab)}
      className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
        activeTab === tab
          ? 'bg-forest text-white shadow-sm'
          : 'bg-warm text-black hover:bg-sage/10 hover:text-forest'
      }`}
    >
      {children}
    </button>
  );

const today = new Date().toISOString().substring(0, 10);
  const inputClass = "w-full bg-white border border-sage/20 rounded-xl px-4 py-2 text-sm text-forest focus:ring-2 focus:ring-sage focus:border-sage outline-none transition-all placeholder:text-black";
  const btnClass = "bg-forest text-white px-5 py-2.5 rounded-xl hover:bg-forest-light transition-all font-semibold shadow-md hover:shadow-forest/25 active:scale-[0.98] text-sm";

  return (
    <div className="min-h-[90vh] bg-cream py-12 px-4 overflow-x-hidden">
      <div className="max-w-5xl mx-auto animate-slide-up">
        <div className="text-center mb-10">
          <img src={logo} alt="د. هالة" className="h-16 w-auto object-contain mx-auto mb-4" />
          <h1 className="text-3xl md:text-4xl font-heading font-black text-forest">{t('admin_cms.title')}</h1>
          <p className="text-black mt-2">{t('admin_cms.subtitle')}</p>
        </div>

        <div className="flex gap-2 mb-8 justify-center flex-wrap">
          <TabButton tab="about">{t('admin_cms.tab_about')}</TabButton>
          <TabButton tab="videos">{t('admin_cms.tab_videos')}</TabButton>
          <TabButton tab="certifications">{t('admin_cms.tab_certifications')}</TabButton>
          <TabButton tab="posts">المنشورات</TabButton>
        </div>

        {msg && (
          <div className={`mb-6 p-4 rounded-xl text-sm flex items-center gap-3 animate-fade-in ${
              msgType === 'success'
              ? 'bg-forest/10 border border-forest/20 text-forest'
              : 'bg-red-500/10 border border-red-500/20 text-red-400'
          }`}>
            <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="flex-1">{msg}</span>
            <button onClick={() => setMsg('')} className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center hover:bg-black/10 transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="bg-white rounded-2xl border border-sage/10 shadow-sm p-6 md:p-8 animate-fade-in">
            <div className="space-y-5">
              <div>
                <label className="block text-lg font-bold text-forest mb-1.5">{t('admin_cms.about_title')}</label>
                <input value={about.title} onChange={(e) => setAbout({ ...about, title: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="block text-lg font-bold text-forest mb-1.5">{t('admin_cms.about_content')}</label>
                <textarea value={about.content} onChange={(e) => setAbout({ ...about, content: e.target.value })} rows={5} className={inputClass + ' resize-none'} />
              </div>
              <div>
                <label className="block text-lg font-bold text-forest mb-1.5">{t('admin_cms.about_image_url')}</label>
                <div className="flex gap-2 flex-wrap">
                  <input value={about.image_url} onChange={(e) => setAbout({ ...about, image_url: e.target.value })} className={inputClass + ' flex-1'} />
                  <label className="cursor-pointer bg-warm hover:bg-sage/10 text-black px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border border-sage/20 whitespace-nowrap self-start">
                    {t('admin_cms.upload_image')}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                      const file = e.target.files[0];
                      if (!file) return;
                      const fd = new FormData();
                      fd.append('file', file);
                      api.post('/upload', fd).then((res) => {
                        setAbout({ ...about, image_url: res.data.url });
                        localStorage.removeItem('landing_about');
                        setMsg(t('admin_cms.success_upload'));
                      }).catch((err) => setMsg(err.response?.data?.message || t('admin_cms.failed')));
                      e.target.value = '';
                    }} />
                  </label>
                </div>
              </div>
              <div className="border-t border-sage/10 pt-5">
                <label className="block text-lg font-bold text-forest mb-3">إحصائيات سريعة</label>
                {about.stats?.map((stat, idx) => (
                  <div key={idx} className="bg-warm border border-sage/20 rounded-xl p-4 mb-3">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <input value={stat.value} onChange={(e) => {
                        const s = [...about.stats];
                        s[idx] = { ...s[idx], value: e.target.value };
                        setAbout({ ...about, stats: s });
                      }} className="w-20 shrink-0 text-center text-lg font-bold bg-white border border-sage/20 rounded-xl px-3 py-2 text-forest outline-none focus:ring-2 focus:ring-sage" placeholder="15+" />
                      <span className="text-forest font-bold text-lg flex-1">
                        {stat.label || '—'}
                      </span>
                      <button onClick={() => {
                        const s = about.stats.filter((_, i) => i !== idx);
                        setAbout({ ...about, stats: s });
                      }} className="px-3 py-1.5 rounded-lg border border-red-200 text-red-400 hover:bg-red-50 text-sm font-medium">حذف</button>
                    </div>
                    <input value={stat.label} onChange={(e) => {
                      const s = [...about.stats];
                      s[idx] = { ...s[idx], label: e.target.value };
                      setAbout({ ...about, stats: s });
                    }} className="w-full bg-white border border-sage/20 rounded-xl px-4 py-2 text-forest outline-none focus:ring-2 focus:ring-sage placeholder:text-black" placeholder="اكتب المسمى هنا (مثال: سنوات الخبرة)" />
                  </div>
                ))}
                <button onClick={() => setAbout({ ...about, stats: [...(about.stats || []), { value: '', label: '' }] })} className="text-sage hover:text-forest text-sm font-medium transition-colors mt-1">
                  + إضافة إحصائية
                </button>
              </div>
              <button onClick={saveAbout} disabled={saving || !isAboutDirty} className={btnClass + (isAboutDirty ? '' : ' opacity-50 cursor-not-allowed')}>
                {saving ? t('admin_cms.save_loading') : t('admin_cms.save_about')}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'certifications' && (
          <div className="animate-fade-in">
            <button onClick={addCertification} className="mb-5 bg-forest text-white px-5 py-2.5 rounded-xl hover:bg-forest-light transition-all font-semibold shadow-md hover:shadow-forest/25 active:scale-[0.98] text-sm flex items-center gap-2 flex-wrap">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              {t('admin_cms.add_certification')}
            </button>
            <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className={inputClass + ' mb-4'} placeholder="بحث بالعنوان..." />
            <div className="space-y-4">
              {certifications.filter((c) => c.title.toLowerCase().includes(searchTerm.toLowerCase())).map((cert, idx) => (
                <div key={cert.id} className="bg-white rounded-2xl border border-sage/10 shadow-sm p-5 card-hover">
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-sm font-bold text-black">العنوان</label>
                        <button onClick={() => confirmDelete('هل أنت متأكد من حذف هذه الشهادة؟', () => deleteCertification(cert.id))} className="w-9 h-9 rounded-full bg-coral/15 flex items-center justify-center text-coral hover:bg-coral/25 transition-colors shadow-sm shrink-0">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" /></svg>
                        </button>
                      </div>
                      <input value={cert.title} onChange={(e) => setCertField(cert.id, 'title', e.target.value)}
                        className={inputClass} placeholder={t('admin_cms.certification_title_placeholder')} />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-black mb-1">الصورة</label>
                      <div className="flex items-center gap-4 flex-wrap">
                        {cert.image_url && (
                          <img src={cert.image_url} alt={cert.title} className="w-20 h-20 object-contain rounded-xl border border-sage/10 bg-warm" />
                        )}
                        <label className="cursor-pointer bg-warm hover:bg-sage/10 text-black px-4 py-2 rounded-xl text-sm font-medium transition-colors border border-sage/20">
                          {t('admin_cms.upload_image')}
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                            const file = e.target.files[0];
                            if (!file) return;
                            const fd = new FormData();
                            fd.append('file', file);
                            api.post('/upload', fd).then((res) => {
                              setCertField(cert.id, 'image_url', res.data.url);
                            }).catch((err) => setMsg(err.response?.data?.message || t('admin_cms.failed')));
                            e.target.value = '';
                          }} />
                        </label>
                        {cert.image_url && (
                          <button onClick={() => setCertField(cert.id, 'image_url', '')}
                            className="text-xs text-red-400 hover:text-red-300 font-medium transition-colors">
                            {t('admin_cms.remove_image')}
                          </button>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-black mb-1">الجهة المانحة</label>
                      <input value={cert.issuer || ''} onChange={(e) => setCertField(cert.id, 'issuer', e.target.value)}
                        className={inputClass} placeholder="الجهة المانحة" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-black mb-1">تاريخ الإصدار</label>
                      <input value={cert.issue_date || ''} onChange={(e) => setCertField(cert.id, 'issue_date', e.target.value)}
                        className={inputClass} placeholder="تاريخ الإصدار" type="date" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-black mb-1">الوصف</label>
                      <textarea value={cert.description || ''} onChange={(e) => setCertField(cert.id, 'description', e.target.value)}
                        className={inputClass + ' min-h-[80px]'} placeholder="وصف الشهادة" />
                    </div>
                    <div className="flex items-center gap-4 flex-wrap">
                      <label className="flex items-center gap-2 flex-wrap text-sm cursor-pointer">
                        <div className={`relative w-9 h-4.5 rounded-full transition-colors ${cert.is_active ? 'bg-forest' : 'bg-forest/20'}`}>
                          <input type="checkbox" checked={cert.is_active} onChange={(e) => updateCertification(cert.id, { ...cert, is_active: e.target.checked })} className="sr-only" />
                          <div className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 bg-white rounded-full shadow-sm transition-transform ${cert.is_active ? 'translate-x-4.5' : ''}`} />
                        </div>
                        <span className="text-black">{t('admin_cms.active_label')}</span>
                      </label>
                      <button onClick={() => updateCertification(cert.id, cert)} disabled={savingId === cert.id || !dirtyIds.has(cert.id)} className={'bg-forest text-white px-4 py-2 rounded-xl hover:bg-forest-light transition-all font-semibold shadow-md text-sm' + (dirtyIds.has(cert.id) ? '' : ' opacity-50 cursor-not-allowed')}>
                        {savingId === cert.id ? t('admin_cms.save_loading') : t('admin_cms.save')}
                      </button>
                      <div className="flex items-center gap-1 mr-auto">
                        <span className="text-xs text-black">ترتيب</span>
                        <input type="number" min={1} value={cert.sort_order || idx + 1}
                          onChange={(e) => setCertField(cert.id, 'sort_order', parseInt(e.target.value) || 1)}
                          className="w-14 text-center bg-white border border-sage/20 rounded-lg px-2 py-1 text-sm text-forest outline-none focus:ring-2 focus:ring-sage" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {showCertModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowCertModal(false)}>
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-sage/10 p-6 md:p-8" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-forest">إضافة شهادة جديدة</h3>
                    <button onClick={() => setShowCertModal(false)} className="w-8 h-8 rounded-full bg-warm flex items-center justify-center text-black hover:bg-sage/10 transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <div className="space-y-4">
                    <input value={newCert.title} onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
                      className={inputClass} placeholder={t('admin_cms.certification_title_placeholder')} />
                    <div className="flex items-center gap-2 flex-wrap">
                      <input value={newCert.image_url} onChange={(e) => setNewCert({ ...newCert, image_url: e.target.value })}
                        className={inputClass + ' flex-1'} placeholder={t('admin_cms.certification_image_placeholder')} />
                      <label className="cursor-pointer bg-warm hover:bg-sage/10 text-black px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border border-sage/20 whitespace-nowrap self-start">
                        {t('admin_cms.upload_image')}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                          const file = e.target.files[0];
                          if (!file) return;
                          const fd = new FormData();
                          fd.append('file', file);
                          api.post('/upload', fd).then((res) => {
                            setNewCert({ ...newCert, image_url: res.data.url });
                          }).catch((err) => setMsg(err.response?.data?.message || t('admin_cms.failed')));
                          e.target.value = '';
                        }} />
                      </label>
                    </div>
                    <input value={newCert.issuer} onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                      className={inputClass} placeholder="الجهة المانحة" />
                    <input value={newCert.issue_date} onChange={(e) => setNewCert({ ...newCert, issue_date: e.target.value })}
                      className={inputClass} placeholder="تاريخ الإصدار" type="date" />
                    <textarea value={newCert.description} onChange={(e) => setNewCert({ ...newCert, description: e.target.value })}
                      className={inputClass + ' resize-none'} rows={3} placeholder={t('admin_cms.description_placeholder')} />
                    <div>
                      <label className="block text-sm text-black mb-1">الترتيب</label>
                      <input value={newCert.sort_order} onChange={(e) => setNewCert({ ...newCert, sort_order: e.target.value })}
                        type="number" min={1} className={inputClass} placeholder="ترتيب العرض" />
                    </div>
                    <button onClick={handleAddCertification}
                      disabled={!newCert.title || !newCert.image_url}
                      className={'w-full px-5 py-3 rounded-xl font-semibold shadow-md text-sm transition-all ' + (!newCert.title || !newCert.image_url ? 'bg-forest/40 text-white/60 cursor-not-allowed' : 'bg-forest text-white hover:bg-forest-light')}>
                      إضافة
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'posts' && (
          <div className="animate-fade-in">
            <button onClick={() => { setNewPost({ title: '', content: '', start_date: '', end_date: '', start_time: '', end_time: '', price: '', max_members: '', image_url: '', sort_order: posts.length + 1 }); setShowPostModal(true); }} className="mb-5 bg-forest text-white px-5 py-2.5 rounded-xl hover:bg-forest-light transition-all font-semibold shadow-md hover:shadow-forest/25 active:scale-[0.98] text-sm flex items-center gap-2 flex-wrap">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              إضافة منشور
            </button>
            <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className={inputClass + ' mb-4'} placeholder="بحث بالعنوان..." />

            {showPostModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowPostModal(false)}>
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-sage/10 p-6 md:p-8" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-forest">إضافة منشور جديد</h3>
                    <button onClick={() => setShowPostModal(false)} className="w-8 h-8 rounded-full bg-warm flex items-center justify-center text-black hover:bg-sage/10 transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-black mb-1">عنوان المنشور</label>
                      <input value={newPost.title} onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                        className={inputClass} placeholder="عنوان المنشور" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-black mb-1">محتوى المنشور</label>
                      <textarea value={newPost.content} onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                        className={inputClass + ' resize-none'} rows={3} placeholder="محتوى المنشور" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-black mb-1">تاريخ البداية</label>
                        <input value={newPost.start_date} onChange={(e) => setNewPost({ ...newPost, start_date: e.target.value })}
                          type="date" min={today} className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-black mb-1">تاريخ النهاية</label>
                        <input value={newPost.end_date} onChange={(e) => setNewPost({ ...newPost, end_date: e.target.value })}
                          type="date" min={today} className={inputClass} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-black mb-1">وقت البداية</label>
                        <input value={newPost.start_time} onChange={(e) => setNewPost({ ...newPost, start_time: e.target.value })}
                          type="time" className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-black mb-1">وقت النهاية</label>
                        <input value={newPost.end_time} onChange={(e) => setNewPost({ ...newPost, end_time: e.target.value })}
                          type="time" className={inputClass} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-black mb-1">السعر</label>
                        <input value={newPost.price} onChange={(e) => setNewPost({ ...newPost, price: e.target.value })}
                          type="number" step="0.01" className={inputClass} placeholder="السعر" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-black mb-1">عدد المقاعد</label>
                        <input value={newPost.max_members} onChange={(e) => setNewPost({ ...newPost, max_members: e.target.value })}
                          type="number" className={inputClass} placeholder="عدد المقاعد" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-black mb-1">صورة المنشور</label>
                      <div className="flex items-center gap-2 flex-wrap">
                        <input value={newPost.image_url} onChange={(e) => setNewPost({ ...newPost, image_url: e.target.value })}
                          className={inputClass + ' flex-1'} placeholder="رابط الصورة" />
                        <label className="cursor-pointer bg-warm hover:bg-sage/10 text-black px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border border-sage/20 whitespace-nowrap self-start">
                          رفع صورة
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                            const file = e.target.files[0];
                            if (!file) return;
                            const fd = new FormData();
                            fd.append('file', file);
                            api.post('/upload', fd).then((res) => {
                              setNewPost({ ...newPost, image_url: res.data.url });
                            }).catch((err) => setMsg(err.response?.data?.message || 'فشل الرفع'));
                            e.target.value = '';
                          }} />
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-black mb-1">الترتيب</label>
                      <input value={newPost.sort_order} onChange={(e) => setNewPost({ ...newPost, sort_order: e.target.value })}
                        type="number" min={1} className={inputClass} placeholder="ترتيب العرض" />
                    </div>
                    <button onClick={async () => { await addPost(); setShowPostModal(false); }}
                      disabled={!newPost.title || !newPost.content || !newPost.start_date || !newPost.end_date || !newPost.start_time || !newPost.end_time || !newPost.price || !newPost.max_members}
                      className={'w-full px-5 py-3 rounded-xl font-semibold shadow-md text-sm transition-all ' + (!newPost.title || !newPost.content || !newPost.start_date || !newPost.end_date || !newPost.start_time || !newPost.end_time || !newPost.price || !newPost.max_members ? 'bg-forest/40 text-white/60 cursor-not-allowed' : 'bg-forest text-white hover:bg-forest-light')}>
                      إضافة
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className="space-y-4">
              {posts.filter((p) => p.title.toLowerCase().includes(searchTerm.toLowerCase())).map((post, idx) => (
                <div key={post.id} className="bg-white rounded-2xl border border-sage/10 shadow-sm p-5 card-hover">
                  <div className="grid grid-cols-1 md:grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-sm font-bold text-black">عنوان المنشور</label>
                        <button onClick={() => confirmDelete('هل أنت متأكد من حذف هذا المنشور؟', () => deletePost(post.id))} className="w-9 h-9 rounded-full bg-coral/15 flex items-center justify-center text-coral hover:bg-coral/25 transition-colors shadow-sm shrink-0">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" /></svg>
                        </button>
                      </div>
                      <input value={post.title} onChange={(e) => setPostField(post.id, 'title', e.target.value)}
                        className={inputClass} placeholder="عنوان المنشور" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-bold text-black mb-1">محتوى المنشور</label>
                      <textarea value={post.content || ''} onChange={(e) => setPostField(post.id, 'content', e.target.value)}
                        className={inputClass + ' resize-none'} rows={3} placeholder="محتوى المنشور" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-black mb-1">تاريخ البداية</label>
                        <input value={post.start_date ? post.start_date.substring(0, 10) : ''} onChange={(e) => setPostField(post.id, 'start_date', e.target.value + (post.start_date?.substring(10) || ''))}
                          type="date" min={today} className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-black mb-1">تاريخ النهاية</label>
                        <input value={post.end_date ? post.end_date.substring(0, 10) : ''} onChange={(e) => setPostField(post.id, 'end_date', e.target.value + (post.end_date?.substring(10) || ''))}
                          type="date" min={today} className={inputClass} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-black mb-1">وقت البداية</label>
                        <input value={post.start_date ? post.start_date.substring(11, 16) : ''} onChange={(e) => setPostField(post.id, 'start_date', (post.start_date?.substring(0, 11) || '') + e.target.value)}
                          type="time" className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-black mb-1">وقت النهاية</label>
                        <input value={post.end_date ? post.end_date.substring(11, 16) : ''} onChange={(e) => setPostField(post.id, 'end_date', (post.end_date?.substring(0, 11) || '') + e.target.value)}
                          type="time" className={inputClass} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-black mb-1">السعر</label>
                      <input value={post.price || ''} onChange={(e) => setPostField(post.id, 'price', parseFloat(e.target.value) || 0)}
                        type="number" step="0.01" className={inputClass} placeholder="السعر" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-black mb-1">عدد المقاعد</label>
                      <input value={post.max_members || ''} onChange={(e) => setPostField(post.id, 'max_members', parseInt(e.target.value) || null)}
                        type="number" className={inputClass} placeholder="عدد المقاعد" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-bold text-black mb-1">صورة المنشور</label>
                      <div className="flex items-center gap-2 flex-wrap">
                        <input value={post.image_url || ''} onChange={(e) => setPostField(post.id, 'image_url', e.target.value)}
                          className={inputClass + ' flex-1'} placeholder="رابط الصورة" />
                        <label className="cursor-pointer bg-warm hover:bg-sage/10 text-black px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border border-sage/20 whitespace-nowrap self-start">
                          رفع صورة
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                            const file = e.target.files[0];
                            if (!file) return;
                            const fd = new FormData();
                            fd.append('file', file);
                            api.post('/upload', fd).then((res) => {
                              setPostField(post.id, 'image_url', res.data.url);
                            }).catch((err) => setMsg(err.response?.data?.message || 'فشل الرفع'));
                            e.target.value = '';
                          }} />
                        </label>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 flex-wrap">
                      <label className="flex items-center gap-2 flex-wrap text-sm cursor-pointer">
                        <div className={`relative w-9 h-4.5 rounded-full transition-colors ${post.is_active ? 'bg-forest' : 'bg-forest/20'}`}>
                          <input type="checkbox" checked={post.is_active} onChange={(e) => updatePost(post.id, { ...post, is_active: e.target.checked })} className="sr-only" />
                          <div className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 bg-white rounded-full shadow-sm transition-transform ${post.is_active ? 'translate-x-4.5' : ''}`} />
                        </div>
                        <span className="text-black">نشط</span>
                      </label>
                      <button onClick={() => updatePost(post.id, post)} disabled={savingId === post.id || !dirtyIds.has(post.id)}
                        className={'bg-forest text-white px-4 py-2 rounded-xl hover:bg-forest-light transition-all font-semibold shadow-md text-sm' + (dirtyIds.has(post.id) ? '' : ' opacity-50 cursor-not-allowed')}>
                        {savingId === post.id ? 'جاري الحفظ...' : 'حفظ'}
                      </button>
                      <div className="flex items-center gap-1 mr-auto">
                        <span className="text-xs text-black">ترتيب</span>
                        <input type="number" min={1} value={post.sort_order || idx + 1}
                          onChange={(e) => setPostField(post.id, 'sort_order', parseInt(e.target.value) || 1)}
                          className="w-14 text-center bg-white border border-sage/20 rounded-lg px-2 py-1 text-sm text-forest outline-none focus:ring-2 focus:ring-sage" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'videos' && (
          <div className="animate-fade-in">
            <button onClick={addVideo} className="mb-5 bg-forest text-white px-5 py-2.5 rounded-xl hover:bg-forest-light transition-all font-semibold shadow-md hover:shadow-forest/25 active:scale-[0.98] text-sm flex items-center gap-2 flex-wrap">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              {t('admin_cms.add_video')}
            </button>
            <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className={inputClass + ' mb-4'} placeholder="بحث بالعنوان..." />
            <div className="space-y-4">
              {videos.filter((v) => v.title.toLowerCase().includes(searchTerm.toLowerCase())).map((video, idx) => {
                return (
                <div key={video.id} className="bg-white rounded-2xl border border-sage/10 shadow-sm p-5 card-hover">
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-sm font-bold text-black">عنوان الفيديو</label>
                        <button onClick={() => confirmDelete('هل أنت متأكد من حذف هذا الفيديو؟', () => deleteVideo(video.id))} className="w-9 h-9 rounded-full bg-coral/15 flex items-center justify-center text-coral hover:bg-coral/25 transition-colors shadow-sm shrink-0">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" /></svg>
                        </button>
                      </div>
                      <input value={video.title} onChange={(e) => setVideoField(video.id, 'title', e.target.value)}
                        className={inputClass} placeholder={t('admin_cms.video_title_placeholder')} />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-black mb-1">رابط الفيديو المرفوع</label>
                      <div className="flex items-center gap-2 flex-wrap">
                        <input value={video.file_url || ''} onChange={(e) => setVideoField(video.id, 'file_url', e.target.value)}
                          className={inputClass + ' flex-1'} placeholder={t('admin_cms.video_file_url_placeholder')} />
                        <label className="cursor-pointer bg-warm hover:bg-sage/10 text-black px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border border-sage/20 whitespace-nowrap self-start">
                          {t('admin_cms.upload_video')}
                          <input type="file" accept="video/*" className="hidden" onChange={(e) => {
                            const file = e.target.files[0];
                            if (!file) return;
                            const fd = new FormData();
                            fd.append('file', file);
                            api.post('/upload-video', fd).then((res) => {
                              setVideoField(video.id, 'file_url', res.data.url);
                            }).catch((err) => setMsg(err.response?.data?.message || t('admin_cms.failed')));
                            e.target.value = '';
                          }} />
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-black mb-1">رابط صورة الغلاف</label>
                      <div className="flex items-center gap-2 flex-wrap">
                        <input value={video.cover_url || ''} onChange={(e) => setVideoField(video.id, 'cover_url', e.target.value)}
                          className={inputClass + ' flex-1'} placeholder="رابط صورة الغلاف" />
                        <label className="cursor-pointer bg-warm hover:bg-sage/10 text-black px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border border-sage/20 whitespace-nowrap self-start">
                          رفع غلاف
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                            const file = e.target.files[0];
                            if (!file) return;
                            const fd = new FormData();
                            fd.append('file', file);
                            api.post('/upload', fd).then((res) => {
                              setVideoField(video.id, 'cover_url', res.data.url);
                            }).catch((err) => setMsg(err.response?.data?.message || t('admin_cms.failed')));
                            e.target.value = '';
                          }} />
                        </label>
                      </div>
                    </div>
                    {video.file_url && (
                      <video src={video.file_url} controls className="w-full max-h-48 rounded-xl" poster={video.cover_url || undefined} />
                    )}
                    <div className="flex items-center gap-4 flex-wrap">
                      <label className="flex items-center gap-2 flex-wrap text-sm cursor-pointer">
                        <div className={`relative w-9 h-4.5 rounded-full transition-colors ${video.is_active ? 'bg-forest' : 'bg-forest/20'}`}>
                          <input type="checkbox" checked={video.is_active} onChange={(e) => updateVideo(video.id, { ...video, is_active: e.target.checked })} className="sr-only" />
                          <div className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 bg-white rounded-full shadow-sm transition-transform ${video.is_active ? 'translate-x-4.5' : ''}`} />
                        </div>
                        <span className="text-black">Active</span>
                      </label>
                      <button onClick={() => updateVideo(video.id, video)} disabled={savingId === video.id || !dirtyIds.has(video.id)} className={'bg-forest text-white px-4 py-2 rounded-xl hover:bg-forest-light transition-all font-semibold shadow-md text-sm' + (dirtyIds.has(video.id) ? '' : ' opacity-50 cursor-not-allowed')}>
                        {savingId === video.id ? t('admin_cms.save_loading') : t('admin_cms.save')}
                      </button>
                      <div className="flex items-center gap-1 mr-auto">
                        <span className="text-xs text-black">ترتيب</span>
                        <input type="number" min={1} value={video.sort_order || idx + 1}
                          onChange={(e) => setVideoField(video.id, 'sort_order', parseInt(e.target.value) || 1)}
                          className="w-14 text-center bg-white border border-sage/20 rounded-lg px-2 py-1 text-sm text-forest outline-none focus:ring-2 focus:ring-sage" />
                      </div>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>

            {showVideoModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowVideoModal(false)}>
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-sage/10 p-6 md:p-8" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-forest">إضافة فيديو جديد</h3>
                    <button onClick={() => setShowVideoModal(false)} className="w-8 h-8 rounded-full bg-warm flex items-center justify-center text-black hover:bg-sage/10 transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <div className="space-y-4">
                    <input value={newVideo.title} onChange={(e) => setNewVideo({ ...newVideo, title: e.target.value })}
                      className={inputClass} placeholder={t('admin_cms.video_title_placeholder')} />
                    <div className="flex items-center gap-2 flex-wrap">
                      <input value={newVideo.file_url} onChange={(e) => setNewVideo({ ...newVideo, file_url: e.target.value })}
                        className={inputClass + ' flex-1'} placeholder={t('admin_cms.video_file_url_placeholder')} />
                      <label className="cursor-pointer bg-warm hover:bg-sage/10 text-black px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border border-sage/20 whitespace-nowrap self-start">
                        {t('admin_cms.upload_video')}
                        <input type="file" accept="video/*" className="hidden" onChange={(e) => {
                          const file = e.target.files[0];
                          if (!file) return;
                          const fd = new FormData();
                          fd.append('file', file);
                          api.post('/upload-video', fd).then((res) => {
                            setNewVideo({ ...newVideo, file_url: res.data.url });
                          }).catch((err) => setMsg(err.response?.data?.message || t('admin_cms.failed')));
                          e.target.value = '';
                        }} />
                      </label>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <input value={newVideo.cover_url} onChange={(e) => setNewVideo({ ...newVideo, cover_url: e.target.value })}
                        className={inputClass + ' flex-1'} placeholder="رابط صورة الغلاف" />
                      <label className="cursor-pointer bg-warm hover:bg-sage/10 text-black px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border border-sage/20 whitespace-nowrap self-start">
                        رفع غلاف
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                          const file = e.target.files[0];
                          if (!file) return;
                          const fd = new FormData();
                          fd.append('file', file);
                          api.post('/upload', fd).then((res) => {
                            setNewVideo({ ...newVideo, cover_url: res.data.url });
                          }).catch((err) => setMsg(err.response?.data?.message || t('admin_cms.failed')));
                          e.target.value = '';
                        }} />
                      </label>
                    </div>
                    <textarea value={newVideo.description} onChange={(e) => setNewVideo({ ...newVideo, description: e.target.value })}
                      className={inputClass + ' resize-none'} rows={3} placeholder={t('admin_cms.description_placeholder')} />
                    <div>
                      <label className="block text-sm text-black mb-1">الترتيب</label>
                      <input value={newVideo.sort_order} onChange={(e) => setNewVideo({ ...newVideo, sort_order: e.target.value })}
                        type="number" min={1} className={inputClass} placeholder="ترتيب العرض" />
                    </div>
                    <button onClick={handleAddVideo}
                      disabled={!newVideo.title || !newVideo.file_url}
                      className={'w-full px-5 py-3 rounded-xl font-semibold shadow-md text-sm transition-all ' + (!newVideo.title || !newVideo.file_url ? 'bg-forest/40 text-white/60 cursor-not-allowed' : 'bg-forest text-white hover:bg-forest-light')}>
                      إضافة
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {confirmMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => { setConfirmMsg(''); setOnConfirm(null); }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm border border-sage/10 p-6 md:p-8 text-center" onClick={(e) => e.stopPropagation()}>
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
              <svg className="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-forest mb-2">تأكيد الحذف</h3>
            <p className="text-black text-sm mb-6">{confirmMsg}</p>
            <div className="flex gap-3">
              <button onClick={() => { setConfirmMsg(''); setOnConfirm(null); }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-sage/20 text-black hover:bg-warm transition-all font-medium text-sm">
                إلغاء
              </button>
              <button onClick={() => { onConfirm?.(); setConfirmMsg(''); setOnConfirm(null); }}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 text-white hover:bg-red-600 transition-all font-medium text-sm shadow-md">
                حذف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
