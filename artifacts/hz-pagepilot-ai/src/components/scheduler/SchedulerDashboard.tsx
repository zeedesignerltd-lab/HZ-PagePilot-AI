/**
 * SchedulerDashboard — Overview tab
 * Shows: Upcoming Posts · Today's Posts · Failed Posts · Retry Queue
 */
import { motion } from 'framer-motion';
import {
  Clock, CheckCircle2, XCircle, RotateCcw, CalendarDays,
  AlertCircle, Zap, ArrowRight, RefreshCw,
} from 'lucide-react';
import {
  DEMO_PAGE_SCHEDULES, getAllPosts, getStatusCounts,
  STATUS_META, formatTime12h,
  type ScheduledPost,
} from '@/data/schedulerData';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const TODAY = '2026-07-03'; // demo "today"

const pageColorMap: Record<string, string> = {};
const pageInitialsMap: Record<string, string> = {};
DEMO_PAGE_SCHEDULES.forEach((s) => {
  pageColorMap[s.pageId] = s.pageColor;
  pageInitialsMap[s.pageId] = s.pageInitials;
});

const PageAvatar = ({ pageId, size = 'sm' }: { pageId: string; size?: 'sm' | 'md' }) => (
  <div className={`
    ${size === 'sm' ? 'w-8 h-8 text-[10px]' : 'w-10 h-10 text-xs'}
    rounded-xl bg-gradient-to-br ${pageColorMap[pageId] ?? 'from-gray-500 to-gray-600'}
    flex items-center justify-center text-white font-bold shrink-0
  `}>
    {pageInitialsMap[pageId] ?? '??'}
  </div>
);

