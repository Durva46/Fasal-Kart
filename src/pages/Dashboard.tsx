import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { animate, useReducedMotion } from 'framer-motion';
import {
  LayoutDashboard,
  Wheat,
  Package,
  Bell,
  User,
  Settings as SettingsIcon,
  LogOut,
  Check,
  ShoppingBag,
  Calendar as CalendarIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import dashboardData from '../data/dashboardData.json';
import { useAuth, useCropCalendar, useLanguage, useLowDataMode } from '../hooks';
import { getOptimizedImageProps } from '../lib/imageOptimizer';
import type { LocaleKey } from '../lib/cropCalendar';
import { EDITORIAL_EASE } from '../lib/motion';
import { cn } from '../lib/cn';
import {
  PageTransition,
  Heading,
  Body,
  Label,
  Badge,
  Button,
} from '../components';

function CountUpMetric({
  value,
  prefix = '',
}: {
  value: number;
  prefix?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(shouldReduceMotion ? value : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplay(value);
      return;
    }

    const ctrl = animate(0, value, {
      duration: 1.2,
      ease: EDITORIAL_EASE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => ctrl.stop();
  }, [value, shouldReduceMotion]);

  return (
    <span className="tabular-nums">
      {prefix}
      {display.toLocaleString('en-IN')}
    </span>
  );
}

type DashboardTab = 'overview' | 'listings' | 'orders' | 'notifications';

/**
 * Protected Farmer Dashboard with slim sidebar, subtle count-up metrics,
 * thin-line Recharts earnings graph on Ivory 50, orders table, active listings, and notifications.
 */
export function Dashboard() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { isLowData } = useLowDataMode();
  const { language } = useLanguage();
  const localeKey = language.toLowerCase() as LocaleKey;
  const { todayTasks, overdueTasks, toggleTaskDone } = useCropCalendar();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [notifications, setNotifications] = useState(
    dashboardData.notifications
  );

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleLogout = () => {
    logout();
    navigate('/sign-in');
  };

  const navItems: {
    id: DashboardTab;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }[] = [
    { id: 'overview', label: t('dashboard.tabOverview'), icon: LayoutDashboard },
    { id: 'listings', label: t('dashboard.tabListings'), icon: Wheat },
    { id: 'orders', label: t('dashboard.tabOrders'), icon: Package },
    {
      id: 'notifications',
      label: t('dashboard.tabNotifications'),
      icon: Bell,
      count: unreadCount,
    },
  ];

  const metrics = [
    {
      label: t('dashboard.metricEarnings'),
      value: 184500,
      prefix: '₹',
      note: t('dashboard.metricEarningsNote'),
    },
    {
      label: t('dashboard.metricListings'),
      value: dashboardData.activeListings.length,
      prefix: '',
      note: t('dashboard.metricListingsNote'),
    },
    {
      label: t('dashboard.metricSettled'),
      value: 28,
      prefix: '',
      note: t('dashboard.metricSettledNote'),
    },
    {
      label: t('dashboard.metricPending'),
      value: 24800,
      prefix: '₹',
      note: t('dashboard.metricPendingNote'),
    },
  ];

  const showAll = activeTab === 'overview';

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 pb-section-sm lg:pb-section-lg bg-ivory-50">
        <div className="editorial-container">
          <div className="editorial-grid gap-y-10 items-start">
            {/* Slim Sidebar */}
            <aside className="col-span-12 lg:col-span-3 lg:sticky lg:top-28 lg:pr-6 lg:border-r lg:border-ink-900/12 space-y-8">
              <div className="pb-6 border-b border-ink-900/12 space-y-2">
                <Badge tone="sage" dot>
                  {user?.role === 'Buyer'
                    ? t('auth.roleBuyer')
                    : t('auth.roleFarmer')}
                </Badge>
                <p className="font-display text-2xl text-ink-900">
                  {user?.name}
                </p>
                <p className="text-xs text-stone-500">
                  {user?.village}, {user?.district}
                </p>
              </div>

              <nav
                aria-label="Dashboard sections"
                className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0"
              >
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={cn(
                        'min-h-[42px] px-3.5 py-2 rounded-[8px] text-sm font-sans flex items-center justify-between gap-3 whitespace-nowrap transition-colors cursor-pointer',
                        active
                          ? 'bg-forest-900 text-ivory-50 font-medium'
                          : 'text-stone-500 hover:text-ink-900 hover:bg-ink-900/[0.04]'
                      )}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                        <span>{item.label}</span>
                      </span>
                      {item.count !== undefined && item.count > 0 && (
                        <span
                          className={cn(
                            'text-[11px] tabular-nums',
                            active ? 'text-ochre-500' : 'text-ochre-500 font-medium'
                          )}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="pt-6 border-t border-ink-900/12 flex lg:flex-col gap-2">
                <Link
                  to="/profile"
                  className="min-h-[40px] px-3.5 py-2 rounded-[8px] text-sm text-stone-500 hover:text-ink-900 inline-flex items-center gap-2.5 transition-colors"
                >
                  <User className="w-4 h-4" strokeWidth={1.5} />
                  <span>{t('dashboard.profile')}</span>
                </Link>
                <Link
                  to="/settings"
                  className="min-h-[40px] px-3.5 py-2 rounded-[8px] text-sm text-stone-500 hover:text-ink-900 inline-flex items-center gap-2.5 transition-colors"
                >
                  <SettingsIcon className="w-4 h-4" strokeWidth={1.5} />
                  <span>{t('dashboard.settings')}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="min-h-[40px] px-3.5 py-2 rounded-[8px] text-sm text-stone-500 hover:text-red-700 inline-flex items-center gap-2.5 transition-colors cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.5} />
                  <span>{t('dashboard.signOut')}</span>
                </button>
              </div>
            </aside>

            {/* Main Dashboard Workspace */}
            <div className="col-span-12 lg:col-span-9 space-y-12">
              {/* Top Greeting */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-ink-900/12">
                <div className="space-y-2">
                  <Label accent>{t('dashboard.eyebrow')}</Label>
                  <Heading as="h2" size="lg">
                    {t('dashboard.welcomeBack', {
                      name: user?.name?.split(' ')[0] || '',
                    })}
                  </Heading>
                </div>
                <Button variant="primary" size="sm" to="/sell">
                  {t('dashboard.listNewProduce')}
                </Button>
              </div>

              {/* Overview Metrics */}
              {showAll && (
                <div
                  data-tour-id="tour-dashboard"
                  className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
                >
                  {metrics.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-card border border-ink-900/12 p-5 space-y-3"
                    >
                      <Label>{m.label}</Label>
                      <p className="font-display text-3xl text-ink-900">
                        <CountUpMetric value={m.value} prefix={m.prefix} />
                      </p>
                      <p className="text-xs text-stone-500">{m.note}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Today's Tasks from Crop Calendar */}
              {showAll && (
                <div className="rounded-card border border-ink-900/12 bg-white p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-ink-900/10">
                    <div className="space-y-1">
                      <Label accent>{t('calendar.dashboard.eyebrow')}</Label>
                      <Heading as="h3" size="sm">
                        {t('calendar.dashboard.title')}
                      </Heading>
                    </div>
                    <div className="flex items-center gap-3">
                      {overdueTasks.length > 0 && (
                        <Badge tone="ochre" dot>
                          {t('calendar.summaryOverdue', {
                            count: overdueTasks.length,
                          })}
                        </Badge>
                      )}
                      <Button variant="text" to="/crop-calendar">
                        {t('calendar.dashboard.viewCalendar')}
                      </Button>
                    </div>
                  </div>

                  {todayTasks.length === 0 ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
                      <div className="flex items-center gap-3 text-stone-500">
                        <CalendarIcon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                        <Body size="sm">{t('calendar.dashboard.noTasksToday')}</Body>
                      </div>
                      <Button variant="secondary" size="sm" to="/crop-calendar">
                        {t('calendar.dashboard.planCrop')}
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {todayTasks.map((task) => (
                        <div
                          key={task.taskId}
                          className="rounded-card border border-forest-900/25 bg-sage-300/15 p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                              <span className="text-[11px] uppercase tracking-[0.1em] font-medium text-forest-700">
                                {task.cropName[localeKey] || task.cropName.en}
                              </span>
                              <p className="font-display text-lg text-ink-900 leading-snug">
                                {task.title[localeKey] || task.title.en}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleTaskDone(task.taskId)}
                              aria-label={t('calendar.markDone')}
                              className="min-h-[32px] px-3 py-1 rounded-pill border border-forest-900/25 bg-ivory-50 text-xs font-medium text-forest-900 hover:bg-forest-900 hover:text-ivory-50 inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" strokeWidth={2} />
                              <span>{t('calendar.markDone')}</span>
                            </button>
                          </div>

                          <p className="text-xs text-ink-900/80">
                            {task.tip[localeKey] || task.tip.en}
                          </p>

                          {task.recommendedCategory && (
                            <Link
                              to={`/marketplace?category=${encodeURIComponent(
                                task.recommendedCategory
                              )}`}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-900 underline underline-offset-4 decoration-ochre-500 hover:text-forest-700"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.75} />
                              <span>{t('calendar.buyRecommended')}</span>
                            </Link>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Earnings Chart + Notifications Panel */}
              {(showAll || activeTab === 'notifications') && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                  {showAll && (
                    <div className="xl:col-span-7 rounded-card border border-ink-900/12 bg-ivory-50 p-6 space-y-6">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="space-y-1">
                          <Label accent>{t('dashboard.chartEyebrow')}</Label>
                          <Heading as="h3" size="sm">
                            {t('dashboard.chartHeading')}
                          </Heading>
                        </div>
                        <span className="text-xs text-stone-500">
                          {t('dashboard.chartPeriod')}
                        </span>
                      </div>

                      <div className="w-full h-64">
                        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                          <LineChart data={dashboardData.earningsHistory}>
                            <CartesianGrid
                              vertical={false}
                              stroke="#121212"
                              strokeOpacity={0.08}
                            />
                            <XAxis
                              dataKey="month"
                              axisLine={false}
                              tickLine={false}
                              tick={{ fill: '#6B6B66', fontSize: 12 }}
                            />
                            <YAxis
                              tickFormatter={(v) => `₹${v / 1000}k`}
                              axisLine={false}
                              tickLine={false}
                              tick={{ fill: '#6B6B66', fontSize: 12 }}
                            />
                            <Tooltip
                              formatter={(val) =>
                                `₹${Number(val).toLocaleString('en-IN')}`
                              }
                              contentStyle={{
                                backgroundColor: '#F7F4EC',
                                border: '1px solid rgba(18,18,18,0.15)',
                                borderRadius: '8px',
                                fontSize: '12px',
                              }}
                            />
                            <Line
                              type="monotone"
                              dataKey="earnings"
                              name="Harvest Sales"
                              stroke="#0E2418"
                              strokeWidth={1.75}
                              dot={{ r: 2.5, fill: '#0E2418' }}
                            />
                            <Line
                              type="monotone"
                              dataKey="inputs"
                              name="Input Spend"
                              stroke="#B8923E"
                              strokeWidth={1.5}
                              dot={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}

                  {/* Notifications Panel */}
                  <div
                    className={cn(
                      'rounded-card border border-ink-900/12 p-6 space-y-5',
                      showAll ? 'xl:col-span-5' : 'xl:col-span-12'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-ink-900/12">
                      <Label accent>{t('dashboard.tabNotifications')}</Label>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="text-xs font-medium text-forest-900 hover:underline cursor-pointer"
                        >
                          {t('dashboard.markAllRead')}
                        </button>
                      )}
                    </div>

                    <div className="divide-y divide-ink-900/10">
                      {notifications.map((n) => (
                        <div key={n.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-sm font-medium text-ink-900">
                              {n.title}
                            </p>
                            {n.unread && (
                              <span
                                aria-label="Unread notification"
                                className="w-1.5 h-1.5 rounded-full bg-ochre-500 mt-1.5 shrink-0"
                              />
                            )}
                          </div>
                          <Body size="sm">{n.detail}</Body>
                          <p className="text-[11px] text-stone-500">{n.time}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Active Listings */}
              {(showAll || activeTab === 'listings') && (
                <section className="space-y-6">
                  <div className="flex items-baseline justify-between">
                    <Heading as="h3" size="md">
                      {t('dashboard.activeListingsHeading')}
                    </Heading>
                    <Button variant="text" to="/sell">
                      {t('dashboard.addListing')}
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {dashboardData.activeListings.map((lot) => (
                      <article
                        key={lot.id}
                        className="rounded-card border border-ink-900/12 overflow-hidden bg-ivory-50"
                      >
                        <div className="aspect-[16/10] overflow-hidden border-b border-ink-900/10">
                          <img
                            {...getOptimizedImageProps(lot.image, {
                              isLowData,
                              widthNormal: 640,
                              widthLow: 320,
                            })}
                            alt={lot.crop}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-5 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <Label>{lot.id}</Label>
                            <Badge tone="ochre">{lot.status}</Badge>
                          </div>
                          <p className="font-display text-xl text-ink-900">
                            {lot.crop}
                          </p>
                          <p className="text-xs text-stone-500">
                            {lot.quantity} · {lot.location}
                          </p>
                          <div className="pt-3 border-t border-ink-900/12 flex items-center justify-between text-xs">
                            <span className="font-display text-lg text-ink-900 tabular-nums">
                              ₹{lot.rate.toLocaleString('en-IN')}/qtl
                            </span>
                            <span className="text-forest-700 font-medium">
                              {lot.bids} {t('dashboard.bidsSuffix')}
                            </span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* Recent Orders Table */}
              {(showAll || activeTab === 'orders') && (
                <section className="space-y-4">
                  <Heading as="h3" size="md">
                    {t('dashboard.recentOrdersHeading')}
                  </Heading>

                  <div className="border-t border-ink-900/12 overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-ink-900/12 font-sans text-[11px] uppercase tracking-[0.12em] text-stone-500">
                          <th className="py-3.5 pr-4 font-medium">{t('dashboard.colOrder')}</th>
                          <th className="py-3.5 px-4 font-medium">{t('dashboard.colItem')}</th>
                          <th className="py-3.5 px-4 font-medium">{t('dashboard.colCounterparty')}</th>
                          <th className="py-3.5 px-4 font-medium">{t('dashboard.colAmount')}</th>
                          <th className="py-3.5 pl-4 font-medium">{t('dashboard.colStatus')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-ink-900/12 text-sm">
                        {dashboardData.recentOrders.map((ord) => (
                          <tr key={ord.id}>
                            <td className="py-4 pr-4">
                              <p className="font-medium text-ink-900">#{ord.id}</p>
                              <p className="text-xs text-stone-500">{ord.date}</p>
                            </td>
                            <td className="py-4 px-4 text-ink-900">{ord.item}</td>
                            <td className="py-4 px-4 text-stone-500">
                              {ord.counterparty}
                            </td>
                            <td className="py-4 px-4 font-display text-base text-ink-900 tabular-nums">
                              ₹{ord.amount.toLocaleString('en-IN')}
                            </td>
                            <td className="py-4 pl-4">
                              <Badge
                                tone={
                                  ord.status === 'Settled'
                                    ? 'forest'
                                    : ord.status === 'In Transit'
                                    ? 'ochre'
                                    : 'sage'
                                }
                              >
                                {ord.status}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default Dashboard;
