import { useState } from 'react';
import { useSearch } from 'wouter';
import { motion } from 'framer-motion';
import {
  BrainCircuit, Users, Eye, TrendingUp, Activity, Video, Library,
  Clock, Zap, Star, ChevronDown, AlertCircle, BarChart3, CalendarDays,
  Sparkles, CheckCircle2, ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  Tooltip as RechartsTooltip, BarChart, Bar, LineChart, Line, Legend,
} from 'recharts';
import Sidebar from '@/components/dashboard/Sidebar';
import TopNav from '@/components/dashboard/TopNav';

// ─── Demo data ────────────────────────────────────────────────────────────────
const PAGES = [
  { id: 'p1', name: 'TechBuzz PH', initials: 'TB', gradient: 'from-blue-500 to-indigo-600' },
  { id: 'p2', name: 'FoodieFinds MNL', initials: 'FF', gradient: 'from-rose-500 to-pink-600' },
  { id: 'p4', name: 'TravelVibe Asia', initials: 'TV', gradient: 'from-amber-500 to-orange-600' },
  { id: 'p5', name: 'BrandBoost PH', initials: 'BB', gradient: 'from-emerald-500 to-teal-600' },
  { id: 'p6', name: 'SocialCorp Daily', initials: 'SC', gradient: 'from-cyan-500 to-blue-600' },
];

