import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import { loginWithEmail } from '@/firebase/auth.service';
import { useLanguageStore } from '@/shared/store/language.store';
import SeoHead from '@/shared/components/seo/SeoHead';

const loginSchema = z.object({
  email: z.string().email('البريد الإلكتروني غير صحيح'),
  password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsSubmitting(true);
    setAuthError('');
    try {
      await loginWithEmail(data.email, data.password);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setAuthError(isAr ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة' : 'Invalid email or password');
      } else {
        setAuthError(isAr ? 'حدث خطأ، يرجى المحاولة مرة أخرى' : 'An error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        titleAr="تسجيل الدخول"
        titleEn="Login"
        language={language}
        url="/auth/login"
        noIndex
      />
      <div
        className="min-h-screen bg-[#F8F6F3] flex items-center justify-center p-4"
        dir={isAr ? 'rtl' : 'ltr'}
      >
      <div className="w-full max-w-md">
        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] p-8"
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-[#0F3D36] flex items-center justify-center mx-auto mb-4">
              <span className="text-[#C8A97E] font-bold text-2xl">و</span>
            </div>
            <h1 className="text-2xl font-bold text-[#0F3D36] mb-1">
              {isAr ? 'وحي أكاديمي' : 'Wahy Academy'}
            </h1>
            <p className="text-[#6B7280] text-sm">
              {isAr ? 'تسجيل الدخول إلى لوحة التحكم' : 'Sign in to the Dashboard'}
            </p>
          </div>

          {/* Error */}
          {authError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="flex items-center gap-2 bg-[#DC2626]/10 text-[#DC2626] text-sm p-3 rounded-xl mb-5"
            >
              <AlertCircle size={16} className="flex-shrink-0" />
              <span>{authError}</span>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                {isAr ? 'البريد الإلكتروني' : 'Email Address'}
              </label>
              <input
                {...register('email')}
                type="email"
                dir="ltr"
                placeholder="example@wahyacademy.com"
                className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none focus:ring-2 focus:ring-[#0F3D36]/20 ${
                  errors.email
                    ? 'border-[#DC2626] bg-[#DC2626]/5'
                    : 'border-[#E5E7EB] hover:border-[#0F3D36]/30 focus:border-[#0F3D36]'
                }`}
              />
              {errors.email && (
                <p className="mt-1.5 text-xs text-[#DC2626]">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                {isAr ? 'كلمة المرور' : 'Password'}
              </label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none focus:ring-2 focus:ring-[#0F3D36]/20 pe-11 ${
                    errors.password
                      ? 'border-[#DC2626] bg-[#DC2626]/5'
                      : 'border-[#E5E7EB] hover:border-[#0F3D36]/30 focus:border-[#0F3D36]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 end-3 flex items-center text-[#6B7280] hover:text-[#0F3D36] transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-[#DC2626]">{errors.password.message}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 bg-[#0F3D36] hover:bg-[#145A50] disabled:bg-[#0F3D36]/60 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 text-sm"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn size={18} />
                  {isAr ? 'تسجيل الدخول' : 'Sign In'}
                </>
              )}
            </button>
          </form>

          {/* Back to site */}
          <div className="text-center mt-6">
            <Link
              to="/"
              className="text-sm text-[#6B7280] hover:text-[#0F3D36] transition-colors"
            >
              {isAr ? '← العودة إلى الموقع' : '← Back to Website'}
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
    </>
  );
}
