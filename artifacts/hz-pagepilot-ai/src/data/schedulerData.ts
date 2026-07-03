/**
 * Smart Scheduler — Normalized Data Layer
 * Phase 2.1 | HZ PagePilot AI
 *
 * Architecture is designed for AI-learning integration in Phase 2.2:
 * - ScheduledPost tracks retryCount, timezone, creator for ML signals
 * - PageSchedule has smartTimeGap params for optimizer tuning
 * - ScheduleTemplate system allows pattern-based learning
 */

// ─── Core Types ────────────────────────────────────────────────────────────────

/** 8 distinct lifecycle states for a scheduled post */
export type ScheduleStatus =
  | 'pending'
  | 'scheduled'
  | 'publishing'
  | 'published'
  | 'failed'
  | 'retry'
  | 'cancelled'
  | 'completed';

/** 5 scheduling modes */
export type SchedulingMode = 'daily' | 'weekly' | 'monthly' | 'custom' | 'recurring';

export type PostType = 'video' | 'image' | 'text';

// ─── Interfaces ────────────────────────────────────────────────────────────────

/**
 * A single scheduled post with all 9 required fields from spec.
 * Each page has its own independent list of ScheduledPost entries.
 */
export interface ScheduledPost {
  id: string;
  pageId: string;
  // Required spec fields ↓
  video: string | null;      // filename or null for non-video types
  caption: string;
  hashtags: string[];
  scheduledDate: string;     // YYYY-MM-DD
  scheduledTime: string;     // HH:MM (24-hour)
  timezone: string;          // IANA timezone string
  status: ScheduleStatus;
  creator: string;
  retryCount: number;
  // UI/display helpers ↓
  type: PostType;
  title: string;             // short display label
  smartGapOffset: number;    // minutes offset from base time (smart time gap)
}

/**
 * Independent per-page schedule configuration.
 * Supports hundreds of pages with zero shared state between schedules.
 */
export interface PageSchedule {
  pageId: string;
  pageName: string;
  pageInitials: string;
  pageColor: string;         // Tailwind gradient classes
  pageDotColor: string;      // Tailwind bg class for calendar dot
  mode: SchedulingMode;
  active: boolean;
  paused: boolean;
  startDate: string;         // YYYY-MM-DD
  endDate: string;           // YYYY-MM-DD
  dailyPostsPerPage: number;
  postingTimes: string[];    // HH:MM entries
  timezone: string;
  // Smart Time Gap: prevents all pages posting at identical timestamps
  smartTimeGap: boolean;
  minGapMinutes: number;     // e.g. 5
  maxGapMinutes: number;     // e.g. 15
  retryFailed: boolean;
  posts: ScheduledPost[];
}