const PAGE_DATA: Record<string, {
  followers: number; reach: number; engagement: number; growth: number;
  watchTime: number; remainingContent: number; healthScore: number;
  bestTime: string; bestDays: string[];
  followerChart: { week: string; value: number }[];
  reachChart: { week: string; value: number }[];
  engagementChart: { day: string; rate: number }[];
  weeklyReport: { metric: string; value: string; change: string; positive: boolean }[];
  monthlyReport: { metric: string; value: string; change: string; positive: boolean }[];
  aiRecs: { title: string; body: string; priority: 'high' | 'medium' | 'low' }[];
}> = {
  p1: {
    followers: 45200, reach: 128500, engagement: 3.8, growth: 12.4,
    watchTime: 284600, remainingContent: 47, healthScore: 87,
    bestTime: '10:00 AM – 12:00 PM', bestDays: ['Tue', 'Wed', 'Thu'],
    followerChart: [
      { week: 'Week 1', value: 42100 }, { week: 'Week 2', value: 43200 },
      { week: 'Week 3', value: 44100 }, { week: 'Week 4', value: 45200 },
    ],
    reachChart: [
      { week: 'Week 1', value: 98000 }, { week: 'Week 2', value: 110000 },
      { week: 'Week 3', value: 121000 }, { week: 'Week 4', value: 128500 },
    ],
    engagementChart: [
      { day: 'Mon', rate: 3.2 }, { day: 'Tue', rate: 4.1 }, { day: 'Wed', rate: 4.5 },
      { day: 'Thu', rate: 3.9 }, { day: 'Fri', rate: 3.5 }, { day: 'Sat', rate: 2.8 }, { day: 'Sun', rate: 2.6 },
    ],
    weeklyReport: [
      { metric: 'New Followers', value: '+1,100', change: '+8.2%', positive: true },
      { metric: 'Total Reach', value: '128.5K', change: '+6.2%', positive: true },
      { metric: 'Posts Published', value: '21', change: '+3 vs prev', positive: true },
      { metric: 'Failed Posts', value: '1', change: '-2 vs prev', positive: true },
      { metric: 'Avg Engagement', value: '3.8%', change: '+0.4%', positive: true },
      { metric: 'Watch Time (hrs)', value: '284.6K', change: '+11%', positive: true },
    ],
    monthlyReport: [
      { metric: 'New Followers', value: '+4,800', change: '+11.9%', positive: true },
      { metric: 'Total Reach', value: '482K', change: '+18.2%', positive: true },
      { metric: 'Posts Published', value: '84', change: '+12 vs prev', positive: true },
      { metric: 'Failed Posts', value: '3', change: '-5 vs prev', positive: true },
      { metric: 'Avg Engagement', value: '3.6%', change: '+0.6%', positive: true },
      { metric: 'Watch Time (hrs)', value: '1.1M', change: '+22%', positive: true },
    ],
    aiRecs: [
      { title: 'Post between 10–12 AM on weekdays', body: 'Your audience is 42% more active during late morning on weekdays. Shift 6 upcoming posts to this window for better reach.', priority: 'high' },
      { title: 'Upload 3 more Reels this week', body: 'Pages with 5+ Reels/week see 28% higher follower growth. You currently have 2 scheduled.', priority: 'high' },
      { title: 'Add captions to all video content', body: '85% of your audience watches without sound. Captions increase watch time by an average of 40%.', priority: 'medium' },
      { title: 'Reduce duplicate image uploads', body: 'We detected 2 duplicate files in your library. Remove them to keep your content queue healthy.', priority: 'low' },
    ],
  },
  p4: {
    followers: 72400, reach: 215000, engagement: 6.7, growth: 18.9,
    watchTime: 540000, remainingContent: 85, healthScore: 94,
    bestTime: '8:00 AM – 10:00 AM', bestDays: ['Mon', 'Fri', 'Sat'],
    followerChart: [
      { week: 'Week 1', value: 66000 }, { week: 'Week 2', value: 68500 },
      { week: 'Week 3', value: 71000 }, { week: 'Week 4', value: 72400 },
    ],
    reachChart: [
      { week: 'Week 1', value: 180000 }, { week: 'Week 2', value: 196000 },
      { week: 'Week 3', value: 208000 }, { week: 'Week 4', value: 215000 },
    ],
    engagementChart: [
      { day: 'Mon', rate: 7.1 }, { day: 'Tue', rate: 6.4 }, { day: 'Wed', rate: 6.2 },
      { day: 'Thu', rate: 6.8 }, { day: 'Fri', rate: 7.4 }, { day: 'Sat', rate: 8.1 }, { day: 'Sun', rate: 5.9 },
    ],
    weeklyReport: [
      { metric: 'New Followers', value: '+2,800', change: '+4%', positive: true },
      { metric: 'Total Reach', value: '215K', change: '+3.4%', positive: true },
      { metric: 'Posts Published', value: '30', change: '+5 vs prev', positive: true },
      { metric: 'Failed Posts', value: '0', change: 'Same', positive: true },
      { metric: 'Avg Engagement', value: '6.7%', change: '+0.3%', positive: true },
      { metric: 'Watch Time (hrs)', value: '540K', change: '+9%', positive: true },
    ],
    monthlyReport: [
      { metric: 'New Followers', value: '+10,200', change: '+16.4%', positive: true },
      { metric: 'Total Reach', value: '810K', change: '+21%', positive: true },
      { metric: 'Posts Published', value: '120', change: '+20 vs prev', positive: true },
      { metric: 'Failed Posts', value: '0', change: 'None', positive: true },
      { metric: 'Avg Engagement', value: '6.5%', change: '+1.1%', positive: true },
      { metric: 'Watch Time (hrs)', value: '2.1M', change: '+31%', positive: true },
    ],
    aiRecs: [
      { title: 'Excellent momentum — maintain daily posts', body: 'TravelVibe Asia is growing 19% faster than similar pages. Keep posting at 3+ per day to sustain momentum.', priority: 'high' },
      { title: 'Saturday is your peak day — prioritize Reels', body: 'Saturday reach is 18% above average for your page. Schedule your best content then.', priority: 'high' },
      { title: 'Engage with comments within 1 hour', body: 'Pages that reply within 60 min see 22% higher repeat engagement. You currently average 3.4 hours.', priority: 'medium' },
    ],
  },
};

// Fallback data for pages without specific data
const DEFAULT_DATA = PAGE_DATA.p1;

