import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Mail, Phone, Trash2, RefreshCw, CheckCircle2, Search, Clock } from 'lucide-react';
import { getContactMessages, markMessageAsRead, deleteContactMessage, type ContactMessage } from '../services/contactMessages.service';
import { toast } from 'react-hot-toast';

export default function ContactMessagesCRUD() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getContactMessages();
      setMessages(data);
    } catch {
      toast.error('فشل تحميل الرسائل');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMarkRead = async (id: string) => {
    try {
      await markMessageAsRead(id);
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, isRead: true } : m)));
      toast.success('تمت تمييز الرسالة كمقروءة');
    } catch {
      toast.error('فشل التحديث');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه الرسالة نهائياً؟')) return;
    try {
      await deleteContactMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      toast.success('تم حذف الرسالة');
    } catch {
      toast.error('فشل الحذف');
    }
  };

  const filtered = messages.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      m.phone.includes(search) ||
      m.subject.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' ? true : filter === 'unread' ? !m.isRead : m.isRead;
    return matchesSearch && matchesFilter;
  });

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-[#0F3D36] flex items-center gap-2">
            <MessageSquare size={24} className="text-[#C8A97E]" />
            رسائل تواصل معنا
            {unreadCount > 0 && (
              <span className="text-xs bg-red-100 text-red-700 font-bold px-2.5 py-1 rounded-full">
                {unreadCount} غير مقروء
              </span>
            )}
          </h1>
          <p className="text-sm text-gray-500 mt-1">عرض واستجابة لرسائل واستفسارات الزوار من صفحة اتصل بنا</p>
        </div>

        <button
          type="button"
          onClick={loadData}
          className="flex items-center gap-2 bg-[#0F3D36]/10 text-[#0F3D36] hover:bg-[#0F3D36]/20 font-bold px-4 py-2.5 rounded-xl transition-colors text-sm"
        >
          <RefreshCw size={16} /> تحديث
        </button>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search size={18} className="absolute start-3.5 top-3 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالاسم، البريد أو الهاتف..."
            className="w-full border border-gray-200 rounded-xl ps-10 pe-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/20 bg-gray-50/50"
          />
        </div>

        <div className="flex gap-2">
          {[
            { id: 'all', label: 'الكل' },
            { id: 'unread', label: 'غير مقروء' },
            { id: 'read', label: 'مقروء' },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                filter === tab.id
                  ? 'bg-[#0F3D36] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-gray-200 text-center space-y-2 text-gray-400">
          <MessageSquare size={40} className="mx-auto opacity-30" />
          <p className="font-semibold text-gray-600 text-sm">لا توجد رسائل مطابقة</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-white p-6 rounded-2xl border transition-all ${
                !m.isRead ? 'border-amber-300 shadow-md bg-amber-50/10' : 'border-gray-200 shadow-sm'
              }`}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  {!m.isRead && <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />}
                  <div>
                    <h3 className="font-bold text-base text-[#0F3D36]">{m.name}</h3>
                    <p className="text-xs text-gray-400 mt-0.5 font-semibold">الموضوع: {m.subject}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 font-mono me-2">
                    {new Date(m.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>

                  {!m.isRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(m.id)}
                      className="text-xs bg-green-100 text-green-700 hover:bg-green-200 font-bold px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1"
                    >
                      <CheckCircle2 size={13} /> تمييز كمقروء
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDelete(m.id)}
                    className="w-8 h-8 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Message Details */}
              <div className="pt-2 space-y-3">
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 p-4 rounded-xl border border-gray-100">
                  {m.message}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 pt-1">
                  {m.email && (
                    <div className="flex items-center gap-1.5">
                      <Mail size={14} className="text-[#0F3D36]" />
                      <a href={`mailto:${m.email}`} className="hover:underline">{m.email}</a>
                    </div>
                  )}
                  {m.phone && (
                    <div className="flex items-center gap-1.5">
                      <Phone size={14} className="text-[#0F3D36]" />
                      <a href={`tel:${m.phone}`} className="hover:underline">{m.phone}</a>
                      <a
                        href={`https://wa.me/${m.phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="ms-1 text-[10px] bg-green-600 text-white px-2 py-0.5 rounded-full font-bold hover:bg-green-700"
                      >
                        واتساب
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
