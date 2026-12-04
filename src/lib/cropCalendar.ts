import cropStagesData from '../data/cropStages.json';

export type StageType =
  | 'land_prep'
  | 'sowing'
  | 'irrigation'
  | 'fertilizer'
  | 'pest_check'
  | 'weeding'
  | 'harvest';

export type LocaleKey = 'en' | 'hi' | 'mr' | 'gu';

export interface CropStageTemplate {
  id: string;
  stageType: StageType;
  dayOffset: number;
  recommendedCategory?: string;
  title: Record<LocaleKey, string>;
  tip: Record<LocaleKey, string>;
}

export interface CropStageDefinition {
  id: string;
  season: string;
  name: Record<LocaleKey, string>;
  stages: CropStageTemplate[];
}

export interface FarmerCropEntry {
  id: string;
  cropId: string;
  sowingDate: string; // YYYY-MM-DD
  areaAcres: number;
  createdAt: string;
}

export type TaskStatus = 'done' | 'overdue' | 'today' | 'tomorrow' | 'upcoming';

export interface CropCalendarTask {
  taskId: string;
  entryId: string;
  cropId: string;
  cropName: Record<LocaleKey, string>;
  areaAcres: number;
  stageId: string;
  stageType: StageType;
  dayOffset: number;
  dueDate: string; // YYYY-MM-DD
  daysFromToday: number;
  status: TaskStatus;
  completed: boolean;
  title: Record<LocaleKey, string>;
  tip: Record<LocaleKey, string>;
  recommendedCategory?: string;
}

export const CROP_CALENDAR_DEFINITIONS =
  cropStagesData as CropStageDefinition[];

export const STAGE_DOT_COLORS: Record<StageType, string> = {
  land_prep: 'bg-stone-500',
  sowing: 'bg-forest-900',
  irrigation: 'bg-forest-700',
  fertilizer: 'bg-ochre-500',
  pest_check: 'bg-[#9E4733]',
  weeding: 'bg-sage-300 border border-forest-700/40',
  harvest: 'bg-ochre-500 ring-2 ring-forest-900/30',
};

export function toIsoDateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDateLocal(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDaysIso(iso: string, offsetDays: number): string {
  const dt = parseIsoDateLocal(iso);
  dt.setDate(dt.getDate() + offsetDays);
  return toIsoDateLocal(dt);
}

export function diffDaysIso(targetIso: string, baseIso: string): number {
  const target = parseIsoDateLocal(targetIso).getTime();
  const base = parseIsoDateLocal(baseIso).getTime();
  return Math.round((target - base) / 86_400_000);
}

export function getTodayIso(): string {
  return toIsoDateLocal(new Date());
}

/**
 * Generates concrete dated tasks for all saved farmer crops.
 */
export function buildCalendarTasks(
  crops: FarmerCropEntry[],
  completedIds: string[],
  todayIso: string = getTodayIso()
): CropCalendarTask[] {
  const completedSet = new Set(completedIds);
  const tasks: CropCalendarTask[] = [];

  for (const entry of crops) {
    const def = CROP_CALENDAR_DEFINITIONS.find((c) => c.id === entry.cropId);
    if (!def) continue;

    for (const stage of def.stages) {
      const taskId = `${entry.id}:${stage.id}`;
      const dueDate = addDaysIso(entry.sowingDate, stage.dayOffset);
      const daysFromToday = diffDaysIso(dueDate, todayIso);
      const completed = completedSet.has(taskId);

      let status: TaskStatus;
      if (completed) status = 'done';
      else if (daysFromToday < 0) status = 'overdue';
      else if (daysFromToday === 0) status = 'today';
      else if (daysFromToday === 1) status = 'tomorrow';
      else status = 'upcoming';

      tasks.push({
        taskId,
        entryId: entry.id,
        cropId: entry.cropId,
        cropName: def.name,
        areaAcres: entry.areaAcres,
        stageId: stage.id,
        stageType: stage.stageType,
        dayOffset: stage.dayOffset,
        dueDate,
        daysFromToday,
        status,
        completed,
        title: stage.title,
        tip: stage.tip,
        recommendedCategory: stage.recommendedCategory,
      });
    }
  }

  return tasks.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/**
 * Builds an RFC 5545 .ics calendar string containing all uncompleted tasks
 * and morning reminder VALARMs so phone calendars notify users even offline.
 */
export function buildCropCalendarIcs(
  tasks: CropCalendarTask[],
  localeKey: LocaleKey
): string {
  const activeTasks = tasks.filter((t) => !t.completed);
  const targetTasks = activeTasks.length > 0 ? activeTasks : tasks;
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//FasalKart//Crop Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:FasalKart Crop Calendar',
  ];

  for (const task of targetTasks) {
    const dtCompact = task.dueDate.replace(/-/g, '');
    const nextDayCompact = addDaysIso(task.dueDate, 1).replace(/-/g, '');
    const summary = `${task.cropName[localeKey] || task.cropName.en}: ${
      task.title[localeKey] || task.title.en
    }`;
    const desc = `${task.tip[localeKey] || task.tip.en} (${task.areaAcres} acres)`;

    lines.push(
      'BEGIN:VEVENT',
      `UID:${task.taskId}@fasalkart.in`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${dtCompact}`,
      `DTEND;VALUE=DATE:${nextDayCompact}`,
      `SUMMARY:${escapeIcsText(summary)}`,
      `DESCRIPTION:${escapeIcsText(desc)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(summary)}`,
      'TRIGGER:PT7H',
      'END:VALARM',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadCropCalendarIcs(
  tasks: CropCalendarTask[],
  localeKey: LocaleKey
): void {
  const icsContent = buildCropCalendarIcs(tasks, localeKey);
  const blob = new Blob([icsContent], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'fasalkart-crop-calendar.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