// ─── Health Score ring ────────────────────────────────────────────────────────
const HealthRing = ({ score }: { score: number }) => {
  const r = 52; const circ = 2 * Math.PI * r;
  const fill = circ * (1 - score / 100);
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#f59e0b' : '#ef4444';
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : 'Needs Work';

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-32 h-32">
        <svg width="128" height="128" className="-rotate-90">
          <circle cx="64" cy="64" r={r} stroke="currentColor" strokeWidth="12"
            className="text-foreground/10" fill="none" />
          <circle cx="64" cy="64" r={r} stroke={color} strokeWidth="12"
            fill="none" strokeLinecap="round"
            strokeDasharray={circ} strokeDashoffset={fill}
            style={{ transition: 'stroke-dashoffset 1s ease-in-out' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-foreground">{score}</span>
          <span className="text-xs text-muted-foreground">/ 100</span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold" style={{ color }}>{label}</p>
        <p className="text-xs text-muted-foreground">Page Health Score</p>
      </div>
    </div>
  );
};

// ─── Metric card ──────────────────────────────────────────────────────────────
const MetricCard = ({ icon: Icon, label, value, unit, change, color }: {
  icon: React.ElementType; label: string; value: string | number;
  unit?: string; change: string; color: string;
}) => (
  <div className="glass-card rounded-2xl p-5 flex flex-col gap-3">
    <div className="flex items-center justify-between">
      <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center`}>
        <Icon className="w-4.5 h-4.5 text-white" />
      </div>
      <span className="text-xs font-medium text-emerald-400 flex items-center gap-0.5">
        <ArrowUpRight className="w-3 h-3" /> {change}
      </span>
    </div>
    <div>
      <p className="text-2xl font-bold text-foreground leading-none">
        {typeof value === 'number' ? value.toLocaleString() : value}
        {unit && <span className="text-sm text-muted-foreground ml-1 font-medium">{unit}</span>}
      </p>
      <p className="text-xs text-muted-foreground mt-1">{label}</p>
    </div>
  </div>
);

// ─── AI Recommendation card ───────────────────────────────────────────────────
const priorityStyles = {
  high: 'bg-red-500/10 border-red-500/20 text-red-400',
  medium: 'bg-amber-500/10 border-amber-500/20 text-amber-500',
  low: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
};

const AiRec = ({ rec }: { rec: { title: string; body: string; priority: 'high' | 'medium' | 'low' } }) => (
  <div className="glass-card rounded-xl p-4 space-y-2">
    <div className="flex items-start gap-2">
      <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-sm font-semibold text-foreground">{rec.title}</p>
          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border uppercase tracking-wide ${priorityStyles[rec.priority]}`}>
            {rec.priority}
          </span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{rec.body}</p>
      </div>
    </div>
  </div>
);