/** Reusable schedule template — shareable across pages */
export interface ScheduleTemplate {
  id: string;
  name: string;
  description: string;
  timezone: string;
  times: string[];           // HH:MM list
  mode: SchedulingMode;
  postsPerDay: number;
  smartTimeGap: boolean;
  minGapMinutes: number;
  maxGapMinutes: number;
  isCustom: boolean;         // user-created vs built-in
  icon: string;              // emoji for display
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const STATUS_META: Record<ScheduleStatus, { label: string; color: string; bg: string; border: string }> = {
  pending:    { label: 'Pending',    color: 'text-amber-400',   bg: 'bg-amber-400/10',   border: 'border-amber-400/25' },
  scheduled:  { label: 'Scheduled', color: 'text-indigo-400',  bg: 'bg-indigo-400/10',  border: 'border-indigo-400/25' },
  publishing: { label: 'Publishing',color: 'text-blue-400',    bg: 'bg-blue-400/10',    border: 'border-blue-400/25' },
  published:  { label: 'Published', color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/25' },
  failed:     { label: 'Failed',    color: 'text-red-400',     bg: 'bg-red-400/10',     border: 'border-red-400/25' },
  retry:      { label: 'Retry',     color: 'text-orange-400',  bg: 'bg-orange-400/10',  border: 'border-orange-400/25' },
  cancelled:  { label: 'Cancelled', color: 'text-gray-400',    bg: 'bg-gray-400/10',    border: 'border-gray-400/25' },
  completed:  { label: 'Completed', color: 'text-teal-400',    bg: 'bg-teal-400/10',    border: 'border-teal-400/25' },
};

export const MODE_LABELS: Record<SchedulingMode, string> = {
  daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly',
  custom: 'Custom Date', recurring: 'Recurring',
};

export const TIMEZONES = [
  'Asia/Manila', 'Asia/Singapore', 'Asia/Tokyo', 'Asia/Jakarta',
  'US/Eastern', 'US/Central', 'US/Pacific',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin',
  'Australia/Sydney', 'UTC',
];

// ─── Built-in Schedule Templates ──────────────────────────────────────────────

export const SCHEDULE_TEMPLATES: ScheduleTemplate[] = [
  {
    id: 'tpl-usa-morning',
    name: 'USA Morning',
    description: 'Peak US East Coast morning commute window',
    timezone: 'US/Eastern',
    times: ['07:00', '08:30', '09:00'],
    mode: 'daily',
    postsPerDay: 3,
    smartTimeGap: true,
    minGapMinutes: 5,
    maxGapMinutes: 12,
    isCustom: false,
    icon: '🌅',
  },
  {
    id: 'tpl-usa-evening',
    name: 'USA Evening',
    description: 'Prime US evening engagement hours',
    timezone: 'US/Eastern',
    times: ['18:00', '19:30', '21:00'],
    mode: 'daily',
    postsPerDay: 3,
    smartTimeGap: true,
    minGapMinutes: 8,
    maxGapMinutes: 15,
    isCustom: false,
    icon: '🌆',
  },
  {
    id: 'tpl-uk-prime',
    name: 'UK Prime Time',
    description: 'UK lunch + evening peak engagement',
    timezone: 'Europe/London',
    times: ['12:00', '17:30', '20:00'],
    mode: 'daily',
    postsPerDay: 3,
    smartTimeGap: true,
    minGapMinutes: 6,
    maxGapMinutes: 14,
    isCustom: false,
    icon: '🇬🇧',
  },
  {
    id: 'tpl-europe-peak',
    name: 'Europe Peak Hours',
    description: 'CET morning and afternoon peak windows',
    timezone: 'Europe/Paris',
    times: ['09:00', '13:00', '19:00'],
    mode: 'daily',
    postsPerDay: 3,
    smartTimeGap: true,
    minGapMinutes: 7,
    maxGapMinutes: 13,
    isCustom: false,
    icon: '🇪🇺',
  },
  {
    id: 'tpl-weekend',
    name: 'Weekend Schedule',
    description: 'Optimized for Sat–Sun leisure browsing',
    timezone: 'US/Eastern',
    times: ['10:00', '14:00', '20:00'],
    mode: 'weekly',
    postsPerDay: 3,
    smartTimeGap: true,
    minGapMinutes: 10,
    maxGapMinutes: 20,
    isCustom: false,
    icon: '🎉',
  },
  {
    id: 'tpl-ph-prime',
    name: 'PH Prime Time',
    description: 'Philippine peak hours — custom template',
    timezone: 'Asia/Manila',
    times: ['09:00', '12:00', '20:00'],
    mode: 'daily',
    postsPerDay: 3,
    smartTimeGap: true,
    minGapMinutes: 5,
    maxGapMinutes: 10,
    isCustom: true,
    icon: '🇵🇭',
  },
];

// ─── Demo Post Factory ─────────────────────────────────────────────────────────

const makePost = (
  partial: Omit<ScheduledPost, 'smartGapOffset'>
): ScheduledPost => ({ ...partial, smartGapOffset: Math.floor(Math.random() * 12) });

// ─── Demo Page Schedules (6 pages, independent schedules) ─────────────────────

export const DEMO_PAGE_SCHEDULES: PageSchedule[] = [
  // ── p1: TechBuzz PH ──
  {
    pageId: 'p1', pageName: 'TechBuzz PH', pageInitials: 'TB',
    pageColor: 'from-blue-500 to-indigo-600', pageDotColor: 'bg-indigo-400',
    mode: 'daily', active: true, paused: false,
    startDate: '2026-07-01', endDate: '2026-08-31',
    dailyPostsPerPage: 2, postingTimes: ['09:00', '18:00'],
    timezone: 'Asia/Manila',
    smartTimeGap: true, minGapMinutes: 5, maxGapMinutes: 12, retryFailed: true,
    posts: [
      makePost({ id: 'p1-1', pageId: 'p1', type: 'video', title: 'GPT-5 First Look',
        video: 'gpt5_review.mp4', caption: 'We went hands-on with GPT-5 so you don\'t have to. Here are our top 10 findings!',
        hashtags: ['#AI', '#GPT5', '#TechReview', '#ArtificialIntelligence', '#TechBuzzPH'],
        scheduledDate: '2026-07-01', scheduledTime: '09:00', timezone: 'Asia/Manila',
        status: 'published', creator: 'Alex Morgan', retryCount: 0 }),
      makePost({ id: 'p1-2', pageId: 'p1', type: 'image', title: 'Best Dev Tools 2026',
        video: null, caption: 'Our curated list of must-have developer tools this year 🛠️',
        hashtags: ['#DevTools', '#Programming', '#Tech2026', '#TechBuzzPH'],
        scheduledDate: '2026-07-01', scheduledTime: '18:00', timezone: 'Asia/Manila',
        status: 'completed', creator: 'Alex Morgan', retryCount: 0 }),
      makePost({ id: 'p1-3', pageId: 'p1', type: 'video', title: 'AI Tools Review 2026',
        video: 'ai_tools_2026.mp4', caption: 'From ChatGPT to Gemini — which AI tool actually wins in 2026?',
        hashtags: ['#AI', '#ChatGPT', '#Gemini', '#AIReview', '#TechBuzzPH'],
        scheduledDate: '2026-07-03', scheduledTime: '09:00', timezone: 'Asia/Manila',
        status: 'scheduled', creator: 'Alex Morgan', retryCount: 0 }),
      makePost({ id: 'p1-4', pageId: 'p1', type: 'text', title: 'Meta AI vs ChatGPT Deep Dive',
        video: null, caption: 'Breaking down the real differences between Meta AI and ChatGPT in 2026. Thread 👇',
        hashtags: ['#MetaAI', '#ChatGPT', '#AIComparison', '#TechBuzzPH'],
        scheduledDate: '2026-07-05', scheduledTime: '09:00', timezone: 'Asia/Manila',
        status: 'scheduled', creator: 'Alex Morgan', retryCount: 0 }),
      makePost({ id: 'p1-5', pageId: 'p1', type: 'text', title: 'Dev Tools of 2026',
        video: null, caption: 'The tools every developer needs in their stack right now 💻',
        hashtags: ['#DevTools', '#CodeLife', '#Programming', '#TechBuzzPH'],
        scheduledDate: '2026-07-08', scheduledTime: '18:00', timezone: 'Asia/Manila',
        status: 'pending', creator: 'Alex Morgan', retryCount: 0 }),
      makePost({ id: 'p1-6', pageId: 'p1', type: 'video', title: 'Top 5 AI Shortcuts',
        video: 'ai_shortcuts.mp4', caption: '5 AI shortcuts that will save you hours every week!',
        hashtags: ['#AIShortcuts', '#ProductivityHacks', '#Tech', '#TechBuzzPH'],
        scheduledDate: '2026-07-12', scheduledTime: '09:00', timezone: 'Asia/Manila',
        status: 'pending', creator: 'Alex Morgan', retryCount: 0 }),
    ],
  },

  // ── p2: FoodieFinds MNL ──
  {
    pageId: 'p2', pageName: 'FoodieFinds MNL', pageInitials: 'FF',
    pageColor: 'from-rose-500 to-pink-600', pageDotColor: 'bg-rose-400',
    mode: 'daily', active: true, paused: false,
    startDate: '2026-07-01', endDate: '2026-08-31',
    dailyPostsPerPage: 2, postingTimes: ['12:00', '20:00'],
    timezone: 'Asia/Manila',
    smartTimeGap: true, minGapMinutes: 6, maxGapMinutes: 14, retryFailed: true,
    posts: [
      makePost({ id: 'p2-1', pageId: 'p2', type: 'image', title: 'New Year Food Trends',
        video: null, caption: '2026 food trends you need to try this year! 🍜🔥',
        hashtags: ['#FoodTrends2026', '#ManilaFood', '#FoodieFinds', '#FoodPH'],
        scheduledDate: '2026-07-01', scheduledTime: '12:00', timezone: 'Asia/Manila',
        status: 'published', creator: 'Sarah Chen', retryCount: 0 }),
      makePost({ id: 'p2-2', pageId: 'p2', type: 'image', title: 'Best Ramen Spots 2026',
        video: null, caption: 'Our top-rated ramen spots in Manila ranked! 🍣 Which one is your go-to?',
        hashtags: ['#RamenMNL', '#ManilaEats', '#FoodieFinds', '#RamenLovers'],
        scheduledDate: '2026-07-02', scheduledTime: '12:00', timezone: 'Asia/Manila',
        status: 'scheduled', creator: 'Sarah Chen', retryCount: 0 }),
      makePost({ id: 'p2-3', pageId: 'p2', type: 'video', title: 'Street Food Tour Video',
        video: 'street_food_tour.mp4', caption: 'We toured the best street food stalls in BGC! 🥢🌶️',
        hashtags: ['#StreetFood', '#BGCFood', '#ManilaStreetFood', '#FoodieFinds'],
        scheduledDate: '2026-07-06', scheduledTime: '20:00', timezone: 'Asia/Manila',
        status: 'scheduled', creator: 'Sarah Chen', retryCount: 0 }),
      makePost({ id: 'p2-4', pageId: 'p2', type: 'image', title: 'Dessert Spots Hidden Gems',
        video: null, caption: 'Hidden dessert gems in Manila you didn\'t know existed 🍮✨',
        hashtags: ['#DessertMNL', '#HiddenGems', '#ManilaFood', '#FoodieFinds'],
        scheduledDate: '2026-07-10', scheduledTime: '20:00', timezone: 'Asia/Manila',
        status: 'pending', creator: 'Sarah Chen', retryCount: 0 }),
      makePost({ id: 'p2-5', pageId: 'p2', type: 'video', title: 'Weekend Brunch Guide',
        video: 'brunch_guide.mp4', caption: 'Weekend brunch spots that are actually worth the wait ☕🥞',
        hashtags: ['#BrunchMNL', '#WeekendEats', '#FoodieFinds', '#ManilaFood'],
        scheduledDate: '2026-07-15', scheduledTime: '12:00', timezone: 'Asia/Manila',
        status: 'pending', creator: 'Sarah Chen', retryCount: 0 }),
    ],
  },

  // ── p3: StyleHub (paused) ──
  {
    pageId: 'p3', pageName: 'StyleHub', pageInitials: 'SH',
    pageColor: 'from-purple-500 to-violet-600', pageDotColor: 'bg-violet-400',
    mode: 'weekly', active: true, paused: true,
    startDate: '2026-07-01', endDate: '2026-09-30',
    dailyPostsPerPage: 1, postingTimes: ['14:00'],
    timezone: 'Asia/Manila',
    smartTimeGap: false, minGapMinutes: 0, maxGapMinutes: 0, retryFailed: false,
    posts: [
      makePost({ id: 'p3-1', pageId: 'p3', type: 'image', title: 'Summer Collection Drop',
        video: null, caption: 'Our Summer 2026 collection just dropped! Which look is your favorite? 👗',
        hashtags: ['#StyleHub', '#SummerFashion', '#OOTD', '#Fashion2026'],
        scheduledDate: '2026-07-05', scheduledTime: '14:00', timezone: 'Asia/Manila',
        status: 'cancelled', creator: 'Priya Nair', retryCount: 0 }),
      makePost({ id: 'p3-2', pageId: 'p3', type: 'image', title: 'Street Style Roundup',
        video: null, caption: 'Street style roundup from this week\'s top looks 📸',
        hashtags: ['#StreetStyle', '#StyleHub', '#FashionPH', '#OOTD'],
        scheduledDate: '2026-07-12', scheduledTime: '14:00', timezone: 'Asia/Manila',
        status: 'pending', creator: 'Priya Nair', retryCount: 0 }),
    ],
  },

  // ── p4: TravelVibe Asia ──
  {
    pageId: 'p4', pageName: 'TravelVibe Asia', pageInitials: 'TV',
    pageColor: 'from-amber-500 to-orange-600', pageDotColor: 'bg-amber-400',
    mode: 'daily', active: true, paused: false,
    startDate: '2026-07-01', endDate: '2026-08-31',
    dailyPostsPerPage: 3, postingTimes: ['07:00', '13:00', '21:00'],
    timezone: 'Asia/Manila',
    smartTimeGap: true, minGapMinutes: 7, maxGapMinutes: 15, retryFailed: true,
    posts: [
      makePost({ id: 'p4-1', pageId: 'p4', type: 'video', title: 'Philippines 2026 Guide',
        video: 'ph_guide_2026.mp4', caption: 'Complete Philippines travel guide for 2026 — beaches, food, budget tips 🌴',
        hashtags: ['#Philippines', '#TravelPH', '#TravelVibeAsia', '#AsiaTravel'],
        scheduledDate: '2026-07-01', scheduledTime: '07:00', timezone: 'Asia/Manila',
        status: 'failed', creator: 'Daniel Park', retryCount: 2 }),
      makePost({ id: 'p4-2', pageId: 'p4', type: 'video', title: 'Bali Hidden Gems Reel',
        video: 'bali_gems.mp4', caption: 'Bali spots the tourists DON\'T know about 🌺🏖️',
        hashtags: ['#Bali', '#BaliHiddenGems', '#TravelVibeAsia', '#AsiaTravel'],
        scheduledDate: '2026-07-02', scheduledTime: '07:00', timezone: 'Asia/Manila',
        status: 'scheduled', creator: 'Daniel Park', retryCount: 0 }),
      makePost({ id: 'p4-3', pageId: 'p4', type: 'image', title: 'Sunrise at Mount Fuji',
        video: null, caption: 'Worth every step of the climb ⛰️🌅 #Japan',
        hashtags: ['#MtFuji', '#Japan', '#TravelVibeAsia', '#SunriseViews'],
        scheduledDate: '2026-07-03', scheduledTime: '07:00', timezone: 'Asia/Manila',
        status: 'scheduled', creator: 'Daniel Park', retryCount: 0 }),
      makePost({ id: 'p4-4', pageId: 'p4', type: 'video', title: 'Vietnam Budget Trip',
        video: 'vietnam_budget.mp4', caption: 'Vietnam on $30/day — is it actually possible? We tried! 🍜',
        hashtags: ['#Vietnam', '#BudgetTravel', '#TravelVibeAsia', '#VietnamTravel'],
        scheduledDate: '2026-07-07', scheduledTime: '13:00', timezone: 'Asia/Manila',
        status: 'scheduled', creator: 'Daniel Park', retryCount: 0 }),
      makePost({ id: 'p4-5', pageId: 'p4', type: 'image', title: 'Thailand Beach Ranking',
        video: null, caption: 'Ranking the top 10 beaches in Thailand from worst to best 🏖️',
        hashtags: ['#Thailand', '#ThailandBeaches', '#TravelVibeAsia', '#IslandLife'],
        scheduledDate: '2026-07-10', scheduledTime: '21:00', timezone: 'Asia/Manila',
        status: 'retry', creator: 'Daniel Park', retryCount: 1 }),
      makePost({ id: 'p4-6', pageId: 'p4', type: 'video', title: 'Singapore in 48 Hours',
        video: 'singapore_48h.mp4', caption: 'Everything you can do in Singapore in just 48 hours ✈️🦁',
        hashtags: ['#Singapore', '#TravelVibeAsia', '#48HoursIn', '#AsiaTravel'],
        scheduledDate: '2026-07-14', scheduledTime: '07:00', timezone: 'Asia/Manila',
        status: 'pending', creator: 'Daniel Park', retryCount: 0 }),
    ],
  },

  // ── p5: BrandBoost PH ──
  {
    pageId: 'p5', pageName: 'BrandBoost PH', pageInitials: 'BB',
    pageColor: 'from-emerald-500 to-teal-600', pageDotColor: 'bg-emerald-400',
    mode: 'weekly', active: true, paused: false,
    startDate: '2026-07-01', endDate: '2026-09-30',
    dailyPostsPerPage: 2, postingTimes: ['08:00', '15:00'],
    timezone: 'Asia/Manila',
    smartTimeGap: true, minGapMinutes: 5, maxGapMinutes: 10, retryFailed: true,
    posts: [
      makePost({ id: 'p5-1', pageId: 'p5', type: 'text', title: 'Growth Hack: 10 Tips',
        video: null, caption: '10 growth hacks that actually work for small businesses in 2026 📈',
        hashtags: ['#GrowthHacking', '#SmallBusiness', '#BrandBoostPH', '#MarketingTips'],
        scheduledDate: '2026-07-03', scheduledTime: '08:00', timezone: 'Asia/Manila',
        status: 'scheduled', creator: 'Priya Nair', retryCount: 0 }),
      makePost({ id: 'p5-2', pageId: 'p5', type: 'video', title: 'Social Media ROI Tips',
        video: 'social_roi.mp4', caption: 'Stop guessing your social media ROI — here\'s how to actually measure it 📊',
        hashtags: ['#SocialMediaROI', '#DigitalMarketing', '#BrandBoostPH', '#MarketingStrategy'],
        scheduledDate: '2026-07-07', scheduledTime: '15:00', timezone: 'Asia/Manila',
        status: 'scheduled', creator: 'Priya Nair', retryCount: 0 }),
      makePost({ id: 'p5-3', pageId: 'p5', type: 'image', title: 'Content Calendar Template',
        video: null, caption: 'Free content calendar template for Q3 2026! Save this post 📅',
        hashtags: ['#ContentCalendar', '#ContentMarketing', '#BrandBoostPH', '#FreeBies'],
        scheduledDate: '2026-07-14', scheduledTime: '08:00', timezone: 'Asia/Manila',
        status: 'pending', creator: 'Priya Nair', retryCount: 0 }),
    ],
  },

  // ── p6: SocialCorp Daily ──
  {
    pageId: 'p6', pageName: 'SocialCorp Daily', pageInitials: 'SC',
    pageColor: 'from-cyan-500 to-blue-600', pageDotColor: 'bg-cyan-400',
    mode: 'daily', active: true, paused: false,
    startDate: '2026-07-01', endDate: '2026-08-31',
    dailyPostsPerPage: 1, postingTimes: ['18:00'],
    timezone: 'Asia/Manila',
    smartTimeGap: true, minGapMinutes: 5, maxGapMinutes: 8, retryFailed: false,
    posts: [
      makePost({ id: 'p6-1', pageId: 'p6', type: 'text', title: 'Wednesday Motivation Post',
        video: null, caption: 'Mid-week reminder: consistency beats perfection. Keep going! 💪',
        hashtags: ['#WednesdayMotivation', '#MindsetMonday', '#SocialCorpDaily', '#Motivation'],
        scheduledDate: '2026-07-02', scheduledTime: '18:00', timezone: 'Asia/Manila',
        status: 'scheduled', creator: 'Marcus Rivera', retryCount: 0 }),
      makePost({ id: 'p6-2', pageId: 'p6', type: 'text', title: 'Weekend Inspiration',
        video: null, caption: 'This weekend, invest in yourself. What\'s your weekend goal?',
        hashtags: ['#WeekendVibes', '#SelfImprovement', '#SocialCorpDaily', '#WeekendGoals'],
        scheduledDate: '2026-07-05', scheduledTime: '18:00', timezone: 'Asia/Manila',
        status: 'scheduled', creator: 'Marcus Rivera', retryCount: 0 }),
      makePost({ id: 'p6-3', pageId: 'p6', type: 'text', title: 'Monday Mindset Post',
        video: null, caption: 'New week, new opportunities. What\'s your #1 goal this week?',
        hashtags: ['#MondayMindset', '#NewWeek', '#SocialCorpDaily', '#Goals'],
        scheduledDate: '2026-07-08', scheduledTime: '18:00', timezone: 'Asia/Manila',
        status: 'publishing', creator: 'Marcus Rivera', retryCount: 0 }),
      makePost({ id: 'p6-4', pageId: 'p6', type: 'text', title: 'Thursday Hustle Check',
        video: null, caption: 'Thursday check-in: Are you on track with your weekly goals? 📋',
        hashtags: ['#ThursdayThoughts', '#WeeklyGoals', '#SocialCorpDaily', '#HustleHard'],
        scheduledDate: '2026-07-10', scheduledTime: '18:00', timezone: 'Asia/Manila',
        status: 'pending', creator: 'Marcus Rivera', retryCount: 0 }),
    ],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Flatten all posts from all schedules into a single sorted array */
export const getAllPosts = (): ScheduledPost[] =>
  DEMO_PAGE_SCHEDULES.flatMap((s) => s.posts).sort((a, b) =>
    `${a.scheduledDate}${a.scheduledTime}`.localeCompare(`${b.scheduledDate}${b.scheduledTime}`)
  );

/** Get all posts for a specific date (YYYY-MM-DD) */
export const getPostsByDate = (date: string): ScheduledPost[] =>
  getAllPosts().filter((p) => p.scheduledDate === date);

/**
 * Build a calendar map keyed by full ISO date (YYYY-MM-DD).
 * Using full dates prevents day-number collisions between different months
 * (e.g. July 10 and August 10 both map to day 10 under the old number scheme).
 */
export const buildCalendarMap = (): Record<string, { pageId: string; status: ScheduleStatus; pageDotColor: string }[]> => {
  const map: Record<string, { pageId: string; status: ScheduleStatus; pageDotColor: string }[]> = {};
  const colorMap: Record<string, string> = {};
  DEMO_PAGE_SCHEDULES.forEach((s) => { colorMap[s.pageId] = s.pageDotColor; });

  getAllPosts().forEach((p) => {
    const key = p.scheduledDate; // YYYY-MM-DD — unique per calendar cell
    if (!map[key]) map[key] = [];
    map[key].push({ pageId: p.pageId, status: p.status, pageDotColor: colorMap[p.pageId] ?? 'bg-gray-400' });
  });
  return map;
};

/** Count posts by status across all schedules */
export const getStatusCounts = () => {
  const all = getAllPosts();
  return {
    total: all.length,
    pending:   all.filter((p) => p.status === 'pending').length,
    scheduled: all.filter((p) => p.status === 'scheduled').length,
    publishing:all.filter((p) => p.status === 'publishing').length,
    published: all.filter((p) => p.status === 'published').length,
    failed:    all.filter((p) => p.status === 'failed').length,
    retry:     all.filter((p) => p.status === 'retry').length,
    cancelled: all.filter((p) => p.status === 'cancelled').length,
    completed: all.filter((p) => p.status === 'completed').length,
  };
};

/** Get the PageSchedule config for a given pageId */
export const getPageSchedule = (pageId: string): PageSchedule | undefined =>
  DEMO_PAGE_SCHEDULES.find((s) => s.pageId === pageId);

/** Format HH:MM (24h) → 12-hour display string */
export const formatTime12h = (time: string): string => {
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
};

/** Apply smart time gap — returns offset time string for a page index */
export const applySmartGap = (baseTime: string, pageIndex: number, minGap: number, maxGap: number): string => {
  const [h, m] = baseTime.split(':').map(Number);
  const gapPerPage = minGap + Math.floor((maxGap - minGap) * 0.6);
  const totalMinutes = h * 60 + m + pageIndex * gapPerPage;
  const newH = Math.floor(totalMinutes / 60) % 24;
  const newM = totalMinutes % 60;
  return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
};

/**
 * Validate a new schedule entry.
 * Returns null if valid, or an error message string.
 */
export const validateScheduleEntry = (params: {
  pageId: string;
  date: string;
  time: string;
  existingPosts: ScheduledPost[];
}): string | null => {
  const { pageId, date, time, existingPosts } = params;
  if (!date) return 'Scheduled date is required.';
  if (!time) return 'Scheduled time is required.';
  const today = new Date().toISOString().slice(0, 10);
  if (date < today) return 'Cannot schedule posts in the past.';
  const duplicate = existingPosts.find(
    (p) => p.pageId === pageId && p.scheduledDate === date && p.scheduledTime === time
  );
  if (duplicate) return `Duplicate: a post is already scheduled for this page at ${formatTime12h(time)} on ${date}.`;
  return null;
};
