/**
 * SchedulerTemplates — Reusable schedule templates panel
 * Built-in: USA Morning, USA Evening, UK Prime Time, Europe Peak Hours, Weekend Schedule
 * Custom: User-created templates
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit2, Trash2, Copy, Check, Clock, Globe, Zap,
  LayoutTemplate, X, ChevronDown,
} from 'lucide-react';
import {
  SCHEDULE_TEMPLATES, DEMO_PAGE_SCHEDULES, MODE_LABELS, TIMEZONES, formatTime12h,
  type ScheduleTemplate, type SchedulingMode,
} from '@/data/schedulerData';

// ─── Create/Edit Template Modal ───────────────────────────────────────────────
const TemplateModal = ({
  template,
  onClose,
}: {
  template?: ScheduleTemplate;
  onClose: () => void;
}) => {
  const isEdit = !!template;
  const [name, setName] = useState(template?.name ?? '');
  const [description, setDescription] = useState(template?.description ?? '');
  const [timezone, setTimezone] = useState(template?.timezone ?? 'Asia/Manila');
  const [mode, setMode] = useState<SchedulingMode>(template?.mode ?? 'daily');
  const [times, setTimes] = useState<string[]>(template?.times ?? ['09:00']);
  const [smartGap, setSmartGap] = useState(template?.smartTimeGap ?? true);
  const [minGap, setMinGap] = useState(template?.minGapMinutes ?? 5);
  const [maxGap, setMaxGap] = useState(template?.maxGapMinutes ?? 12);
  const [icon, setIcon] = useState(template?.icon ?? '📅');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(onClose, 800);
  };

  const addTime = () => setTimes([...times, '12:00']);
  const removeTime = (i: number) => setTimes(times.filter((_, idx) => idx !== i));
  const updateTime = (i: number, v: string) => setTimes(times.map((t, idx) => idx === i ? v : t));

  const MODES: SchedulingMode[] = ['daily', 'weekly', 'monthly', 'custom', 'recurring'];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 20 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="w-full max-w-lg glass-card rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-foreground">
            {isEdit ? 'Edit Template' : 'Create Template'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Icon + Name row */}
          <div className="flex gap-3">
            <div>
              <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Icon</label>
              <input
                value={icon} onChange={(e) => setIcon(e.target.value)}
                className="w-14 text-center text-xl px-2 py-2 bg-background/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Template Name</label>
              <input
                value={name} onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Asia Morning Rush"
                className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Description</label>
            <input
              value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe when this template should be used"
              className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
            />
          </div>

          {/* Timezone */}
          <div>
            <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Timezone</label>
            <select
              value={timezone} onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
            >
              {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
            </select>
          </div>

          {/* Mode */}
          <div>
            <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Scheduling Mode</label>
            <div className="grid grid-cols-5 gap-1.5">
              {MODES.map((m) => (
                <button key={m} onClick={() => setMode(m)}
                  className={`px-2 py-1.5 rounded-lg text-[11px] font-medium border transition-all capitalize ${
                    mode === m ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400' : 'bg-foreground/[0.04] border-border/50 text-muted-foreground hover:text-foreground'
                  }`}>
                  {MODE_LABELS[m].replace(' Date', '')}
                </button>
              ))}
            </div>
          </div>

          {/* Posting times */}
          <div>
            <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Posting Times</label>
            <div className="space-y-2">
              {times.map((t, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input type="time" value={t} onChange={(e) => updateTime(i, e.target.value)}
                    className="flex-1 px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
                  {times.length > 1 && (
                    <button onClick={() => removeTime(i)} className="p-1.5 rounded-lg hover:bg-red-500/15 text-muted-foreground hover:text-red-400 transition-colors">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
              <button onClick={addTime} className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                <Plus className="w-3.5 h-3.5" /> Add time slot
              </button>
            </div>
          </div>

          {/* Smart Time Gap */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-foreground/[0.03] border border-border/40">
            <div>
              <p className="text-xs font-medium text-foreground">Smart Time Gap</p>
              <p className="text-[11px] text-muted-foreground">Stagger posts with random intervals</p>
            </div>
            <button
              onClick={() => setSmartGap(!smartGap)}
              className={`w-10 h-5.5 rounded-full transition-colors relative ${smartGap ? 'bg-indigo-500' : 'bg-foreground/20'}`}
              role="switch" aria-checked={smartGap}
            >
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${smartGap ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>

          {smartGap && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Min Gap (min)</label>
                <input type="number" value={minGap} min={1} max={30}
                  onChange={(e) => setMinGap(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Max Gap (min)</label>
                <input type="number" value={maxGap} min={1} max={60}
                  onChange={(e) => setMaxGap(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground bg-foreground/[0.05] hover:bg-foreground/10 border border-border/50 transition-all">
            Cancel
          </button>
          <button onClick={handleSave}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${saved ? 'bg-emerald-500 text-white' : 'bg-primary hover:bg-primary/90 text-primary-foreground'}`}>
            {saved ? <><Check className="w-4 h-4" /> Saved!</> : (isEdit ? 'Save Changes' : 'Create Template')}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ─── Template Card ────────────────────────────────────────────────────────────
const TemplateCard = ({
  template, index, onEdit, onApply,
}: {
  template: ScheduleTemplate;
  index: number;
  onEdit: () => void;
  onApply: () => void;
}) => {
  const [applied, setApplied] = useState(false);
  const [pageSelectOpen, setPageSelectOpen] = useState(false);

  const handleApply = () => {
    setApplied(true);
    setPageSelectOpen(false);
    setTimeout(() => setApplied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="glass-card rounded-2xl p-5 flex flex-col gap-4 hover:border-indigo-500/30 transition-all group"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{template.icon}</span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-foreground">{template.name}</h3>
              {template.isCustom && (
                <span className="text-[9px] bg-violet-500/15 text-violet-400 border border-violet-500/20 px-1.5 py-0.5 rounded-full font-semibold">Custom</span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{template.description}</p>
          </div>
        </div>
        <div className="flex gap-1 shrink-0">
          <button onClick={onEdit} className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground hover:text-foreground transition-colors opacity-0 group-hover:opacity-100">
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground hover:text-foreground transition-colors opacity-0 group-hover:opacity-100">
            <Copy className="w-3.5 h-3.5" />
          </button>
          {template.isCustom && (
            <button className="p-1.5 rounded-lg hover:bg-red-500/15 text-muted-foreground hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Meta chips */}
      <div className="flex flex-wrap gap-2">
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground bg-foreground/[0.04] border border-border/40 px-2 py-1 rounded-lg">
          <Globe className="w-3 h-3" /> {template.timezone}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground bg-foreground/[0.04] border border-border/40 px-2 py-1 rounded-lg capitalize">
          {MODE_LABELS[template.mode]}
        </div>
        {template.smartTimeGap && (
          <div className="flex items-center gap-1.5 text-[11px] text-amber-400 bg-amber-400/10 border border-amber-400/20 px-2 py-1 rounded-lg">
            <Zap className="w-3 h-3 fill-current" /> Smart Gap {template.minGapMinutes}–{template.maxGapMinutes}m
          </div>
        )}
      </div>

      {/* Posting times */}
      <div>
        <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide mb-2 flex items-center gap-1">
          <Clock className="w-3 h-3" /> Posting Times ({template.times.length})
        </p>
        <div className="flex flex-wrap gap-1.5">
          {template.times.map((t) => (
            <span key={t} className="text-xs font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-lg">
              {formatTime12h(t)}
            </span>
          ))}
        </div>
      </div>

      {/* Apply button */}
      <div className="relative mt-auto">
        <button
          onClick={() => setPageSelectOpen(!pageSelectOpen)}
          className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition-all ${applied ? 'bg-emerald-500 text-white' : 'bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/25'}`}
        >
          {applied ? <><Check className="w-3.5 h-3.5" /> Applied!</> : <><LayoutTemplate className="w-3.5 h-3.5" /> Apply to Page<ChevronDown className={`w-3.5 h-3.5 ml-auto transition-transform ${pageSelectOpen ? 'rotate-180' : ''}`} /></>}
        </button>
        <AnimatePresence>
          {pageSelectOpen && !applied && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="absolute bottom-full left-0 mb-1 w-full z-30 glass-card rounded-xl border border-border/60 shadow-xl overflow-hidden"
            >
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide px-4 pt-3 pb-1">Apply to page</p>
              {DEMO_PAGE_SCHEDULES.map((s) => (
                <button key={s.pageId} onClick={handleApply}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-foreground hover:bg-foreground/[0.05] transition-colors">
                  <div className={`w-6 h-6 rounded-lg bg-gradient-to-br ${s.pageColor} flex items-center justify-center text-white text-[9px] font-bold`}>
                    {s.pageInitials}
                  </div>
                  {s.pageName}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function SchedulerTemplates() {
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ScheduleTemplate | undefined>();

  const builtIn = SCHEDULE_TEMPLATES.filter((t) => !t.isCustom);
  const custom   = SCHEDULE_TEMPLATES.filter((t) => t.isCustom);

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Schedule Templates</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Reusable time slots and posting patterns you can apply to any page</p>
        </div>
        <button
          onClick={() => { setEditingTemplate(undefined); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20 transition-all active:scale-[0.97]"
        >
          <Plus className="w-3.5 h-3.5" /> New Template
        </button>
      </div>

      {/* Built-in templates */}
      <div>
        <p className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider mb-3">Built-in Templates</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {builtIn.map((t, i) => (
            <TemplateCard
              key={t.id} template={t} index={i}
              onEdit={() => { setEditingTemplate(t); setShowModal(true); }}
              onApply={() => {}}
            />
          ))}
        </div>
      </div>

      {/* Custom templates */}
      {custom.length > 0 && (
        <div>
          <p className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider mb-3">Your Custom Templates</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {custom.map((t, i) => (
              <TemplateCard
                key={t.id} template={t} index={i}
                onEdit={() => { setEditingTemplate(t); setShowModal(true); }}
                onApply={() => {}}
              />
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <TemplateModal
            template={editingTemplate}
            onClose={() => setShowModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
