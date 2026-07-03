/**
 * SchedulerBulk — Bulk scheduling across multiple pages
 * Each page gets its own independent time slot (supports smart gap preview).
 * Includes validation: duplicate prevention, invalid dates, empty schedule checks.
 */
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckSquare, Square, Clock, Globe, Zap, AlertCircle,
  CheckCircle2, Play, Plus, X, Info,
} from 'lucide-react';
import {
  DEMO_PAGE_SCHEDULES, getAllPosts, TIMEZONES, MODE_LABELS,
  applySmartGap, formatTime12h, validateScheduleEntry,
  type SchedulingMode,
} from '@/data/schedulerData';

type PageTimeSlot = {
  pageId: string;
  time: string;      // HH:MM
  enabled: boolean;
};

const MODES: SchedulingMode[] = ['daily', 'weekly', 'monthly', 'custom', 'recurring'];

export default function SchedulerBulk() {
  const [selectedPages, setSelectedPages] = useState<Set<string>>(new Set(['p1', 'p4']));
  const [startDate, setStartDate] = useState('2026-07-10');
  const [endDate, setEndDate]     = useState('2026-08-31');
  const [mode, setMode]           = useState<SchedulingMode>('daily');
  const [timezone, setTimezone]   = useState('Asia/Manila');
  const [smartGap, setSmartGap]   = useState(true);
  const [minGap, setMinGap]       = useState(6);
  const [maxGap, setMaxGap]       = useState(14);
  const [postsPerDay, setPostsPerDay] = useState(2);
  const [submitted, setSubmitted] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Per-page time slots
  const [pageSlots, setPageSlots] = useState<PageTimeSlot[]>(
    DEMO_PAGE_SCHEDULES.map((s, i) => ({
      pageId: s.pageId,
      time: s.postingTimes[0] ?? '09:00',
      enabled: i < 2,
    }))
  );

  const allPosts = useMemo(() => getAllPosts(), []);

  const togglePage = (pageId: string) => {
    setSelectedPages((prev) => {
      const next = new Set(prev);
      if (next.has(pageId)) next.delete(pageId);
      else next.add(pageId);
      return next;
    });
    setPageSlots((prev) =>
      prev.map((s) => s.pageId === pageId ? { ...s, enabled: !s.enabled } : s)
    );
  };

  const selectAll = () => {
    setSelectedPages(new Set(DEMO_PAGE_SCHEDULES.map((s) => s.pageId)));
    setPageSlots((prev) => prev.map((s) => ({ ...s, enabled: true })));
  };

  const clearAll = () => {
    setSelectedPages(new Set());
    setPageSlots((prev) => prev.map((s) => ({ ...s, enabled: false })));
  };

  const updateSlotTime = (pageId: string, time: string) => {
    setPageSlots((prev) => prev.map((s) => s.pageId === pageId ? { ...s, time } : s));
  };

  // Smart gap preview: calculate actual staggered times for selected pages
  const activeSlots = pageSlots.filter((s) => selectedPages.has(s.pageId));
  const smartGapPreview = activeSlots.map((slot, i) => ({
    ...slot,
    actualTime: smartGap ? applySmartGap(slot.time, i, minGap, maxGap) : slot.time,
  }));

  // Validation
  const validate = (): string | null => {
    if (selectedPages.size === 0) return 'Select at least one page to schedule.';
    if (!startDate) return 'Start date is required.';
    if (!endDate) return 'End date is required.';
    if (endDate <= startDate) return 'End date must be after start date.';
    // Check for duplicates on start date
    for (const slot of activeSlots) {
      const err = validateScheduleEntry({
        pageId: slot.pageId,
        date: startDate,
        time: slot.time,
        existingPosts: allPosts,
      });
      if (err) return err;
    }
    return null;
  };

  const handleSchedule = () => {
    const err = validate();
    if (err) { setValidationError(err); return; }
    setValidationError(null);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  // Estimate post count
  const dayCount = startDate && endDate
    ? Math.max(0, Math.round((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000))
    : 0;
  const totalPosts = selectedPages.size * postsPerDay * dayCount;

  return (
    <div className="space-y-6">
      {/* ── Info banner ── */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/15">
        <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          <span className="font-semibold text-indigo-400">Bulk Scheduling</span> lets you schedule multiple pages at once. 
          Each page gets its own independent time slot. Enable Smart Time Gap to automatically stagger posts 
          so no two pages publish at the exact same second.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* ── Left: Page selector ── */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Select Pages</h3>
            <div className="flex gap-2">
              <button onClick={selectAll} className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium transition-colors">All</button>
              <span className="text-muted-foreground/40">·</span>
              <button onClick={clearAll} className="text-[11px] text-muted-foreground hover:text-foreground font-medium transition-colors">None</button>
            </div>
          </div>

          <div className="space-y-2">
            {DEMO_PAGE_SCHEDULES.map((s) => {
              const isSelected = selectedPages.has(s.pageId);
              return (
                <button
                  key={s.pageId}
                  onClick={() => togglePage(s.pageId)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                    isSelected
                      ? 'border-indigo-500/40 bg-indigo-500/8'
                      : 'border-border/40 bg-foreground/[0.02] hover:border-border/60'
                  }`}
                >
                  {isSelected
                    ? <CheckSquare className="w-4 h-4 text-indigo-400 shrink-0" />
                    : <Square className="w-4 h-4 text-muted-foreground/40 shrink-0" />
                  }
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${s.pageColor} flex items-center justify-center text-white text-[10px] font-bold shrink-0`}>
                    {s.pageInitials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${isSelected ? 'text-foreground' : 'text-muted-foreground'} truncate`}>
                      {s.pageName}
                    </p>
                    <p className="text-[10px] text-muted-foreground">{s.posts.length} posts in schedule</p>
                  </div>
                  {s.paused && (
                    <span className="text-[9px] text-amber-400 bg-amber-400/10 border border-amber-400/20 px-1.5 py-0.5 rounded-full">Paused</span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-muted-foreground">
            {selectedPages.size} of {DEMO_PAGE_SCHEDULES.length} pages selected
          </p>
        </div>

        {/* ── Right: Configuration ── */}
        <div className="lg:col-span-3 space-y-5">
          {/* Date range + mode */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Schedule Settings</h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Start Date</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1.5 block">End Date</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Mode</label>
                <div className="flex flex-wrap gap-1">
                  {MODES.map((m) => (
                    <button key={m} onClick={() => setMode(m)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all ${
                        mode === m ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400' : 'bg-foreground/[0.04] border-border/40 text-muted-foreground hover:text-foreground'
                      }`}>
                      {MODE_LABELS[m].replace(' Date', '')}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Timezone</label>
                <select value={timezone} onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all">
                  {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Daily Posts per Page</label>
              <input type="number" value={postsPerDay} min={1} max={10}
                onChange={(e) => setPostsPerDay(Number(e.target.value))}
                className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
            </div>
          </div>

          {/* Per-page time slots */}
          {selectedPages.size > 0 && (
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">Per-Page Time Slots</h3>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-muted-foreground">Smart Gap</span>
                  <button
                    onClick={() => setSmartGap(!smartGap)}
                    className={`w-10 h-5.5 rounded-full transition-colors relative ${smartGap ? 'bg-indigo-500' : 'bg-foreground/20'}`}
                    role="switch" aria-checked={smartGap}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${smartGap ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                </div>
              </div>

              {smartGap && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Min Interval (min)</label>
                    <input type="number" value={minGap} min={1} max={30}
                      onChange={(e) => setMinGap(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Max Interval (min)</label>
                    <input type="number" value={maxGap} min={1} max={60}
                      onChange={(e) => setMaxGap(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
                  </div>
                </div>
              )}

              {/* Time table */}
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-3 text-[10px] text-muted-foreground font-semibold uppercase tracking-wide px-1">
                  <span>Page</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Base Time</span>
                  {smartGap && <span className="flex items-center gap-1 text-amber-400"><Zap className="w-3 h-3" /> Actual Time</span>}
                </div>
                {smartGapPreview.map((slot, i) => {
                  const s = DEMO_PAGE_SCHEDULES.find((p) => p.pageId === slot.pageId)!;
                  return (
                    <div key={slot.pageId} className="grid grid-cols-3 gap-3 items-center">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`w-6 h-6 rounded-lg bg-gradient-to-br ${s.pageColor} flex items-center justify-center text-white text-[9px] font-bold shrink-0`}>
                          {s.pageInitials}
                        </div>
                        <span className="text-xs text-foreground truncate">{s.pageName}</span>
                      </div>
                      <input type="time" value={slot.time}
                        onChange={(e) => updateSlotTime(slot.pageId, e.target.value)}
                        className="px-2.5 py-1.5 bg-background/50 border border-border rounded-lg text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
                      {smartGap && (
                        <span className="text-xs font-bold text-amber-400">
                          {formatTime12h(slot.actualTime)}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Validation error */}
          <AnimatePresence>
            {validationError && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-start gap-3 p-3.5 rounded-xl bg-red-500/10 border border-red-500/25"
              >
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-red-400">Validation Error</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{validationError}</p>
                </div>
                <button onClick={() => setValidationError(null)} className="text-muted-foreground hover:text-foreground transition-colors">
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Estimate + CTA */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { label: 'Pages',      value: selectedPages.size, color: 'text-indigo-400' },
                { label: 'Days',       value: dayCount,           color: 'text-violet-400' },
                { label: 'Total Posts',value: totalPosts,         color: 'text-emerald-400' },
              ].map((s) => (
                <div key={s.label} className="bg-foreground/[0.03] border border-border/30 rounded-xl py-3">
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            <button
              onClick={handleSchedule}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold shadow-lg transition-all active:scale-[0.98] ${
                submitted
                  ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                  : 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/20'
              }`}
            >
              {submitted
                ? <><CheckCircle2 className="w-4 h-4" /> Bulk Schedule Created!</>
                : <><Play className="w-4 h-4 fill-current" /> Schedule {selectedPages.size} Pages</>
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
