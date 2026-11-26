import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Loader2, CheckCircle2, HelpCircle } from 'lucide-react';
import { submitCourseQuestion } from '../services/interactions.service';
import { useLanguageStore } from '@/shared/store/language.store';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  courseId: string;
  courseTitleAr: string;
  courseTitleEn: string;
}

export default function QuestionSubmitModal({ isOpen, onClose, courseId, courseTitleAr, courseTitleEn }: Props) {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  const [question, setQuestion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || question.trim().length < 10) {
      setError(isAr ? 'يرجى كتابة سؤال واضح (10 أحرف على الأقل)' : 'Please write a clear question (at least 10 characters)');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await submitCourseQuestion({
        courseId,
        courseTitleAr,
        courseTitleEn,
        questionOriginal: question.trim(),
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
      setQuestion(''); setSubmitted(false); setError('');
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
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <HelpCircle size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold">
                    {isAr ? 'اسأل سؤالاً' : 'Ask a Question'}
                  </h2>
                  <p className="text-white/75 text-xs">
                    {isAr
                      ? 'سيتم الرد عليك من قِبل فريق الإدارة'
                      : 'Our team will answer your question'}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              {submitted ? (
                /* Success State */
                <div className="text-center py-6 space-y-4">
                  <div className="w-16 h-16 bg-[#0F3D36]/10 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 size={32} className="text-[#0F3D36]" />
                  </div>
                  <h3 className="font-bold text-[#0F3D36] text-lg">
                    {isAr ? 'تم إرسال سؤالك!' : 'Question Submitted!'}
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    {isAr
                      ? 'شكراً! سيتم الرد على سؤالك من قِبل الإدارة وستجد الإجابة هنا قريباً'
                      : 'Thank you! The admin team will answer your question and it will appear here soon'}
                  </p>
                  <button
                    onClick={handleClose}
                    className="mt-2 bg-[#0F3D36] text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-[#185047] transition-colors text-sm"
                  >
                    {isAr ? 'حسناً' : 'Got it'}
                  </button>
                </div>
              ) : (
                /* Form */
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="bg-[#0F3D36]/5 border border-[#0F3D36]/10 rounded-2xl p-4 text-xs text-gray-600 leading-relaxed">
                    💡 {isAr
                      ? 'اكتب سؤالك بوضوح وسنحرص على الإجابة عليه في أقرب وقت ممكن'
                      : 'Write your question clearly and we\'ll make sure to answer it as soon as possible'}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      {isAr ? 'سؤالك' : 'Your Question'} <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      rows={5}
                      placeholder={
                        isAr
                          ? 'مثال: ما هي متطلبات الالتحاق بهذه الدورة؟'
                          : 'E.g. What are the requirements to join this course?'
                      }
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50 resize-none"
                    />
                    <p className="text-xs text-gray-400 mt-1">
                      {question.length} {isAr ? 'حرف' : 'characters'}
                    </p>
                  </div>

                  {error && (
                    <p className="text-red-500 text-xs font-medium bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#0F3D36] hover:bg-[#185047] disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
                  >
                    {submitting ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Send size={16} />
                    )}
                    {submitting
                      ? (isAr ? 'جاري الإرسال...' : 'Submitting...')
                      : (isAr ? 'إرسال السؤال' : 'Submit Question')}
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
