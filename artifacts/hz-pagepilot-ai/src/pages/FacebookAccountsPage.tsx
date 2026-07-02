import { useState } from 'react';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import {
  Search, RefreshCw, Plus, Eye, RotateCcw, Unplug,
  CheckCircle2, AlertTriangle, Clock, Globe, ChevronRight,
  Zap,
} from 'lucide-react';
import { FaFacebook } from 'react-icons/fa';
import { SiMeta } from 'react-icons/si';
import Sidebar from '@/components/dashboard/Sidebar';
import TopNav from '@/components/dashboard/TopNav';

// ─── Sample data ──────────────────────────────────────────────────────────────
const DEMO_ACCOUNTS = [
  {
    id: 1,
    name: 'Alex Morgan',
    email: 'alex.morgan@gmail.com',
    initials: 'AM',
    avatarGradient: 'from-indigo-500 to-violet-600',
    status: 'connected' as const,
    pages: 12,
    lastSync: '5 minutes ago',
  },
  {
    id: 2,
    name: 'Sarah Chen',
    email: 'sarah.chen@techco.com',
    initials: 'SC',
    avatarGradient: 'from-emerald-500 to-teal-600',
    status: 'connected' as const,
    pages: 8,
    lastSync: '2 hours ago',
  },
  {
    id: 3,
    name: 'Marcus Rivera',
    email: 'm.rivera@agency.io',
    initials: 'MR',
    avatarGradient: 'from-rose-500 to-pink-600',
    status: 'expired' as const,
    pages: 15,
    lastSync: '2 days ago',
  },
  {
    id: 4,
    name: 'Priya Nair',
    email: 'priya.nair@brand.com',
    initials: 'PN',
    avatarGradient: 'from-amber-500 to-orange-600',
    status: 'connected' as const,
    pages: 7,
    lastSync: '45 minutes ago',
  },
  {
    id: 5,
    name: 'Daniel Park',
    email: 'd.park@socialcorp.com',
    initials: 'DP',
    avatarGradient: 'from-blue-500 to-cyan-600',
    status: 'connected' as const,
    pages: 5,
    lastSync: '30 minutes ago',
  },
];

// ─── Sub-components ────────────────────────────────────────────────────────────

const StatusBadge = ({ status }: { status: 'connected' | 'expired' }) => {
  if (status === 'connected') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-500 border border-emerald-500/20">
        <CheckCircle2 className="w-3 h-3" />
        Connected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-red-500/15 text-red-400 border border-red-500/20">
      <AlertTriangle className="w-3 h-3" />
      Expired
    </span>
  );
};

interface Account {
  id: number;
  name: string;
  email: string;
  initials: string;
  avatarGradient: string;
  status: 'connected' | 'expired';
  pages: number;
  lastSync: string;
}

