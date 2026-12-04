import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bell,
  BellOff,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ListChecks,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useCropCalendar, useLanguage } from '../hooks';
import {
  CROP_CALENDAR_DEFINITIONS,
  STAGE_DOT_COLORS,
  downloadCropCalendarIcs,
  getTodayIso,
  parseIsoDateLocal,
  toIsoDateLocal,
  type CropCalendarTask,
  type LocaleKey,
} from '../lib/cropCalendar';
import { cn } from '../lib/cn';
import {
  PageTransition,
  Display,
  Heading,
  Body,
  Label,
  Input,
  Select,
  Button,
  Badge,
} from '../components';

type CalendarViewMode = 'both' | 'month' | 'timeline';

const WEEKDAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

function formatReadableDate(iso: string): string {
  const dt = parseIsoDateLocal(iso);
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Crop Calendar page: setup multiple crop plots, inspect monthly task dots and
 * vertical timeline, mark tasks done, buy recommended inputs, download .ics,
 * and opt into browser reminders.
 */
export function CropCalendar() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const localeKey = language.toLowerCase() as LocaleKey;

  const {
    crops,
    tasks,
    todayTasks,
    overdueTasks,
    addCropPlot,
    removeCropPlot,
    toggleTaskDone,
    notificationsEnabled,
    notificationPermission,
    requestBrowserNotifications,
    disableBrowserNotifications,
  } = useCropCalendar();

  const todayIso = getTodayIso();

  // Setup form state
  const [cropId, setCropId] = useState(CROP_CALENDAR_DEFINITIONS[0].id);
  const [sowingDate, setSowingDate] = useState(todayIso);
  const [areaAcres, setAreaAcres] = useState('2.5');
  const [formNotice, setFormNotice] = useState('');

  // Calendar view state
  const [viewMode, setViewMode] = useState<CalendarViewMode>('both');
  const [selectedDayIso, setSelectedDayIso] = useState<string | null>(null);
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const cropSelectOptions = useMemo(
    () =>
      CROP_CALENDAR_DEFINITIONS.map((def) => ({
        value: def.id,
        label: `${def.name[localeKey] || def.name.en} · ${def.season}`,
      })),
    [localeKey]
  );

  const handleAddCrop = (e: FormEvent) => {
    e.preventDefault();
    const numericArea = Number(areaAcres);
    if (!cropId || !sowingDate || Number.isNaN(numericArea) || numericArea <= 0) {
      return;
    }
    addCropPlot({
      cropId,
      sowingDate,
      areaAcres: numericArea,
    });
    const addedDate = parseIsoDateLocal(sowingDate);
    setMonthCursor(
      new Date(addedDate.getFullYear(), addedDate.getMonth(), 1)
    );
    setFormNotice(t('calendar.setup.savedNotice'));
    window.setTimeout(() => setFormNotice(''), 3000);
  };

  // Build 42-cell month grid (Monday-first)
  const monthDays = useMemo(() => {
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const firstDay = new Date(year, month, 1);
    const jsDow = firstDay.getDay(); // 0=Sun..6=Sat
    const mondayOffset = (jsDow + 6) % 7;
    const gridStart = new Date(year, month, 1 - mondayOffset);

    return Array.from({ length: 42 }, (_, idx) => {
      const dt = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + idx
      );
      return {
        date: dt,
        iso: toIsoDateLocal(dt),
        inMonth: dt.getMonth() === month,
        dayNumber: dt.getDate(),
      };
    });
  }, [monthCursor]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, CropCalendarTask[]>();
    for (const task of tasks) {
      const arr = map.get(task.dueDate) ?? [];
      arr.push(task);
      map.set(task.dueDate, arr);
    }
    return map;
  }, [tasks]);

  const visibleTimelineTasks = useMemo(() => {
    if (selectedDayIso) {
      return tasks.filter((item) => item.dueDate === selectedDayIso);
    }
    return tasks;
  }, [tasks, selectedDayIso]);

  const monthHeading = monthCursor.toLocaleDateString(
    localeKey === 'en' ? 'en-IN' : `${localeKey}-IN`,
    { month: 'long', year: 'numeric' }
  );

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 pb-section-sm lg:pb-section-lg bg-ivory-50 min-h-screen">
        <div className="editorial-container space-y-12">
          {/* Page Header */}
          <div className="editorial-grid items-end gap-y-6 pb-8 border-b border-ink-900/12">
            <div className="col-span-12 lg:col-span-8 space-y-4">
              <Label accent>{t('calendar.eyebrow')}</Label>
              <Display size="xl">{t('pages.cropCalendar')}</Display>
              <Body size="sm" className="max-w-2xl">
                {t('calendar.subtitle')}
              </Body>
            </div>

            <div className="col-span-12 lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              <Badge tone="forest" dot>
                {t('calendar.summaryToday', { count: todayTasks.length })}
              </Badge>
              {overdueTasks.length > 0 && (
                <Badge tone="ochre" dot>
                  {t('calendar.summaryOverdue', { count: overdueTasks.length })}
                </Badge>
              )}
            </div>
          </div>

          {/* Setup Flow + Reminders Strip */}
          <div className="editorial-grid gap-y-8 items-start">
            {/* Add Crop Plot Form */}
            <form
              onSubmit={handleAddCrop}
              className="col-span-12 lg:col-span-7 rounded-card border border-ink-900/12 bg-white p-6 sm:p-8 space-y-6"
            >
              <div className="space-y-1">
                <Label accent>{t('calendar.setup.eyebrow')}</Label>
                <Heading as="h2" size="sm">
                  {t('calendar.setup.title')}
                </Heading>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <Select
                  label={t('calendar.setup.cropLabel')}
                  value={cropId}
                  onChange={(e) => setCropId(e.target.value)}
                  options={cropSelectOptions}
                />
                <Input
                  type="date"
                  label={t('calendar.setup.sowingDateLabel')}
                  value={sowingDate}
                  onChange={(e) => setSowingDate(e.target.value)}
                  required
                />
                <Input
                  type="number"
                  step="0.25"
                  min="0.25"
                  label={t('calendar.setup.areaLabel')}
                  value={areaAcres}
                  onChange={(e) => setAreaAcres(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <Button type="submit" variant="primary" size="sm" arrow="none">
                  <span className="inline-flex items-center gap-2">
                    <Plus className="w-4 h-4" strokeWidth={1.75} />
                    <span>{t('calendar.setup.saveButton')}</span>
                  </span>
                </Button>

                {formNotice && (
                  <span className="text-xs font-medium text-forest-700">
                    {formNotice}
                  </span>
                )}
              </div>

              {/* Active Crops List */}
              {crops.length > 0 && (
                <div className="pt-5 border-t border-ink-900/10 space-y-3">
                  <Label>{t('calendar.setup.activePlotsLabel')}</Label>
                  <div className="flex flex-wrap gap-2.5">
                    {crops.map((entry) => {
                      const def = CROP_CALENDAR_DEFINITIONS.find(
                        (d) => d.id === entry.cropId
                      );
                      const cropTasks = tasks.filter(
                        (item) => item.entryId === entry.id
                      );
                      const doneCount = cropTasks.filter(
                        (item) => item.completed
                      ).length;

                      return (
                        <div
                          key={entry.id}
                          className="inline-flex items-center gap-3 rounded-card border border-ink-900/12 bg-ivory-50 px-3.5 py-2 text-xs"
                        >
                          <div>
                            <p className="font-medium text-ink-900">
                              {def?.name[localeKey] ||
                                def?.name.en ||
                                entry.cropId}
                            </p>
                            <p className="text-[11px] text-stone-500 tabular-nums">
                              {formatReadableDate(entry.sowingDate)} ·{' '}
                              {entry.areaAcres} {t('calendar.acresUnit')} ·{' '}
                              {doneCount}/{cropTasks.length}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeCropPlot(entry.id)}
                            aria-label={t('calendar.setup.removePlot')}
                            className="p-1 rounded-full text-stone-500 hover:text-red-700 hover:bg-ink-900/5 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </form>

            {/* Reminders Card (.ics Export + Optional Browser Notifications) */}
            <div className="col-span-12 lg:col-span-5 rounded-card border border-ink-900/12 bg-sage-300/20 p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <Label accent>{t('calendar.reminders.eyebrow')}</Label>
                <Heading as="h2" size="sm">
                  {t('calendar.reminders.title')}
                </Heading>
                <Body size="sm">{t('calendar.reminders.subtitle')}</Body>
              </div>

              <div className="space-y-3">
                <Button
                  variant="primary"
                  size="sm"
                  arrow="none"
                  disabled={tasks.length === 0}
                  onClick={() => downloadCropCalendarIcs(tasks, localeKey)}
                  className="w-full justify-center"
                >
                  <span className="inline-flex items-center gap-2">
                    <Download className="w-4 h-4" strokeWidth={1.75} />
                    <span>{t('calendar.reminders.addToPhone')}</span>
                  </span>
                </Button>

                {notificationPermission !== 'unsupported' && (
                  <button
                    type="button"
                    onClick={() => {
                      if (notificationsEnabled) {
                        disableBrowserNotifications();
                      } else {
                        void requestBrowserNotifications();
                      }
                    }}
                    className={cn(
                      'w-full min-h-[42px] px-4 py-2 rounded-pill border text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer',
                      notificationsEnabled && notificationPermission === 'granted'
                        ? 'bg-forest-900 text-ivory-50 border-forest-900'
                        : 'bg-ivory-50 text-forest-900 border-ink-900/20 hover:border-forest-900'
                    )}
                  >
                    {notificationsEnabled &&
                    notificationPermission === 'granted' ? (
                      <>
                        <Bell className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>{t('calendar.reminders.browserEnabled')}</span>
                      </>
                    ) : (
                      <>
                        <BellOff className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>{t('calendar.reminders.enableBrowser')}</span>
                      </>
                    )}
                  </button>
                )}

                {notificationPermission === 'denied' && (
                  <p className="text-[11px] text-ochre-500 font-medium">
                    {t('calendar.reminders.permissionDenied')}
                  </p>
                )}

                <p className="text-[11px] text-stone-500 leading-relaxed pt-1">
                  {t('calendar.reminders.browserNote')}
                </p>
              </div>
            </div>
          </div>

          {/* Views Toggle + Month Grid + Vertical Timeline */}
          {crops.length === 0 ? (
            <div className="rounded-card border border-ink-900/12 bg-white p-8 sm:p-12 space-y-3 max-w-xl">
              <Label>{t('calendar.empty.eyebrow')}</Label>
              <Heading size="sm">{t('calendar.empty.title')}</Heading>
              <Body size="sm">{t('calendar.empty.body')}</Body>
            </div>
          ) : (
            <div className="space-y-6">
              {/* View Switcher Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-ink-900/12">
                <div className="flex items-center gap-2">
                  {(['both', 'month', 'timeline'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setViewMode(mode)}
                      aria-pressed={viewMode === mode}
                      className={cn(
                        'min-h-[38px] px-4 py-1.5 rounded-pill border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer',
                        viewMode === mode
                          ? 'bg-forest-900 text-ivory-50 border-forest-900'
                          : 'bg-white text-ink-900 border-ink-900/15 hover:border-forest-900'
                      )}
                    >
                      {mode === 'month' && (
                        <CalendarIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
                      )}
                      {mode === 'timeline' && (
                        <ListChecks className="w-3.5 h-3.5" strokeWidth={1.75} />
                      )}
                      <span>{t(`calendar.views.${mode}`)}</span>
                    </button>
                  ))}
                </div>

                {selectedDayIso && (
                  <button
                    type="button"
                    onClick={() => setSelectedDayIso(null)}
                    className="text-xs font-medium text-forest-900 underline underline-offset-4 decoration-ochre-500 cursor-pointer"
                  >
                    {t('calendar.views.clearDateFilter', {
                      date: formatReadableDate(selectedDayIso),
                    })}
                  </button>
                )}
              </div>

              <div className="editorial-grid gap-y-10 items-start">
                {/* Month Grid */}
                {(viewMode === 'both' || viewMode === 'month') && (
                  <div
                    className={cn(
                      'rounded-card border border-ink-900/12 bg-white p-4 sm:p-6 space-y-5',
                      viewMode === 'both'
                        ? 'col-span-12 lg:col-span-6'
                        : 'col-span-12'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <Heading as="h3" size="sm">
                        {monthHeading}
                      </Heading>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setMonthCursor(
                              (d) =>
                                new Date(d.getFullYear(), d.getMonth() - 1, 1)
                            )
                          }
                          aria-label={t('calendar.views.prevMonth')}
                          className="w-9 h-9 rounded-full border border-ink-900/15 hover:border-forest-900 inline-flex items-center justify-center cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMonthCursor(
                              (d) =>
                                new Date(d.getFullYear(), d.getMonth() + 1, 1)
                            )
                          }
                          aria-label={t('calendar.views.nextMonth')}
                          className="w-9 h-9 rounded-full border border-ink-900/15 hover:border-forest-900 inline-flex items-center justify-center cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>

                    {/* Weekday Headers */}
                    <div className="grid grid-cols-7 gap-1 text-center">
                      {WEEKDAY_KEYS.map((dayKey) => (
                        <span
                          key={dayKey}
                          className="font-sans text-[11px] uppercase tracking-[0.08em] text-stone-500 py-1"
                        >
                          {t(`calendar.weekdays.${dayKey}`)}
                        </span>
                      ))}
                    </div>

                    {/* Calendar Cells */}
                    <div className="grid grid-cols-7 gap-1.5">
                      {monthDays.map((cell) => {
                        const dayTasks = tasksByDate.get(cell.iso) ?? [];
                        const isToday = cell.iso === todayIso;
                        const isSelected = cell.iso === selectedDayIso;
                        const hasOverdue = dayTasks.some(
                          (item) => item.status === 'overdue'
                        );

                        return (
                          <button
                            key={cell.iso}
                            type="button"
                            onClick={() =>
                              setSelectedDayIso((prev) =>
                                prev === cell.iso ? null : cell.iso
                              )
                            }
                            aria-label={`${cell.iso}${
                              dayTasks.length > 0
                                ? `, ${dayTasks.length} tasks`
                                : ''
                            }`}
                            className={cn(
                              'min-h-[54px] sm:min-h-[62px] rounded-[8px] border p-1.5 flex flex-col items-center justify-between transition-colors cursor-pointer',
                              !cell.inMonth && 'opacity-40',
                              isSelected
                                ? 'border-forest-900 bg-forest-900 text-ivory-50'
                                : isToday
                                ? 'border-forest-900 bg-sage-300/25 text-forest-900'
                                : hasOverdue
                                ? 'border-ochre-500/60 bg-ochre-500/10 text-ink-900'
                                : 'border-ink-900/10 hover:border-forest-900/40 text-ink-900'
                            )}
                          >
                            <span className="text-xs font-medium tabular-nums">
                              {cell.dayNumber}
                            </span>

                            {dayTasks.length > 0 && (
                              <span className="flex flex-wrap justify-center gap-1">
                                {dayTasks.slice(0, 4).map((task) => (
                                  <span
                                    key={task.taskId}
                                    aria-hidden="true"
                                    className={cn(
                                      'w-2 h-2 rounded-full',
                                      task.completed
                                        ? 'bg-stone-500/40'
                                        : STAGE_DOT_COLORS[task.stageType]
                                    )}
                                  />
                                ))}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Dot Legend */}
                    <div className="pt-3 border-t border-ink-900/10 flex flex-wrap gap-3 text-[11px] text-stone-500">
                      {(
                        [
                          'land_prep',
                          'sowing',
                          'irrigation',
                          'fertilizer',
                          'weeding',
                          'pest_check',
                          'harvest',
                        ] as const
                      ).map((stage) => (
                        <span
                          key={stage}
                          className="inline-flex items-center gap-1.5"
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              'w-2.5 h-2.5 rounded-full inline-block',
                              STAGE_DOT_COLORS[stage]
                            )}
                          />
                          <span>{t(`calendar.stages.${stage}`)}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Vertical Timeline List */}
                {(viewMode === 'both' || viewMode === 'timeline') && (
                  <div
                    className={cn(
                      'space-y-4',
                      viewMode === 'both'
                        ? 'col-span-12 lg:col-span-6'
                        : 'col-span-12'
                    )}
                  >
                    {visibleTimelineTasks.length === 0 ? (
                      <div className="rounded-card border border-ink-900/12 bg-white p-6 space-y-2">
                        <p className="font-display text-lg text-ink-900">
                          {t('calendar.views.noTasksOnDate')}
                        </p>
                        <Body size="sm">
                          {t('calendar.views.noTasksOnDateHint')}
                        </Body>
                      </div>
                    ) : (
                      <div className="relative pl-6 border-l border-ink-900/15 space-y-4">
                        {visibleTimelineTasks.map((task) => {
                          const isToday = task.status === 'today';
                          const isOverdue = task.status === 'overdue';

                          return (
                            <div
                              key={task.taskId}
                              className={cn(
                                'relative rounded-card border p-4 sm:p-5 space-y-3 transition-colors',
                                task.completed
                                  ? 'border-ink-900/10 bg-ivory-50/60 opacity-75'
                                  : isToday
                                  ? 'border-forest-900 bg-sage-300/20'
                                  : isOverdue
                                  ? 'border-ochre-500 bg-ochre-500/10'
                                  : 'border-ink-900/12 bg-white'
                              )}
                            >
                              {/* Timeline Node Dot */}
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'absolute -left-[31px] top-6 w-3 h-3 rounded-full ring-4 ring-ivory-50',
                                  task.completed
                                    ? 'bg-stone-500/40'
                                    : STAGE_DOT_COLORS[task.stageType]
                                )}
                              />

                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-sans text-[11px] font-medium uppercase tracking-[0.1em] text-stone-500 tabular-nums">
                                      {formatReadableDate(task.dueDate)} ·{' '}
                                      {task.cropName[localeKey] ||
                                        task.cropName.en}
                                    </span>

                                    {isToday && (
                                      <Badge tone="forest" dot>
                                        {t('calendar.status.today')}
                                      </Badge>
                                    )}
                                    {isOverdue && (
                                      <Badge tone="ochre" dot>
                                        {t('calendar.status.overdue')}
                                      </Badge>
                                    )}
                                    {task.status === 'tomorrow' && (
                                      <Badge tone="sage">
                                        {t('calendar.status.tomorrow')}
                                      </Badge>
                                    )}
                                  </div>

                                  <h3
                                    className={cn(
                                      'font-display text-lg text-ink-900',
                                      task.completed && 'line-through'
                                    )}
                                  >
                                    {task.title[localeKey] || task.title.en}
                                  </h3>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => toggleTaskDone(task.taskId)}
                                  aria-pressed={task.completed}
                                  className={cn(
                                    'min-h-[34px] px-3 py-1 rounded-pill border text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer',
                                    task.completed
                                      ? 'bg-forest-900 text-ivory-50 border-forest-900'
                                      : 'bg-ivory-50 text-forest-900 border-ink-900/20 hover:border-forest-900'
                                  )}
                                >
                                  <Check className="w-3.5 h-3.5" strokeWidth={2} />
                                  <span>
                                    {task.completed
                                      ? t('calendar.taskDone')
                                      : t('calendar.markDone')}
                                  </span>
                                </button>
                              </div>

                              <p className="text-xs sm:text-sm text-ink-900/80 leading-relaxed">
                                {task.tip[localeKey] || task.tip.en}
                              </p>

                              {task.recommendedCategory && !task.completed && (
                                <div className="pt-1">
                                  <Link
                                    to={`/marketplace?category=${encodeURIComponent(
                                      task.recommendedCategory
                                    )}`}
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-900 underline underline-offset-4 decoration-ochre-500 hover:text-forest-700 transition-colors"
                                  >
                                    <ShoppingBag
                                      className="w-3.5 h-3.5"
                                      strokeWidth={1.75}
                                    />
                                    <span>
                                      {t('calendar.buyRecommended')}
                                    </span>
                                  </Link>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}

export default CropCalendar;
