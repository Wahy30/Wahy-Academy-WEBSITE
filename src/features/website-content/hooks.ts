import { useQuery } from '@tanstack/react-query';
import {
  getNavbar,
  getHero,
  getAbout,
  getStatistics,
  getStatisticsHeader,
  getHomeSectionHeaders,
  getCTA,
  getFooter,
  getContactInfo,
  getFeatures,
} from './services';
import { getFeaturedCourses } from '../courses/services';
import { getFeaturedTeachers } from '../teachers/services';

export const QUERY_KEYS = {
  NAVBAR: ['navbar'],
  HERO: ['hero'],
  FEATURES: ['features'],
  ABOUT: ['about'],
  STATISTICS: ['statistics'],
  STATISTICS_HEADER: ['statisticsHeader'],
  HOME_SECTIONS: ['homeSections'],
  CTA: ['cta'],
  FOOTER: ['footer'],
  CONTACT_INFO: ['contactInfo'],
  FEATURED_COURSES: ['featuredCourses'],
  FEATURED_TEACHERS: ['featuredTeachers'],
} as const;

export const useNavbar = () =>
  useQuery({ queryKey: QUERY_KEYS.NAVBAR, queryFn: getNavbar, staleTime: 1000 * 60 * 5 });

export const useHero = () =>
  useQuery({ queryKey: QUERY_KEYS.HERO, queryFn: getHero, staleTime: 1000 * 60 * 5 });

export const useFeatures = () =>
  useQuery({ queryKey: QUERY_KEYS.FEATURES, queryFn: getFeatures, staleTime: 1000 * 60 * 5 });

export const useAbout = () =>
  useQuery({ queryKey: QUERY_KEYS.ABOUT, queryFn: getAbout, staleTime: 1000 * 60 * 5 });

export const useStatistics = () =>
  useQuery({ queryKey: QUERY_KEYS.STATISTICS, queryFn: getStatistics, staleTime: 1000 * 60 * 5 });

export const useStatisticsHeader = () =>
  useQuery({ queryKey: QUERY_KEYS.STATISTICS_HEADER, queryFn: getStatisticsHeader, staleTime: 1000 * 60 * 5 });

export const useHomeSectionHeaders = () =>
  useQuery({ queryKey: QUERY_KEYS.HOME_SECTIONS, queryFn: getHomeSectionHeaders, staleTime: 1000 * 60 * 5 });

export const useCTA = () =>
  useQuery({ queryKey: QUERY_KEYS.CTA, queryFn: getCTA, staleTime: 1000 * 60 * 5 });

export const useFooter = () =>
  useQuery({ queryKey: QUERY_KEYS.FOOTER, queryFn: getFooter, staleTime: 1000 * 60 * 5 });

export const useContactInfo = () =>
  useQuery({ queryKey: QUERY_KEYS.CONTACT_INFO, queryFn: getContactInfo, staleTime: 1000 * 60 * 5 });

export const useFeaturedCourses = () =>
  useQuery({ queryKey: QUERY_KEYS.FEATURED_COURSES, queryFn: getFeaturedCourses, staleTime: 1000 * 60 * 5 });

export const useFeaturedTeachers = () =>
  useQuery({ queryKey: QUERY_KEYS.FEATURED_TEACHERS, queryFn: getFeaturedTeachers, staleTime: 1000 * 60 * 5 });
