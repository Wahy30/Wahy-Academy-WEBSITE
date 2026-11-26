import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, CheckCircle2, XCircle, Trash2, RefreshCw, Clock, Eye } from 'lucide-react';
import { getAllReviewsForCourse, updateReviewStatus, deleteReview } from '../services/interactions.service';
import type { CourseSubmittedReview } from '../types/interactions.types';
import { toast } from 'react-hot-toast';

interface Props {
  courseId: string;
  courseTitle: string;
}

type Filter = 'all' | 'pending' | 'approved' | 'rejected';

export default function CourseReviewsAdmin({ courseId, courseTitle }: Props) {
  const [reviews, setReviews] = useState<CourseSubmittedReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getAllReviewsForCourse(courseId);
      setReviews(data);
    } catch {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [courseId]);

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    try {
      await updateReviewStatus(id, 'approved');
      setReviews(prev => prev.map(r => r.id === id ? { ...r, status: 'approved' } : r));
      toast.success('تم قبول التقييم ✅');
    } catch {
      toast.error('فشل التحديث');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string) => {
    setActionLoading(id);
    try {
      await updateReviewStatus(id, 'rejected');
      setReviews(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected' } : r));
      toast.success('تم رفض التقييم');
    } catch {
      toast.error('فشل التحديث');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا التقييم نهائياً؟')) return;
    setActionLoading(id);
    try {
      await deleteReview(id);
      setReviews(prev => prev.filter(r => r.id !== id));
      toast.success('تم الحذف');
    } catch {
      toast.error('فشل الحذف');
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = reviews.filter(r => filter === 'all' ? true : r.status === filter);

  const counts = {
    all: reviews.length,
    pending: reviews.filter(r => r.status === 'pending').length,
    approved: reviews.filter(r => r.status === 'approved').length,
    rejected: reviews.filter(r => r.status === 'rejected').length,
  };

  const statusBadge = (status: string) => {
    if (status === 'approved') return <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-bold px-2.5 py-1 rounded-full"><CheckCircle2 size={12} /> منشور</span>;
    if (status === 'rejected') return <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 text-xs font-bold px-2.5 py-1 rounded-full"><XCircle size={12} /> مرفوض</span>;
    return <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full"><Clock size={12} /> قيد المراجعة</span>;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-gray-800 flex items-center gap-2">
          <Star size={18} className="text-[#C8A97E]" />
          تقييمات الطلاب
          <span className="text-xs bg-gray-100 text-gray-500 font-normal px-2 py-0.5 rounded-full">{reviews.length}</span>
        </h3>
        <button type="button" onClick={load} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
          <RefreshCw size={14} />
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'pending', 'approved', 'rejected'] as Filter[]).map((f) => (
          <button
            type="button"
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              filter === f
                ? 'bg-[#0F3D36] text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {f === 'all' ? 'الكل' : f === 'pending' ? 'قيد المراجعة' : f === 'approved' ? 'منشور' : 'مرفوض'}
            <span className="ms-1.5 bg-white/20 text-current px-1.5 py-0.5 rounded-full text-[10px]">{counts[f]}</span>
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Star size={32} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm">لا توجد تقييمات في هذا التصنيف</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((review) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-sm text-gray-800">{review.studentName}</span>
                    {statusBadge(review.status)}
                  </div>
                  <div className="flex text-[#C8A97E] mb-2">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star key={i} size={12} className="fill-[#C8A97E]" />
                    ))}
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
                  <p className="text-[10px] text-gray-400 mt-2">
                    {new Date(review.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 shrink-0">
                  {review.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => handleApprove(review.id)}
                      disabled={actionLoading === review.id}
                      className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >
                      <CheckCircle2 size={12} /> قبول
                    </button>
                  )}
                  {review.status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => handleReject(review.id)}
                      disabled={actionLoading === review.id}
                      className="flex items-center gap-1 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >
                      <XCircle size={12} /> رفض
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(review.id)}
                    disabled={actionLoading === review.id}
                    className="flex items-center gap-1 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={12} /> حذف
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
