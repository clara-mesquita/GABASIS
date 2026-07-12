import type {
  ActivityExecution,
  ActivityExecutionInput,
  AuditLog,
  CareActivity,
  CareActivityFinalStatus,
  CareRoute,
  CareRouteRecord,
  CareRouteStatus,
  CareRouteUser,
  ProgressSummary,
  RouteDog,
  RouteDogStatus,
  ValidationResult,
} from '../types/careRoutes';

export const finalActivityStatuses: readonly CareActivityFinalStatus[] = [
  'completed',
  'partially-completed',
  'not-completed',
  'postponed',
];

export const isFinalActivityStatus = (status: string): status is CareActivityFinalStatus =>
  finalActivityStatuses.includes(status as CareActivityFinalStatus);

export const hasManagerAccess = (user: CareRouteUser) => user.role === 'manager' || user.role === 'clinical';

export const hasClinicalAccess = (user: CareRouteUser) => user.role === 'clinical';

export const canStartRoute = (route: CareRoute, user: CareRouteUser) => {
  if (route.status !== 'pending' && route.status !== 'scheduled') {
    return false;
  }

  return !route.assignedUserId || route.assignedUserId === user.id || hasManagerAccess(user);
};

export const canEditCompletedRecord = (user: CareRouteUser) => hasManagerAccess(user);

export const getLatestExecution = (activityId: string, executions: ActivityExecution[]) =>
  executions
    .filter((execution) => execution.activityId === activityId)
    .sort((first, second) => second.updatedAt.localeCompare(first.updatedAt))[0];

export const activityHasChangedQuantityOrDosage = (
  activity: CareActivity,
  execution?: ActivityExecution | ActivityExecutionInput,
) => {
  if (!execution) {
    return false;
  }

  const plannedQuantity = activity.plannedQuantity?.trim();
  const plannedDosage = activity.plannedDosage?.trim();
  const actualQuantity = execution.actualQuantity?.trim();
  const actualDosage = execution.actualDosage?.trim();

  return Boolean(
    (plannedQuantity && actualQuantity && plannedQuantity !== actualQuantity) ||
      (plannedDosage && actualDosage && plannedDosage !== actualDosage),
  );
};

export const calculateProgress = (
  activities: CareActivity[],
  executions: ActivityExecution[],
): ProgressSummary => {
  const initial: ProgressSummary = {
    total: activities.length,
    resolved: 0,
    completed: 0,
    partiallyCompleted: 0,
    notCompleted: 0,
    postponed: 0,
    changedQuantityOrDosage: 0,
    incidents: 0,
  };

  return activities.reduce((summary, activity) => {
    const execution = getLatestExecution(activity.id, executions);

    if (!execution || !isFinalActivityStatus(execution.status)) {
      return summary;
    }

    summary.resolved += 1;

    if (execution.status === 'completed') {
      summary.completed += 1;
    }

    if (execution.status === 'partially-completed') {
      summary.partiallyCompleted += 1;
    }

    if (execution.status === 'not-completed') {
      summary.notCompleted += 1;
    }

    if (execution.status === 'postponed') {
      summary.postponed += 1;
    }

    if (activityHasChangedQuantityOrDosage(activity, execution)) {
      summary.changedQuantityOrDosage += 1;
    }

    if (execution.incidentType) {
      summary.incidents += 1;
    }

    return summary;
  }, initial);
};

export const calculateDogProgress = (
  routeDogId: string,
  activities: CareActivity[],
  executions: ActivityExecution[],
) => calculateProgress(activities.filter((activity) => activity.routeDogId === routeDogId), executions);

export const calculateRouteProgress = (record: Pick<CareRouteRecord, 'activities' | 'executions'>) =>
  calculateProgress(record.activities, record.executions);

export const deriveDogStatus = (
  routeDog: RouteDog,
  activities: CareActivity[],
  executions: ActivityExecution[],
): RouteDogStatus => {
  const dogActivities = activities.filter((activity) => activity.routeDogId === routeDog.id);

  if (dogActivities.some((activity) => activity.status === 'blocked')) {
    return 'blocked';
  }

  const progress = calculateProgress(dogActivities, executions);

  if (progress.resolved === 0) {
    return 'pending';
  }

  if (progress.resolved < progress.total) {
    return 'in-progress';
  }

  if (
    progress.partiallyCompleted > 0 ||
    progress.notCompleted > 0 ||
    progress.postponed > 0 ||
    progress.changedQuantityOrDosage > 0 ||
    progress.incidents > 0
  ) {
    return 'completed-with-issues';
  }

  return 'completed';
};

