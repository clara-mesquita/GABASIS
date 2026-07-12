import {
  canEditCompletedRecord,
  canStartRoute,
  createAuditLog,
  deriveCompletedRouteStatus,
  validateActivityExecution,
  validateRouteCanFinish,
} from './careRouteDomain';
import type {
  ActivityDraftInput,
  ActivityExecution,
  ActivityExecutionInput,
  CalendarRouteDayStatus,
  CareActivity,
  CareRouteRecord,
  CareRouteStatus,
  CareRouteUser,
  DogSummary,
  RouteDog,
} from '../types/careRoutes';

const currentUser: CareRouteUser = {
  id: 'user-superuser',
  name: 'Superuser GABA',
  role: 'manager',
};

export const getCurrentCareRouteUser = () => currentUser;

const toDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const addDays = (date: Date, days: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const isoAt = (dateKey: string, time: string) => `${dateKey}T${time}:00.000`;

const nowIso = () => new Date().toISOString();

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const mel: DogSummary = {
  id: 'dog-mel',
  name: 'Mel',
  internalId: 'GABA-042',
  alerts: ['Approach calmly from the left side.'],
  allergies: ['Dipyrone sensitivity must be monitored.'],
};

const thor: DogSummary = {
  id: 'dog-thor',
  name: 'Thor',
  internalId: 'GABA-087',
  alerts: ['Needs two people for dressing changes.'],
};

const nina: DogSummary = {
  id: 'dog-nina',
  name: 'Nina',
  internalId: 'GABA-113',
  alerts: ['Food guarding history. Keep bowl area quiet.'],
};

type SeedActivityInput = Omit<CareActivity, 'createdAt' | 'updatedAt' | 'status'> & {
  status?: CareActivity['status'];
};

const createActivity = (input: SeedActivityInput): CareActivity => ({
  ...input,
  status: input.status ?? 'pending',
  createdAt: nowIso(),
  updatedAt: nowIso(),
});

const createRouteDog = (routeId: string, dog: DogSummary, displayOrder: number): RouteDog => ({
  id: `${routeId}-${dog.id}`,
  routeId,
  dogId: dog.id,
  dog,
  displayOrder,
  createdAt: nowIso(),
  updatedAt: nowIso(),
});

const createSeedRecord = (
  id: string,
  date: string,
  status: CareRouteStatus,
  options?: { startedAt?: string; completedAt?: string; executorUserId?: string },
): CareRouteRecord => {
  const routeDogs = [createRouteDog(id, mel, 1), createRouteDog(id, thor, 2), createRouteDog(id, nina, 3)];
  const [melDog, thorDog, ninaDog] = routeDogs;

  const activities = [
    createActivity({
      id: `${id}-mel-dipyrone`,
      routeDogId: melDog.id,
      carePlanItemId: 'care-plan-mel-dipyrone',
      type: 'medication',
      name: 'Dipyrone',
      description: 'Pain and fever control.',
      scheduledAt: isoAt(date, '08:00'),
      plannedQuantity: '10',
      plannedDosage: '10',
      unit: 'drop',
      administrationRoute: 'Oral',
      frequency: 'Every 8 hours',
      instructions: 'Give slowly with a small portion of wet food.',
      warnings: ['Watch for vomiting or unusual lethargy.'],
      displayOrder: 1,
      prescriber: 'Dra. Helena Costa',
      lastAdministration: 'Yesterday at 22:05',
    }),
    createActivity({
      id: `${id}-mel-breakfast`,
      routeDogId: melDog.id,
      type: 'feeding',
      name: 'Breakfast',
      scheduledAt: isoAt(date, '08:15'),
      plannedQuantity: '150',
      unit: 'gram',
      instructions: 'Serve in a separate bowl and wait until she finishes.',
      displayOrder: 2,
    }),
    createActivity({
      id: `${id}-mel-observation`,
      routeDogId: melDog.id,
      type: 'health-observation',
      name: 'Morning health observation',
      scheduledAt: isoAt(date, '08:30'),
      instructions: 'Check appetite, energy, stool, and breathing.',
      displayOrder: 3,
    }),
    createActivity({
      id: `${id}-thor-antibiotic`,
      routeDogId: thorDog.id,
      carePlanItemId: 'care-plan-thor-antibiotic',
      type: 'medication',
      name: 'Antibiotic',
      scheduledAt: isoAt(date, '08:00'),
      plannedQuantity: '1',
      plannedDosage: '1',
      unit: 'tablet',
      administrationRoute: 'Oral',
      frequency: 'Daily',
      instructions: 'Hide tablet in food. Confirm it was swallowed.',
      warnings: ['Do not crush without clinical approval.'],
      displayOrder: 1,
      prescriber: 'Dr. Marcelo Lima',
    }),
    createActivity({
      id: `${id}-thor-dressing`,
      routeDogId: thorDog.id,
      type: 'dressing',
      name: 'Dressing change',
      scheduledAt: isoAt(date, '08:20'),
      plannedQuantity: '1',
      unit: 'application',
      instructions: 'Clean wound with saline and replace gauze.',
      warnings: ['Use muzzle only if needed and record it.'],
      displayOrder: 2,
    }),
    createActivity({
      id: `${id}-nina-breakfast`,
      routeDogId: ninaDog.id,
      type: 'feeding',
      name: 'Breakfast',
      scheduledAt: isoAt(date, '08:10'),
      plannedQuantity: '130',
      unit: 'gram',
      instructions: 'Place food down and step back.',
      displayOrder: 1,
    }),
    createActivity({
      id: `${id}-nina-walk`,
      routeDogId: ninaDog.id,
      type: 'walk',
      name: 'Short walk',
      scheduledAt: isoAt(date, '08:45'),
      plannedQuantity: '1',
      unit: 'dose',
      instructions: 'Ten minutes in the quiet yard.',
      displayOrder: 2,
    }),
  ];

  return {
    route: {
      id,
      name: id.includes('afternoon') ? 'Afternoon Comfort Route' : 'Morning Care Route',
      date,
      period: id.includes('afternoon') ? 'afternoon' : 'morning',
      scheduledStartTime: id.includes('afternoon') ? '15:00' : '08:00',
      scheduledEndTime: id.includes('afternoon') ? '16:30' : '09:30',
      startedAt: options?.startedAt,
      completedAt: options?.completedAt,
      status,
      assignedUserId: currentUser.id,
      executorUserId: options?.executorUserId,
      shelterId: 'gaba-main',
      createdAt: nowIso(),
      updatedAt: nowIso(),
    },
    routeDogs,
    activities,
    executions: [],
    auditLogs: [],
  };
};

const seedRecords = () => {
  const today = toDateKey(new Date());
  const yesterday = toDateKey(addDays(new Date(), -1));
  const twoDaysAgo = toDateKey(addDays(new Date(), -2));
  const tomorrow = toDateKey(addDays(new Date(), 1));
  const pending = createSeedRecord('route-today-morning', today, 'pending');
  const inProgress = createSeedRecord('route-today-afternoon', today, 'in-progress', {
    startedAt: isoAt(today, '15:04'),
    executorUserId: currentUser.id,
  });
  const completed = createSeedRecord('route-yesterday-morning', yesterday, 'completed', {
    startedAt: isoAt(yesterday, '08:02'),
    completedAt: isoAt(yesterday, '09:12'),
    executorUserId: currentUser.id,
  });
  const issues = createSeedRecord('route-issues-morning', twoDaysAgo, 'completed-with-issues', {
    startedAt: isoAt(twoDaysAgo, '08:03'),
    completedAt: isoAt(twoDaysAgo, '09:24'),
    executorUserId: currentUser.id,
  });
  const future = createSeedRecord('route-tomorrow-morning', tomorrow, 'scheduled');

  completed.executions = completed.activities.map((activity) => ({
    id: `execution-${activity.id}`,
    activityId: activity.id,
    executedByUserId: currentUser.id,
    status: 'completed',
    actualQuantity: activity.plannedQuantity,
    actualDosage: activity.plannedDosage,
    unit: activity.unit,
    executedAt: activity.scheduledAt,
    observation: 'Completed as planned.',
    createdAt: completed.route.completedAt ?? nowIso(),
    updatedAt: completed.route.completedAt ?? nowIso(),
  }));
  completed.activities = completed.activities.map((activity) => ({ ...activity, status: 'completed' }));

  issues.executions = issues.activities.map((activity, index) => {
    const changedMedication = activity.type === 'medication' && activity.name === 'Dipyrone';
    const incident = activity.name === 'Breakfast' && index === 1;
    return {
      id: `execution-${activity.id}`,
      activityId: activity.id,
      executedByUserId: currentUser.id,
      status: changedMedication ? 'partially-completed' : incident ? 'not-completed' : 'completed',
      actualQuantity: changedMedication ? '8' : activity.plannedQuantity,
      actualDosage: changedMedication ? '8' : activity.plannedDosage,
      unit: activity.unit,
      executedAt: activity.scheduledAt,
      observation: incident ? 'Dog refused food and vomited after the first attempt.' : 'Recorded during route.',
      justification: changedMedication ? 'Two drops were lost during administration.' : incident ? 'Health concern reported.' : undefined,
      incidentType: incident ? 'vomiting' : undefined,
      incidentDetails: incident ? 'Vomiting after food attempt.' : undefined,
      createdAt: issues.route.completedAt ?? nowIso(),
      updatedAt: issues.route.completedAt ?? nowIso(),
    } satisfies ActivityExecution;
  });
  issues.activities = issues.activities.map((activity) => {
    const execution = issues.executions.find((candidate) => candidate.activityId === activity.id);
    return { ...activity, status: execution?.status === 'draft' ? 'in-progress' : execution?.status ?? activity.status };
  });

  return [issues, completed, pending, inProgress, future];
};

export class LocalCareRouteRepository {
  private records = seedRecords();

  private idempotencyKeys = new Set<string>();

  async listCalendarStatuses(anchorDate: string, radiusDays = 6): Promise<CalendarRouteDayStatus[]> {
    const anchor = new Date(`${anchorDate}T00:00:00`);
    const days: CalendarRouteDayStatus[] = [];

    for (let offset = -radiusDays; offset <= radiusDays; offset += 1) {
      const date = toDateKey(addDays(anchor, offset));
      const routes = this.records.filter((record) => record.route.date === date);
      const status = this.pickDayStatus(routes.map((record) => record.route.status));
      days.push({
        date,
        status,
        routeCount: routes.length,
        label: routes.length === 0 ? 'No route scheduled' : `${routes.length} route${routes.length > 1 ? 's' : ''}`,
      });
    }

    return clone(days);
  }

  async listRoutesByDate(date: string): Promise<CareRouteRecord[]> {
    return clone(this.records.filter((record) => record.route.date === date));
  }

  async getRoute(routeId: string): Promise<CareRouteRecord | undefined> {
    const record = this.findRecord(routeId);
    return record ? clone(record) : undefined;
  }

  async startRoute(routeId: string, user: CareRouteUser): Promise<CareRouteRecord> {
    const record = this.requireRecord(routeId);

    if (!canStartRoute(record.route, user)) {
      if (record.route.executorUserId && record.route.executorUserId !== user.id) {
        throw new Error(`This route was already started by ${record.route.executorUserId}.`);
      }

      throw new Error('This route cannot be started in its current state.');
    }

    const previousValue = clone(record.route);
    record.route.status = 'in-progress';
    record.route.executorUserId = user.id;
    record.route.startedAt = record.route.startedAt ?? nowIso();
    record.route.updatedAt = nowIso();
    record.auditLogs.push(createAuditLog('route', routeId, 'start-route', user.id, previousValue, record.route));

    return clone(record);
  }

  async saveActivityDraft(
    routeId: string,
    activityId: string,
    input: ActivityDraftInput,
    user: CareRouteUser,
  ): Promise<CareRouteRecord> {
    const record = this.requireWritableRecord(routeId, user);
    const activity = this.requireActivity(record, activityId);
    const previousValue = clone(activity);
    const draft: ActivityExecution = {
      id: `draft-${activity.id}-${user.id}`,
      activityId,
      executedByUserId: user.id,
      status: 'draft',
      actualQuantity: input.actualQuantity,
      actualDosage: input.actualDosage,
      unit: input.unit,
      observation: input.observation,
      justification: input.justification,
      incidentType: input.incidentType,
      incidentDetails: input.incidentDetails,
      postponedUntil: input.postponedUntil,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    record.executions = record.executions.filter((execution) => execution.id !== draft.id);
    record.executions.push(draft);
    activity.status = 'in-progress';
    activity.updatedAt = nowIso();
    record.route.updatedAt = nowIso();
    record.auditLogs.push(createAuditLog('care-activity', activityId, 'save-draft', user.id, previousValue, activity));

    return clone(record);
  }

  async completeActivity(
    routeId: string,
    activityId: string,
    input: ActivityExecutionInput,
    user: CareRouteUser,
  ): Promise<CareRouteRecord> {
    if (this.idempotencyKeys.has(input.idempotencyKey)) {
      return this.getRoute(routeId).then((record) => {
        if (!record) {
          throw new Error('Route not found.');
        }

        return record;
      });
    }

    const record = this.requireWritableRecord(routeId, user);
    const activity = this.requireActivity(record, activityId);
    const validation = validateActivityExecution(activity, input);

    if (!validation.ok) {
      throw new Error(validation.errors.join('\n'));
    }

    const previousValue = clone(activity);
    const execution: ActivityExecution = {
      id: `execution-${activity.id}-${Date.now()}`,
      activityId,
      executedByUserId: user.id,
      status: input.status,
      actualQuantity: input.actualQuantity?.trim(),
      actualDosage: input.actualDosage?.trim(),
      unit: input.unit,
      executedAt: nowIso(),
      observation: input.observation?.trim(),
      justification: input.justification?.trim(),
      incidentType: input.incidentType,
      incidentDetails: input.incidentDetails?.trim(),
      postponedUntil: input.postponedUntil?.trim(),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    record.executions.push(execution);
    activity.status = input.status;
    activity.updatedAt = nowIso();
    record.route.updatedAt = nowIso();
    record.auditLogs.push(
      createAuditLog('care-activity', activityId, 'record-execution', user.id, previousValue, activity, input.justification),
    );
    this.idempotencyKeys.add(input.idempotencyKey);

    return clone(record);
  }

  async finishRoute(routeId: string, user: CareRouteUser): Promise<CareRouteRecord> {
    const record = this.requireWritableRecord(routeId, user);
    const validation = validateRouteCanFinish(record);

    if (!validation.ok) {
      throw new Error(validation.errors.join('\n'));
    }

    const previousValue = clone(record.route);
    record.route.completedAt = nowIso();
    record.route.status = deriveCompletedRouteStatus(record);
    record.route.updatedAt = nowIso();
    record.auditLogs.push(createAuditLog('route', routeId, 'finish-route', user.id, previousValue, record.route));

    return clone(record);
  }

  async correctCompletedActivity(
    routeId: string,
    activityId: string,
    input: ActivityExecutionInput,
    user: CareRouteUser,
    reason: string,
  ): Promise<CareRouteRecord> {
    const record = this.requireRecord(routeId);

    if (!canEditCompletedRecord(user)) {
      throw new Error('Only managers or authorized staff can correct completed records.');
    }

    const activity = this.requireActivity(record, activityId);
    const validation = validateActivityExecution(activity, input);

    if (!validation.ok) {
      throw new Error(validation.errors.join('\n'));
    }

    const previousValue = clone(activity);
    activity.status = input.status;
    activity.updatedAt = nowIso();
    record.executions.push({
      id: `correction-${activity.id}-${Date.now()}`,
      activityId,
      executedByUserId: user.id,
      status: input.status,
      actualQuantity: input.actualQuantity,
      actualDosage: input.actualDosage,
      unit: input.unit,
      executedAt: nowIso(),
      observation: input.observation,
      justification: input.justification,
      incidentType: input.incidentType,
      incidentDetails: input.incidentDetails,
      postponedUntil: input.postponedUntil,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });
    record.auditLogs.push(
      createAuditLog('care-activity', activityId, 'authorized-correction', user.id, previousValue, activity, reason),
    );

    return clone(record);
  }

  resetForTests(records = seedRecords()) {
    this.records = records;
    this.idempotencyKeys = new Set<string>();
  }

  private pickDayStatus(statuses: CareRouteStatus[]): CareRouteStatus | undefined {
    if (statuses.length === 0) {
      return undefined;
    }

    if (statuses.some((status) => status === 'missed' || status === 'cancelled' || status === 'completed-with-issues')) {
      return 'completed-with-issues';
    }

    if (statuses.some((status) => status === 'in-progress')) {
      return 'in-progress';
    }

    if (statuses.every((status) => status === 'completed')) {
      return 'completed';
    }

    return 'pending';
  }

  private findRecord(routeId: string) {
    return this.records.find((record) => record.route.id === routeId);
  }

  private requireRecord(routeId: string) {
    const record = this.findRecord(routeId);

    if (!record) {
      throw new Error('Route not found.');
    }

    return record;
  }

  private requireWritableRecord(routeId: string, user: CareRouteUser) {
    const record = this.requireRecord(routeId);

    if (record.route.status === 'completed' || record.route.status === 'completed-with-issues') {
      if (!canEditCompletedRecord(user)) {
        throw new Error('Completed routes are read-only for volunteers.');
      }
    }

    if (record.route.status !== 'in-progress' && record.route.status !== 'completed' && record.route.status !== 'completed-with-issues') {
      throw new Error('Start the route before recording activity results.');
    }

    return record;
  }

  private requireActivity(record: CareRouteRecord, activityId: string) {
    const activity = record.activities.find((candidate) => candidate.id === activityId);

    if (!activity) {
      throw new Error('Activity not found.');
    }

    return activity;
  }
}

export const careRouteRepository = new LocalCareRouteRepository();
