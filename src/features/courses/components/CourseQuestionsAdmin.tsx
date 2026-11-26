import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, CheckCircle2, Trash2, RefreshCw, Eye, EyeOff, Clock, Save } from 'lucide-react';
import { getAllQuestionsForCourse, updateQuestion, deleteQuestion } from '../services/interactions.service';
import type { CourseSubmittedQuestion } from '../types/interactions.types';
import { toast } from 'react-hot-toast';

interface Props {
  courseId: string;
  courseTitle: string;
}

type Filter = 'all' | 'pending' | 'answered';

export default function CourseQuestionsAdmin({ courseId, courseTitle }: Props) {
  const [questions, setQuestions] = useState<CourseSubmittedQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Record<string, Partial<CourseSubmittedQuestion>>>({});
  const [saving, setSaving] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getAllQuestionsForCourse(courseId);
      setQuestions(data);
    } catch {
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [courseId]);

  const startEdit = (q: CourseSubmittedQuestion) => {
    setExpandedId(q.id);
    setEditing(prev => ({
      ...prev,
      [q.id]: {
        questionAr: q.questionAr,
        questionEn: q.questionEn,
        answerAr: q.answerAr,
        answerEn: q.answerEn,
        isVisible: q.isVisible,
      }
    }));
  };

  const handleSave = async (q: CourseSubmittedQuestion) => {
    const patch = editing[q.id];
    if (!patch) return;
    setSaving(q.id);
    try {
      await updateQuestion(q.id, patch);
      setQuestions(prev => prev.map(item =>
        item.id === q.id
          ? { ...item, ...patch, status: (patch.answerAr || patch.answerEn) ? 'answered' : item.status }
          : item
      ));
      toast.success('تم الحفظ ✅');
      setExpandedId(null);
    } catch {
      toast.error('فشل الحفظ');
    } finally {
      setSaving(null);
    }
  };

  const handleToggleVisible = async (q: CourseSubmittedQuestion) => {
    const newVal = !q.isVisible;
    try {
      await updateQuestion(q.id, { isVisible: newVal });
      setQuestions(prev => prev.map(item => item.id === q.id ? { ...item, isVisible: newVal } : item));
      toast.success(newVal ? 'تم إظهاره في الصفحة' : 'تم إخفاؤه من الصفحة');
    } catch {
      toast.error('فشل التحديث');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا السؤال نهائياً؟')) return;
    try {
      await deleteQuestion(id);
      setQuestions(prev => prev.filter(q => q.id !== id));
      toast.success('تم الحذف');
    } catch {
      toast.error('فشل الحذف');
    }
  };

  const filtered = questions.filter(q => filter === 'all' ? true : q.status === filter);

  const counts = {
    all: questions.length,
    pending: questions.filter(q => q.status === 'pending').length,
    answered: questions.filter(q => q.status === 'answered').length,
  };

  const statusBadge = (q: CourseSubmittedQuestion) => {
    if (q.status === 'answered' && q.isVisible)
      return <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-bold px-2.5 py-1 rounded-full"><Eye size={11} /> ظاهر</span>;
    if (q.status === 'answered')
      return <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-full"><EyeOff size={11} /> مُجاب/مخفي</span>;
    return <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full"><Clock size={11} /> في الانتظار</span>;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-gray-800 flex items-center gap-2">
          <HelpCircle size={18} className="text-[#0F3D36]" />
          أسئلة الطلاب
          <span className="text-xs bg-gray-100 text-gray-500 font-normal px-2 py-0.5 rounded-full">{questions.length}</span>
        </h3>
        <button type="button" onClick={load} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
          <RefreshCw size={14} />
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {(['all', 'pending', 'answered'] as Filter[]).map((f) => (
          <button
            type="button"
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              filter === f ? 'bg-[#0F3D36] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {f === 'all' ? 'الكل' : f === 'pending' ? 'في الانتظار' : 'مُجاب'}
            <span className="ms-1.5 bg-white/20 text-current px-1.5 py-0.5 rounded-full text-[10px]">{counts[f]}</span>
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map(i => <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <HelpCircle size={32} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm">لا توجد أسئلة في هذا التصنيف</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => {
            const isExpanded = expandedId === q.id;
            const edit = editing[q.id] || {};

            return (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-gray-200 rounded-2xl overflow-hidden"
              >
                {/* Question Summary Row */}
                <div className="p-4 flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      {statusBadge(q)}
                      <span className="text-[10px] text-gray-400">
                        {new Date(q.createdAt).toLocaleDateString('ar-EG')}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-gray-800 leading-relaxed">
                      {q.questionOriginal}
                    </p>
                    {q.status === 'answered' && q.answerAr && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-1 italic">
                        ← {q.answerAr}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => isExpanded ? setExpandedId(null) : startEdit(q)}
                      className="text-xs font-bold text-[#0F3D36] border border-[#0F3D36]/30 hover:bg-[#0F3D36] hover:text-white px-3 py-1.5 rounded-lg transition-colors"
                    >
                      {isExpanded ? 'إغلاق' : 'إجابة / تعديل'}
                    </button>
                    {q.status === 'answered' && (
                      <button
                        type="button"
                        onClick={() => handleToggleVisible(q)}
                        className={`flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${
                          q.isVisible
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                        title={q.isVisible ? 'انقر لإخفائه' : 'انقر لإظهاره'}
                      >
                        {q.isVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(q.id)}
                      className="w-8 h-8 flex items-center justify-center text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Expanded Edit Form */}
                {isExpanded && (
                  <div className="border-t border-gray-100 p-4 bg-gray-50/50 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Question AR */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">السؤال بالعربية</label>
                        <textarea
                          rows={2}
                          value={edit.questionAr ?? q.questionAr}
                          onChange={e => setEditing(prev => ({ ...prev, [q.id]: { ...prev[q.id], questionAr: e.target.value } }))}
                          className="w-full text-sm border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 resize-none"
                          dir="rtl"
                        />
                      </div>
                      {/* Question EN */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">السؤال بالإنجليزية</label>
                        <textarea
                          rows={2}
                          value={edit.questionEn ?? q.questionEn}
                          onChange={e => setEditing(prev => ({ ...prev, [q.id]: { ...prev[q.id], questionEn: e.target.value } }))}
                          className="w-full text-sm border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 resize-none"
                          dir="ltr"
                          placeholder="English translation of the question..."
                        />
                      </div>
                      {/* Answer AR */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                          الإجابة بالعربية <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          rows={3}
                          value={edit.answerAr ?? q.answerAr}
                          onChange={e => setEditing(prev => ({ ...prev, [q.id]: { ...prev[q.id], answerAr: e.target.value } }))}
                          className="w-full text-sm border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 resize-none"
                          dir="rtl"
                          placeholder="اكتب الإجابة بالعربية..."
                        />
                      </div>
                      {/* Answer EN */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">الإجابة بالإنجليزية</label>
                        <textarea
                          rows={3}
                          value={edit.answerEn ?? q.answerEn}
                          onChange={e => setEditing(prev => ({ ...prev, [q.id]: { ...prev[q.id], answerEn: e.target.value } }))}
                          className="w-full text-sm border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 resize-none"
                          dir="ltr"
                          placeholder="Write the answer in English..."
                        />
                      </div>
                    </div>

                    {/* Visible toggle */}
                    <div className="flex items-center gap-3">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={edit.isVisible ?? q.isVisible}
                          onChange={e => setEditing(prev => ({ ...prev, [q.id]: { ...prev[q.id], isVisible: e.target.checked } }))}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-gray-200 peer-checked:bg-[#0F3D36] rounded-full transition-colors after:content-[''] after:absolute after:top-0.5 after:start-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-4 rtl:peer-checked:after:-translate-x-4" />
                      </label>
                      <span className="text-xs font-semibold text-gray-700">
                        {(edit.isVisible ?? q.isVisible) ? 'ظاهر في الصفحة' : 'مخفي من الصفحة'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSave(q)}
                      disabled={saving === q.id}
                      className="flex items-center gap-2 bg-[#0F3D36] hover:bg-[#185047] text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-colors disabled:opacity-60"
                    >
                      <Save size={14} />
                      {saving === q.id ? 'جاري الحفظ...' : 'حفظ الإجابة'}
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