const AccountCard = ({
  account,
  index,
}: {
  account: Account;
  index: number;
}) => {
  const [refreshing, setRefreshing] = useState(false);
  const [, setLocation] = useLocation();

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: 'easeOut' }}
      className="relative group glass-card rounded-2xl p-6 flex flex-col gap-4 hover:border-indigo-500/30 transition-all duration-300"
      data-testid={`account-card-${account.id}`}
    >
      {/* Subtle hover glow */}
      <div className="absolute inset-0 rounded-2xl bg-indigo-500/0 group-hover:bg-indigo-500/[0.03] transition-colors duration-300 pointer-events-none" />

      {/* ── Top row: Avatar + Info + Status ── */}
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div
          className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${account.avatarGradient} flex items-center justify-center text-white text-lg font-bold shadow-lg shrink-0`}
        >
          {account.initials}
        </div>

        {/* Name / email */}
        <div className="flex-1 min-w-0">
          <p className="text-base font-semibold text-foreground truncate">{account.name}</p>
          <p className="text-xs text-muted-foreground truncate mt-0.5">{account.email}</p>
          <div className="mt-2">
            <StatusBadge status={account.status} />
          </div>
        </div>
      </div>

      {/* ── Meta info row ── */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2 bg-foreground/[0.04] rounded-xl px-3 py-2.5">
          <Globe className="w-4 h-4 text-indigo-400 shrink-0" />
          <div>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">Pages</p>
            <p className="text-sm font-bold text-foreground">{account.pages}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-foreground/[0.04] rounded-xl px-3 py-2.5">
          <Clock className="w-4 h-4 text-violet-400 shrink-0" />
          <div>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">Last Sync</p>
            <p className="text-xs font-semibold text-foreground truncate">{account.lastSync}</p>
          </div>
        </div>
      </div>

      {/* ── Action buttons ── */}
      <div className="flex gap-2 flex-wrap pt-1 border-t border-border/50">
        {/* View Pages */}
        <button
          type="button"
          onClick={() => setLocation(`/facebook-pages?account=${account.id}`)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 hover:text-indigo-300 border border-indigo-500/20 hover:border-indigo-500/40 transition-all duration-150 active:scale-[0.97]"
          data-testid={`btn-view-pages-${account.id}`}
        >
          <Eye className="w-3.5 h-3.5" />
          View Pages
        </button>

        {/* Refresh */}
        <button
          type="button"
          onClick={handleRefresh}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-foreground/[0.05] hover:bg-foreground/10 text-muted-foreground hover:text-foreground border border-border/50 hover:border-border transition-all duration-150 active:scale-[0.97]"
          data-testid={`btn-refresh-${account.id}`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>

        {/* Reconnect — only meaningful when expired */}
        {account.status === 'expired' && (
          <button
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 hover:text-amber-400 border border-amber-500/20 hover:border-amber-500/40 transition-all duration-150 active:scale-[0.97]"
            data-testid={`btn-reconnect-${account.id}`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reconnect
          </button>
        )}

        {/* Disconnect */}
        <button
          type="button"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/[0.07] hover:bg-red-500/15 text-red-400/70 hover:text-red-400 border border-red-500/10 hover:border-red-500/30 transition-all duration-150 active:scale-[0.97] ml-auto"
          data-testid={`btn-disconnect-${account.id}`}
        >
          <Unplug className="w-3.5 h-3.5" />
          Disconnect
        </button>
      </div>
    </motion.div>
  );
};

// ─── Summary pill ─────────────────────────────────────────────────────────────
const SummaryPill = ({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color: string;
}) => (
  <div className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl glass-card ${color}`}>
    <span className="text-xl font-bold text-foreground">{value}</span>
    <span className="text-xs text-muted-foreground font-medium">{label}</span>
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function FacebookAccountsPage() {
  const [search, setSearch] = useState('');

  const filtered = DEMO_ACCOUNTS.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase()),
  );

  const connected = DEMO_ACCOUNTS.filter((a) => a.status === 'connected').length;
  const expired = DEMO_ACCOUNTS.filter((a) => a.status === 'expired').length;
  const totalPages = DEMO_ACCOUNTS.reduce((sum, a) => sum + a.pages, 0);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden relative">

      {/* Background ambience */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40 dark:opacity-20 transition-opacity duration-500">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-indigo-500/30 blur-[100px]" />
        <div className="absolute bottom-[-5%] right-[10%] w-[400px] h-[400px] rounded-full bg-violet-500/20 blur-[100px]" />
      </div>

      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <TopNav />

        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="p-6 md:p-8 max-w-[1400px] mx-auto w-full space-y-8">

            {/* ── Page header ── */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <FaFacebook className="w-6 h-6 text-[#1877F2]" />
                  <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
                    Facebook Accounts
                  </h1>
                </div>
                <p className="text-muted-foreground">
                  Manage all connected Facebook accounts and permissions.
                </p>
              </div>

              {/* Add New Account */}
              <button
                type="button"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all duration-200 shrink-0"
                data-testid="btn-add-account"
              >
                <Plus className="w-4 h-4" />
                Add New Account
              </button>
            </motion.div>

            {/* ── Summary pills ── */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="flex flex-wrap gap-3"
            >
              <SummaryPill label="Total Accounts" value={DEMO_ACCOUNTS.length} color="" />
              <SummaryPill label="Connected" value={connected} color="border-emerald-500/20" />
              <SummaryPill label="Expired" value={expired} color="border-red-500/20" />
              <SummaryPill label="Total Pages" value={totalPages} color="border-indigo-500/20" />
            </motion.div>

            {/* ── Toolbar ── */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.14 }}
              className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
            >
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <label htmlFor="search-accounts" className="sr-only">
                  Search accounts by name or email
                </label>
                <input
                  id="search-accounts"
                  type="text"
                  placeholder="Search accounts by name or email…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-background/50 border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
                  data-testid="input-search-accounts"
                />
              </div>

              {/* Refresh all */}
              <button
                type="button"
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border/60 hover:border-border bg-foreground/[0.04] hover:bg-foreground/[0.07] text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-150 active:scale-[0.98]"
                data-testid="btn-refresh-all"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh All
              </button>

              {/* Divider */}
              <div className="hidden sm:block w-px h-8 bg-border/60" />

              {/* Connect with Facebook — Coming Soon */}
              <button
                type="button"
                disabled
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#1877F2]/15 bg-[#1877F2]/5 text-[#1877F2]/50 text-sm font-medium cursor-not-allowed opacity-60"
                data-testid="btn-connect-facebook"
              >
                <FaFacebook className="w-4 h-4 shrink-0" />
                Connect with Facebook
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/20 uppercase tracking-wide">
                  Soon
                </span>
              </button>

              {/* Connect with Meta App — Coming Soon */}
              <button
                type="button"
                disabled
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#0082FB]/15 bg-[#0082FB]/5 text-foreground/50 text-sm font-medium cursor-not-allowed opacity-60"
                data-testid="btn-connect-meta"
              >
                <SiMeta className="w-4 h-4 text-[#0082FB]/50 shrink-0" />
                Connect with Meta App
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/20 uppercase tracking-wide">
                  Soon
                </span>
              </button>
            </motion.div>

            {/* ── Account cards grid ── */}
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map((account, i) => (
                  <AccountCard key={account.id} account={account} index={i} />
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-24 gap-4 text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
                  <Search className="w-7 h-7 text-indigo-400" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-foreground">No accounts found</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Try a different search term.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="text-sm text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
                >
                  Clear search <ChevronRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {/* ── Demo notice footer ── */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex items-center gap-2.5 p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/15 text-sm text-muted-foreground"
            >
              <Zap className="w-4 h-4 text-indigo-400 shrink-0 fill-current" />
              <span>
                <span className="font-semibold text-indigo-400">Demo Mode</span> — Showing sample
                accounts. Real Facebook OAuth integration coming soon.
              </span>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  );
}
