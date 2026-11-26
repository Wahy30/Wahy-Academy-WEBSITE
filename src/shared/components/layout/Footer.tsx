import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from 'lucide-react';
import {
  FacebookIcon,
  InstagramIcon,
  YoutubeIcon,
  TelegramIcon,
} from '@/shared/components/ui/SocialIcons';
import { useFooter, useContactInfo, useNavbar } from '@/features/website-content/hooks';
import { useLanguageStore } from '@/shared/store/language.store';
import { useFeaturedCourses } from '@/features/website-content/hooks';
import {
  FaCcVisa,
  FaCcMastercard,
  FaCcPaypal,
  FaCcAmex,
} from "react-icons/fa";

export default function Footer() {
  const { language } = useLanguageStore();
  const { data: footer } = useFooter();
  const { data: contact } = useContactInfo();
  const { data: navbar } = useNavbar();
  const { data: courses } = useFeaturedCourses();

  const quickLinks = [
    { labelAr: 'الرئيسية', labelEn: 'Home', path: '/' },
    { labelAr: 'من نحن', labelEn: 'About Us', path: '/about' },
    { labelAr: 'المعلمون', labelEn: 'Teachers', path: '/teachers' },
    { labelAr: 'البرامج والدورات', labelEn: 'Programs', path: '/programs' },
    { labelAr: 'تواصل معنا', labelEn: 'Contact Us', path: '/contact' },
  ];
  const isAr = language === 'ar';

  return (
    <footer className="bg-[#F8F6F3] border-t border-[#E5E7EB]">
      {/* Main Footer */}
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-4">
              {(footer?.logo || navbar?.logo) && (
                <img
                  src={footer?.logo || navbar?.logo}
                  alt={isAr ? (navbar?.academyNameAr || 'شعار الأكاديمية') : (navbar?.academyNameEn || 'Academy Logo')}
                  className="h-12 w-12 object-contain"
                />
              )}
              <span className="font-bold text-lg text-[#0F3D36]">
                {isAr
                  ? (footer?.academyNameAr || navbar?.academyNameAr || navbar?.academyName || 'وحي أكاديمي')
                  : (footer?.academyNameEn || navbar?.academyNameEn || navbar?.academyName || 'Wahy Academy')}
              </span>
            </Link>
            <p className="text-[#6B7280] text-sm leading-relaxed mb-6">
              {isAr ? footer?.descriptionAr : footer?.descriptionEn}
            </p>
            {/* Social links */}
            <div className="flex items-center gap-3">
              {contact?.facebook && (
                <a href={contact.facebook} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-[#0F3D36] text-white flex items-center justify-center hover:bg-[#C8A97E] transition-colors">
                  <FacebookIcon size={16} />
                </a>
              )}
              {contact?.instagram && (
                <a href={contact.instagram} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-[#0F3D36] text-white flex items-center justify-center hover:bg-[#C8A97E] transition-colors">
                  <InstagramIcon size={16} />
                </a>
              )}
              {contact?.youtube && (
                <a href={contact.youtube} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-[#0F3D36] text-white flex items-center justify-center hover:bg-[#C8A97E] transition-colors">
                  <YoutubeIcon size={16} />
                </a>
              )}
              {contact?.telegram && (
                <a href={contact.telegram} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-[#0F3D36] text-white flex items-center justify-center hover:bg-[#C8A97E] transition-colors">
                  <TelegramIcon size={16} />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-[#0F3D36] text-base mb-5">
              {isAr ? 'روابط سريعة' : 'Quick Links'}
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="text-[#6B7280] text-sm hover:text-[#C8A97E] transition-colors">
                    {isAr ? link.labelAr : link.labelEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Programs */}
          <div>
            <h4 className="font-bold text-[#0F3D36] text-base mb-5">
              {isAr ? 'برامجنا' : 'Programs'}
            </h4>
            <ul className="space-y-3">
              {courses?.slice(0, 4).map((course) => (
                <li key={course.id}>
                  <Link to={`/courses/${course.id}`} className="text-[#6B7280] text-sm hover:text-[#C8A97E] transition-colors">
                    {isAr ? course.titleAr : course.titleEn}
                  </Link>
                </li>
              ))}
              {courses && courses.length > 4 && (
                <li className="pt-1.5 border-t border-[#E5E7EB]/50">
                  <Link to="/programs" className="text-[#C8A97E] text-xs font-bold hover:text-[#0F3D36] transition-colors inline-flex items-center gap-1">
                    {isAr ? 'عرض الكل ←' : 'View All →'}
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-bold text-[#0F3D36] text-base mb-5">
              {isAr ? 'تواصل معنا' : 'Contact Us'}
            </h4>
            <ul className="space-y-4">
              {contact?.phone && (
                <li className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#0F3D36]/10 text-[#0F3D36] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Phone size={14} />
                  </div>
                  <a href={`tel:${contact.phone}`} className="text-[#6B7280] text-sm hover:text-[#0F3D36] transition-colors" dir="ltr">
                    {contact.phone}
                  </a>
                </li>
              )}
              {contact?.email && (
                <li className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#0F3D36]/10 text-[#0F3D36] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Mail size={14} />
                  </div>
                  <a href={`mailto:${contact.email}`} className="text-[#6B7280] text-sm hover:text-[#0F3D36] transition-colors break-all">
                    {contact.email}
                  </a>
                </li>
              )}
              {(isAr ? contact?.addressAr : contact?.addressEn) && (
                <li className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#0F3D36]/10 text-[#0F3D36] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MapPin size={14} />
                  </div>
                  <span className="text-[#6B7280] text-sm">
                    {isAr ? contact?.addressAr : contact?.addressEn}
                  </span>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-[#E5E7EB]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-[#6B7280]">
          <p>{isAr ? footer?.copyrightAr : footer?.copyrightEn}</p>

          {/* Payment Methods */}
          <div className="flex items-center justify-center gap-3 bg-gray-50/50 px-4 py-1.5 rounded-full border border-gray-100">
            <FaCcVisa className="text-[#1434CB] text-xl opacity-75 hover:opacity-100 transition-opacity" />
            <FaCcMastercard className="text-xl opacity-75 hover:opacity-100 transition-opacity" />
            <FaCcPaypal className="text-[#003087] text-xl opacity-75 hover:opacity-100 transition-opacity" />
            <FaCcAmex className="text-[#006FCF] text-xl opacity-75 hover:opacity-100 transition-opacity" />
          </div>

          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-[#0F3D36] transition-colors">
              {isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}
            </Link>
            <Link to="/terms" className="hover:text-[#0F3D36] transition-colors">
              {isAr ? 'الشروط والأحكام' : 'Terms & Conditions'}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
