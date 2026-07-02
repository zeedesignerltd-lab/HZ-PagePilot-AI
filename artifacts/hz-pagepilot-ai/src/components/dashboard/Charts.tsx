import { motion, type Variants } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar,
  LineChart, Line, Legend,
  PieChart, Pie, Cell
} from 'recharts';

// Data
const followersData = [
  { month: 'Jan', followers: 12400 },
  { month: 'Feb', followers: 14100 },
  { month: 'Mar', followers: 17800 },
  { month: 'Apr', followers: 21300 },
  { month: 'May', followers: 26700 },
  { month: 'Jun', followers: 31200 },
];

const reachData = [
  { week: 'W1', reach: 84000 },
  { week: 'W2', reach: 97000 },
  { week: 'W3', reach: 112000 },
  { week: 'W4', reach: 89000 },
  { week: 'W5', reach: 134000 },
  { week: 'W6', reach: 158000 },
];

const activityData = [
  { day: 'Mon', scheduled: 18, published: 14 },
  { day: 'Tue', scheduled: 25, published: 22 },
  { day: 'Wed', scheduled: 20, published: 18 },
  { day: 'Thu', scheduled: 34, published: 31 },
  { day: 'Fri', scheduled: 38, published: 35 },
  { day: 'Sat', scheduled: 15, published: 12 },
  { day: 'Sun', scheduled: 12, published: 9 },
];

const uploadData = [
  { name: 'Success', value: 94.2, color: '#10b981' }, // emerald-500
  { name: 'Pending', value: 2.7, color: '#f59e0b' },  // amber-500
  { name: 'Failed', value: 3.1, color: '#ef4444' },   // red-500
];

const chartVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

// Custom tooltip for styled appearance
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background/90 backdrop-blur-md border border-border/50 p-3 rounded-lg shadow-xl">
        <p className="text-sm font-medium mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-muted-foreground">{entry.name}:</span>
            <span className="font-bold text-foreground">
              {typeof entry.value === 'number' && entry.value > 1000 ? `${(entry.value / 1000).toFixed(1)}k` : entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function Charts() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      
      {/* Followers Growth */}
      <motion.div variants={chartVariants} initial="hidden" animate="show" className="p-5 rounded-2xl bg-background/40 backdrop-blur-[16px] border border-border/50 shadow-sm flex flex-col h-[320px]">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-foreground">Followers Growth</h3>
          <p className="text-sm text-muted-foreground">Total audience across all pages</p>
        </div>
        <div className="flex-1 w-full min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={followersData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorFollowers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
              <RechartsTooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="followers" name="Followers" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorFollowers)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Reach Analytics */}
      <motion.div variants={chartVariants} initial="hidden" animate="show" className="p-5 rounded-2xl bg-background/40 backdrop-blur-[16px] border border-border/50 shadow-sm flex flex-col h-[320px]">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-foreground">Reach Analytics</h3>
          <p className="text-sm text-muted-foreground">Weekly unique users reached</p>
        </div>
        <div className="flex-1 w-full min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reachData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
              <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
              <Bar dataKey="reach" name="Reach" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Weekly Posting Activity */}
      <motion.div variants={chartVariants} initial="hidden" animate="show" className="p-5 rounded-2xl bg-background/40 backdrop-blur-[16px] border border-border/50 shadow-sm flex flex-col h-[320px]">
        <div className="mb-4 flex justify-between items-start">
          <div>
            <h3 className="text-lg font-bold text-foreground">Weekly Posting Activity</h3>
            <p className="text-sm text-muted-foreground">Scheduled vs Published posts</p>
          </div>
        </div>
        <div className="flex-1 w-full min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={activityData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
              <RechartsTooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
              <Line type="monotone" dataKey="scheduled" name="Scheduled" stroke="#64748b" strokeWidth={2} dot={false} strokeDasharray="4 4" />
              <Line type="monotone" dataKey="published" name="Published" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Upload Success Rate */}
      <motion.div variants={chartVariants} initial="hidden" animate="show" className="p-5 rounded-2xl bg-background/40 backdrop-blur-[16px] border border-border/50 shadow-sm flex flex-col h-[320px]">
        <div className="mb-2">
          <h3 className="text-lg font-bold text-foreground">Upload Success Rate</h3>
          <p className="text-sm text-muted-foreground">Overall reliability metric</p>
        </div>
        <div className="flex-1 w-full min-h-0 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={uploadData}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                stroke="none"
              >
                {uploadData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-3xl font-bold text-foreground">94.2%</span>
            <span className="text-sm text-muted-foreground font-medium">Success</span>
          </div>
        </div>
      </motion.div>

    </div>
  );
}