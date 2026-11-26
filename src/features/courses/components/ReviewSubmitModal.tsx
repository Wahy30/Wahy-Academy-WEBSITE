import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { submitCourseReview } from '../services/interactions.service';
import { useLanguageStore } from '@/shared/store/language.store';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  courseId: string;
  courseTitleAr: string;
  courseTitleEn: string;
}

export default function ReviewSubmitModal({ isOpen, onClose, courseId, courseTitleAr, courseTitleEn }: Props) {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError(isAr ? 'الاسم مطلوب' : 'Name is required'); return; }
    if (rating === 0) { setError(isAr ? 'يرجى اختيار عدد النجوم' : 'Please select a rating'); return; }
    if (!comment.trim()) { setError(isAr ? 'التعليق مطلوب' : 'Comment is required'); return; }

    try {
      setSubmitting(true);
      setError('');
      await submitCourseReview({
        courseId,
        courseTitleAr,
        courseTitleEn,
        studentName: name.trim(),
        rating,
        comment: comment.trim(),
      });
      setSubmitted(true);
    } catch {
      setError(isAr ? 'حدث خطأ، يرجى المحاولة مجدداً' : 'An error occurred, please try again');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (submitting) return;
    onClose();
    setTimeout(() => {
      setName(''); setRating(0); setHoverRating(0);
      setComment(''); setSubmitted(false); setError('');
    }, 300);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden z-10"
            dir={isAr ? 'rtl' : 'ltr'}
          >
            {/* Header */}
            <div className="bg-gradient-to-br from-[#0F3D36] to-[#185047] p-6 text-white">
              <button
                onClick={handleClose}
                className="absolute top-4 end-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
              >
                <X size={16} />
              </button>
              <h2 className="text-lg font-bold">
                {isAr ? '✍️ قيّم هذه الدورة' : '✍️ Rate This Course'}
              </h2>
              <p className="text-white/75 text-xs mt-1">
                {isAr
                  ? 'سيتم مراجعة تقييمك قبل نشره'
                  : 'Your review will be reviewed before publishing'}
              </p>
            </div>

            <div className="p-6">
              {submitted ? (
                /* Success State */
                <div className="text-center py-6 space-y-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 size={32} className="text-green-600" />
                  </div>
                  <h3 className="font-bold text-[#0F3D36] text-lg">
                    {isAr ? 'شكراً على تقييمك!' : 'Thank you for your review!'}
                  </h3>
                  <p className="text-gray-500 text-sm">
                    {isAr
                      ? 'تم إرسال تقييمك وسيظهر بعد مراجعته من قِبل الإدارة'
                      : 'Your review has been submitted and will appear after admin approval'}
                  </p>
                  <button
                    onClick={handleClose}
                    className="mt-2 bg-[#0F3D36] text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-[#185047] transition-colors text-sm"
                  >
                    {isAr ? 'حسناً' : 'Done'}
                  </button>
                </div>
              ) : (
                /* Form */
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      {isAr ? 'الاسم' : 'Your Name'} <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isAr ? 'أدخل اسمك...' : 'Enter your name...'}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50"
                    />
                  </div>

                  {/* Stars */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      {isAr ? 'التقييم' : 'Rating'} <span className="text-red-500">*</span>
                    </label>
                    <div className={`flex gap-1 ${isAr ? 'flex-row-reverse justify-end' : ''}`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="transition-transform hover:scale-110"
                        >
                          <Star
                            size={28}
                            className={`transition-colors ${
                              star <= (hoverRating || rating)
                                ? 'text-[#C8A97E] fill-[#C8A97E]'
                                : 'text-gray-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    {rating > 0 && (
                      <p className="text-xs text-[#C8A97E] font-medium mt-1">
                        {rating === 1 ? (isAr ? 'ضعيف' : 'Poor') :
                         rating === 2 ? (isAr ? 'مقبول' : 'Fair') :
                         rating === 3 ? (isAr ? 'جيد' : 'Good') :
                         rating === 4 ? (isAr ? 'جيد جداً' : 'Very Good') :
                                        (isAr ? 'ممتاز' : 'Excellent')}
                      </p>
                    )}
                  </div>

                  {/* Comment */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      {isAr ? 'تعليقك' : 'Your Comment'} <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={4}
                      placeholder={isAr ? 'شاركنا تجربتك مع الدورة...' : 'Share your experience with this course...'}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50 resize-none"
                    />
                  </div>

                  {/* Error */}
                  {error && (
                    <p className="text-red-500 text-xs font-medium bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                      {error}
                    </p>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#C8A97E] hover:bg-[#b8956a] disabled:opacity-60 text-[#0F3D36] font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm shadow-md"
                  >
                    {submitting ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Send size={16} />
                    )}
                    {submitting
                      ? (isAr ? 'جاري الإرسال...' : 'Submitting...')
                      : (isAr ? 'إرسال التقييم' : 'Submit Review')}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
