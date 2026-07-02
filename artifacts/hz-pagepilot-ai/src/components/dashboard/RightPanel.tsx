import { motion } from 'framer-motion';
import { Book, CheckCircle2, AlertTriangle, RefreshCw, Sparkles, BrainCircuit } from 'lucide-react';

const activities = [
  { id: 1, text: "New page 'TechBuzz PH' connected", time: "2 min ago", icon: Book, color: "text-blue-500", bg: "bg-blue-500/10" },
  { id: 2, text: "Post published on 'FoodieFinds MNL'", time: "15 min ago", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { id: 3, text: "Failed post on 'StyleHub' — retrying", time: "1 hr ago", icon: AlertTriangle, color: "text-red-500", bg: "bg-red-500/10" },
  { id: 4, text: "Smart Scheduler synced 12 pages", time: "3 hrs ago", icon: RefreshCw, color: "text-indigo-500", bg: "bg-indigo-500/10" },
  { id: 5, text: "AI generated 5 content drafts", time: "5 hrs ago", icon: Sparkles, color: "text-violet-500", bg: "bg-violet-500/10" },
];

const recommendations = [
  "Post between 7–9 PM for 2.3× more reach",
  "5 pages haven't posted in 7+ days",
  "Content with video gets 4× more engagement"
];

export default function RightPanel() {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="hidden xl:flex flex-col w-[320px] border-l border-border/50 bg-background/40 backdrop-blur-[20px] h-[calc(100vh-72px)] overflow-y-auto sticky top-[72px]"
    >
      {/* Recent Activities */}
      <div className="p-6 border-b border-border/50">
        <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">Recent Activities</h3>
        <div className="space-y-4">
          {activities.map((item) => (
            <div key={item.id} className="flex gap-3 group">
              <div className={`mt-0.5 p-1.5 rounded-full shrink-0 ${item.bg} ${item.color}`}>
                <item.icon className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground leading-tight mb-1 group-hover:text-primary transition-colors">{item.text}</p>
                <p className="text-xs text-muted-foreground">{item.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Storage Usage */}
      <div className="p-6 border-b border-border/50">
        <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">Storage Usage</h3>
        <div className="mb-2 flex justify-between text-xs font-medium">
          <span className="text-foreground">6.8 GB used</span>
          <span className="text-muted-foreground">3.2 GB free</span>
        </div>
        <div className="h-2 w-full bg-foreground/10 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full" style={{ width: '68%' }} />
        </div>
      </div>

      {/* Last Synchronization */}
      <div className="p-6 border-b border-border/50">
        <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">Last Sync</h3>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-medium text-foreground">47 pages synced</span>
            </div>
            <p className="text-xs text-muted-foreground">Today at 09:41 AM</p>
          </div>
        </div>
        <button className="w-full py-2 px-4 rounded-lg border border-border hover:bg-foreground/5 text-sm font-medium transition-colors active:scale-[0.98]">
          Sync Now
        </button>
      </div>

      {/* AI Recommendations */}
      <div className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <BrainCircuit className="w-4 h-4 text-indigo-500" />
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">AI Recommendations</h3>
        </div>
        <div className="space-y-3">
          {recommendations.map((rec, i) => (
            <div key={i} className="p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/10 flex gap-3 items-start">
              <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <p className="text-sm text-foreground font-medium leading-snug">{rec}</p>
            </div>
          ))}
        </div>
      </div>
      
    </motion.div>
  );
}