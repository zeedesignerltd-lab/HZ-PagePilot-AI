import { useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import { motion } from 'framer-motion';
import {
  Globe, Upload, Library, CalendarClock, BarChart3, BrainCircuit,
  PauseCircle, PlayCircle, Search, ChevronLeft, Users,
  Heart, Eye, TrendingUp, Video, ImageIcon, Clock,
  CheckCircle2, XCircle, CalendarCheck, AlertCircle,
} from 'lucide-react';
import { FaFacebook } from 'react-icons/fa';
import Sidebar from '@/components/dashboard/Sidebar';
import TopNav from '@/components/dashboard/TopNav';

// ─── Demo data ───────────────────────────────────────────────────────────────
const DEMO_PAGES = [
  {
    id: 'p1', accountId: 1, accountName: 'Alex Morgan',
    name: 'TechBuzz PH', pageId: '123456789',
    initials: 'TB', avatarGradient: 'from-blue-500 to-indigo-600',
    followers: 45200, likes: 44800, reach28d: 128500, engagement: 3.8,
    videosUploaded: 124, imagesUploaded: 89, remainingContent: 47,
    scheduledPosts: 18, publishedPosts: 892, failedPosts: 3,
    lastPublished: '2 hours ago', status: 'active' as const,
  },
  {
    id: 'p2', accountId: 1, accountName: 'Alex Morgan',
    name: 'FoodieFinds MNL', pageId: '987654321',
    initials: 'FF', avatarGradient: 'from-rose-500 to-pink-600',
    followers: 32100, likes: 31900, reach28d: 89200, engagement: 5.2,
    videosUploaded: 67, imagesUploaded: 210, remainingContent: 23,
    scheduledPosts: 12, publishedPosts: 634, failedPosts: 1,
    lastPublished: '15 min ago', status: 'active' as const,
  },
  {
    id: 'p3', accountId: 2, accountName: 'Sarah Chen',
    name: 'StyleHub', pageId: '456123789',
    initials: 'SH', avatarGradient: 'from-violet-500 to-purple-600',
    followers: 18700, likes: 18200, reach28d: 52000, engagement: 4.1,
    videosUploaded: 45, imagesUploaded: 155, remainingContent: 0,
    scheduledPosts: 0, publishedPosts: 412, failedPosts: 7,
    lastPublished: '3 days ago', status: 'paused' as const,
  },
  {
    id: 'p4', accountId: 2, accountName: 'Sarah Chen',
    name: 'TravelVibe Asia', pageId: '741852963',
    initials: 'TV', avatarGradient: 'from-amber-500 to-orange-600',
    followers: 72400, likes: 71800, reach28d: 215000, engagement: 6.7,
    videosUploaded: 198, imagesUploaded: 324, remainingContent: 85,
    scheduledPosts: 30, publishedPosts: 1247, failedPosts: 0,
    lastPublished: '1 hour ago', status: 'active' as const,
  },
  {
    id: 'p5', accountId: 4, accountName: 'Priya Nair',
    name: 'BrandBoost PH', pageId: '159753486',
    initials: 'BB', avatarGradient: 'from-emerald-500 to-teal-600',
    followers: 9800, likes: 9500, reach28d: 28100, engagement: 2.9,
    videosUploaded: 22, imagesUploaded: 78, remainingContent: 15,
    scheduledPosts: 8, publishedPosts: 198, failedPosts: 2,
    lastPublished: '6 hours ago', status: 'active' as const,
  },
  {
    id: 'p6', accountId: 5, accountName: 'Daniel Park',
    name: 'SocialCorp Daily', pageId: '369258147',
    initials: 'SC', avatarGradient: 'from-cyan-500 to-blue-600',
    followers: 5200, likes: 5100, reach28d: 14800, engagement: 3.3,
    videosUploaded: 12, imagesUploaded: 45, remainingContent: 8,
    scheduledPosts: 5, publishedPosts: 89, failedPosts: 0,
    lastPublished: '30 min ago', status: 'active' as const,
  },
];

type Page = typeof DEMO_PAGES[0];

const fmt = (n: number) =>
  n >= 1000000 ? (n / 1000000).toFixed(1) + 'M' : n >= 1000 ? (n / 1000).toFixed(1) + 'K' : String(n);

// ─── Sub-components ───────────────────────────────────────────────────────────
const StatusBadge = ({ status }: { status: 'active' | 'paused' }) =>
  status === 'active' ? (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-500 border border-emerald-500/20">
      <CheckCircle2 className="w-3 h-3" /> Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-500 border border-amber-500/20">
      <PauseCircle className="w-3 h-3" /> Paused
    </span>
  );

const Chip = ({ icon: Icon, label, value, color = 'text-muted-foreground' }: {
  icon: React.ElementType; label: string; value: string | number; color?: string;
}) => (
  <div className="flex items-center gap-1.5 bg-foreground/[0.04] rounded-lg px-2.5 py-2">
    <Icon className={`w-3.5 h-3.5 shrink-0 ${color}`} />
    <div>
      <p className="text-[9px] text-muted-foreground uppercase tracking-wider font-medium leading-none mb-0.5">{label}</p>
      <p className="text-xs font-bold text-foreground leading-none">{typeof value === 'number' ? fmt(value) : value}</p>
    </div>
  </div>
);

const ActionBtn = ({ icon: Icon, label, onClick, variant = 'default' }: {
  icon: React.ElementType; label: string; onClick?: () => void;
  variant?: 'default' | 'primary' | 'warning' | 'danger';
}) => {
  const styles = {
    default: 'bg-foreground/[0.05] hover:bg-foreground/10 border-border/50 hover:border-border text-muted-foreground hover:text-foreground',
    primary: 'bg-indigo-500/10 hover:bg-indigo-500/20 border-indigo-500/20 hover:border-indigo-500/40 text-indigo-400 hover:text-indigo-300',
    warning: 'bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/20 hover:border-amber-500/40 text-amber-500 hover:text-amber-400',
    danger: 'bg-red-500/[0.07] hover:bg-red-500/15 border-red-500/10 hover:border-red-500/30 text-red-400/70 hover:text-red-400',
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-all duration-150 active:scale-[0.97] ${styles[variant]}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      {label}
    </button>
  );
};

const PageCard = ({ page, index }: { page: Page; index: number }) => {
  const [, setLocation] = useLocation();
  const [paused, setPaused] = useState(page.status === 'paused');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: 'easeOut' }}
      className="glass-card rounded-2xl p-5 flex flex-col gap-4 hover:border-indigo-500/30 transition-all duration-300 group"
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${page.avatarGradient} flex items-center justify-center text-white text-sm font-bold shadow-md shrink-0`}>
          {page.initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-foreground truncate">{page.name}</p>
              <p className="text-[11px] text-muted-foreground font-mono mt-0.5">ID: {page.pageId}</p>
            </div>
            <StatusBadge status={paused ? 'paused' : 'active'} />
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">{page.accountName}</p>
        </div>
      </div>

      {/* Audience metrics */}
      <div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-2">Audience</p>
        <div className="grid grid-cols-2 gap-1.5">
          <Chip icon={Users} label="Followers" value={page.followers} color="text-indigo-400" />
          <Chip icon={Heart} label="Likes" value={page.likes} color="text-rose-400" />
          <Chip icon={Eye} label="Reach 28d" value={page.reach28d} color="text-violet-400" />
          <Chip icon={TrendingUp} label="Engagement" value={`${page.engagement}%`} color="text-emerald-400" />
        </div>
      </div>

      {/* Content metrics */}
      <div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-2">Content</p>
        <div className="grid grid-cols-3 gap-1.5">
          <Chip icon={Video} label="Videos" value={page.videosUploaded} color="text-blue-400" />
          <Chip icon={ImageIcon} label="Images" value={page.imagesUploaded} color="text-cyan-400" />
          <Chip icon={Library} label="Remaining" value={page.remainingContent} color="text-amber-400" />
        </div>
      </div>

      {/* Posts metrics */}
      <div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-2">Posts</p>
        <div className="grid grid-cols-2 gap-1.5">
          <Chip icon={CalendarCheck} label="Scheduled" value={page.scheduledPosts} color="text-indigo-400" />
          <Chip icon={CheckCircle2} label="Published" value={page.publishedPosts} color="text-emerald-400" />
          <Chip icon={XCircle} label="Failed" value={page.failedPosts} color="text-red-400" />
          <Chip icon={Clock} label="Last Published" value={page.lastPublished} color="text-muted-foreground" />
        </div>
      </div>

      {/* Actions */}
      <div className="pt-1 border-t border-border/50 space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <ActionBtn icon={Upload} label="Upload Content" variant="primary"
            onClick={() => setLocation(`/content-library?page=${page.id}`)} />
          <ActionBtn icon={Library} label="Content Library"
            onClick={() => setLocation(`/content-library?page=${page.id}`)} />
          <ActionBtn icon={CalendarClock} label="Scheduler"
            onClick={() => setLocation(`/smart-scheduler?page=${page.id}`)} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ActionBtn icon={BarChart3} label="Analytics" />
          <ActionBtn icon={BrainCircuit} label="Page Intelligence"
            onClick={() => setLocation(`/page-intelligence?page=${page.id}`)} />
          {paused ? (
            <ActionBtn icon={PlayCircle} label="Resume" variant="warning" onClick={() => setPaused(false)} />
          ) : (
            <ActionBtn icon={PauseCircle} label="Pause" variant="danger" onClick={() => setPaused(true)} />
          )}
        </div>
      </div>
    </motion.div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function FacebookPagesPage() {
  const [, setLocation] = useLocation();
  const rawSearch = useSearch();
  const params = new URLSearchParams(rawSearch);
  const accountFilter = params.get('account');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused'>('all');

  const accountName = accountFilter
    ? DEMO_PAGES.find((p) => String(p.accountId) === accountFilter)?.accountName
    : null;

  const filtered = DEMO_PAGES.filter((p) => {
    const matchAccount = !accountFilter || String(p.accountId) === accountFilter;
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.pageId.includes(search);
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchAccount && matchSearch && matchStatus;
  });

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden relative">
      <div className="absolute inset-0 z-0 pointer-events-none opacity-30 dark:opacity-20">
        <div className="absolute top-[-10%] left-[10%] w-[500px] h-[500px] rounded-full bg-violet-500/30 blur-[100px]" />
        <div className="absolute bottom-0 right-[10%] w-[400px] h-[400px] rounded-full bg-indigo-500/20 blur-[100px]" />
      </div>

      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <TopNav />
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="p-6 md:p-8 max-w-[1400px] mx-auto w-full space-y-6">

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              {accountFilter && (
                <button
                  onClick={() => setLocation('/facebook-accounts')}
                  className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-3"
                >
                  <ChevronLeft className="w-4 h-4" /> Back to Facebook Accounts
                </button>
              )}
              <div className="flex items-center gap-3 mb-1">
                <FaFacebook className="w-6 h-6 text-[#1877F2]" />
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
                  {accountName ? `${accountName}'s Pages` : 'Facebook Pages'}
                </h1>
              </div>
              <p className="text-muted-foreground">
                Manage content, scheduling, and analytics for each page.
              </p>
            </motion.div>

            {/* Summary pills */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
              className="flex flex-wrap gap-3">
              {[
                { label: 'Total Pages', value: DEMO_PAGES.length },
                { label: 'Active', value: DEMO_PAGES.filter((p) => p.status === 'active').length },
                { label: 'Paused', value: DEMO_PAGES.filter((p) => p.status === 'paused').length },
                { label: 'Scheduled Posts', value: DEMO_PAGES.reduce((s, p) => s + p.scheduledPosts, 0) },
                { label: 'Total Published', value: DEMO_PAGES.reduce((s, p) => s + p.publishedPosts, 0).toLocaleString() },
              ].map((pill) => (
                <div key={pill.label} className="glass-card px-4 py-2.5 rounded-xl flex items-center gap-2.5">
                  <span className="text-xl font-bold text-foreground">{pill.value}</span>
                  <span className="text-xs text-muted-foreground font-medium">{pill.label}</span>
                </div>
              ))}
            </motion.div>

            {/* Toolbar */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }}
              className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <label htmlFor="search-pages" className="sr-only">Search pages by name or ID</label>
                <input
                  id="search-pages"
                  type="text"
                  placeholder="Search by name or Page ID…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-background/50 border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
                />
              </div>
              <div className="flex gap-2">
                {(['all', 'active', 'paused'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all duration-150 capitalize ${
                      statusFilter === s
                        ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400'
                        : 'bg-foreground/[0.04] border-border/50 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Cards grid */}
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map((page, i) => (
                  <PageCard key={page.id} page={page} index={i} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
                <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
                  <Globe className="w-7 h-7 text-indigo-400" />
                </div>
                <p className="text-lg font-semibold text-foreground">No pages found</p>
                <button onClick={() => { setSearch(''); setStatusFilter('all'); }}
                  className="text-sm text-primary hover:text-primary/80 transition-colors">
                  Clear filters
                </button>
              </div>
            )}

            {/* Demo notice */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
              className="flex items-center gap-2.5 p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/15 text-sm text-muted-foreground">
              <AlertCircle className="w-4 h-4 text-indigo-400 shrink-0" />
              <span><span className="font-semibold text-indigo-400">Demo Mode</span> — Sample pages with dummy data. Meta API integration coming soon.</span>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  );
}
