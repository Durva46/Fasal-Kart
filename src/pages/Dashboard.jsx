import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, animate, useReducedMotion } from 'framer-motion';
import {
  LayoutDashboard,
  Wheat,
  Package,
  Bell,
  UserCheck,
  LogOut,
  IndianRupee,
  TrendingUp,
  CheckCircle2,
  Clock,
  PlusCircle,
  Check,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import dashboardData from '../data/dashboardData.json';
import { useAuth } from '../hooks/useAuth';
import { PageTransition, Card, Badge, Button } from '../components';

/**
 * Animated numeric counter for dashboard KPI cards.
 */
function DashboardCounter({ value, prefix = '', suffix = '' }) {
  const [display, setDisplay] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplay(value);
      return;
    }
    const ctrl = animate(0, value, {
      duration: 1.3,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => ctrl.stop();
  }, [value, shouldReduceMotion]);

  return (
    <span className="tabular-nums">
      {prefix}
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

const ORDER_STATUS_BADGE = {
  'Payout Sent': 'green',
  Delivered: 'cream',
  'In Transit': 'gold',
};

/**
 * Protected Farmer Dashboard with sidebar nav, animated KPI counters,
 * Recharts earnings chart, recent orders table, listed crops, and notifications.
 */
export function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [notifications, setNotifications] = useState(
    dashboardData.notifications
  );

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'crops', label: 'Listed Crops', icon: Wheat },
    { id: 'orders', label: 'Recent Orders', icon: Package },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadCount,
    },
  ];

  const stats = [
    {
      label: 'Total Season Earnings',
      value: 184500,
      prefix: '₹',
      trend: '+18.4%',
      icon: IndianRupee,
      bg: 'bg-fresh/15 text-deep',
    },
    {
      label: 'Active Listed Crops',
      value: dashboardData.listedCrops.length,
      trend: '13 Bids',
      icon: Wheat,
      bg: 'bg-harvest/20 text-soil-dark',
    },
    {
      label: 'Orders Completed',
      value: 28,
      trend: '100% On-Time',
      icon: CheckCircle2,
      bg: 'bg-deep/10 text-deep',
    },
    {
      label: 'Pending Bank Payout',
      value: 24800,
      prefix: '₹',
      trend: 'Due in 12h',
      icon: Clock,
      bg: 'bg-harvest/25 text-harvest-dark',
    },
  ];

  const showOverview = activeTab === 'overview';

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 bg-card rounded-3xl border border-soil/10 shadow-card p-5 space-y-6 lg:sticky lg:top-24">
            {/* User Identity */}
            <div className="flex items-center gap-3 pb-4 border-b border-soil/10">
              <div className="w-12 h-12 rounded-2xl bg-forest-gradient text-white font-heading text-lg font-bold flex items-center justify-center shrink-0 shadow-sm">
                {(user?.name || 'RK')
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-heading text-base font-bold text-deep truncate">
                  {user?.name}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Badge variant="green" size="sm">
                    {user?.role || 'Farmer'}
                  </Badge>
                  <span className="text-xs text-soil/70 truncate">
                    {user?.village}
                  </span>
                </div>
              </div>
            </div>

            {/* Sidebar Nav Items */}
            <nav
              aria-label="Dashboard navigation"
              className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
            >
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={[
                      'min-h-[46px] px-4 py-2.5 rounded-2xl font-heading text-sm font-semibold inline-flex items-center justify-between gap-3 whitespace-nowrap transition-all cursor-pointer',
                      active
                        ? 'bg-deep text-white shadow-sm'
                        : 'text-soil hover:bg-fresh/10 hover:text-deep',
                    ].join(' ')}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge > 0 && (
                      <span
                        className={[
                          'px-2 py-0.5 rounded-full text-xs font-bold',
                          active
                            ? 'bg-harvest text-soil-dark'
                            : 'bg-harvest/25 text-soil-dark',
                        ].join(' ')}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              <Link
                to="/profile"
                className="min-h-[46px] px-4 py-2.5 rounded-2xl font-heading text-sm font-semibold text-soil hover:bg-fresh/10 hover:text-deep inline-flex items-center gap-2.5 whitespace-nowrap transition-colors"
              >
                <UserCheck className="w-4 h-4 shrink-0" />
                <span>Edit Profile</span>
              </Link>
            </nav>

            {/* Quick Sell & Logout */}
            <div className="pt-3 border-t border-soil/10 flex flex-col gap-2.5">
              <Link to="/sell">
                <Button
                  variant="secondary"
                  size="sm"
                  fullWidth
                  leftIcon={<PlusCircle className="w-4 h-4" />}
                >
                  List New Crop
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                fullWidth
                leftIcon={<LogOut className="w-4 h-4" />}
                onClick={handleLogout}
                className="text-red-700 hover:bg-red-50"
              >
                Logout
              </Button>
            </div>
          </aside>

          {/* Main Dashboard Workspace */}
          <div className="lg:col-span-9 space-y-7">
            {/* Greeting Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-deep">
                  Namaste, {user?.name?.split(' ')[0]}!
                </h1>
                <p className="text-sm text-soil/75 mt-1">
                  Here&apos;s your farm sales, mandi payouts, and crop activity
                  summary.
                </p>
              </div>
              <Link to="/profile">
                <Button variant="outline" size="sm">
                  View Profile
                </Button>
              </Link>
            </div>

            {/* Stat Cards with Animated Counters */}
            {showOverview && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {stats.map((stat, idx) => {
                  const Icon = stat.icon;
                  return (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: idx * 0.06 }}
                    >
                      <Card padding="md" className="h-full space-y-3">
                        <div className="flex items-center justify-between">
                          <div
                            className={`w-11 h-11 rounded-2xl ${stat.bg} flex items-center justify-center`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs font-heading font-bold text-fresh-dark bg-fresh/10 px-2.5 py-1 rounded-full">
                            <TrendingUp className="w-3 h-3" />
                            {stat.trend}
                          </span>
                        </div>
                        <div>
                          <p className="font-heading text-2xl font-extrabold text-deep">
                            <DashboardCounter
                              value={stat.value}
                              prefix={stat.prefix}
                            />
                          </p>
                          <p className="text-xs text-soil/75 mt-0.5">
                            {stat.label}
                          </p>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Earnings Chart & Notifications Row */}
            {(showOverview || activeTab === 'notifications') && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {showOverview && (
                  <Card padding="lg" className="xl:col-span-7 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h2 className="font-heading text-lg font-bold text-deep">
                          Monthly Harvest Earnings
                        </h2>
                        <p className="text-xs text-soil/70">
                          Crop sales revenue vs farm input spend (₹)
                        </p>
                      </div>
                      <Badge variant="green" size="sm">
                        Last 6 Months
                      </Badge>
                    </div>

                    <div className="w-full h-64">
                      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                        <AreaChart data={dashboardData.earningsHistory}>
                          <defs>
                            <linearGradient
                              id="earningsGrad"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="5%"
                                stopColor="#4CAF50"
                                stopOpacity={0.35}
                              />
                              <stop
                                offset="95%"
                                stopColor="#4CAF50"
                                stopOpacity={0.02}
                              />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#5D4037"
                            strokeOpacity={0.1}
                          />
                          <XAxis
                            dataKey="month"
                            tick={{ fill: '#5D4037', fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            tickFormatter={(v) => `₹${v / 1000}k`}
                            tick={{ fill: '#5D4037', fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            formatter={(val) =>
                              `₹${Number(val).toLocaleString('en-IN')}`
                            }
                            contentStyle={{
                              borderRadius: '16px',
                              border: '1px solid rgba(93,64,55,0.12)',
                              backgroundColor: '#FFFDF7',
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="earnings"
                            name="Crop Earnings"
                            stroke="#1B5E20"
                            strokeWidth={3}
                            fill="url(#earningsGrad)"
                          />
                          <Area
                            type="monotone"
                            dataKey="inputs"
                            name="Input Spend"
                            stroke="#F9A825"
                            strokeWidth={2}
                            fill="transparent"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>
                )}

                {/* Notifications Panel */}
                <Card
                  padding="lg"
                  className={
                    showOverview ? 'xl:col-span-5 space-y-4' : 'xl:col-span-12 space-y-4'
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-heading text-lg font-bold text-deep flex items-center gap-2">
                      <Bell className="w-5 h-5 text-harvest-dark" />
                      <span>Notifications</span>
                    </h2>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-xs font-heading font-bold text-fresh-dark hover:text-deep inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={[
                          'rounded-2xl p-3.5 border transition-colors',
                          n.unread
                            ? 'bg-fresh/10 border-fresh/30'
                            : 'bg-cream-soft border-soil/10',
                        ].join(' ')}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-heading text-sm font-bold text-deep">
                            {n.title}
                          </p>
                          {n.unread && (
                            <span className="w-2.5 h-2.5 rounded-full bg-fresh shrink-0 mt-1" />
                          )}
                        </div>
                        <p className="text-xs text-soil/80 mt-1 leading-relaxed">
                          {n.detail}
                        </p>
                        <p className="text-[11px] text-soil/60 mt-1.5">
                          {n.time}
                        </p>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}

            {/* Listed Crops Section */}
            {(showOverview || activeTab === 'crops') && (
              <section className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-xl font-bold text-deep">
                    Your Listed Crops
                  </h2>
                  <Link to="/sell">
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<PlusCircle className="w-4 h-4" />}
                    >
                      Sell More
                    </Button>
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {dashboardData.listedCrops.map((lot) => (
                    <Card key={lot.id} padding="md" hoverable className="space-y-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={lot.image}
                          alt={lot.crop}
                          loading="lazy"
                          decoding="async"
                          className="w-16 h-16 rounded-2xl object-cover border border-soil/10 shrink-0"
                        />
                        <div className="min-w-0">
                          <Badge variant="gold" size="sm">
                            {lot.status}
                          </Badge>
                          <h3 className="font-heading text-base font-bold text-deep truncate mt-1">
                            {lot.crop}
                          </h3>
                          <p className="text-xs text-soil/70 truncate">
                            {lot.quantity} · {lot.location}
                          </p>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-soil/10 flex items-center justify-between text-sm">
                        <span className="font-heading font-extrabold text-deep tabular-nums">
                          ₹{lot.price.toLocaleString('en-IN')}/qtl
                        </span>
                        <span className="text-xs font-semibold text-fresh-dark">
                          {lot.bids} Buyer Bids
                        </span>
                      </div>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Recent Orders Table */}
            {(showOverview || activeTab === 'orders') && (
              <Card padding="lg" className="space-y-4">
                <h2 className="font-heading text-xl font-bold text-deep">
                  Recent Orders & Payouts
                </h2>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-soil/10 text-xs font-heading font-bold uppercase tracking-wider text-soil/70">
                        <th className="py-3 pr-4">Order ID</th>
                        <th className="py-3 px-4">Item</th>
                        <th className="py-3 px-4">Party</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 pl-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-soil/10 text-sm">
                      {dashboardData.recentOrders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-3.5 pr-4 font-heading font-bold text-deep">
                            #{ord.id}
                            <div className="text-[11px] font-normal text-soil/65">
                              {ord.date}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-medium text-soil">
                            {ord.item}
                          </td>
                          <td className="py-3.5 px-4 text-soil/80">
                            {ord.party}
                          </td>
                          <td className="py-3.5 px-4 font-heading font-bold text-deep tabular-nums">
                            ₹{ord.amount.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3.5 pl-4">
                            <Badge
                              variant={
                                ORDER_STATUS_BADGE[ord.status] || 'cream'
                              }
                              size="sm"
                            >
                              {ord.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default Dashboard;
