/**
 * SchedulerQueue — Full post queue with all 9 spec fields visible
 * Features: per-page filter, status filter, schedule manager actions per post
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock, Edit2, RotateCcw, Trash2, Pause, Play, Copy,
  History, ChevronDown, Filter, Video, ImageIcon, FileText,
  Hash, User, Globe, RefreshCw, AlertCircle,
} from 'lucide-react';
import {
  DEMO_PAGE_SCHEDULES, getAllPosts, STATUS_META, formatTime12h,
  type ScheduledPost, type ScheduleStatus,
} from '@/data/schedulerData';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const pageColorMap: Record<string, string> = {};
const pageNameMap: Record<string, string> = {};
const pageInitialsMap: Record<string, string> = {};
DEMO_PAGE_SCHEDULES.forEach((s) => {
  pageColorMap[s.pageId] = s.pageColor;
  pageNameMap[s.pageId] = s.pageName;
  pageInitialsMap[s.pageId] = s.pageInitials;
});

const TYPE_META = {
  video: { icon: Video,     color: 'text-indigo-400',  bg: 'bg-indigo-400/10',  border: 'border-indigo-400/20' },
  image: { icon: ImageIcon, color: 'text-violet-400',  bg: 'bg-violet-400/10',  border: 'border-violet-400/20' },
  text:  { icon: FileText,  color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20' },
};

const ALL_STATUSES: ScheduleStatus[] = [
  'pending', 'scheduled', 'publishing', 'published',
  'failed', 'retry', 'cancelled', 'completed',
];

// ─── Schedule Manager Actions Modal ───────────────────────────────────────────
const ScheduleManagerMenu = ({
  post, onClose,
}: { post: ScheduledPost; onClose: () => void }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.92, y: -6 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.92, y: -6 }}
    transition={{ duration: 0.15 }}
    className="absolute right-0 top-full mt-1 z-50 w-52 glass-card rounded-xl border border-border/60 shadow-xl overflow-hidden"
    onClick={(e) => e.stopPropagation()}
  >
    {[
      { icon: Edit2,      label: 'Edit Schedule',        color: 'text-foreground' },
      { icon: Copy,       label: 'Duplicate Schedule',   color: 'text-foreground' },
      { icon: Pause,      label: 'Pause Schedule',       color: 'text-amber-400' },
      { icon: Play,       label: 'Resume Schedule',      color: 'text-emerald-400' },
      { icon: RefreshCw,  label: 'Retry Now',            color: 'text-indigo-400' },
      { icon: History,    label: 'View History',         color: 'text-muted-foreground' },
      { icon: Trash2,     label: 'Delete Schedule',      color: 'text-red-400' },
    ].map(({ icon: Icon, label, color }) => (
      <button
        key={label}
        onClick={onClose}
        className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-medium ${color} hover:bg-foreground/[0.05] transition-colors text-left`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        {label}
      </button>
    ))}
  </motion.div>
);

// ─── Post Detail Row ──────────────────────────────────────────────────────────
const PostDetailRow = ({ post, index }: { post: ScheduledPost; index: number }) => {
  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const meta  = STATUS_META[post.status];
  const tMeta = TYPE_META[post.type];
  const TypeIcon = tMeta.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.03 }}
      className="glass-card rounded-xl overflow-hidden group"
    >
      {/* ── Main row ── */}
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-foreground/[0.02] transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Page avatar */}
        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${pageColorMap[post.pageId] ?? 'from-gray-500 to-gray-600'} flex items-center justify-center text-white text-[10px] font-bold shrink-0`}>
          {pageInitialsMap[post.pageId]}
        </div>

        {/* Title + page name */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">{post.title}</p>
          <p className="text-[11px] text-muted-foreground">{pageNameMap[post.pageId]}</p>
        </div>

        {/* Type badge */}
        <span className={`hidden sm:flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${tMeta.color} ${tMeta.bg} ${tMeta.border}`}>
          <TypeIcon className="w-3 h-3" />{post.type}
        </span>

        {/* Date + time */}
        <div className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
          <Clock className="w-3.5 h-3.5" />
          <span>{post.scheduledDate}</span>
          <span className="font-medium text-foreground">{formatTime12h(post.scheduledTime)}</span>
        </div>

        {/* Retry count badge */}
        {post.retryCount > 0 && (
          <span className="hidden sm:inline text-[10px] text-orange-400 bg-orange-400/10 border border-orange-400/20 px-1.5 py-0.5 rounded-full shrink-0">
            {post.retryCount}× retry
          </span>
        )}

        {/* Status */}
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${meta.color} ${meta.bg} ${meta.border}`}>
          {meta.label}
        </span>

        {/* Expand chevron */}
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform shrink-0 ${expanded ? 'rotate-180' : ''}`} />

        {/* Schedule manager menu */}
        <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-foreground/10 text-muted-foreground transition-all"
            title="Schedule Manager"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <AnimatePresence>
            {menuOpen && (
              <ScheduleManagerMenu post={post} onClose={() => setMenuOpen(false)} />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Expanded detail panel — all 9 spec fields ── */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-1 border-t border-border/30 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

              {/* Caption */}
              <div className="sm:col-span-2 lg:col-span-2">
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide mb-1">Caption</p>
                <p className="text-xs text-foreground leading-relaxed">{post.caption}</p>
              </div>

              {/* Video filename */}
              <div>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide mb-1 flex items-center gap-1">
                  <Video className="w-3 h-3" /> Video File
                </p>
                <p className="text-xs text-foreground font-mono">
                  {post.video ?? <span className="text-muted-foreground italic">No video (text/image post)</span>}
                </p>
              </div>

              {/* Hashtags */}
              <div className="sm:col-span-2 lg:col-span-2">
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide mb-1 flex items-center gap-1">
                  <Hash className="w-3 h-3" /> Hashtags ({post.hashtags.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {post.hashtags.map((h) => (
                    <span key={h} className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full">
                      {h}
                    </span>
                  ))}
                </div>
              </div>

              {/* Creator */}
              <div>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide mb-1 flex items-center gap-1">
                  <User className="w-3 h-3" /> Creator
                </p>
                <p className="text-xs text-foreground">{post.creator}</p>
              </div>

              {/* Date + Time */}
              <div>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide mb-1 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Scheduled Date &amp; Time
                </p>
                <p className="text-xs text-foreground font-semibold">
                  {post.scheduledDate} · {formatTime12h(post.scheduledTime)}
                </p>
              </div>

              {/* Timezone */}
              <div>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide mb-1 flex items-center gap-1">
                  <Globe className="w-3 h-3" /> Time Zone
                </p>
                <p className="text-xs text-foreground">{post.timezone}</p>
              </div>

              {/* Status */}
              <div>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide mb-1">Status</p>
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${meta.color} ${meta.bg} ${meta.border}`}>
                  {meta.label}
                </span>
              </div>

              {/* Retry count */}
              <div>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide mb-1 flex items-center gap-1">
                  <RefreshCw className="w-3 h-3" /> Retry Count
                </p>
                <p className={`text-xs font-semibold ${post.retryCount > 0 ? 'text-orange-400' : 'text-foreground'}`}>
                  {post.retryCount} {post.retryCount > 0 ? 'retries' : '(no retries)'}
                </p>
              </div>

              {/* Action buttons */}
              <div className="sm:col-span-2 lg:col-span-3 flex gap-2 pt-1 border-t border-border/30 flex-wrap">
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 transition-all active:scale-[0.97]">
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-foreground/[0.05] hover:bg-foreground/10 text-muted-foreground hover:text-foreground border border-border/50 transition-all active:scale-[0.97]">
                  <Copy className="w-3.5 h-3.5" /> Duplicate
                </button>
                {(post.status === 'failed' || post.status === 'retry') && (
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/20 transition-all active:scale-[0.97]">
                    <RotateCcw className="w-3.5 h-3.5" /> Retry Now
                  </button>
                )}
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-foreground/[0.05] hover:bg-foreground/10 text-muted-foreground hover:text-foreground border border-border/50 transition-all active:scale-[0.97]">
                  <History className="w-3.5 h-3.5" /> History
                </button>
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all active:scale-[0.97] ml-auto">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function SchedulerQueue() {
  const [pageFilter, setPageFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [pageDropdownOpen, setPageDropdownOpen] = useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

  const all = getAllPosts();

  const filtered = all.filter((p) => {
    const pageMatch  = pageFilter  === 'all' || p.pageId    === pageFilter;
    const statusMatch = statusFilter === 'all' || p.status === statusFilter;
    return pageMatch && statusMatch;
  });

  // Group by date
  const groups: Record<string, ScheduledPost[]> = {};
  filtered.forEach((p) => {
    if (!groups[p.scheduledDate]) groups[p.scheduledDate] = [];
    groups[p.scheduledDate].push(p);
  });

  const formatDateLabel = (d: string) => {
    const date = new Date(d + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-5">
      {/* ── Filters ── */}
      <div className="flex flex-wrap gap-3 items-center">
        {/* Page filter */}
        <div className="relative">
          <button
            onClick={() => { setPageDropdownOpen(!pageDropdownOpen); setStatusDropdownOpen(false); }}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-foreground/[0.05] hover:bg-foreground/10 border border-border/50 text-foreground transition-all"
          >
            <Filter className="w-3.5 h-3.5 text-muted-foreground" />
            {pageFilter === 'all' ? 'All Pages' : pageNameMap[pageFilter]}
            <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${pageDropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence>
            {pageDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="absolute top-full left-0 mt-1 z-40 w-52 glass-card rounded-xl border border-border/60 shadow-xl overflow-hidden"
              >
                {[{ id: 'all', name: 'All Pages' }, ...DEMO_PAGE_SCHEDULES.map((s) => ({ id: s.pageId, name: s.pageName }))].map((p) => (
                  <button key={p.id} onClick={() => { setPageFilter(p.id); setPageDropdownOpen(false); }}
                    className={`w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-foreground/[0.05] transition-colors ${pageFilter === p.id ? 'text-indigo-400' : 'text-foreground'}`}>
                    {p.name}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Status filter */}
        <div className="relative">
          <button
            onClick={() => { setStatusDropdownOpen(!statusDropdownOpen); setPageDropdownOpen(false); }}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-foreground/[0.05] hover:bg-foreground/10 border border-border/50 text-foreground transition-all"
          >
            <Filter className="w-3.5 h-3.5 text-muted-foreground" />
            {statusFilter === 'all' ? 'All Statuses' : STATUS_META[statusFilter as ScheduleStatus]?.label ?? statusFilter}
            <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${statusDropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence>
            {statusDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="absolute top-full left-0 mt-1 z-40 w-48 glass-card rounded-xl border border-border/60 shadow-xl overflow-hidden"
              >
                {['all', ...ALL_STATUSES].map((s) => {
                  const meta = s === 'all' ? null : STATUS_META[s as ScheduleStatus];
                  return (
                    <button key={s} onClick={() => { setStatusFilter(s); setStatusDropdownOpen(false); }}
                      className={`w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-foreground/[0.05] transition-colors ${statusFilter === s ? (meta ? meta.color : 'text-indigo-400') : 'text-foreground'}`}>
                      {s === 'all' ? 'All Statuses' : meta?.label}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <span className="text-xs text-muted-foreground ml-auto">
          {filtered.length} post{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* ── Grouped post list ── */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <AlertCircle className="w-8 h-8 text-muted-foreground/30" />
          <p className="text-sm text-muted-foreground">No posts match your current filters.</p>
        </div>
      ) : (
        Object.entries(groups)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([date, posts]) => (
            <div key={date} className="space-y-2">
              <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold">
                {formatDateLabel(date)}
                <span className="ml-2 text-muted-foreground/60 normal-case">({posts.length} post{posts.length !== 1 ? 's' : ''})</span>
              </p>
              {posts.map((p, i) => <PostDetailRow key={p.id} post={p} index={i} />)}
            </div>
          ))
      )}
    </div>
  );
}
