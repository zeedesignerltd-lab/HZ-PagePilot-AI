/**
 * SmartSchedulerPage — Phase 2.1
 * Professional per-page scheduling system with 5 views:
 * Dashboard · Calendar · Queue · Templates · Bulk Schedule
 *
 * Architecture notes for Phase 2.2 (AI learning):
 * - SchedulerConfig is designed to be serializable for ML feature vectors
 * - All post fields (retryCount, timezone, creator) are tracked for pattern learning
 * - Smart Time Gap params can be auto-tuned by engagement signals
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays, List, LayoutTemplate, Users2, BarChart3,
  Zap, Clock, CheckCircle2, XCircle, RotateCcw,
} from 'lucide-react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopNav from '@/components/dashboard/TopNav';
import SchedulerDashboard from '@/components/scheduler/SchedulerDashboard';
import SchedulerCalendar from '@/components/scheduler/SchedulerCalendar';
import SchedulerQueue from '@/components/scheduler/SchedulerQueue';
import SchedulerTemplates from '@/components/scheduler/SchedulerTemplates';
import SchedulerBulk from '@/components/scheduler/SchedulerBulk';
import SchedulerConfigPanel, { type SchedulerConfig } from '@/components/scheduler/SchedulerConfigPanel';
import { getStatusCounts } from '@/data/schedulerData';

// ─── Tab definition ───────────────────────────────────────────────────────────
type TabId = 'dashboard' | 'calendar' | 'queue' | 'templates' | 'bulk';

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard',  label: 'Dashboard',  icon: BarChart3      },
  { id: 'calendar',   label: 'Calendar',   icon: CalendarDays   },
  { id: 'queue',      label: 'Queue',      icon: List           },
  { id: 'templates',  label: 'Templates',  icon: LayoutTemplate },
  { id: 'bulk',       label: 'Bulk',       icon: Users2         },
];

// ─── Default config ───────────────────────────────────────────────────────────
const DEFAULT_CONFIG: SchedulerConfig = {
  mode: 'daily',
  startDate: '2026-07-03',
  endDate: '2026-08-31',
  timezone: 'Asia/Manila',
  dailyPosts: 3,
  postingTimes: ['09:00', '13:00', '18:00'],
  smartTimeGap: true,
  minGap: 6,
  maxGap: 14,
  postOrder: 'sequential',
  retryFailed: true,
  schedulerActive: false,
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function SmartSchedulerPage() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [config, setConfig] = useState<SchedulerConfig>(DEFAULT_CONFIG);

  const counts = getStatusCounts();

  const updateConfig = (updates: Partial<SchedulerConfig>) =>
    setConfig((prev) => ({ ...prev, ...updates }));

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden relative">
      {/* Ambient orbs */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-25 dark:opacity-15">
        <div className="absolute top-0 left-[10%] w-[500px] h-[500px] rounded-full bg-indigo-500/25 blur-[120px]" />
        <div className="absolute bottom-0 right-[5%] w-[400px] h-[400px] rounded-full bg-violet-500/20 blur-[100px]" />
        <div className="absolute top-[40%] left-[60%] w-[300px] h-[300px] rounded-full bg-amber-500/10 blur-[100px]" />
      </div>

      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <TopNav />
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="p-6 md:p-8 max-w-[1500px] mx-auto w-full space-y-6">

            {/* ── Header ── */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <CalendarDays className="w-6 h-6 text-indigo-400" />
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
                      Smart Scheduler
                    </h1>
                  </div>
                  <p className="text-muted-foreground">
                    Independent per-page scheduling · Smart Time Gap · Bulk operations · Reusable templates
                  </p>
                </div>

                {/* Global quick stats */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { icon: Clock,        value: counts.scheduled,  label: 'Scheduled', color: 'text-indigo-400'  },
                    { icon: CheckCircle2, value: counts.published,  label: 'Published', color: 'text-emerald-400' },
                    { icon: XCircle,      value: counts.failed,     label: 'Failed',    color: 'text-red-400'     },
                    { icon: RotateCcw,    value: counts.retry,      label: 'Retry',     color: 'text-orange-400'  },
                    { icon: Zap,          value: counts.total,      label: 'Total',     color: 'text-violet-400'  },
                  ].map((s) => (
                    <div key={s.label} className="glass-card px-3.5 py-2 rounded-xl flex items-center gap-2">
                      <s.icon className={`w-3.5 h-3.5 ${s.color} shrink-0`} />
                      <span className="text-base font-bold text-foreground">{s.value}</span>
                      <span className="text-[11px] text-muted-foreground">{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* ── Tab navigation ── */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 }}
              className="flex gap-1 p-1 bg-foreground/[0.04] rounded-xl border border-border/40 w-fit"
            >
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === id
                      ? 'bg-background shadow-sm border border-border/50 text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </motion.div>

            {/* ── Main content + config panel ── */}
            <div className="flex gap-6 items-start">
              {/* Tab content */}
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className={`flex-1 min-w-0 ${activeTab === 'dashboard' || activeTab === 'bulk' ? '' : 'glass-card rounded-2xl p-5'}`}
              >
                {activeTab === 'dashboard'  && <SchedulerDashboard />}
                {activeTab === 'calendar'   && <SchedulerCalendar />}
                {activeTab === 'queue'      && <SchedulerQueue />}
                {activeTab === 'templates'  && <SchedulerTemplates />}
                {activeTab === 'bulk'       && <SchedulerBulk />}
              </motion.div>

              {/* Config panel (visible on lg+ for dashboard/calendar/queue) */}
              {(activeTab === 'dashboard' || activeTab === 'calendar' || activeTab === 'queue') && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15, duration: 0.3 }}
                  className="w-72 shrink-0 hidden lg:block"
                >
                  <SchedulerConfigPanel config={config} onChange={updateConfig} />
                </motion.div>
              )}
            </div>

            {/* ── Demo mode notice ── */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex items-center gap-2.5 p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/15 text-sm text-muted-foreground"
            >
              <Zap className="w-4 h-4 text-indigo-400 shrink-0 fill-current" />
              <span>
                <span className="font-semibold text-indigo-400">Demo Mode</span>
                {' '}— All data is simulated. Real publishing via Meta Graph API and Phase 2.2 AI optimization engine coming soon.
              </span>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  );
}
