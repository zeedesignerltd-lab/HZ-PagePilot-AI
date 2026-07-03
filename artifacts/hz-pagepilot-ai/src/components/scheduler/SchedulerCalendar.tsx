/**
 * SchedulerCalendar — Calendar view tab
 * Month grid with per-page colored dots, day-click detail panel, navigation.
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Clock } from 'lucide-react';
import {
  DEMO_PAGE_SCHEDULES, buildCalendarMap, getPostsByDate,
  STATUS_META, formatTime12h,
} from '@/data/schedulerData';

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// July 2026 starts on Wednesday (index 3)
const MONTHS: { name: string; year: number; days: number; startDow: number }[] = [
  { name: 'July',   year: 2026, days: 31, startDow: 3 },
  { name: 'August', year: 2026, days: 31, startDow: 6 },
];

const pageNameMap: Record<string, string> = {};
DEMO_PAGE_SCHEDULES.forEach((s) => { pageNameMap[s.pageId] = s.pageName; });

export default function SchedulerCalendar() {
  const [monthIdx, setMonthIdx] = useState(0);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const month = MONTHS[monthIdx];
  const calendarMap = buildCalendarMap();

  const cells: (number | null)[] = [
    ...Array(month.startDow).fill(null),
    ...Array.from({ length: month.days }, (_, i) => i + 1),
  ];

  // Today is July 3 2026
  const isToday = (day: number) => month.name === 'July' && day === 3;

  /** Build a full ISO date string for the currently-displayed month + a day number */
  const toDateKey = (day: number): string => {
    const monthNum = monthIdx === 0 ? 7 : 8;
    return `2026-${String(monthNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const selectedDateStr = selectedDay ? toDateKey(selectedDay) : null;
  const selectedPosts = selectedDateStr ? getPostsByDate(selectedDateStr) : [];

  return (
    <div className="space-y-4">
      {/* Month nav */}
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-foreground">
          {month.name} {month.year}
        </h3>
        <div className="flex gap-1">
          <button
            onClick={() => { setMonthIdx(Math.max(0, monthIdx - 1)); setSelectedDay(null); }}
            disabled={monthIdx === 0}
            className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground transition-colors disabled:opacity-30"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => { setMonthIdx(Math.min(MONTHS.length - 1, monthIdx + 1)); setSelectedDay(null); }}
            disabled={monthIdx === MONTHS.length - 1}
            className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground transition-colors disabled:opacity-30"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex gap-5 items-start">
        {/* Calendar grid */}
        <div className="flex-1 min-w-0 space-y-2">
          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1">
            {DAYS_OF_WEEK.map((d) => (
              <div key={d} className="text-center text-[11px] font-semibold text-muted-foreground py-1.5">{d}</div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((day, i) => {
              // Use full ISO date key to avoid month collisions (July 10 ≠ August 10)
              const posts = day ? (calendarMap[toDateKey(day)] ?? []) : [];
              const today = day !== null && isToday(day);
              const selected = day === selectedDay;
              return (
                <button
                  key={i}
                  onClick={() => day && setSelectedDay(day === selectedDay ? null : day)}
                  disabled={!day}
                  className={`min-h-[68px] rounded-xl p-2 text-left border transition-all duration-150 ${
                    !day
                      ? 'opacity-0 pointer-events-none border-transparent'
                      : selected
                      ? 'border-indigo-500/60 bg-indigo-500/15 shadow-sm shadow-indigo-500/10'
                      : today
                      ? 'border-indigo-500/40 bg-indigo-500/8 hover:border-indigo-500/60'
                      : posts.length > 0
                      ? 'border-border/60 bg-foreground/[0.025] hover:border-indigo-500/30 hover:bg-indigo-500/5'
                      : 'border-border/20 bg-transparent hover:border-border/50'
                  }`}
                >
                  {day && (
                    <>
                      <span className={`text-xs font-semibold ${today ? 'text-indigo-400' : selected ? 'text-indigo-300' : 'text-muted-foreground'}`}>
                        {day}
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-[3px]">
                        {posts.slice(0, 5).map((p, pi) => (
                          <span
                            key={pi}
                            title={pageNameMap[p.pageId]}
                            className={`w-2 h-2 rounded-full ${p.pageDotColor} ${p.status === 'failed' ? 'ring-1 ring-red-400' : p.status === 'retry' ? 'ring-1 ring-orange-400' : ''}`}
                          />
                        ))}
                        {posts.length > 5 && (
                          <span className="text-[9px] text-muted-foreground leading-tight">+{posts.length - 5}</span>
                        )}
                      </div>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Day detail panel */}
        <AnimatePresence>
          {selectedDay && (
            <motion.div
              initial={{ opacity: 0, x: 20, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 260 }}
              exit={{ opacity: 0, x: 20, width: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="shrink-0 w-[260px] glass-card rounded-2xl p-4 overflow-hidden"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {month.name} {selectedDay}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {selectedPosts.length} post{selectedPosts.length !== 1 ? 's' : ''} scheduled
                  </p>
                </div>
                <button
                  onClick={() => setSelectedDay(null)}
                  className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {selectedPosts.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">No posts on this day.</p>
              ) : (
                <div className="space-y-2">
                  {selectedPosts.map((p) => {
                    const sched = DEMO_PAGE_SCHEDULES.find((s) => s.pageId === p.pageId);
                    const meta = STATUS_META[p.status];
                    return (
                      <div key={p.id} className="bg-foreground/[0.03] border border-border/30 rounded-xl p-3">
                        <div className="flex items-start gap-2">
                          <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${sched?.pageColor ?? 'from-gray-500 to-gray-600'} flex items-center justify-center text-white text-[9px] font-bold shrink-0`}>
                            {sched?.pageInitials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-foreground truncate">{p.title}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{sched?.pageName}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {formatTime12h(p.scheduledTime)}
                          </div>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${meta.color} ${meta.bg} ${meta.border}`}>
                            {meta.label}
                          </span>
                        </div>
                        {p.hashtags.length > 0 && (
                          <p className="text-[9px] text-indigo-400/70 mt-1.5 truncate">
                            {p.hashtags.slice(0, 3).join(' ')}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 pt-3 border-t border-border/30">
        {DEMO_PAGE_SCHEDULES.map((s) => (
          <div key={s.pageId} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${s.pageDotColor}`} />
            <span className="text-[11px] text-muted-foreground">{s.pageName}</span>
            {s.paused && <span className="text-[9px] text-amber-400 bg-amber-400/10 px-1 rounded">paused</span>}
          </div>
        ))}
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-gray-400 ring-1 ring-red-400" />
          <span className="text-[11px] text-muted-foreground">Failed</span>
        </div>
      </div>
    </div>
  );
}