export const deriveCompletedRouteStatus = (
  record: Pick<CareRouteRecord, 'activities' | 'executions'>,
): CareRouteStatus => {
  const progress = calculateRouteProgress(record);

  if (
    progress.partiallyCompleted > 0 ||
    progress.notCompleted > 0 ||
    progress.postponed > 0 ||
    progress.changedQuantityOrDosage > 0 ||
    progress.incidents > 0
  ) {
    return 'completed-with-issues';
  }

  return 'completed';
};

const isDecimalLike = (value: string) => /^\d+(\.\d{1,3})?$/.test(value.trim());

export const validateQuantityValue = (value: string | undefined, fieldLabel: string): string[] => {
  if (!value || value.trim().length === 0) {
    return [];
  }

  if (!isDecimalLike(value)) {
    return [`${fieldLabel} must be a positive number with up to 3 decimal places.`];
  }

  const numericValue = Number(value);

  if (!Number.isFinite(numericValue) || numericValue < 0) {
    return [`${fieldLabel} cannot be negative.`];
  }

  if (numericValue > 10000) {
    return [`${fieldLabel} is unusually high. Check the value before saving.`];
  }

  return [];
};

export const validateActivityExecution = (
  activity: CareActivity,
  input: ActivityExecutionInput,
): ValidationResult => {
  const errors = [
    ...validateQuantityValue(input.actualQuantity, 'Actual quantity'),
    ...validateQuantityValue(input.actualDosage, 'Actual dosage'),
  ];
  const justification = input.justification?.trim();
  const observation = input.observation?.trim();
  const incidentDetails = input.incidentDetails?.trim();
  const changedQuantityOrDosage = activityHasChangedQuantityOrDosage(activity, input);

  if (!isFinalActivityStatus(input.status)) {
    errors.push('Activity must be completed with a final outcome.');
  }

  if (activity.plannedQuantity && input.status === 'completed' && !input.actualQuantity?.trim()) {
    errors.push('Actual quantity is required for this activity.');
  }

  if (activity.plannedDosage && input.status === 'completed' && !input.actualDosage?.trim()) {
    errors.push('Actual dosage is required for this activity.');
  }

  if (input.status === 'partially-completed' && !justification) {
    errors.push('A justification is required for a partially completed activity.');
  }

  if (input.status === 'not-completed' && !justification) {
    errors.push('A justification is required when an activity is not completed.');
  }

  if (input.status === 'postponed' && !justification) {
    errors.push('A justification is required when postponing an activity.');
  }

  if (input.status === 'postponed' && !input.postponedUntil?.trim()) {
    errors.push('A new scheduled time is required when postponing an activity.');
  }

  if (changedQuantityOrDosage && !justification) {
    errors.push('A justification is required when the actual quantity or dosage differs from the plan.');
  }

  if (input.incidentType && !incidentDetails && !observation) {
    errors.push('An explanatory note is required when reporting an incident.');
  }

  return {
    ok: errors.length === 0,
    errors,
  };
};

export const validateRouteCanFinish = (
  record: Pick<CareRouteRecord, 'activities' | 'executions'>,
): ValidationResult => {
  const progress = calculateRouteProgress(record);
  const unresolved = progress.total - progress.resolved;

  if (unresolved > 0) {
    return {
      ok: false,
      errors: [
        `There are ${unresolved} activities without a recorded result. Complete them or record why they were not performed before finishing this route.`,
      ],
    };
  }

  return { ok: true, errors: [] };
};

export const createAuditLog = (
  entityType: AuditLog['entityType'],
  entityId: string,
  action: string,
  changedByUserId: string,
  previousValue?: unknown,
  newValue?: unknown,
  reason?: string,
): AuditLog => ({
  id: `audit-${entityId}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
  entityType,
  entityId,
  action,
  changedByUserId,
  previousValue,
  newValue,
  reason,
  createdAt: new Date().toISOString(),
});
