import { Search, Bell, Sun, Moon } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';

export default function TopNav() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="sticky top-0 z-20 w-full h-[72px] flex items-center justify-between px-6 border-b border-border/50 bg-background/60 backdrop-blur-[20px]">
      
      {/* Mobile Logo (hidden on md) */}
      <div className="md:hidden flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 text-white" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 5v14M11 5v14M4 12h7" />
            <path d="M14 5h6l-6 14h6" />
          </svg>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex-1 max-w-xl hidden md:flex items-center ml-4">
        <div className="relative w-full group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input 
            type="search"
            placeholder="Search pages, posts, accounts…"
            className="w-full bg-foreground/5 border border-transparent rounded-full pl-10 pr-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 focus:bg-background/80 transition-all placeholder:text-muted-foreground/70"
            data-testid="input-global-search"
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4 ml-auto">
        <button className="relative p-2 rounded-full hover:bg-foreground/5 transition-colors text-muted-foreground hover:text-foreground">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full border border-background"></span>
        </button>

        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-full hover:bg-foreground/5 transition-colors text-muted-foreground hover:text-foreground"
          data-testid="button-theme-toggle"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5" />
          ) : (
            <Moon className="w-5 h-5" />
          )}
        </button>

        <div className="h-6 w-px bg-border mx-1 hidden sm:block"></div>

        <div className="flex items-center gap-3 cursor-pointer">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-foreground">Alex Morgan</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-semibold text-xs shrink-0">
            AM
          </div>
        </div>
      </div>
    </div>
  );
}