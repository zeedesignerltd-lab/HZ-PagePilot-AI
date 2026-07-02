import { motion, type Variants } from 'framer-motion';
import { LucideIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  trend: string;
  trendDirection: 'up' | 'down';
  icon: LucideIcon;
  iconColor: 'indigo' | 'violet' | 'emerald' | 'amber' | 'blue' | 'green' | 'red' | 'orange';
}

const colorMap = {
  indigo: 'bg-indigo-500/10 text-indigo-500 dark:text-indigo-400',
  violet: 'bg-violet-500/10 text-violet-500 dark:text-violet-400',
  emerald: 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400',
  amber: 'bg-amber-500/10 text-amber-500 dark:text-amber-400',
  blue: 'bg-blue-500/10 text-blue-500 dark:text-blue-400',
  green: 'bg-green-500/10 text-green-500 dark:text-green-400',
  red: 'bg-red-500/10 text-red-500 dark:text-red-400',
  orange: 'bg-orange-500/10 text-orange-500 dark:text-orange-400',
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 24 } },
};

export default function MetricCard({ title, value, trend, trendDirection, icon: Icon, iconColor }: MetricCardProps) {
  return (
    <motion.div 
      variants={itemVariants}
      className="relative p-5 rounded-2xl bg-background/40 backdrop-blur-[16px] border border-border/50 hover:-translate-y-1 transition-all duration-300 overflow-hidden group shadow-sm hover:shadow-md"
      data-testid={`metric-card-${title.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <div className="absolute top-0 right-0 p-32 bg-gradient-to-br from-foreground/5 to-transparent rounded-full blur-3xl -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className={`p-3 rounded-xl ${colorMap[iconColor]}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-background/50 border border-border/50 ${trendDirection === 'up' ? 'text-emerald-500' : 'text-red-500'}`}>
          {trendDirection === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          <span>{trend}</span>
        </div>
      </div>
      
      <div className="relative z-10">
        <h3 className="text-3xl font-bold tracking-tight text-foreground mb-1">{value}</h3>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
      </div>
    </motion.div>
  );
}