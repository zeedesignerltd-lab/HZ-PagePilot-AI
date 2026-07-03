/**
 * SchedulerConfigPanel — Right sidebar configuration panel
 * Scheduling mode, Smart Time Gap, date range, posting times, retry, post order.
 * Shared across all scheduler tabs.
 */
import { useState } from 'react';
import {
  Play, Pause, StopCircle, Plus, X, AlignJustify, Shuffle,
  Zap, RotateCcw, CalendarDays, Clock,
} from 'lucide-react';
import { MODE_LABELS, TIMEZONES, type SchedulingMode } from '@/data/schedulerData';

export type SchedulerConfig = {
  mode: SchedulingMode;
  startDate: string;
  endDate: string;
  timezone: string;
  dailyPosts: number;
  postingTimes: string[];
  smartTimeGap: boolean;
  minGap: number;
  maxGap: number;
  postOrder: 'sequential' | 'random';
  retryFailed: boolean;
  schedulerActive: boolean;
};

interface Props {
  config: SchedulerConfig;
  onChange: (updates: Partial<SchedulerConfig>) => void;
}

const MODES: SchedulingMode[] = ['daily', 'weekly', 'monthly', 'custom', 'recurring'];

export default function SchedulerConfigPanel({ config, onChange }: Props) {
  const [runState, setRunState] = useState<'idle' | 'running' | 'paused'>('idle');

  const setField = <K extends keyof SchedulerConfig>(key: K, value: SchedulerConfig[K]) =>
    onChange({ [key]: value });

  const addTime = () => setField('postingTimes', [...config.postingTimes, '12:00']);
  const removeTime = (i: number) =>
    setField('postingTimes', config.postingTimes.filter((_, idx) => idx !== i));
  const updateTime = (i: number, v: string) =>
    setField('postingTimes', config.postingTimes.map((t, idx) => idx === i ? v : t));

  // Estimate completion
  const dayCount = config.startDate && config.endDate
    ? Math.max(0, Math.round((new Date(config.endDate).getTime() - new Date(config.startDate).getTime()) / 86400000))
    : 0;
  const estimatedPosts = dayCount * config.dailyPosts * 6; // 6 active pages

  const endLabel = config.endDate
    ? new Date(config.endDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : '—';

  return (
    <div className="glass-card rounded-2xl p-5 space-y-5 h-fit">
      <h3 className="text-sm font-semibold text-foreground">Schedule Settings</h3>

      {/* ── Scheduling Mode ── */}
      <div>
        <label className="text-xs text-muted-foreground font-medium mb-2 block">Mode</label>
        <div className="grid grid-cols-1 gap-1.5">
          {MODES.map((m) => (
            <button key={m} onClick={() => setField('mode', m)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-all text-left ${
                config.mode === m
                  ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400'
                  : 'bg-foreground/[0.03] border-border/40 text-muted-foreground hover:text-foreground'
              }`}>
              <CalendarDays className="w-3.5 h-3.5 shrink-0" />
              {MODE_LABELS[m]}
            </button>
          ))}
        </div>
      </div>

      {/* ── Date range ── */}
      <div className="space-y-3 pt-1 border-t border-border/40">
        <div>
          <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Start Date</label>
          <input type="date" value={config.startDate} onChange={(e) => setField('startDate', e.target.value)}
            className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground font-medium mb-1.5 block">End Date</label>
          <input type="date" value={config.endDate} onChange={(e) => setField('endDate', e.target.value)}
            className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
        </div>
      </div>

      {/* ── Timezone ── */}
      <div>
        <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Timezone</label>
        <select value={config.timezone} onChange={(e) => setField('timezone', e.target.value)}
          className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all">
          {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
        </select>
      </div>

      {/* ── Daily posts ── */}
      <div>
        <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Daily Posts per Page</label>
        <input type="number" value={config.dailyPosts} min={1} max={20}
          onChange={(e) => setField('dailyPosts', Number(e.target.value))}
          className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
      </div>

      {/* ── Posting times ── */}
      <div>
        <label className="text-xs text-muted-foreground font-medium mb-1.5 block flex items-center gap-1">
          <Clock className="w-3 h-3" /> Posting Times
        </label>
        <div className="space-y-2">
          {config.postingTimes.map((t, i) => (
            <div key={i} className="flex items-center gap-2">
              <input type="time" value={t} onChange={(e) => updateTime(i, e.target.value)}
                className="flex-1 px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
              {config.postingTimes.length > 1 && (
                <button onClick={() => removeTime(i)}
                  className="p-1.5 text-muted-foreground hover:text-red-400 transition-colors rounded-lg hover:bg-red-400/10">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
          <button onClick={addTime}
            className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium">
            <Plus className="w-3.5 h-3.5" /> Add time slot
          </button>
        </div>
      </div>

      {/* ── Smart Time Gap ── */}
      <div className="space-y-3 pt-1 border-t border-border/40">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-foreground flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400 fill-current" />
              Smart Time Gap
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Stagger pages with random intervals</p>
          </div>
          <button
            onClick={() => setField('smartTimeGap', !config.smartTimeGap)}
            className={`w-10 h-5.5 rounded-full transition-colors relative ${config.smartTimeGap ? 'bg-indigo-500' : 'bg-foreground/20'}`}
            role="switch" aria-checked={config.smartTimeGap}
            aria-label="Toggle Smart Time Gap"
          >
            <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${config.smartTimeGap ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        </div>
        {config.smartTimeGap && (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-muted-foreground font-medium mb-1 block">Min (min)</label>
              <input type="number" value={config.minGap} min={1} max={30}
                onChange={(e) => setField('minGap', Number(e.target.value))}
                className="w-full px-2.5 py-1.5 bg-background/50 border border-border rounded-lg text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground font-medium mb-1 block">Max (min)</label>
              <input type="number" value={config.maxGap} min={1} max={60}
                onChange={(e) => setField('maxGap', Number(e.target.value))}
                className="w-full px-2.5 py-1.5 bg-background/50 border border-border rounded-lg text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
            </div>
          </div>
        )}
      </div>

      {/* ── Post order ── */}
      <div className="space-y-2 pt-1 border-t border-border/40">
        <p className="text-xs text-muted-foreground font-medium">Post Order</p>
        <div className="grid grid-cols-2 gap-2">
          {(['sequential', 'random'] as const).map((o) => (
            <button key={o} onClick={() => setField('postOrder', o)}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all capitalize ${
                config.postOrder === o
                  ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400'
                  : 'bg-foreground/[0.04] border-border/50 text-muted-foreground hover:text-foreground'
              }`}>
              {o === 'sequential' ? <AlignJustify className="w-3.5 h-3.5" /> : <Shuffle className="w-3.5 h-3.5" />}
              {o}
            </button>
          ))}
        </div>
      </div>

      {/* ── Retry failed ── */}
      <div className="flex items-center justify-between pt-1 border-t border-border/40">
        <div>
          <p className="text-xs font-medium text-foreground flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5 text-orange-400" />
            Retry Failed Posts
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Auto-retry after 1 hour</p>
        </div>
        <button
          onClick={() => setField('retryFailed', !config.retryFailed)}
          className={`w-10 h-5.5 rounded-full transition-colors relative ${config.retryFailed ? 'bg-indigo-500' : 'bg-foreground/20'}`}
          role="switch" aria-checked={config.retryFailed}
          aria-label="Toggle retry failed posts"
        >
          <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${config.retryFailed ? 'translate-x-5' : 'translate-x-0.5'}`} />
        </button>
      </div>

      {/* ── Completion estimate ── */}
      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
        <p className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wide">Estimated Completion</p>
        <p className="text-sm font-bold text-foreground mt-1">{endLabel}</p>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          ~{dayCount} days · ~{estimatedPosts.toLocaleString()} posts queued
        </p>
      </div>

      {/* ── Scheduler controls ── */}
      <div className="space-y-2 pt-1 border-t border-border/40">
        {runState === 'idle' && (
          <button
            onClick={() => setRunState('running')}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold shadow-lg shadow-primary/20 active:scale-[0.98] transition-all"
          >
            <Play className="w-4 h-4 fill-current" /> Start Scheduler
          </button>
        )}
        {runState === 'running' && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-semibold text-emerald-400">Scheduler Running</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setRunState('paused')}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-xs font-semibold border border-amber-500/20 transition-all active:scale-[0.97]">
                <Pause className="w-3.5 h-3.5" /> Pause
              </button>
              <button onClick={() => setRunState('idle')}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold border border-red-500/20 transition-all active:scale-[0.97]">
                <StopCircle className="w-3.5 h-3.5" /> Stop
              </button>
            </div>
          </div>
        )}
        {runState === 'paused' && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <div className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="text-xs font-semibold text-amber-400">Scheduler Paused</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setRunState('running')}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold border border-emerald-500/20 transition-all active:scale-[0.97]">
                <Play className="w-3.5 h-3.5 fill-current" /> Resume
              </button>
              <button onClick={() => setRunState('idle')}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold border border-red-500/20 transition-all active:scale-[0.97]">
                <StopCircle className="w-3.5 h-3.5" /> Stop
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
