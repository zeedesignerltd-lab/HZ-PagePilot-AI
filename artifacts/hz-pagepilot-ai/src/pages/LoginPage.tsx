import { useState } from 'react';
import { useLocation } from 'wouter';
import { useTheme } from '@/components/ThemeProvider';
import { FaFacebook } from 'react-icons/fa';
import { SiMeta } from 'react-icons/si';
import { Sun, Moon, Eye, EyeOff, Zap } from 'lucide-react';

export default function LoginPage() {
  const { theme, setTheme } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [, setLocation] = useLocation();

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setLocation('/dashboard');
  };
  
  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden transition-colors duration-500">
      
      {/* Background Gradients */}
      <div 
        className="absolute inset-0 z-0 transition-opacity duration-700 dark:opacity-100 opacity-0"
        style={{
          background: 'radial-gradient(circle at 50% 0%, #1e1b4b 0%, #0F1117 60%)',
        }}
      />
      <div 
        className="absolute inset-0 z-0 transition-opacity duration-700 dark:opacity-0 opacity-100"
        style={{
          background: 'radial-gradient(circle at 50% 0%, #e0e7ff 0%, #F8F8FF 60%)',
        }}
      />

      {/* Floating Orbs */}
      <div 
        className="floating-orb-1 top-[-10%] left-[-10%] dark:bg-indigo-600 bg-indigo-300"
      />
      <div 
        className="floating-orb-2 bottom-[-10%] right-[-5%] dark:bg-violet-600 bg-violet-300"
      />

      {/* Theme Toggle */}
      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className="absolute top-6 right-6 p-3 rounded-full glass-card hover:scale-105 transition-transform z-20 text-foreground"
        data-testid="button-theme-toggle"
        aria-label="Toggle theme"
      >
        {theme === 'dark' ? (
          <Sun className="w-5 h-5 text-indigo-400" />
        ) : (
          <Moon className="w-5 h-5 text-indigo-600" />
        )}
      </button>

      {/* Main Login Card */}
      <div className="glass-card w-full max-w-[440px] p-8 md:p-10 rounded-2xl z-10 flex flex-col items-center mx-4 relative">
        
        {/* Logo Lockup */}
        <div className="flex items-center gap-3 mb-8" data-testid="container-logo">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-white" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 5v14M11 5v14M4 12h7" />
              <path d="M14 5h6l-6 14h6" />
            </svg>
          </div>
          <span className="text-2xl font-bold tracking-tight text-foreground">
            HZ <span className="font-semibold text-foreground/80">PagePilot</span> <span className="text-primary font-medium">AI</span>
          </span>
        </div>

        {/* Headlines */}
        <div className="text-center w-full mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground mb-2" data-testid="text-headline">
            Welcome back
          </h1>
          <p className="text-sm text-muted-foreground" data-testid="text-subheadline">
            Sign in to access your intelligence dashboard.
          </p>
        </div>

        {/* Form */}
        <form className="w-full space-y-5" onSubmit={handleSignIn} data-testid="form-login">
          
          <div className="space-y-4">
            <div className="relative group">
              <input 
                type="email"
                id="email"
                className="peer w-full bg-background/50 border border-border rounded-xl px-4 pt-5 pb-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-300 placeholder-transparent"
                placeholder="name@company.com"
                data-testid="input-email"
                required
              />
              <label 
                htmlFor="email" 
                className="absolute left-4 top-3.5 z-10 origin-[0] -translate-y-2 scale-75 transform text-sm text-muted-foreground duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-2 peer-focus:scale-75 peer-focus:text-primary pointer-events-none"
              >
                Email address
              </label>
            </div>

            <div className="relative group">
              <input 
                type={showPassword ? "text" : "password"}
                id="password"
                className="peer w-full bg-background/50 border border-border rounded-xl px-4 pr-12 pt-5 pb-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-300 placeholder-transparent"
                placeholder="Password"
                data-testid="input-password"
                required
              />
              <label 
                htmlFor="password" 
                className="absolute left-4 top-3.5 z-10 origin-[0] -translate-y-2 scale-75 transform text-sm text-muted-foreground duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-2 peer-focus:scale-75 peer-focus:text-primary pointer-events-none"
              >
                Password
              </label>
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                data-testid="button-toggle-password"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between w-full">
            <label className="flex items-center gap-2 cursor-pointer group">
              <div className="relative flex items-center justify-center w-4 h-4">
                <input 
                  type="checkbox" 
                  className="peer appearance-none w-4 h-4 border border-border rounded-[4px] bg-background/50 checked:bg-primary checked:border-primary transition-colors cursor-pointer"
                  data-testid="checkbox-remember"
                />
                <svg className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors select-none">
                Remember me
              </span>
            </label>

            <a href="#" className="text-sm text-primary hover:text-primary/80 transition-colors font-medium" data-testid="link-forgot-password">
              Forgot password?
            </a>
          </div>

          <button 
            type="submit"
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl py-3.5 text-sm font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all duration-200"
            data-testid="button-submit"
          >
            Sign In
          </button>
        </form>

        <div className="w-full flex items-center gap-3 my-8" data-testid="container-divider">
          <div className="h-[1px] flex-1 bg-border"></div>
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">or continue with</span>
          <div className="h-[1px] flex-1 bg-border"></div>
        </div>

        <div className="w-full space-y-3">
          {/* Facebook — Coming Soon */}
          <div className="relative">
            <button 
              type="button"
              disabled
              className="w-full bg-[#1877F2]/5 border border-[#1877F2]/15 text-[#1877F2]/50 rounded-xl py-3 px-4 text-sm font-medium flex items-center gap-3 cursor-not-allowed opacity-60"
              data-testid="button-login-facebook"
            >
              <FaFacebook className="w-5 h-5 shrink-0" />
              <span className="flex-1 text-left">Continue with Facebook</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/20 tracking-wide uppercase shrink-0">
                Coming Soon
              </span>
            </button>
          </div>

          {/* Meta — Coming Soon */}
          <div className="relative">
            <button 
              type="button"
              disabled
              className="w-full bg-[#0082FB]/5 border border-[#0082FB]/15 text-foreground/50 rounded-xl py-3 px-4 text-sm font-medium flex items-center gap-3 cursor-not-allowed opacity-60"
              data-testid="button-login-meta"
            >
              <SiMeta className="w-5 h-5 text-[#0082FB]/50 shrink-0" />
              <span className="flex-1 text-left">Connect with Meta</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/20 tracking-wide uppercase shrink-0">
                Coming Soon
              </span>
            </button>
          </div>
        </div>

        {/* Demo Login divider */}
        <div className="w-full flex items-center gap-3 mt-6 mb-4">
          <div className="h-[1px] flex-1 bg-border/60"></div>
          <span className="text-xs text-muted-foreground/70 font-medium uppercase tracking-wider">or</span>
          <div className="h-[1px] flex-1 bg-border/60"></div>
        </div>

        {/* Demo Login button */}
        <button
          type="button"
          onClick={() => setLocation('/dashboard')}
          className="w-full relative group flex items-center justify-center gap-2.5 rounded-xl py-3.5 px-4 text-sm font-semibold transition-all duration-200 active:scale-[0.98] overflow-hidden border border-indigo-500/30 hover:border-indigo-500/60 bg-indigo-500/10 hover:bg-indigo-500/15 text-indigo-400 hover:text-indigo-300"
          data-testid="button-demo-login"
        >
          {/* Subtle animated shimmer */}
          <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-indigo-400/10 to-transparent pointer-events-none" />
          <Zap className="w-4 h-4 shrink-0 fill-current" />
          Try Demo — No Login Required
        </button>

        <p className="mt-8 text-sm text-muted-foreground text-center" data-testid="text-signup">
          Don't have an account?{' '}
          <a href="#" className="text-primary hover:text-primary/80 transition-colors font-semibold" data-testid="link-signup">
            Sign up
          </a>
        </p>

      </div>
    </div>
  );
}
