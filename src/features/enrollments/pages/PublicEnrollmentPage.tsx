import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import SeoHead from '@/shared/components/seo/SeoHead';
import { motion } from 'framer-motion';
import { CheckCircle2, ShieldCheck, PhoneCall, Mail, User, MapPin, Clock, BookOpen, Send, Loader2, Calendar } from 'lucide-react';
import { useLanguageStore } from '@/shared/store/language.store';
import { getCourses, getCourseById } from '@/features/courses/services/courses.service';
import { submitEnrollment } from '../services/enrollments.service';
import type { FullCourse } from '@/features/courses/types/course.types';
import { useCurrency } from '@/shared/hooks/useCurrency';
import UsStateSelect from '@/shared/components/forms/UsStateSelect';

export default function PublicEnrollmentPage() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const navigate = useNavigate();
  const { globalCurrency } = useCurrency();
  const [searchParams] = useSearchParams();
  const initialCourseId = searchParams.get('courseId') || '';
  const isTrialUrl = searchParams.get('trial') === 'true';

  const [courses, setCourses] = useState<FullCourse[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<FullCourse | null>(null);
  const [loadingCourses, setLoadingCourses] = useState(true);

  // Form State
  const [enrollmentType, setEnrollmentType] = useState<'full' | 'trial'>(isTrialUrl ? 'trial' : 'full');
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [preferredTime, setPreferredTime] = useState(isAr ? 'الفترة المسائية (من 5 - 9 مساءً)' : 'Evening (5-9 PM)');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  // Sync state if query parameter changes
  useEffect(() => {
    if (searchParams.get('trial') === 'true') {
      setEnrollmentType('trial');
    } else {
      setEnrollmentType('full');
    }
  }, [searchParams]);

  useEffect(() => {
    async function loadData() {
      try {
        setLoadingCourses(true);
        const all = await getCourses();
        const published = all.filter(c => c.status === 'published');
        setCourses(published);

        if (initialCourseId) {
          const found = published.find((c) => c.id === initialCourseId) || (await getCourseById(initialCourseId));
          if (found && found.status === 'published') setSelectedCourse(found);
        } else if (published.length > 0) {
          setSelectedCourse(published[0]);
        }
      } catch (err) {
        console.error('Failed to load courses for checkout:', err);
      } finally {
        setLoadingCourses(false);
      }
    }
    loadData();
  }, [initialCourseId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) {
      setError(isAr ? 'يرجى اختيار الدورة المراد التسجيل فيها' : 'Please select a course');
      return;
    }
    if (!fullName.trim()) { setError(isAr ? 'يرجى إدخال الاسم بالكامل' : 'Full name is required'); return; }
    if (!phone.trim()) { setError(isAr ? 'يرجى إدخال رقم الهاتف / الواتساب' : 'Phone number is required'); return; }

    try {
      setSubmitting(true);
      setError('');
      await submitEnrollment({
        courseId: selectedCourse.id,
        courseTitleAr: selectedCourse.titleAr,
        courseTitleEn: selectedCourse.titleEn,
        coursePrice: selectedCourse.price,
        courseCurrency: globalCurrency,
        fullName: fullName.trim(),
        age: age.trim() ? Number(age) || age.trim() : undefined,
        email: email.trim(),
        phone: phone.trim(),
        state: state.trim(),
        country: 'United States',
        city: city.trim(),
        preferredTime,
        notes: notes.trim(),
        enrollmentType,
      });
      setSubmitted(true);
    } catch {
      setError(isAr ? 'حدث خطأ أثناء إرسال التسجيل، يرجى المحاولة لاحقاً' : 'An error occurred, please try again');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        titleAr="التسجيل في الدورات والبرامج"
        titleEn="Enroll in Courses"
        descriptionAr="سجّل الآن في دورات وبرامج وحي أكاديمي لتحفيظ القرآن الكريم أو احجز حصتك التجريبية المجانية."
        descriptionEn="Enroll in Wahy Academy Quran memorization courses or book your free trial lesson today."
        language={language}
        url="/enroll"
      />

      {/* Header Banner */}
      <div className="bg-[#0F3D36] text-white pt-28 pb-12">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 text-center space-y-3">
          <span className="inline-block bg-[#C8A97E]/20 text-[#C8A97E] border border-[#C8A97E]/30 text-xs font-bold px-4 py-1.5 rounded-full">
            {isAr ? 'خطوة واحدة لبدء رحلتك القرأنية' : 'One Step to Start Your Quran Journey'}
          </span>
          <h1 className="text-3xl md:text-5xl font-bold">
            {isAr ? 'نموذج التسجيل في الدورات' : 'Course Enrollment Form'}
          </h1>
          <p className="text-white/80 text-sm md:text-base max-w-2xl mx-auto">
            {isAr
              ? 'قم بتعبئة بياناتك وسيتم التواصل معك مباشرة من قِبل الفريق لإتمام الإجراءات وتحديد المواعيد المناسبة لك.'
              : 'Fill out your details and our team will contact you to finalize arrangements and select your schedule.'}
          </p>
        </div>
      </div>

      {/* Main Checkout Area */}
      <section className="py-16 bg-[#F8F6F3] min-h-[70vh]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          {submitted ? (
            /* Success View */
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-xl mx-auto bg-white p-10 rounded-3xl border border-gray-200 shadow-xl text-center space-y-6"
            >
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
                <CheckCircle2 size={48} />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-[#0F3D36]">
                  {isAr ? 'تم استلام طلب تسجيلك بنجاح! 🎉' : 'Enrollment Request Received! 🎉'}
                </h2>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {isAr
                    ? `شكراً لك أ. ${fullName}، تم تسجيل طلبك في دورة "${selectedCourse?.titleAr}". سيتواصل معك أحد مشرفي أكاديمية وحي عبر الواتساب/الهاتف قريباً.`
                    : `Thank you ${fullName}, your application for "${selectedCourse?.titleEn}" has been received. Our team will contact you soon.`}
                </p>
              </div>

              <div className="bg-[#F8F6F3] p-4 rounded-2xl border border-gray-200/80 text-start space-y-2 text-xs text-gray-700">
                <p className="font-bold text-[#0F3D36]">{isAr ? 'ملخص الطلب:' : 'Order Summary:'}</p>
                <p>• {isAr ? 'نوع الحجز:' : 'Booking Type:'} <span className="font-bold text-[#0F3D36]">{enrollmentType === 'trial' ? (isAr ? 'حصة تجريبية مجانية 🎁' : 'Free Trial Lesson 🎁') : (isAr ? 'اشتراك كامل بالدورة' : 'Full Enrollment')}</span></p>
                <p>• {isAr ? 'الدورة:' : 'Course:'} {isAr ? selectedCourse?.titleAr : selectedCourse?.titleEn}</p>
                <p>• {isAr ? 'الرسوم:' : 'Price:'} {enrollmentType === 'trial' ? (isAr ? 'مجاناً (تجربة)' : 'Free (Trial)') : (selectedCourse?.isFree ? (isAr ? 'مجاناً' : 'Free') : `${selectedCourse?.price} ${globalCurrency}`)}</p>
                {age && <p>• {isAr ? 'العمر:' : 'Age:'} {age} {isAr ? 'سنة' : 'years'}</p>}
                {state && <p>• {isAr ? 'الولاية:' : 'State:'} {state} {city ? `(${city})` : ''}</p>}
                <p>• {isAr ? 'الهاتف:' : 'Phone:'} {phone}</p>
              </div>

              <div className="flex justify-center gap-4 pt-2">
                <Link
                  to="/programs"
                  className="bg-[#0F3D36] text-white font-bold px-6 py-3 rounded-xl hover:bg-[#185047] transition-colors text-sm"
                >
                  {isAr ? 'العودة للبرامج' : 'Back to Programs'}
                </Link>
                <Link
                  to="/"
                  className="border border-gray-300 text-gray-700 font-semibold px-6 py-3 rounded-xl hover:bg-gray-50 transition-colors text-sm"
                >
                  {isAr ? 'الرئيسية' : 'Home'}
                </Link>
              </div>
            </motion.div>
          ) : (
            /* Enrollment Form Grid */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Form Side (7 Cols) */}
              <div className="lg:col-span-7 bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-[#0F3D36]">{isAr ? 'بيانات الطالب' : 'Student Details'}</h2>
                  <p className="text-xs text-gray-500 mt-1">{isAr ? 'أدخل معلومات التواصل الخاصة بك بدقة' : 'Enter your contact info accurately'}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Select Course */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      {isAr ? 'اختر الدورة / البرنامج' : 'Select Course'} <span className="text-red-500">*</span>
                    </label>
                    {loadingCourses ? (
                      <div className="h-11 bg-gray-100 rounded-xl animate-pulse" />
                    ) : (
                      <select
                        value={selectedCourse?.id || ''}
                        onChange={(e) => {
                          const found = courses.find((c) => c.id === e.target.value);
                          if (found) setSelectedCourse(found);
                        }}
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50"
                      >
                        {courses.map((c) => (
                          <option key={c.id} value={c.id}>
                          {isAr ? c.titleAr : c.titleEn} — {c.isFree ? (isAr ? 'مجاناً' : 'Free') : `${c.price} ${globalCurrency}`}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Enrollment Type (Full / Trial) */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      {isAr ? 'نوع الحجز' : 'Booking Type'} <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setEnrollmentType('full')}
                        className={`p-3 rounded-xl border text-sm font-bold text-center transition-all ${
                          enrollmentType === 'full'
                            ? 'border-[#0F3D36] bg-[#0F3D36]/5 text-[#0F3D36]'
                            : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {isAr ? 'اشتراك كامل بالدورة' : 'Full Course Enrollment'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEnrollmentType('trial')}
                        className={`p-3 rounded-xl border text-sm font-bold text-center transition-all ${
                          enrollmentType === 'trial'
                            ? 'border-[#C8A97E] bg-[#C8A97E]/5 text-[#C8A97E]'
                            : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {isAr ? 'حصة تجريبية مجانية (Free Trial)' : 'Free Trial Lesson'}
                      </button>
                    </div>
                  </div>

                  {/* Full Name & Age Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-8">
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                        {isAr ? 'الاسم الكامل' : 'Full Name'} <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <User size={18} className="absolute start-3.5 top-3.5 text-gray-400" />
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder={isAr ? 'أدخل اسمك كما يظهر في الشهادات...' : 'Enter your full name...'}
                          className="w-full border border-gray-200 rounded-xl ps-11 pe-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-4">
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                        {isAr ? 'العمر' : 'Age'}
                      </label>
                      <div className="relative">
                        <Calendar size={18} className="absolute start-3.5 top-3.5 text-gray-400" />
                        <input
                          type="number"
                          min="4"
                          max="120"
                          value={age}
                          onChange={(e) => setAge(e.target.value)}
                          placeholder={isAr ? 'مثال: 12' : 'e.g. 12'}
                          className="w-full border border-gray-200 rounded-xl ps-11 pe-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Phone & Email Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                        {isAr ? 'رقم الهاتف / الواتساب' : 'Phone / WhatsApp'} <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <PhoneCall size={18} className="absolute start-3.5 top-3.5 text-gray-400" />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+1 (555) 000-0000"
                          className="w-full border border-gray-200 rounded-xl ps-11 pe-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                        {isAr ? 'البريد الإلكتروني (اختياري)' : 'Email Address (Optional)'}
                      </label>
                      <div className="relative">
                        <Mail size={18} className="absolute start-3.5 top-3.5 text-gray-400" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="example@domain.com"
                          className="w-full border border-gray-200 rounded-xl ps-11 pe-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50"
                        />
                      </div>
                    </div>
                  </div>

                  {/* US State & City Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                        {isAr ? 'الولاية (أمريكا)' : 'US State'}
                      </label>
                      <UsStateSelect
                        value={state}
                        onChange={setState}
                        isAr={isAr}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                        {isAr ? 'المدينة (اختياري)' : 'City (Optional)'}
                      </label>
                      <div className="relative">
                        <MapPin size={18} className="absolute start-3.5 top-3.5 text-gray-400" />
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder={isAr ? 'مثال: Houston, Chicago...' : 'e.g. Houston, Chicago...'}
                          className="w-full border border-gray-200 rounded-xl ps-11 pe-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Preferred Study Time */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      {isAr ? 'الوقت المفضل للدراسة' : 'Preferred Study Time'}
                    </label>
                    <select
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50"
                    >
                      <option>{isAr ? 'الفترة الصباحية (8 - 12 ظهراً)' : 'Morning (8-12 AM)'}</option>
                      <option>{isAr ? 'الفترة بعد الظهيرة (1 - 4 عصراً)' : 'Afternoon (1-4 PM)'}</option>
                      <option>{isAr ? 'الفترة المسائية (5 - 9 مساءً)' : 'Evening (5-9 PM)'}</option>
                    </select>
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      {isAr ? 'ملاحظات إضافية (اختياري)' : 'Additional Notes (Optional)'}
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      placeholder={isAr ? 'أي معلومات تحب إضافتها أو استفسار محدد...' : 'Any questions or specific notes...'}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50 resize-none"
                    />
                  </div>

                  {error && (
                    <p className="text-red-500 text-xs font-medium bg-red-50 border border-red-100 rounded-xl p-3">
                      {error}
                    </p>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#C8A97E] hover:bg-[#b8956a] disabled:opacity-60 text-[#0F3D36] font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 text-base shadow-lg"
                  >
                    {submitting ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                    {submitting
                      ? (isAr ? 'جاري إرسال الطلب...' : 'Submitting Application...')
                      : (isAr ? 'تأكيد وإرسال طلب التسجيل' : 'Confirm & Submit Application')}
                  </button>
                </form>
              </div>

              {/* Course Preview Sidebar (5 Cols) */}
              <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
                {selectedCourse ? (
                  <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-md space-y-6">
                    <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-gray-100">
                      <img
                        src={selectedCourse.featuredImage || 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=800&q=80'}
                        alt={selectedCourse.titleAr}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 start-3 bg-[#0F3D36] text-[#C8A97E] text-xs font-bold px-3 py-1 rounded-full">
                        {selectedCourse.type === 'individual' ? (isAr ? 'دراسة فردية' : 'Individual') : (isAr ? 'دراسة جماعية' : 'Group')}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-xl text-[#0F3D36]">{isAr ? selectedCourse.titleAr : selectedCourse.titleEn}</h3>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{isAr ? selectedCourse.shortDescriptionAr : selectedCourse.shortDescriptionEn}</p>
                    </div>

                    <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-400 font-medium">{isAr ? 'تكلفة التسجيل:' : 'Registration Fee:'}</p>
                        <p className="text-2xl font-bold text-[#0F3D36]">
                          {selectedCourse.isFree ? (isAr ? 'مجاناً' : 'Free') : `${selectedCourse.price} ${globalCurrency}`}
                        </p>
                      </div>
                      <div className="text-end text-xs text-gray-500 space-y-1">
                        <p className="flex items-center justify-end gap-1">
                          <Clock size={14} className="text-[#C8A97E]" />
                          {selectedCourse.durationMonths || 12} {isAr ? 'شهر' : 'months'}
                        </p>
                        <p className="flex items-center justify-end gap-1">
                          <BookOpen size={14} className="text-[#C8A97E]" />
                          {selectedCourse.totalLessons || 120} {isAr ? 'درس' : 'lessons'}
                        </p>
                      </div>
                    </div>

                    {/* Guarantees */}
                    <div className="bg-[#0F3D36]/5 p-4 rounded-2xl space-y-2 text-xs text-[#0F3D36]">
                      <div className="flex items-center gap-2 font-semibold">
                        <ShieldCheck size={16} className="text-green-600 shrink-0" />
                        <span>{isAr ? 'ضمان متابعة مستمرة وتجربة مجانية' : 'Continuous follow-up guarantee'}</span>
                      </div>
                      <div className="flex items-center gap-2 font-semibold">
                        <CheckCircle2 size={16} className="text-green-600 shrink-0" />
                        <span>{isAr ? 'شهادة معتمدة فور إتمام الدورة' : 'Certified certificate upon completion'}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-md text-center text-gray-400">
                    <BookOpen size={40} className="mx-auto mb-2 opacity-30" />
                    <p className="text-sm">{isAr ? 'اختر الدورة لعرض تفاصيلها' : 'Select a course to view details'}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
