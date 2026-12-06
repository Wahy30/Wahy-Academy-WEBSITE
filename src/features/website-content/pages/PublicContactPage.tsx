import { useState } from 'react';
import SeoHead from '@/shared/components/seo/SeoHead';
import { SITE_URL, buildBreadcrumbJsonLd } from '@/shared/seo/config';
import { SEO_PAGES } from '@/shared/seo/pages';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Clock, Send, Loader2, CheckCircle2, MessageSquare, Globe } from 'lucide-react';
import { useLanguageStore } from '@/shared/store/language.store';
import { useContactInfo } from '@/features/website-content/hooks';
import { submitContactMessage } from '../services/contactMessages.service';
import { FacebookIcon, TwitterIcon, InstagramIcon, YoutubeIcon, WhatsAppIcon } from '@/shared/components/ui/SocialIcons';

export default function PublicContactPage() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const { data: contact } = useContactInfo();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError(isAr ? 'الاسم مطلوب' : 'Name is required'); return; }
    if (!email.trim() && !phone.trim()) {
      setError(isAr ? 'يرجى إدخال رقم الهاتف أو البريد الإلكتروني للتواصل' : 'Phone or email is required');
      return;
    }
    if (!message.trim() || message.trim().length < 10) {
      setError(isAr ? 'يرجى إدخال رسالة واضحة (10 أحرف على الأقل)' : 'Please enter a clear message');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim() || (isAr ? 'استفسار عام' : 'General Inquiry'),
        message: message.trim(),
      });
      setSubmitted(true);
    } catch {
      setError(isAr ? 'حدث خطأ، يرجى المحاولة مجدداً' : 'An error occurred, please try again');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = contact?.whatsapp
    ? `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`
    : null;

  return (
    <>
      <SeoHead
        {...SEO_PAGES.contact}
        language={language}
        url="/contact"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            name: isAr ? SEO_PAGES.contact.titleAr : SEO_PAGES.contact.titleEn,
            url: `${SITE_URL}/contact`,
            mainEntity: {
              '@type': 'EducationalOrganization',
              name: isAr ? 'وحي أكاديمي' : 'Wahy Academy',
              url: SITE_URL,
              telephone: contact?.phone || undefined,
              email: contact?.email || undefined,
              address: (isAr ? contact?.addressAr : contact?.addressEn) || undefined,
            },
          },
          buildBreadcrumbJsonLd([
            { name: isAr ? 'الرئيسية' : 'Home', path: '/' },
            { name: isAr ? 'تواصل معنا' : 'Contact Us', path: '/contact' },
          ]),
        ]}
      />

      {/* Hero Header */}
      <div className="bg-[#0F3D36] text-white pt-28 pb-16 relative overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 text-center space-y-4 relative z-10">
          <span className="inline-block bg-[#C8A97E]/20 text-[#C8A97E] border border-[#C8A97E]/30 text-xs font-bold px-4 py-1.5 rounded-full">
            {isAr ? 'نحن هنا لمساعدتك' : 'We are Here to Help'}
          </span>
          <h1 className="text-3xl md:text-5xl font-bold">
            {isAr ? 'تواصل معنا' : 'Contact Us'}
          </h1>
          <p className="text-white/80 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            {isAr
              ? 'سواء كان لديك استفسار عن الدورات، الخطة الدراسية، أو ترغب في استشارة مجانية، فريقنا يسعد بمساعدتك.'
              : 'Whether you have questions about courses, study plans, or need a free consultation, we are glad to help.'}
          </p>
        </div>
      </div>

      {/* Main Content Layout */}
      <section className="py-16 bg-[#F8F6F3]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Contact Info Cards (5 Cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                <h2 className="text-xl font-bold text-[#0F3D36] border-b pb-3">
                  {isAr ? 'معلومات الاتصال' : 'Contact Information'}
                </h2>

                <div className="space-y-5 text-sm">
                  {/* Phone */}
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-[#0F3D36]/10 text-[#0F3D36] flex items-center justify-center shrink-0">
                      <Phone size={18} />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-medium">{isAr ? 'الهاتف / المبيعات' : 'Phone / Sales'}</p>
                      <p className="font-bold text-gray-800 dir-ltr text-start mt-0.5">{contact?.phone || '+20 100 000 0000'}</p>
                    </div>
                  </div>

                  {/* WhatsApp */}
                  {contact?.whatsapp && (
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                        <WhatsAppIcon size={20} />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 font-medium">{isAr ? 'محادثة فورية (واتساب)' : 'Instant WhatsApp'}</p>
                        <a
                          href={whatsappUrl!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-green-600 hover:underline dir-ltr text-start mt-0.5 block"
                        >
                          {contact.whatsapp}
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Email */}
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-[#C8A97E]/15 text-[#0F3D36] flex items-center justify-center shrink-0">
                      <Mail size={18} />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-medium">{isAr ? 'البريد الإلكتروني' : 'Email Address'}</p>
                      <p className="font-bold text-gray-800 dir-ltr text-start mt-0.5">{contact?.email || 'support@wahyacademy.com'}</p>
                    </div>
                  </div>

                  {/* Address */}
                  {(isAr ? contact?.addressAr : contact?.addressEn) && (
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <MapPin size={18} />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 font-medium">{isAr ? 'العنوان' : 'Address'}</p>
                        <p className="font-bold text-gray-800 mt-0.5">{isAr ? contact?.addressAr : contact?.addressEn}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Social Links */}
                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-400 font-semibold mb-3">{isAr ? 'تابعنا على وسائل التواصل' : 'Follow Us'}</p>
                  <div className="flex items-center gap-3">
                    {contact?.facebook && (
                      <a href={contact.facebook} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-[#0F3D36] hover:text-white flex items-center justify-center transition-colors text-gray-600">
                        <FacebookIcon size={16} />
                      </a>
                    )}
                    {contact?.instagram && (
                      <a href={contact.instagram} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-[#0F3D36] hover:text-white flex items-center justify-center transition-colors text-gray-600">
                        <InstagramIcon size={16} />
                      </a>
                    )}
                    {contact?.youtube && (
                      <a href={contact.youtube} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-[#0F3D36] hover:text-white flex items-center justify-center transition-colors text-gray-600">
                        <YoutubeIcon size={16} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form (7 Cols) */}
            <div className="lg:col-span-7 bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#0F3D36]">{isAr ? 'أرسل لنا رسالة' : 'Send Us a Message'}</h2>
                <p className="text-xs text-gray-500 mt-1">{isAr ? 'يسعدنا استقبال استفساراتك وسيقوم فريقنا بالرد عليك سريعاً' : 'We look forward to your questions and will respond promptly'}</p>
              </div>

              {submitted ? (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 size={36} />
                  </div>
                  <h3 className="text-xl font-bold text-[#0F3D36]">{isAr ? 'تم إرسال رسالتك بنجاح!' : 'Message Sent Successfully!'}</h3>
                  <p className="text-gray-600 text-sm max-w-md mx-auto">
                    {isAr ? 'شكراً لتواصلك مع أكاديمية وحي. قام فريقنا باستلام رسالتك وسيتواصل معك في أقرب وقت.' : 'Thank you for reaching out. Our team has received your message and will respond soon.'}
                  </p>
                  <button
                    onClick={() => { setSubmitted(false); setName(''); setEmail(''); setPhone(''); setSubject(''); setMessage(''); }}
                    className="mt-2 bg-[#0F3D36] text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-[#185047] transition-colors text-sm"
                  >
                    {isAr ? 'إرسال رسالة أخرى' : 'Send Another Message'}
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">{isAr ? 'الاسم الكامل' : 'Full Name'} <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isAr ? 'أدخل اسمك الكريم...' : 'Enter your name...'}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">{isAr ? 'البريد الإلكتروني' : 'Email'}</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="example@domain.com"
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">{isAr ? 'رقم الهاتف / الواتساب' : 'Phone / WhatsApp'}</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+20 100 000 0000"
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">{isAr ? 'موضوع الرسالة' : 'Subject'}</label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={isAr ? 'مثال: استفسار عن خطة دورة الحفظ الفردية' : 'E.g. Inquiry about Quran course...'}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">{isAr ? 'الرسالة' : 'Message'} <span className="text-red-500">*</span></label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={5}
                      placeholder={isAr ? 'اكتب تفاصيل استفسارك هنا...' : 'Write your details here...'}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50 resize-none"
                    />
                  </div>

                  {error && (
                    <p className="text-red-500 text-xs font-medium bg-red-50 border border-red-100 rounded-xl p-3">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#0F3D36] hover:bg-[#185047] disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm shadow-md"
                  >
                    {submitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                    {submitting ? (isAr ? 'جاري الإرسال...' : 'Sending...') : (isAr ? 'إرسال الرسالة' : 'Send Message')}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
