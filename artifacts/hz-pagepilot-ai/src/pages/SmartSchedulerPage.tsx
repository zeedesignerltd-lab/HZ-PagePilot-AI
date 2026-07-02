import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays, List, ChevronLeft, ChevronRight, Shuffle, AlignJustify,
  RotateCcw, Calendar, Clock, Play, Zap, AlertCircle, CheckCircle2, XCircle,
  Plus,
} from 'lucide-react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopNav from '@/components/dashboard/TopNav';

// ─── Types ────────────────────────────────────────────────────────────────────
type PostStatus = 'scheduled' | 'published' | 'failed';
type QueuePost = {
  id: string; pageId: string; pageName: string; pageColor: string;
  date: string; time: string; type: 'video' | 'image' | 'text';
  title: string; status: PostStatus;
};

// ─── Demo data ────────────────────────────────────────────────────────────────
const PAGE_COLORS: Record<string, string> = {
  p1: 'from-blue-500 to-indigo-600',
  p2: 'from-rose-500 to-pink-600',
  p4: 'from-amber-500 to-orange-600',
  p5: 'from-emerald-500 to-teal-600',
  p6: 'from-cyan-500 to-blue-600',
};
const PAGE_INITIALS: Record<string, string> = {
  p1: 'TB', p2: 'FF', p4: 'TV', p5: 'BB', p6: 'SC',
};
const PAGE_NAMES: Record<string, string> = {
  p1: 'TechBuzz PH', p2: 'FoodieFinds MNL', p4: 'TravelVibe Asia',
  p5: 'BrandBoost PH', p6: 'SocialCorp Daily',
};

// Posts for July 2026
const QUEUE_POSTS: QueuePost[] = [
  { id: 'q1', pageId: 'p4', pageName: 'TravelVibe Asia', pageColor: PAGE_COLORS.p4, date: '2026-07-02', time: '09:00 AM', type: 'video', title: 'Bali Hidden Gems Reel', status: 'scheduled' },
  { id: 'q2', pageId: 'p2', pageName: 'FoodieFinds MNL', pageColor: PAGE_COLORS.p2, date: '2026-07-02', time: '02:00 PM', type: 'image', title: 'Best Ramen Spots 2026', status: 'scheduled' },
  { id: 'q3', pageId: 'p6', pageName: 'SocialCorp Daily', pageColor: PAGE_COLORS.p6, date: '2026-07-02', time: '06:00 PM', type: 'text', title: 'Wednesday Motivation Post', status: 'scheduled' },
  { id: 'q4', pageId: 'p1', pageName: 'TechBuzz PH', pageColor: PAGE_COLORS.p1, date: '2026-07-03', time: '10:00 AM', type: 'video', title: 'AI Tools Review 2026', status: 'scheduled' },
  { id: 'q5', pageId: 'p4', pageName: 'TravelVibe Asia', pageColor: PAGE_COLORS.p4, date: '2026-07-03', time: '09:00 AM', type: 'image', title: 'Sunrise at Mount Fuji', status: 'scheduled' },
  { id: 'q6', pageId: 'p5', pageName: 'BrandBoost PH', pageColor: PAGE_COLORS.p5, date: '2026-07-03', time: '03:00 PM', type: 'text', title: 'Growth Hack: 10 Tips', status: 'scheduled' },
  { id: 'q7', pageId: 'p1', pageName: 'TechBuzz PH', pageColor: PAGE_COLORS.p1, date: '2026-07-01', time: '10:00 AM', type: 'video', title: 'GPT-5 First Look', status: 'published' },
  { id: 'q8', pageId: 'p2', pageName: 'FoodieFinds MNL', pageColor: PAGE_COLORS.p2, date: '2026-07-01', time: '12:00 PM', type: 'image', title: 'New Year Food Trends', status: 'published' },
  { id: 'q9', pageId: 'p4', pageName: 'TravelVibe Asia', pageColor: PAGE_COLORS.p4, date: '2026-07-01', time: '09:00 AM', type: 'video', title: 'Philippines 2026 Guide', status: 'failed' },
  { id: 'q10', pageId: 'p1', pageName: 'TechBuzz PH', pageColor: PAGE_COLORS.p1, date: '2026-07-05', time: '10:00 AM', type: 'video', title: 'Meta AI vs ChatGPT', status: 'scheduled' },
  { id: 'q11', pageId: 'p2', pageName: 'FoodieFinds MNL', pageColor: PAGE_COLORS.p2, date: '2026-07-06', time: '01:00 PM', type: 'image', title: 'Street Food Tour Video', status: 'scheduled' },
  { id: 'q12', pageId: 'p6', pageName: 'SocialCorp Daily', pageColor: PAGE_COLORS.p6, date: '2026-07-05', time: '06:00 PM', type: 'text', title: 'Weekend Inspiration', status: 'scheduled' },
  { id: 'q13', pageId: 'p4', pageName: 'TravelVibe Asia', pageColor: PAGE_COLORS.p4, date: '2026-07-07', time: '09:00 AM', type: 'video', title: 'Vietnam Budget Trip', status: 'scheduled' },
  { id: 'q14', pageId: 'p5', pageName: 'BrandBoost PH', pageColor: PAGE_COLORS.p5, date: '2026-07-07', time: '03:00 PM', type: 'video', title: 'Social Media ROI Tips', status: 'scheduled' },
  { id: 'q15', pageId: 'p1', pageName: 'TechBuzz PH', pageColor: PAGE_COLORS.p1, date: '2026-07-08', time: '10:00 AM', type: 'text', title: 'Dev Tools of 2026', status: 'scheduled' },
];