const PostRow = ({
  post, showRetryBtn = false, showCancelBtn = false,
}: {
  post: ScheduledPost;
  showRetryBtn?: boolean;
  showCancelBtn?: boolean;
}) => {
  const meta = STATUS_META[post.status];
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-border/30 last:border-0 group">
      <PageAvatar pageId={post.pageId} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{post.title}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[11px] text-muted-foreground">{
            DEMO_PAGE_SCHEDULES.find((s) => s.pageId === post.pageId)?.pageName
          }</span>
          <span className="text-muted-foreground/40">·</span>
          <Clock className="w-3 h-3 text-muted-foreground/60" />
          <span className="text-[11px] text-muted-foreground">
            {formatTime12h(post.scheduledTime)} · {post.timezone}
          </span>
        </div>
      </div>
      {post.retryCount > 0 && (
        <span className="text-[10px] text-orange-400 bg-orange-400/10 border border-orange-400/20 px-1.5 py-0.5 rounded-full">
          {post.retryCount}× retried
        </span>
      )}
      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${meta.color} ${meta.bg} ${meta.border}`}>
        {meta.label}
      </span>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {showRetryBtn && (
          <button className="p-1.5 rounded-lg hover:bg-indigo-500/15 text-indigo-400 transition-colors" title="Retry">
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        )}
        {showCancelBtn && (
          <button className="p-1.5 rounded-lg hover:bg-red-500/15 text-red-400 transition-colors" title="Cancel">
            <XCircle className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

// ─── Widget card wrapper ───────────────────────────────────────────────────────
const Widget = ({
  title, icon: Icon, iconColor, count, countColor, children, delay = 0,
}: {
  title: string;
  icon: React.ElementType;
  iconColor: string;
  count: number;
  countColor: string;
  children: React.ReactNode;
  delay?: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay, ease: 'easeOut' }}
    className="glass-card rounded-2xl p-5 flex flex-col gap-1"
  >
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <Icon className={`w-4 h-4 ${iconColor}`} />
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <span className={`text-xl font-bold ${countColor}`}>{count}</span>
    </div>
    <div className="space-y-0">{children}</div>
  </motion.div>
);

// ─── Main component ───────────────────────────────────────────────────────────
export default function SchedulerDashboard() {
  const all = getAllPosts();
  const counts = getStatusCounts();

  const todayPosts = all.filter((p) => p.scheduledDate === TODAY);
  const upcomingPosts = all.filter((p) => p.scheduledDate > TODAY && p.status === 'scheduled').slice(0, 6);
  const failedPosts = all.filter((p) => p.status === 'failed');
  const retryQueue = all.filter((p) => p.status === 'retry');
  const publishingNow = all.filter((p) => p.status === 'publishing');

  return (
    <div className="space-y-6">

      {/* ── Quick stats bar ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: 'Pending',    value: counts.pending,   color: 'text-amber-400',   bg: 'bg-amber-400/8' },
          { label: 'Scheduled',  value: counts.scheduled, color: 'text-indigo-400',  bg: 'bg-indigo-400/8' },
          { label: 'Publishing', value: counts.publishing,color: 'text-blue-400',    bg: 'bg-blue-400/8' },
          { label: 'Published',  value: counts.published, color: 'text-emerald-400', bg: 'bg-emerald-400/8' },
          { label: 'Failed',     value: counts.failed,    color: 'text-red-400',     bg: 'bg-red-400/8' },
          { label: 'Retry',      value: counts.retry,     color: 'text-orange-400',  bg: 'bg-orange-400/8' },
          { label: 'Cancelled',  value: counts.cancelled, color: 'text-gray-400',    bg: 'bg-gray-400/8' },
          { label: 'Completed',  value: counts.completed, color: 'text-teal-400',    bg: 'bg-teal-400/8' },
        ].map((s) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className={`glass-card rounded-xl px-3 py-2.5 text-center ${s.bg}`}
          >
            <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
            <p className="text-[10px] text-muted-foreground font-medium mt-0.5">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* ── Publishing now banner (if any) ── */}
      {publishingNow.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/25"
        >
          <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse shrink-0" />
          <Zap className="w-4 h-4 text-blue-400 shrink-0" />
          <p className="text-sm text-blue-400 font-medium">
            {publishingNow.length} post{publishingNow.length > 1 ? 's' : ''} currently publishing…
          </p>
          <div className="ml-auto flex gap-2">
            {publishingNow.map((p) => (
              <span key={p.id} className="text-[11px] text-blue-300 font-medium">{p.title}</span>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── Four dashboard widgets ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* Today's Posts */}
        <Widget title="Today's Posts" icon={CalendarDays} iconColor="text-indigo-400"
          count={todayPosts.length} countColor="text-indigo-400" delay={0.05}>
          {todayPosts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No posts scheduled for today.</p>
          ) : (
            todayPosts.map((p) => <PostRow key={p.id} post={p} showCancelBtn />)
          )}
        </Widget>

        {/* Upcoming Posts */}
        <Widget title="Upcoming Posts" icon={ArrowRight} iconColor="text-violet-400"
          count={upcomingPosts.length} countColor="text-violet-400" delay={0.1}>
          {upcomingPosts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No upcoming posts in queue.</p>
          ) : (
            upcomingPosts.map((p) => (
              <div key={p.id} className="flex items-center gap-3 py-2.5 border-b border-border/30 last:border-0">
                <PageAvatar pageId={p.pageId} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{p.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {p.scheduledDate} · {formatTime12h(p.scheduledTime)}
                  </p>
                </div>
              </div>
            ))
          )}
        </Widget>

        {/* Failed Posts */}
        <Widget title="Failed Posts" icon={XCircle} iconColor="text-red-400"
          count={failedPosts.length} countColor="text-red-400" delay={0.15}>
          {failedPosts.length === 0 ? (
            <div className="flex items-center gap-2 py-4 justify-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <p className="text-sm text-muted-foreground">No failed posts 🎉</p>
            </div>
          ) : (
            failedPosts.map((p) => <PostRow key={p.id} post={p} showRetryBtn />)
          )}
        </Widget>

        {/* Retry Queue */}
        <Widget title="Retry Queue" icon={RotateCcw} iconColor="text-orange-400"
          count={retryQueue.length} countColor="text-orange-400" delay={0.2}>
          {retryQueue.length === 0 ? (
            <div className="flex items-center gap-2 py-4 justify-center">
              <AlertCircle className="w-4 h-4 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">Retry queue is empty.</p>
            </div>
          ) : (
            retryQueue.map((p) => <PostRow key={p.id} post={p} showRetryBtn />)
          )}
        </Widget>

      </div>

      {/* ── Smart Time Gap demo explainer ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="glass-card rounded-2xl p-5"
      >
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-amber-400 fill-current" />
          <h3 className="text-sm font-semibold text-foreground">Smart Time Gap — Active</h3>
          <span className="text-[10px] bg-amber-400/15 text-amber-400 border border-amber-400/25 px-2 py-0.5 rounded-full font-semibold ml-auto">
            AI-Optimized
          </span>
        </div>
        <p className="text-xs text-muted-foreground mb-4">
          Instead of publishing all pages at the exact same timestamp, Smart Time Gap staggers posts with random intervals.
          This prevents simultaneous publishing and improves organic reach distribution.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { page: 'TechBuzz PH',    initials: 'TB', base: '7:30 PM', actual: '7:30 PM', color: 'from-blue-500 to-indigo-600' },
            { page: 'FoodieFinds MNL',initials: 'FF', base: '7:30 PM', actual: '7:36 PM', color: 'from-rose-500 to-pink-600' },
            { page: 'TravelVibe Asia',initials: 'TV', base: '7:30 PM', actual: '7:44 PM', color: 'from-amber-500 to-orange-600' },
            { page: 'SocialCorp Daily',initials:'SC', base: '7:30 PM', actual: '7:52 PM', color: 'from-cyan-500 to-blue-600' },
          ].map((item, i) => (
            <div key={i} className="bg-foreground/[0.03] border border-border/40 rounded-xl p-3">
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center text-white text-[10px] font-bold mb-2`}>
                {item.initials}
              </div>
              <p className="text-[11px] font-medium text-foreground truncate">{item.page}</p>
              <p className="text-[10px] text-muted-foreground line-through">{item.base}</p>
              <p className="text-xs font-bold text-indigo-400">{item.actual}</p>
            </div>
          ))}
        </div>
      </motion.div>

    </div>
  );
}
