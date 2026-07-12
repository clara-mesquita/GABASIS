export type CareRoutePeriod = 'morning' | 'afternoon' | 'evening';

export type CareRouteStatus =
  | 'scheduled'
  | 'pending'
  | 'in-progress'
  | 'completed'
  | 'completed-with-issues'
  | 'missed'
  | 'cancelled';

export type RouteDogStatus = 'pending' | 'in-progress' | 'completed' | 'completed-with-issues' | 'blocked';

export type CareActivityType =
  | 'medication'
  | 'feeding'
  | 'dressing'
  | 'hygiene'
  | 'walk'
  | 'topical-treatment'
  | 'health-observation'
  | 'custom';

export type CareActivityStatus =
  | 'pending'
  | 'in-progress'
  | 'completed'
  | 'partially-completed'
  | 'not-completed'
  | 'postponed'
  | 'blocked';

export type CareActivityFinalStatus =
  | 'completed'
  | 'partially-completed'
  | 'not-completed'
  | 'postponed';

export type CareUnit =
  | 'tablet'
  | 'half-tablet'
  | 'milliliter'
  | 'milligram'
  | 'gram'
  | 'drop'
  | 'dose'
  | 'application'
  | 'portion'
  | 'custom';

export type IncidentType =
  | 'vomiting'
  | 'refusal'
  | 'aggressive-behavior'
  | 'possible-adverse-reaction'
  | 'missing-medication'
  | 'incorrect-stock'
  | 'dog-unavailable'
  | 'other';

export type UserRole = 'volunteer' | 'manager' | 'clinical';

export type CareRouteUser = {
  id: string;
  name: string;
  role: UserRole;
};

export type CareRoute = {
  id: string;
  name: string;
  date: string;
  period: CareRoutePeriod;
  scheduledStartTime: string;
  scheduledEndTime?: string;
  startedAt?: string;
  completedAt?: string;
  status: CareRouteStatus;
  assignedUserId?: string;
  executorUserId?: string;
  shelterId: string;
  createdAt: string;
  updatedAt: string;
};

export type DogSummary = {
  id: string;
  name: string;
  internalId?: string;
  photoUrl?: string;
  alerts: string[];
  allergies?: string[];
};

export type RouteDog = {
  id: string;
  routeId: string;
  dogId: string;
  dog: DogSummary;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type CareActivity = {
  id: string;
  routeDogId: string;
  carePlanItemId?: string;
  type: CareActivityType;
  name: string;
  description?: string;
  scheduledAt: string;
  plannedQuantity?: string;
  plannedDosage?: string;
  unit?: CareUnit;
  administrationRoute?: string;
  frequency?: string;
  instructions: string;
  warnings?: string[];
  status: CareActivityStatus;
  displayOrder: number;
  prescriber?: string;
  lastAdministration?: string;
  createdAt: string;
  updatedAt: string;
};

export type ActivityExecution = {
  id: string;
  activityId: string;
  executedByUserId: string;
  status: CareActivityFinalStatus | 'draft';
  actualQuantity?: string;
  actualDosage?: string;
  unit?: CareUnit;
  executedAt?: string;
  observation?: string;
  justification?: string;
  incidentType?: IncidentType;
  incidentDetails?: string;
  postponedUntil?: string;
  createdAt: string;
  updatedAt: string;
};

export type AuditLog = {
  id: string;
  entityType: 'route' | 'route-dog' | 'care-activity' | 'activity-execution';
  entityId: string;
  action: string;
  changedByUserId: string;
  previousValue?: unknown;
  newValue?: unknown;
  reason?: string;
  createdAt: string;
};

export type CareRouteRecord = {
  route: CareRoute;
  routeDogs: RouteDog[];
  activities: CareActivity[];
  executions: ActivityExecution[];
  auditLogs: AuditLog[];
};

export type ProgressSummary = {
  total: number;
  resolved: number;
  completed: number;
  partiallyCompleted: number;
  notCompleted: number;
  postponed: number;
  changedQuantityOrDosage: number;
  incidents: number;
};

export type CalendarRouteDayStatus = {
  date: string;
  status?: CareRouteStatus;
  routeCount: number;
  label: string;
};

export type ActivityExecutionInput = {
  status: CareActivityFinalStatus;
  actualQuantity?: string;
  actualDosage?: string;
  unit?: CareUnit;
  observation?: string;
  justification?: string;
  incidentType?: IncidentType;
  incidentDetails?: string;
  postponedUntil?: string;
  idempotencyKey: string;
};

export type ActivityDraftInput = Omit<ActivityExecutionInput, 'status'> & {
  status?: 'draft';
};

export type ValidationResult = {
  ok: boolean;
  errors: string[];
};
