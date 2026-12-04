import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useLanguage } from './useLanguage';
import {
  addDaysIso,
  buildCalendarTasks,
  getTodayIso,
  type CropCalendarTask,
  type FarmerCropEntry,
  type LocaleKey,
} from '../lib/cropCalendar';

const CROP_CALENDAR_STORAGE_KEY = 'fasalkart_crop_calendar_v1';
const NOTIFY_ENABLED_STORAGE_KEY = 'fasalkart_calendar_notify_enabled';
const NOTIFY_SENT_SESSION_KEY = 'fasalkart_calendar_notified_today';

interface PersistedCalendarState {
  crops: FarmerCropEntry[];
  completedTaskIds: string[];
}

function createStarterState(): PersistedCalendarState {
  const today = getTodayIso();
  return {
    crops: [
      {
        id: 'starter-wheat',
        cropId: 'wheat',
        // 21 days ago so Wheat CRI irrigation task falls due today out of the box
        sowingDate: addDaysIso(today, -21),
        areaAcres: 4,
        createdAt: today,
      },
    ],
    completedTaskIds: ['starter-wheat:wheat-prep', 'starter-wheat:wheat-sow'],
  };
}

function readCalendarState(): PersistedCalendarState {
  try {
    const raw = localStorage.getItem(CROP_CALENDAR_STORAGE_KEY);
    if (raw === null) {
      const initial = createStarterState();
      localStorage.setItem(CROP_CALENDAR_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedCalendarState>;
    return {
      crops: Array.isArray(parsed.crops) ? parsed.crops : [],
      completedTaskIds: Array.isArray(parsed.completedTaskIds)
        ? parsed.completedTaskIds
        : [],
    };
  } catch {
    return createStarterState();
  }
}

export type NotificationPermissionState =
  | NotificationPermission
  | 'unsupported';

interface CropCalendarContextValue {
  crops: FarmerCropEntry[];
  tasks: CropCalendarTask[];
  todayTasks: CropCalendarTask[];
  dueSoonTasks: CropCalendarTask[];
  weekTasks: CropCalendarTask[];
  overdueTasks: CropCalendarTask[];
  addCropPlot: (payload: {
    cropId: string;
    sowingDate: string;
    areaAcres: number;
  }) => void;
  removeCropPlot: (entryId: string) => void;
  toggleTaskDone: (taskId: string) => void;
  notificationsEnabled: boolean;
  notificationPermission: NotificationPermissionState;
  requestBrowserNotifications: () => Promise<NotificationPermissionState>;
  disableBrowserNotifications: () => void;
}

const CropCalendarContext = createContext<CropCalendarContextValue | null>(
  null
);

export function CropCalendarProvider({ children }: { children: ReactNode }) {
  const { language } = useLanguage();
  const localeKey = language.toLowerCase() as LocaleKey;

  const [state, setState] = useState<PersistedCalendarState>(readCalendarState);
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(
    () => {
      try {
        return localStorage.getItem(NOTIFY_ENABLED_STORAGE_KEY) === 'true';
      } catch {
        return false;
      }
    }
  );
  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermissionState>(() => {
      if (typeof window === 'undefined' || !('Notification' in window)) {
        return 'unsupported';
      }
      return Notification.permission;
    });

  useEffect(() => {
    try {
      localStorage.setItem(CROP_CALENDAR_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const tasks = useMemo(
    () => buildCalendarTasks(state.crops, state.completedTaskIds),
    [state.crops, state.completedTaskIds]
  );

  const todayTasks = useMemo(
    () => tasks.filter((t) => !t.completed && t.daysFromToday === 0),
    [tasks]
  );

  const overdueTasks = useMemo(
    () => tasks.filter((t) => !t.completed && t.daysFromToday < 0),
    [tasks]
  );

  const dueSoonTasks = useMemo(
    () =>
      tasks.filter(
        (t) => !t.completed && (t.daysFromToday === 0 || t.daysFromToday === 1)
      ),
    [tasks]
  );

  const weekTasks = useMemo(
    () =>
      tasks.filter(
        (t) => !t.completed && t.daysFromToday >= 0 && t.daysFromToday <= 7
      ),
    [tasks]
  );

  // Trigger optional browser notification once per day when site is open
  useEffect(() => {
    if (
      !notificationsEnabled ||
      notificationPermission !== 'granted' ||
      dueSoonTasks.length === 0 ||
      typeof window === 'undefined' ||
      !('Notification' in window)
    ) {
      return;
    }

    const today = getTodayIso();
    try {
      if (localStorage.getItem(NOTIFY_SENT_SESSION_KEY) === today) return;
      const first = dueSoonTasks[0];
      const title = `${first.cropName[localeKey] || first.cropName.en}`;
      const body = first.title[localeKey] || first.title.en;
      new Notification(`FasalKart — ${title}`, { body });
      localStorage.setItem(NOTIFY_SENT_SESSION_KEY, today);
    } catch {
      // Ignore notification errors
    }
  }, [notificationsEnabled, notificationPermission, dueSoonTasks, localeKey]);

  const addCropPlot = useCallback(
    ({
      cropId,
      sowingDate,
      areaAcres,
    }: {
      cropId: string;
      sowingDate: string;
      areaAcres: number;
    }) => {
      const entry: FarmerCropEntry = {
        id: `plot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        cropId,
        sowingDate,
        areaAcres: Math.max(0.25, areaAcres),
        createdAt: getTodayIso(),
      };
      setState((prev) => ({
        ...prev,
        crops: [entry, ...prev.crops],
      }));
    },
    []
  );

  const removeCropPlot = useCallback((entryId: string) => {
    setState((prev) => ({
      crops: prev.crops.filter((c) => c.id !== entryId),
      completedTaskIds: prev.completedTaskIds.filter(
        (id) => !id.startsWith(`${entryId}:`)
      ),
    }));
  }, []);

  const toggleTaskDone = useCallback((taskId: string) => {
    setState((prev) => {
      const exists = prev.completedTaskIds.includes(taskId);
      return {
        ...prev,
        completedTaskIds: exists
          ? prev.completedTaskIds.filter((id) => id !== taskId)
          : [...prev.completedTaskIds, taskId],
      };
    });
  }, []);

  const requestBrowserNotifications = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationPermission('unsupported');
      return 'unsupported';
    }
    try {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);
      const enabled = perm === 'granted';
      setNotificationsEnabled(enabled);
      localStorage.setItem(NOTIFY_ENABLED_STORAGE_KEY, String(enabled));
      return perm;
    } catch {
      return notificationPermission;
    }
  }, [notificationPermission]);

  const disableBrowserNotifications = useCallback(() => {
    setNotificationsEnabled(false);
    try {
      localStorage.setItem(NOTIFY_ENABLED_STORAGE_KEY, 'false');
    } catch {
      // Ignore
    }
  }, []);

  const value = useMemo(
    () => ({
      crops: state.crops,
      tasks,
      todayTasks,
      dueSoonTasks,
      weekTasks,
      overdueTasks,
      addCropPlot,
      removeCropPlot,
      toggleTaskDone,
      notificationsEnabled,
      notificationPermission,
      requestBrowserNotifications,
      disableBrowserNotifications,
    }),
    [
      state.crops,
      tasks,
      todayTasks,
      dueSoonTasks,
      weekTasks,
      overdueTasks,
      addCropPlot,
      removeCropPlot,
      toggleTaskDone,
      notificationsEnabled,
      notificationPermission,
      requestBrowserNotifications,
      disableBrowserNotifications,
    ]
  );

  return (
    <CropCalendarContext.Provider value={value}>
      {children}
    </CropCalendarContext.Provider>
  );
}

export function useCropCalendar(): CropCalendarContextValue {
  const ctx = useContext(CropCalendarContext);
  if (!ctx) {
    throw new Error('useCropCalendar must be used within CropCalendarProvider');
  }
  return ctx;
}
