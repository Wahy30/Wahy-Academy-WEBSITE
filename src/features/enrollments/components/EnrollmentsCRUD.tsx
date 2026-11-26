import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, CheckCircle2, Clock, XCircle, Trash2, Search, RefreshCw, PhoneCall, Mail, User, MapPin } from 'lucide-react';
import { getEnrollments, updateEnrollmentStatus, deleteEnrollment } from '../services/enrollments.service';
import type { CourseEnrollment, EnrollmentStatus } from '../types';
import { toast } from 'react-hot-toast';

export default function EnrollmentsCRUD() {
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getEnrollments();
      setEnrollments(data);
    } catch {
      toast.error('فشل تحميل قائمة التسجيلات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (id: string, newStatus: EnrollmentStatus) => {
    setActionLoading(id);
    try {
      await updateEnrollmentStatus(id, newStatus);
      setEnrollments((prev) => prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item)));
      toast.success('تم تحديث حالة التسجيل بنجاح ✅');
    } catch {
      toast.error('فشل التحديث');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا التسجيل نهائياً؟')) return;
    setActionLoading(id);
    try {
      await deleteEnrollment(id);
      setEnrollments((prev) => prev.filter((item) => item.id !== id));
      toast.success('تم حذف التسجيل');
    } catch {
      toast.error('فشل الحذف');
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = enrollments.filter((item) => {
    const matchesSearch =
      item.fullName.toLowerCase().includes(search.toLowerCase()) ||
      item.phone.includes(search) ||
      item.courseTitleAr.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const statusBadge = (status: EnrollmentStatus) => {
    switch (status) {
      case 'confirmed':
        return <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-bold px-2.5 py-1 rounded-full"><CheckCircle2 size={12} /> مؤكد</span>;
      case 'completed':
        return <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-full"><GraduationCap size={12} /> مكتمل</span>;
      case 'cancelled':
        return <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 text-xs font-bold px-2.5 py-1 rounded-full"><XCircle size={12} /> ملغى</span>;
      default:
        return <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full"><Clock size={12} /> قيد الانتظار</span>;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-[#0F3D36] flex items-center gap-2">
            <GraduationCap size={24} className="text-[#C8A97E]" />
            إدارة تسجيلات الطلاب
          </h1>
          <p className="text-sm text-gray-500 mt-1">متابعة وإدارة طلبات الالتحاق بالدورات والبرامج</p>
        </div>

        <button
          type="button"
          onClick={loadData}
          className="flex items-center gap-2 bg-[#0F3D36]/10 text-[#0F3D36] hover:bg-[#0F3D36]/20 font-bold px-4 py-2.5 rounded-xl transition-colors text-sm"
        >
          <RefreshCw size={16} /> تحديث البيانات
        </button>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 text-center space-y-1">
          <p className="text-xs text-gray-400 font-semibold">إجمالي الطلبات</p>
          <p className="text-2xl font-bold text-[#0F3D36]">{enrollments.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-amber-200 bg-amber-50/30 text-center space-y-1">
          <p className="text-xs text-amber-700 font-semibold">قيد الانتظار</p>
          <p className="text-2xl font-bold text-amber-600">{enrollments.filter(e => e.status === 'pending').length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-green-200 bg-green-50/30 text-center space-y-1">
          <p className="text-xs text-green-700 font-semibold">التسجيلات المؤكدة</p>
          <p className="text-2xl font-bold text-green-600">{enrollments.filter(e => e.status === 'confirmed').length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-blue-200 bg-blue-50/30 text-center space-y-1">
          <p className="text-xs text-blue-700 font-semibold">المتخرجون والمكتملين</p>
          <p className="text-2xl font-bold text-blue-600">{enrollments.filter(e => e.status === 'completed').length}</p>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search size={18} className="absolute start-3.5 top-3 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث باسم الطالب أو الهاتف..."
            className="w-full border border-gray-200 rounded-xl ps-10 pe-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/20 bg-gray-50/50"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex gap-2 flex-wrap w-full md:w-auto">
          {[
            { id: 'all', label: 'الكل' },
            { id: 'pending', label: 'قيد الانتظار' },
            { id: 'confirmed', label: 'مؤكد' },
            { id: 'completed', label: 'مكتمل' },
            { id: 'cancelled', label: 'ملغى' },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filterStatus === tab.id
                  ? 'bg-[#0F3D36] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Enrollments Table / Grid */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-gray-200 text-center space-y-3 text-gray-400">
          <GraduationCap size={40} className="mx-auto opacity-30" />
          <p className="font-semibold text-gray-600 text-sm">لا توجد طلبات تسجيل مطابقة</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4"
            >
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-bold text-base text-[#0F3D36]">{item.fullName}</span>
                    {item.age && (
                      <span className="inline-flex items-center gap-1 bg-[#0F3D36]/5 text-[#0F3D36] text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-[#0F3D36]/10">
                        🎂 العمر: {item.age} سنة
                      </span>
                    )}
                    {item.enrollmentType === 'trial' ? (
                      <span className="inline-flex items-center gap-1 bg-[#C8A97E]/10 text-[#C8A97E] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-[#C8A97E]/20">
                        🎁 تجربة مجانية
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-[#0F3D36]/5 text-[#0F3D36] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                        ✍️ اشتراك كامل
                      </span>
                    )}
                    {statusBadge(item.status)}
                  </div>
                  <p className="text-xs font-semibold text-[#C8A97E]">
                    الدورة: {item.courseTitleAr} ({item.coursePrice} {item.courseCurrency})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={item.status}
                    onChange={(e) => handleStatusChange(item.id, e.target.value as EnrollmentStatus)}
                    disabled={actionLoading === item.id}
                    className="border border-gray-300 rounded-xl px-3 py-1.5 text-xs font-bold bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/20"
                  >
                    <option value="pending">قيد الانتظار</option>
                    <option value="confirmed">تأكيد التسجيل</option>
                    <option value="completed">إكمال الدورة</option>
                    <option value="cancelled">إلغاء الطلب</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    disabled={actionLoading === item.id}
                    className="w-8 h-8 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors"
                    title="حذف الطلب"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Contact & Extra details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-gray-600 bg-[#F8F6F3]/50 p-4 rounded-xl">
                <div className="flex items-center gap-2">
                  <PhoneCall size={14} className="text-[#0F3D36]" />
                  <span>{item.phone}</span>
                  <a
                    href={`https://wa.me/${item.phone.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="ms-1 text-[10px] bg-green-600 text-white px-2 py-0.5 rounded-full font-bold hover:bg-green-700"
                  >
                    واتساب
                  </a>
                </div>

                {item.email ? (
                  <div className="flex items-center gap-2">
                    <Mail size={14} className="text-[#0F3D36]" />
                    <span>{item.email}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-gray-400">
                    <Mail size={14} className="text-gray-300" />
                    <span>بدون بريد إلكتروني</span>
                  </div>
                )}

                {(item.state || item.country || item.city) && (
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-[#0F3D36]" />
                    <span>
                      {item.state ? `🇺🇸 ${item.state}` : item.country}
                      {item.city ? ` (${item.city})` : ''}
                    </span>
                  </div>
                )}
              </div>

              {item.notes && (
                <p className="text-xs text-gray-500 italic bg-gray-50 p-3 rounded-xl border border-gray-100">
                  💬 ملاحظات الطالب: "{item.notes}"
                </p>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
