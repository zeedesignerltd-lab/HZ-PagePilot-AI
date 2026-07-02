import { 
  Users, 
  Globe, 
  Library, 
  CalendarClock, 
  BrainCircuit, 
  BarChart3, 
  Bell, 
  Settings, 
  LayoutDashboard,
  LogOut
} from 'lucide-react';
import { motion } from 'framer-motion';

const navItems = [
  { name: 'Dashboard', icon: LayoutDashboard, active: true },
  { name: 'Facebook Accounts', icon: Users, active: false },
  { name: 'Facebook Pages', icon: Globe, active: false },
  { name: 'Content Library', icon: Library, active: false },
  { name: 'Smart Scheduler', icon: CalendarClock, active: false },
  { name: 'Page Intelligence', icon: BrainCircuit, active: false },
  { name: 'Analytics', icon: BarChart3, active: false },
  { name: 'Notifications', icon: Bell, active: false, badge: 3 },
  { name: 'Settings', icon: Settings, active: false },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  show: { opacity: 1, x: 0 }
};

export default function Sidebar() {
  return (
    <div 
      className="hidden md:flex flex-col w-[240px] h-screen sticky top-0 border-r border-border/50 z-20"
      style={{
        background: 'var(--color-background)', // Fallback
        backgroundColor: 'rgba(var(--background), 0.4)', // Using tailwind vars generally requires standard config. We will use a reliable glass class approach.
      }}
    >
      <div className="absolute inset-0 bg-background/40 backdrop-blur-[20px] -z-10" />
      
      {/* Logo */}
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 shrink-0">
          <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 text-white" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 5v14M11 5v14M4 12h7" />
            <path d="M14 5h6l-6 14h6" />
          </svg>
        </div>
        <span className="text-lg font-bold tracking-tight text-foreground truncate">
          HZ <span className="font-semibold text-foreground/80">PagePilot</span> <span className="text-primary font-medium">AI</span>
        </span>
      </div>

      {/* Nav Items */}
      <motion.div 
        className="flex-1 overflow-y-auto px-4 py-2 space-y-1 scrollbar-hide"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {navItems.map((item) => (
          <motion.a
            key={item.name}
            href={item.name === 'Dashboard' ? '/dashboard' : '#'}
            variants={itemVariants}
            className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 group ${
              item.active 
                ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-medium' 
                : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground'
            }`}
            data-testid={`nav-item-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <div className="flex items-center gap-3">
              <item.icon className={`w-5 h-5 ${item.active ? 'text-indigo-600 dark:text-indigo-400' : 'group-hover:scale-110 transition-transform'}`} />
              <span className="text-sm">{item.name}</span>
            </div>
            {item.badge && (
              <span className="bg-indigo-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {item.badge}
              </span>
            )}
          </motion.a>
        ))}
      </motion.div>

      {/* Bottom User Area */}
      <div className="p-4 border-t border-border/50">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-foreground/5 transition-colors cursor-pointer group">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-semibold text-sm shrink-0">
            AM
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">Alex Morgan</p>
            <p className="text-xs text-muted-foreground truncate">Admin</p>
          </div>
          <LogOut className="w-4 h-4 text-muted-foreground group-hover:text-destructive transition-colors shrink-0" />
        </div>
      </div>
    </div>
  );
}