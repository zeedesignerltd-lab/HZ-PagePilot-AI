import { useState } from 'react';
import { useSearch } from 'wouter';
import { motion } from 'framer-motion';
import {
  Search, Filter, FolderOpen, Video, ImageIcon, FileText,
  HardDrive, CloudUpload, FolderInput, CheckCircle2, XCircle,
  Copy, LayoutGrid, List, MoreHorizontal, Clock, Zap, AlertCircle,
  ChevronDown, Library,
} from 'lucide-react';
import Sidebar from '@/components/dashboard/Sidebar';
import TopNav from '@/components/dashboard/TopNav';

// ─── Demo data ────────────────────────────────────────────────────────────────
const PAGE_NAMES: Record<string, string> = {
  p1: 'TechBuzz PH', p2: 'FoodieFinds MNL', p3: 'StyleHub',
  p4: 'TravelVibe Asia', p5: 'BrandBoost PH', p6: 'SocialCorp Daily',
};

type FileItem = {
  id: string; type: 'video' | 'image' | 'text'; name: string;
  size: string; folder: string; status: 'published' | 'remaining' | 'failed' | 'duplicate';
  duration?: string; addedAt: string; thumbnail?: string;
};

const DEMO_FILES: FileItem[] = [
  { id: 'f1', type: 'video', name: 'Summer_Campaign_Final.mp4', size: '248 MB', folder: 'Campaign 2026', status: 'published', duration: '0:45', addedAt: '2 days ago' },
  { id: 'f2', type: 'video', name: 'Product_Launch_Teaser.mp4', size: '187 MB', folder: 'Product Launch', status: 'remaining', duration: '0:30', addedAt: '5 hrs ago' },
  { id: 'f3', type: 'video', name: 'BTS_Office_Tour.mp4', size: '412 MB', folder: 'Behind The Scenes', status: 'remaining', duration: '2:14', addedAt: '1 day ago' },
  { id: 'f4', type: 'video', name: 'Testimonial_Jane.mp4', size: '95 MB', folder: 'Testimonials', status: 'failed', duration: '1:02', addedAt: '3 days ago' },
  { id: 'f5', type: 'video', name: 'Summer_Campaign_V1.mp4', size: '248 MB', folder: 'Campaign 2026', status: 'duplicate', duration: '0:45', addedAt: '2 days ago' },
  { id: 'f6', type: 'image', name: 'Hero_Banner_July.jpg', size: '4.2 MB', folder: 'Banners', status: 'published', addedAt: '1 day ago' },
  { id: 'f7', type: 'image', name: 'Product_Shot_01.png', size: '6.8 MB', folder: 'Products', status: 'remaining', addedAt: '4 hrs ago' },
  { id: 'f8', type: 'image', name: 'Product_Shot_02.png', size: '7.1 MB', folder: 'Products', status: 'remaining', addedAt: '4 hrs ago' },
  { id: 'f9', type: 'image', name: 'Story_Template_A.jpg', size: '2.3 MB', folder: 'Stories', status: 'published', addedAt: '3 days ago' },
  { id: 'f10', type: 'image', name: 'Story_Template_A_copy.jpg', size: '2.3 MB', folder: 'Stories', status: 'duplicate', addedAt: '3 days ago' },
  { id: 'f11', type: 'text', name: 'New Product Announcement', size: '—', folder: 'Announcements', status: 'published', addedAt: '6 hrs ago' },
  { id: 'f12', type: 'text', name: 'Weekly Tip: Social Media Growth', size: '—', folder: 'Tips & Tricks', status: 'remaining', addedAt: '2 hrs ago' },
  { id: 'f13', type: 'text', name: 'Summer Sale Promo Copy', size: '—', folder: 'Campaign 2026', status: 'failed', addedAt: '1 day ago' },
  { id: 'f14', type: 'video', name: 'Reel_Dance_Trend.mp4', size: '78 MB', folder: 'Reels', status: 'remaining', duration: '0:15', addedAt: '1 hr ago' },
  { id: 'f15', type: 'image', name: 'Logo_Variants_White.png', size: '1.1 MB', folder: 'Brand Assets', status: 'published', addedAt: '5 days ago' },
];

type TabType = 'all' | 'video' | 'image' | 'text';
type StatusFilterType = 'all' | 'published' | 'remaining' | 'failed' | 'duplicate';

const statusColors: Record<string, string> = {
  published: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/20',
  remaining: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20',
  failed: 'bg-red-500/15 text-red-400 border-red-500/20',
  duplicate: 'bg-amber-500/15 text-amber-500 border-amber-500/20',
};

