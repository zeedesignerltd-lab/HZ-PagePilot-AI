import { Users, Globe, PlayCircle, PauseCircle, CalendarClock, CheckCircle, XCircle, ListTodo } from 'lucide-react';
import { motion } from 'framer-motion';
import Sidebar from '@/components/dashboard/Sidebar';
import TopNav from '@/components/dashboard/TopNav';
import MetricCard from '@/components/dashboard/MetricCard';
import Charts from '@/components/dashboard/Charts';
import RightPanel from '@/components/dashboard/RightPanel';

const metrics = [
  { title: "Total Facebook Accounts", value: "12", trend: "+2 this month", trendDirection: "up" as const, icon: Users, color: "indigo" as const },
  { title: "Total Facebook Pages", value: "47", trend: "+5 this month", trendDirection: "up" as const, icon: Globe, color: "violet" as const },
  { title: "Active Pages", value: "38", trend: "+3 this week", trendDirection: "up" as const, icon: PlayCircle, color: "emerald" as const },
  { title: "Paused Pages", value: "9", trend: "-1 this week", trendDirection: "down" as const, icon: PauseCircle, color: "amber" as const },
  { title: "Scheduled Posts", value: "124", trend: "+18 today", trendDirection: "up" as const, icon: CalendarClock, color: "blue" as const },
  { title: "Published Posts", value: "3,847", trend: "+64 today", trendDirection: "up" as const, icon: CheckCircle, color: "green" as const },
  { title: "Failed Posts", value: "7", trend: "-3 vs last week", trendDirection: "down" as const, icon: XCircle, color: "red" as const },
  { title: "Pending Tasks", value: "23", trend: "5 urgent", trendDirection: "up" as const, icon: ListTodo, color: "orange" as const },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04 }
  }
};

export default function DashboardPage() {
  return (
    <div className="flex h-screen w-full bg-background overflow-hidden relative">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40 dark:opacity-20 transition-opacity duration-500">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-500/30 blur-[100px]" />
        <div className="absolute top-[20%] right-[-5%] w-[400px] h-[400px] rounded-full bg-violet-500/20 blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[20%] w-[600px] h-[600px] rounded-full bg-blue-500/20 blur-[120px]" />
      </div>

      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <TopNav />
        
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="p-6 md:p-8 max-w-[1600px] mx-auto w-full">
            
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-2">Overview</h1>
              <p className="text-muted-foreground text-lg">Your intelligence command center.</p>
            </div>

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6"
            >
              {metrics.map((metric, i) => (
                <MetricCard
                  key={i}
                  title={metric.title}
                  value={metric.value}
                  trend={metric.trend}
                  trendDirection={metric.trendDirection}
                  icon={metric.icon}
                  iconColor={metric.color}
                />
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Charts />
            </motion.div>

          </div>
        </div>
      </div>

      <RightPanel />

    </div>
  );
}