// Build calendar post map: day → page IDs
const buildCalendarMap = () => {
  const map: Record<number, { pageId: string; status: PostStatus }[]> = {};
  QUEUE_POSTS.forEach((p) => {
    const day = parseInt(p.date.split('-')[2], 10);
    if (!map[day]) map[day] = [];
    map[day].push({ pageId: p.pageId, status: p.status });
  });
  // Add more spread posts for visual density
  const spread: [number, string, PostStatus][] = [
    [4, 'p4', 'scheduled'], [4, 'p2', 'scheduled'],
    [5, 'p1', 'scheduled'], [5, 'p4', 'scheduled'], [5, 'p6', 'scheduled'],
    [6, 'p2', 'scheduled'], [6, 'p4', 'scheduled'],
    [7, 'p1', 'scheduled'], [7, 'p4', 'scheduled'], [7, 'p5', 'scheduled'],
    [8, 'p1', 'scheduled'], [8, 'p4', 'scheduled'], [8, 'p6', 'scheduled'],
    [9, 'p4', 'scheduled'], [9, 'p2', 'scheduled'],
    [10, 'p1', 'scheduled'], [10, 'p4', 'scheduled'], [10, 'p5', 'scheduled'],
    [11, 'p4', 'scheduled'], [12, 'p2', 'scheduled'], [12, 'p4', 'scheduled'],
    [13, 'p4', 'scheduled'], [13, 'p6', 'scheduled'],
    [14, 'p1', 'scheduled'], [14, 'p4', 'scheduled'], [14, 'p5', 'scheduled'],
    [15, 'p2', 'scheduled'], [15, 'p4', 'scheduled'],
    [16, 'p4', 'scheduled'], [16, 'p6', 'scheduled'],
    [17, 'p1', 'scheduled'], [17, 'p4', 'scheduled'], [17, 'p5', 'scheduled'],
    [18, 'p2', 'scheduled'], [18, 'p4', 'scheduled'],
    [19, 'p4', 'scheduled'], [19, 'p6', 'scheduled'],
    [20, 'p1', 'scheduled'], [20, 'p2', 'scheduled'], [20, 'p4', 'scheduled'],
  ];
  spread.forEach(([d, pid, st]) => {
    if (!map[d]) map[d] = [];
    map[d].push({ pageId: pid, status: st });
  });
  return map;
};