const StatusBadge = ({ status }: { status: string }) => (
  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize ${statusColors[status]}`}>
    {status}
  </span>
);

const typeIcon = (type: string) => {
  if (type === 'video') return <Video className="w-5 h-5 text-indigo-400" />;
  if (type === 'image') return <ImageIcon className="w-5 h-5 text-violet-400" />;
  return <FileText className="w-5 h-5 text-emerald-400" />;
};

const typeBg = (type: string) => {
  if (type === 'video') return 'bg-indigo-500/10';
  if (type === 'image') return 'bg-violet-500/10';
  return 'bg-emerald-500/10';
};

// ─── Upload source button ─────────────────────────────────────────────────────
const UploadSource = ({ icon: Icon, label, iconClass }: {
  icon: React.ElementType; label: string; iconClass: string;
}) => (
  <button
    type="button"
    disabled
    className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-border/60 bg-foreground/[0.03] opacity-60 cursor-not-allowed text-sm font-medium text-muted-foreground"
  >
    <Icon className={`w-4 h-4 shrink-0 ${iconClass}`} />
    {label}
    <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/20 uppercase tracking-wide">
      Soon
    </span>
  </button>
);

// ─── File card ────────────────────────────────────────────────────────────────
const FileCard = ({ file, view }: { file: FileItem; view: 'grid' | 'list' }) => {
  if (view === 'list') {
    return (
      <div className="flex items-center gap-4 px-4 py-3 glass-card rounded-xl hover:border-indigo-500/20 transition-colors group">
        <div className={`w-9 h-9 rounded-lg ${typeBg(file.type)} flex items-center justify-center shrink-0`}>
          {typeIcon(file.type)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
          <p className="text-xs text-muted-foreground">{file.folder} · {file.addedAt}</p>
        </div>
        {file.duration && <span className="text-xs text-muted-foreground font-mono">{file.duration}</span>}
        <span className="text-xs text-muted-foreground hidden sm:block">{file.size}</span>
        <StatusBadge status={file.status} />
        <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-foreground/10">
          <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl overflow-hidden hover:border-indigo-500/30 transition-all duration-300 group">
      <div className={`h-28 ${typeBg(file.type)} flex items-center justify-center`}>
        <div className="opacity-40">{typeIcon(file.type)}</div>
        {file.duration && (
          <span className="absolute bottom-2 right-2 text-[10px] font-mono bg-black/60 text-white px-1.5 py-0.5 rounded">
            {file.duration}
          </span>
        )}
      </div>
      <div className="p-3 space-y-2">
        <p className="text-xs font-semibold text-foreground truncate">{file.name}</p>
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground">{file.folder}</span>
          <StatusBadge status={file.status} />
        </div>
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <span>{file.size}</span>
          <span>{file.addedAt}</span>
        </div>
      </div>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ContentLibraryPage() {
  const rawSearch = useSearch();
  const params = new URLSearchParams(rawSearch);
  const pageFilter = params.get('page');
  const pageName = pageFilter ? PAGE_NAMES[pageFilter] : null;

  const [tab, setTab] = useState<TabType>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilterType>('all');
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [selectedFolder, setSelectedFolder] = useState('all');

  const folders = ['all', ...Array.from(new Set(DEMO_FILES.map((f) => f.folder)))];

  const filtered = DEMO_FILES.filter((f) => {
    const matchTab = tab === 'all' || f.type === tab;
    const matchStatus = statusFilter === 'all' || f.status === statusFilter;
    const matchSearch = f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.folder.toLowerCase().includes(search.toLowerCase());
    const matchFolder = selectedFolder === 'all' || f.folder === selectedFolder;
    return matchTab && matchStatus && matchSearch && matchFolder;
  });

  const stats = {
    total: DEMO_FILES.length,
    published: DEMO_FILES.filter((f) => f.status === 'published').length,
    remaining: DEMO_FILES.filter((f) => f.status === 'remaining').length,
    failed: DEMO_FILES.filter((f) => f.status === 'failed').length,
    duplicate: DEMO_FILES.filter((f) => f.status === 'duplicate').length,
  };

  const tabs: { key: TabType; label: string; icon: React.ElementType }[] = [
    { key: 'all', label: 'All Files', icon: FolderOpen },
    { key: 'video', label: 'Videos', icon: Video },
    { key: 'image', label: 'Images', icon: ImageIcon },
    { key: 'text', label: 'Text Posts', icon: FileText },
  ];

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden relative">
      <div className="absolute inset-0 z-0 pointer-events-none opacity-30 dark:opacity-20">
        <div className="absolute top-0 right-[10%] w-[500px] h-[500px] rounded-full bg-violet-500/25 blur-[120px]" />
        <div className="absolute bottom-0 left-[5%] w-[400px] h-[400px] rounded-full bg-emerald-500/20 blur-[100px]" />
      </div>

      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <TopNav />
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="p-6 md:p-8 max-w-[1400px] mx-auto w-full space-y-6">

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <div className="flex items-end justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Library className="w-6 h-6 text-indigo-400" />
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
                      Content Library
                    </h1>
                  </div>
                  <p className="text-muted-foreground">
                    {pageName ? `Managing content for ${pageName}` : 'All pages · Videos, images, and text posts'}
                  </p>
                </div>
                <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold shadow-lg shadow-primary/20 active:scale-[0.98] transition-all">
                  <CloudUpload className="w-4 h-4" /> Upload Content
                </button>
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {[
                { label: 'Total Files', value: stats.total, icon: FolderOpen, color: 'text-indigo-400' },
                { label: 'Published', value: stats.published, icon: CheckCircle2, color: 'text-emerald-400' },
                { label: 'Remaining', value: stats.remaining, icon: Clock, color: 'text-blue-400' },
                { label: 'Failed', value: stats.failed, icon: XCircle, color: 'text-red-400' },
                { label: 'Duplicates', value: stats.duplicate, icon: Copy, color: 'text-amber-400' },
              ].map((s) => (
                <div key={s.label} className="glass-card rounded-xl p-4 flex items-center gap-3">
                  <s.icon className={`w-5 h-5 ${s.color} shrink-0`} />
                  <div>
                    <p className="text-xl font-bold text-foreground">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </div>
                </div>
              ))}
            </motion.div>

            {/* Upload sources */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-3">Upload From</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <UploadSource icon={FolderInput} label="Folder Upload" iconClass="text-amber-400" />
                <UploadSource icon={HardDrive} label="Google Drive" iconClass="text-blue-400" />
                <UploadSource icon={CloudUpload} label="MEGA" iconClass="text-red-400" />
                <UploadSource icon={FolderOpen} label="Local Folder" iconClass="text-emerald-400" />
              </div>
            </motion.div>

            {/* Tabs + Toolbar */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }}
              className="space-y-4">
              {/* Type tabs */}
              <div className="flex gap-1 p-1 bg-foreground/[0.04] rounded-xl w-fit border border-border/50">
                {tabs.map((t) => (
                  <button key={t.key} onClick={() => setTab(t.key)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                      tab === t.key
                        ? 'bg-background text-foreground shadow-sm border border-border/50'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}>
                    <t.icon className="w-4 h-4" /> {t.label}
                  </button>
                ))}
              </div>

              {/* Search + filters */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <label htmlFor="search-files" className="sr-only">Search files</label>
                  <input
                    id="search-files"
                    type="text"
                    placeholder="Search files or folders…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-background/50 border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
                  />
                </div>
                {/* Status filter */}
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as StatusFilterType)}
                    className="appearance-none pl-9 pr-8 py-2.5 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all cursor-pointer"
                    aria-label="Filter by status"
                  >
                    <option value="all">All Status</option>
                    <option value="published">Published</option>
                    <option value="remaining">Remaining</option>
                    <option value="failed">Failed</option>
                    <option value="duplicate">Duplicate</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                </div>
                {/* Folder filter */}
                <div className="relative">
                  <FolderOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <select
                    value={selectedFolder}
                    onChange={(e) => setSelectedFolder(e.target.value)}
                    className="appearance-none pl-9 pr-8 py-2.5 bg-background/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all cursor-pointer"
                    aria-label="Filter by folder"
                  >
                    {folders.map((f) => (
                      <option key={f} value={f}>{f === 'all' ? 'All Folders' : f}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                </div>
                {/* View toggle */}
                <div className="flex gap-1 p-1 bg-foreground/[0.04] rounded-xl border border-border/50 ml-auto">
                  <button onClick={() => setView('grid')}
                    className={`p-2 rounded-lg transition-all ${view === 'grid' ? 'bg-background shadow-sm border border-border/50 text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    aria-label="Grid view">
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button onClick={() => setView('list')}
                    className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-background shadow-sm border border-border/50 text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    aria-label="List view">
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* File grid / list */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.18 }}>
              <p className="text-xs text-muted-foreground mb-4">{filtered.length} file{filtered.length !== 1 ? 's' : ''}</p>
              {filtered.length > 0 ? (
                view === 'grid' ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {filtered.map((f) => <FileCard key={f.id} file={f} view="grid" />)}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filtered.map((f) => <FileCard key={f.id} file={f} view="list" />)}
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
                    <Library className="w-7 h-7 text-indigo-400" />
                  </div>
                  <p className="text-lg font-semibold text-foreground">No files found</p>
                  <button onClick={() => { setSearch(''); setTab('all'); setStatusFilter('all'); setSelectedFolder('all'); }}
                    className="text-sm text-primary hover:text-primary/80 transition-colors">
                    Clear all filters
                  </button>
                </div>
              )}
            </motion.div>

            {/* Demo notice */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
              className="flex items-center gap-2.5 p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/15 text-sm text-muted-foreground">
              <Zap className="w-4 h-4 text-indigo-400 shrink-0 fill-current" />
              <span><span className="font-semibold text-indigo-400">Demo Mode</span> — Cloud integrations (Google Drive, MEGA) coming soon.</span>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  );
}