// ─── Custom tooltip ───────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name?: string }[]; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background/95 border border-border rounded-xl px-3 py-2 shadow-xl backdrop-blur-sm">
        <p className="text-xs text-muted-foreground mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="text-sm font-bold text-foreground">{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</p>
        ))}
      </div>
    );
  }
  return null;
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function PageIntelligencePage() {
  const rawSearch = useSearch();
  const params = new URLSearchParams(rawSearch);
  const pageId = params.get('page') || 'p1';

  const [selectedPage, setSelectedPage] = useState(pageId);
  const [reportTab, setReportTab] = useState<'weekly' | 'monthly'>('weekly');

  const page = PAGES.find((p) => p.id === selectedPage) || PAGES[0];
  const data = PAGE_DATA[selectedPage] || DEFAULT_DATA;

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden relative">
      <div className="absolute inset-0 z-0 pointer-events-none opacity-30 dark:opacity-20">
        <div className="absolute top-0 right-[5%] w-[500px] h-[500px] rounded-full bg-indigo-500/25 blur-[120px]" />
        <div className="absolute bottom-0 left-[10%] w-[400px] h-[400px] rounded-full bg-violet-500/20 blur-[100px]" />
      </div>

      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <TopNav />
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="p-6 md:p-8 max-w-[1400px] mx-auto w-full space-y-8">

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <div className="flex items-end justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <BrainCircuit className="w-6 h-6 text-indigo-400" />
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">Page Intelligence</h1>
                  </div>
                  <p className="text-muted-foreground">AI-powered insights and performance analytics.</p>
                </div>
                {/* Page selector */}
                <div className="relative">
                  <div className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded bg-gradient-to-br ${page.gradient} flex items-center justify-center text-white text-[9px] font-bold pointer-events-none`}>
                    {page.initials}
                  </div>
                  <select
                    value={selectedPage}
                    onChange={(e) => setSelectedPage(e.target.value)}
                    className="appearance-none pl-10 pr-8 py-2.5 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all cursor-pointer"
                    aria-label="Select page"
                  >
                    {PAGES.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                </div>
              </div>
            </motion.div>

            {/* Health + key metrics */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
              className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6">
              {/* Health score */}
              <div className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center gap-2 min-w-[180px]">
                <HealthRing score={data.healthScore} />
                <div className="w-full pt-4 border-t border-border/50 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Best Time</span>
                    <span className="font-semibold text-foreground text-right">{data.bestTime}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Best Days</span>
                    <span className="font-semibold text-foreground">{data.bestDays.join(', ')}</span>
                  </div>
                </div>
              </div>
              {/* Metric cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <MetricCard icon={Users} label="Followers" value={data.followers} change={`+${data.growth}%`} color="bg-gradient-to-br from-indigo-500 to-indigo-600" />
                <MetricCard icon={Eye} label="28-Day Reach" value={data.reach} change="+6.2%" color="bg-gradient-to-br from-violet-500 to-purple-600" />
                <MetricCard icon={Activity} label="Engagement Rate" value={`${data.engagement}%`} change="+0.4%" color="bg-gradient-to-br from-emerald-500 to-teal-600" />
                <MetricCard icon={TrendingUp} label="Follower Growth" value={`+${data.growth}%`} unit="mo" change="vs last mo" color="bg-gradient-to-br from-rose-500 to-pink-600" />
                <MetricCard icon={Video} label="Watch Time (hrs)" value={Math.round(data.watchTime / 1000) + 'K'} change="+11%" color="bg-gradient-to-br from-blue-500 to-cyan-600" />
                <MetricCard icon={Library} label="Remaining Content" value={data.remainingContent} unit="files" change="queued" color="bg-gradient-to-br from-amber-500 to-orange-600" />
              </div>
            </motion.div>

            {/* Charts */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-5">

              {/* Followers Growth */}
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-4 h-4 text-indigo-400" />
                  <p className="text-sm font-semibold text-foreground">Followers Growth</p>
                </div>
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={data.followerChart} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="week" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v} />
                    <RechartsTooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} fill="url(#fg)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Reach Analytics */}
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Eye className="w-4 h-4 text-violet-400" />
                  <p className="text-sm font-semibold text-foreground">Reach Analytics</p>
                </div>
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={data.reachChart} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <XAxis dataKey="week" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v} />
                    <RechartsTooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Engagement by day */}
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <p className="text-sm font-semibold text-foreground">Engagement by Day</p>
                </div>
                <ResponsiveContainer width="100%" height={160}>
                  <LineChart data={data.engagementChart} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} tickFormatter={(v) => v + '%'} />
                    <RechartsTooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="rate" stroke="#10b981" strokeWidth={2} dot={{ r: 3, fill: '#10b981' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Report + AI Recommendations */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">

              {/* Report */}
              <div className="glass-card rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-indigo-400" />
                    <p className="text-sm font-semibold text-foreground">Performance Report</p>
                  </div>
                  <div className="flex gap-1 p-1 bg-foreground/[0.04] rounded-xl border border-border/50">
                    {(['weekly', 'monthly'] as const).map((t) => (
                      <button key={t} onClick={() => setReportTab(t)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                          reportTab === t ? 'bg-background shadow-sm border border-border/50 text-foreground' : 'text-muted-foreground hover:text-foreground'
                        }`}>
                        {t === 'weekly' ? <CalendarDays className="w-3.5 h-3.5" /> : <BarChart3 className="w-3.5 h-3.5" />}
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(reportTab === 'weekly' ? data.weeklyReport : data.monthlyReport).map((r) => (
                    <div key={r.metric} className="bg-foreground/[0.03] border border-border/40 rounded-xl p-3.5">
                      <p className="text-xs text-muted-foreground mb-1">{r.metric}</p>
                      <p className="text-lg font-bold text-foreground">{r.value}</p>
                      <p className={`text-xs font-medium mt-0.5 flex items-center gap-1 ${r.positive ? 'text-emerald-400' : 'text-red-400'}`}>
                        {r.positive ? <ArrowUpRight className="w-3 h-3" /> : null} {r.change}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Recommendations */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <p className="text-sm font-semibold text-foreground">AI Recommendations</p>
                </div>
                <div className="space-y-3">
                  {data.aiRecs.map((rec, i) => (
                    <AiRec key={i} rec={rec} />
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Demo notice */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
              className="flex items-center gap-2.5 p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/15 text-sm text-muted-foreground">
              <Zap className="w-4 h-4 text-indigo-400 shrink-0 fill-current" />
              <span><span className="font-semibold text-indigo-400">Demo Mode</span> — All metrics and charts use sample data. Real-time Meta API integration coming soon.</span>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  );
}