const calendarMap = buildCalendarMap();

// July 2026: starts on Wednesday (index 3 in Sun–Sat)
const JULY_START_DOW = 3;
const JULY_DAYS = 31;
const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pageGradients: Record<string, string> = {
  p1: 'bg-indigo-400', p2: 'bg-rose-400',
  p4: 'bg-amber-400', p5: 'bg-emerald-400', p6: 'bg-cyan-400',
};

const statusIcon = (s: PostStatus) => {
  if (s === 'published') return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
  if (s === 'failed') return <XCircle className="w-3.5 h-3.5 text-red-400" />;
  return <Clock className="w-3.5 h-3.5 text-indigo-400" />;
};

// ─── Calendar view ────────────────────────────────────────────────────────────
const CalendarView = () => {
  const cells: (number | null)[] = [
    ...Array(JULY_START_DOW).fill(null),
    ...Array.from({ length: JULY_DAYS }, (_, i) => i + 1),
  ];

  return (
    <div className="space-y-3">
      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1">
        {DAYS_OF_WEEK.map((d) => (
          <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-2">{d}</div>
        ))}
      </div>
      {/* Day cells */}
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((day, i) => {
          const posts = day ? (calendarMap[day] || []) : [];
          const isToday = day === 2;
          return (
            <div
              key={i}
              className={`min-h-[70px] rounded-xl p-2 border transition-colors ${
                !day ? 'opacity-0 pointer-events-none' :
                isToday ? 'border-indigo-500/50 bg-indigo-500/10' :
                posts.length > 0 ? 'border-border/60 bg-foreground/[0.03] hover:border-indigo-500/30' :
                'border-border/30 bg-transparent hover:border-border/60'
              }`}
            >
              {day && (
                <>
                  <span className={`text-xs font-semibold ${isToday ? 'text-indigo-400' : 'text-muted-foreground'}`}>
                    {day}
                  </span>
                  <div className="mt-1 flex flex-wrap gap-0.5">
                    {posts.slice(0, 4).map((p, pi) => (
                      <span key={pi} title={PAGE_NAMES[p.pageId]}
                        className={`w-2 h-2 rounded-full ${pageGradients[p.pageId] || 'bg-gray-400'} ${p.status === 'failed' ? 'ring-1 ring-red-400' : ''}`} />
                    ))}
                    {posts.length > 4 && (
                      <span className="text-[9px] text-muted-foreground">+{posts.length - 4}</span>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 pt-2">
        {Object.entries(PAGE_NAMES).map(([pid, name]) => (
          <div key={pid} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${pageGradients[pid]}`} />
            <span className="text-xs text-muted-foreground">{name}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-gray-400 ring-1 ring-red-400" />
          <span className="text-xs text-muted-foreground">Failed</span>
        </div>
      </div>
    </div>
  );
};

// ─── Queue view ───────────────────────────────────────────────────────────────
const QueueView = () => {
  const sorted = [...QUEUE_POSTS].sort((a, b) => {
    const da = new Date(`${a.date} ${a.time}`);
    const db = new Date(`${b.date} ${b.time}`);
    return da.getTime() - db.getTime();
  });

  const groups: Record<string, QueuePost[]> = {};
  sorted.forEach((p) => {
    if (!groups[p.date]) groups[p.date] = [];
    groups[p.date].push(p);
  });

  const formatDate = (d: string) => {
    const date = new Date(d + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  const typeColors: Record<string, string> = {
    video: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20',
    image: 'bg-violet-500/15 text-violet-400 border-violet-500/20',
    text: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  };

  return (
    <div className="space-y-6">
      {Object.entries(groups).sort(([a], [b]) => a.localeCompare(b)).map(([date, posts]) => (
        <div key={date}>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-3">
            {formatDate(date)}
          </p>
          <div className="space-y-2">
            {posts.map((p) => (
              <div key={p.id}
                className="flex items-center gap-4 glass-card rounded-xl px-4 py-3 hover:border-indigo-500/20 transition-colors group">
                {/* Page avatar */}
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${p.pageColor} flex items-center justify-center text-white text-[10px] font-bold shrink-0`}>
                  {PAGE_INITIALS[p.pageId]}
                </div>
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{p.title}</p>
                  <p className="text-xs text-muted-foreground">{p.pageName}</p>
                </div>
                {/* Time */}
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
                  <Clock className="w-3.5 h-3.5" /> {p.time}
                </div>
                {/* Type badge */}
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize hidden sm:inline ${typeColors[p.type]}`}>
                  {p.type}
                </span>
                {/* Status */}
                <div className="shrink-0">{statusIcon(p.status)}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── Config panel ─────────────────────────────────────────────────────────────
const ConfigPanel = ({
  mode, setMode, retryFailed, setRetryFailed
}: {
  mode: 'sequential' | 'random';
  setMode: (m: 'sequential' | 'random') => void;
  retryFailed: boolean;
  setRetryFailed: (v: boolean) => void;
}) => (
  <div className="glass-card rounded-2xl p-5 space-y-5 h-fit">
    <h3 className="text-sm font-semibold text-foreground">Schedule Settings</h3>

    <div className="space-y-3">
      <div>
        <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Start Date</label>
        <input type="date" defaultValue="2026-07-02"
          className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
      </div>
      <div>
        <label className="text-xs text-muted-foreground font-medium mb-1.5 block">End Date</label>
        <input type="date" defaultValue="2026-08-31"
          className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
      </div>
      <div>
        <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Daily Posts per Page</label>
        <input type="number" defaultValue={3} min={1} max={20}
          className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
      </div>
      <div>
        <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Posting Times</label>
        <div className="space-y-2">
          {['09:00 AM', '01:00 PM', '06:00 PM'].map((t, i) => (
            <div key={i} className="flex items-center gap-2">
              <input type="time" defaultValue={t.replace(' AM', '').replace(' PM', '')}
                className="flex-1 px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
              {i > 0 && (
                <button className="p-2 text-muted-foreground hover:text-red-400 transition-colors">
                  <XCircle className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
          <button className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium">
            <Plus className="w-3.5 h-3.5" /> Add time slot
          </button>
        </div>
      </div>
    </div>

    <div className="space-y-3 pt-1 border-t border-border/50">
      <p className="text-xs text-muted-foreground font-medium">Post Order</p>
      <div className="grid grid-cols-2 gap-2">
        {(['sequential', 'random'] as const).map((m) => (
          <button key={m} onClick={() => setMode(m)}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all capitalize ${
              mode === m
                ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400'
                : 'bg-foreground/[0.04] border-border/50 text-muted-foreground hover:text-foreground'
            }`}>
            {m === 'sequential' ? <AlignJustify className="w-3.5 h-3.5" /> : <Shuffle className="w-3.5 h-3.5" />}
            {m}
          </button>
        ))}
      </div>
    </div>

    <div className="flex items-center justify-between pt-1 border-t border-border/50">
      <div>
        <p className="text-xs font-medium text-foreground">Retry Failed Posts</p>
        <p className="text-[11px] text-muted-foreground">Auto-retry once after 1 hour</p>
      </div>
      <button
        onClick={() => setRetryFailed(!retryFailed)}
        className={`w-10 h-5.5 rounded-full transition-colors relative ${retryFailed ? 'bg-indigo-500' : 'bg-foreground/20'}`}
        role="switch" aria-checked={retryFailed}
        aria-label="Toggle retry failed posts"
      >
        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${retryFailed ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </button>
    </div>

    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
      <p className="text-[11px] text-emerald-400 font-semibold">Estimated Completion</p>
      <p className="text-sm font-bold text-foreground mt-0.5">September 14, 2026</p>
      <p className="text-[11px] text-muted-foreground mt-0.5">~74 days · 482 posts queued</p>
    </div>

    <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold shadow-lg shadow-primary/20 active:scale-[0.98] transition-all">
      <Play className="w-4 h-4 fill-current" /> Start Scheduler
    </button>
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function SmartSchedulerPage() {
  const [view, setView] = useState<'calendar' | 'queue'>('calendar');
  const [mode, setMode] = useState<'sequential' | 'random'>('sequential');
  const [retryFailed, setRetryFailed] = useState(true);

  const totalScheduled = QUEUE_POSTS.filter((p) => p.status === 'scheduled').length;
  const totalPublished = QUEUE_POSTS.filter((p) => p.status === 'published').length;
  const totalFailed = QUEUE_POSTS.filter((p) => p.status === 'failed').length;

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden relative">
      <div className="absolute inset-0 z-0 pointer-events-none opacity-30 dark:opacity-20">
        <div className="absolute top-0 left-[10%] w-[500px] h-[500px] rounded-full bg-indigo-500/25 blur-[120px]" />
        <div className="absolute bottom-0 right-[5%] w-[400px] h-[400px] rounded-full bg-violet-500/20 blur-[100px]" />
      </div>

      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <TopNav />
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="p-6 md:p-8 max-w-[1400px] mx-auto w-full space-y-6">

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <div className="flex items-end justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <CalendarDays className="w-6 h-6 text-indigo-400" />
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">Smart Scheduler</h1>
                  </div>
                  <p className="text-muted-foreground">Automate hundreds of posts across all your pages.</p>
                </div>
                {/* View tabs */}
                <div className="flex gap-1 p-1 bg-foreground/[0.04] rounded-xl border border-border/50">
                  <button onClick={() => setView('calendar')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${view === 'calendar' ? 'bg-background shadow-sm border border-border/50 text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
                    <Calendar className="w-4 h-4" /> Calendar
                  </button>
                  <button onClick={() => setView('queue')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${view === 'queue' ? 'bg-background shadow-sm border border-border/50 text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
                    <List className="w-4 h-4" /> Queue
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Stats pills */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
              className="flex flex-wrap gap-3">
              {[
                { label: 'Scheduled', value: totalScheduled, icon: Clock, color: 'text-indigo-400' },
                { label: 'Published', value: totalPublished, icon: CheckCircle2, color: 'text-emerald-400' },
                { label: 'Failed', value: totalFailed, icon: XCircle, color: 'text-red-400' },
                { label: 'Total Queue', value: QUEUE_POSTS.length, icon: AlignJustify, color: 'text-violet-400' },
              ].map((s) => (
                <div key={s.label} className="glass-card px-4 py-2.5 rounded-xl flex items-center gap-2.5">
                  <s.icon className={`w-4 h-4 ${s.color} shrink-0`} />
                  <span className="text-xl font-bold text-foreground">{s.value}</span>
                  <span className="text-xs text-muted-foreground">{s.label}</span>
                </div>
              ))}
            </motion.div>

            {/* Main: view + config panel */}
            <div className="flex gap-6 items-start">
              {/* Calendar / Queue */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }}
                className="flex-1 min-w-0 glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between mb-5">
                  <p className="text-base font-semibold text-foreground">
                    {view === 'calendar' ? 'July 2026' : 'Post Queue'}
                  </p>
                  {view === 'calendar' && (
                    <div className="flex gap-1">
                      <button className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground transition-colors">
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground transition-colors">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                {view === 'calendar' ? <CalendarView /> : <QueueView />}
              </motion.div>

              {/* Config panel */}
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
                className="w-72 shrink-0 hidden lg:block">
                <ConfigPanel mode={mode} setMode={setMode} retryFailed={retryFailed} setRetryFailed={setRetryFailed} />
              </motion.div>
            </div>

            {/* Demo notice */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
              className="flex items-center gap-2.5 p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/15 text-sm text-muted-foreground">
              <Zap className="w-4 h-4 text-indigo-400 shrink-0 fill-current" />
              <span><span className="font-semibold text-indigo-400">Demo Mode</span> — Scheduler shows sample data. Real posting via Meta API coming soon.</span>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  );
}
