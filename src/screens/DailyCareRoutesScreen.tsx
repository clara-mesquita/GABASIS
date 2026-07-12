import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { PrimaryButton } from '@/components/PrimaryButton';
import {
  activityHasChangedQuantityOrDosage,
  calculateDogProgress,
  calculateRouteProgress,
  deriveDogStatus,
  getLatestExecution,
  validateActivityExecution,
  validateRouteCanFinish,
} from '@/services/careRouteDomain';
import { careRouteRepository, getCurrentCareRouteUser } from '@/services/careRouteService';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import type {
  ActivityExecutionInput,
  CalendarRouteDayStatus,
  CareActivity,
  CareActivityFinalStatus,
  CareRouteRecord,
  CareRouteStatus,
  CareUnit,
  IncidentType,
  RouteDog,
} from '@/types/careRoutes';

type ViewState =
  | { name: 'calendar' }
  | { name: 'route'; routeId: string }
  | { name: 'activity'; routeId: string; activityId: string }
  | { name: 'summary'; routeId: string };

type LoadState = 'loading' | 'ready' | 'error';

const currentUser = getCurrentCareRouteUser();

const unitOptions: CareUnit[] = [
  'tablet',
  'half-tablet',
  'milliliter',
  'milligram',
  'gram',
  'drop',
  'dose',
  'application',
  'portion',
  'custom',
];

const incidentOptions: { value: IncidentType; label: string }[] = [
  { value: 'vomiting', label: 'Vomiting' },
  { value: 'refusal', label: 'Refusal' },
  { value: 'aggressive-behavior', label: 'Aggressive behavior' },
  { value: 'possible-adverse-reaction', label: 'Possible adverse reaction' },
  { value: 'missing-medication', label: 'Missing medication' },
  { value: 'incorrect-stock', label: 'Incorrect stock' },
  { value: 'dog-unavailable', label: 'Dog unavailable' },
  { value: 'other', label: 'Other' },
];

const statusMeta: Record<CareRouteStatus, { label: string; color: string; tone: string }> = {
  scheduled: { label: 'Scheduled', color: colors.yellowHighlight, tone: '#fff8d9' },
  pending: { label: 'Pending', color: colors.yellowHighlight, tone: '#fff8d9' },
  'in-progress': { label: 'In progress', color: colors.blueLight, tone: '#eef4ff' },
  completed: { label: 'Completed', color: colors.success, tone: '#e7f5ee' },
  'completed-with-issues': { label: 'Completed with issues', color: colors.danger, tone: '#fde9ef' },
  missed: { label: 'Missed', color: colors.danger, tone: '#fde9ef' },
  cancelled: { label: 'Cancelled', color: colors.danger, tone: '#fde9ef' },
};

const activityStatusLabels: Record<CareActivity['status'], string> = {
  pending: 'Pending',
  'in-progress': 'In progress',
  completed: 'Completed',
  'partially-completed': 'Partially completed',
  'not-completed': 'Not completed',
  postponed: 'Postponed',
  blocked: 'Blocked',
};

const finalStatusLabels: Record<CareActivityFinalStatus, string> = {
  completed: 'Mark as completed',
  'partially-completed': 'Mark as partially completed',
  'not-completed': 'Mark as not completed',
  postponed: 'Postpone',
};

const dogStatusLabels: Record<string, string> = {
  pending: 'Pending',
  'in-progress': 'In progress',
  completed: 'Completed',
  'completed-with-issues': 'Completed with issues',
  blocked: 'Blocked',
};

const toDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const todayKey = () => toDateKey(new Date());

const formatDate = (dateKey: string) =>
  new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', weekday: 'short' }).format(
    new Date(`${dateKey}T00:00:00`),
  );

const formatTime = (iso?: string) => {
  if (!iso) {
    return 'Not recorded';
  }

  return new Intl.DateTimeFormat('en', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
};

const formatLongDate = (dateKey: string) =>
  new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', year: 'numeric' }).format(
    new Date(`${dateKey}T00:00:00`),
  );

const unitLabel = (unit?: CareUnit) => (unit ? unit.replace('-', ' ') : 'unit');

const getRouteActionLabel = (status: CareRouteStatus) => {
  if (status === 'pending' || status === 'scheduled') {
    return 'Start route';
  }

  if (status === 'in-progress') {
    return 'Continue route';
  }

  if (status === 'completed-with-issues') {
    return 'View issues';
  }

  return 'View summary';
};

export function DailyCareRoutesScreen() {
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const [calendarDays, setCalendarDays] = useState<CalendarRouteDayStatus[]>([]);
  const [routes, setRoutes] = useState<CareRouteRecord[]>([]);
  const [activeRoute, setActiveRoute] = useState<CareRouteRecord | undefined>();
  const [view, setView] = useState<ViewState>({ name: 'calendar' });
  const [selectedDogId, setSelectedDogId] = useState<string | undefined>();
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [error, setError] = useState<string | undefined>();
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [finishReviewOpen, setFinishReviewOpen] = useState(false);

  const loadCalendar = useCallback(async () => {
    setLoadState('loading');
    setError(undefined);

    try {
      const [days, dailyRoutes] = await Promise.all([
        careRouteRepository.listCalendarStatuses(selectedDate),
        careRouteRepository.listRoutesByDate(selectedDate),
      ]);
      setCalendarDays(days);
      setRoutes(dailyRoutes);

      if (view.name !== 'calendar') {
        const route = await careRouteRepository.getRoute(view.routeId);
        setActiveRoute(route);
      }

      setLoadState('ready');
    } catch {
      setLoadState('error');
      setError('Could not load care routes. Try again.');
    }
  }, [selectedDate, view]);

  useEffect(() => {
    void loadCalendar();
  }, [loadCalendar]);

  const openRoute = async (routeId: string) => {
    const route = await careRouteRepository.getRoute(routeId);
    setActiveRoute(route);
    setSelectedDogId(route?.routeDogs[0]?.id);
    setView({ name: 'route', routeId });
  };

  const startRoute = async (record: CareRouteRecord) => {
    try {
      const route =
        record.route.status === 'pending' || record.route.status === 'scheduled'
          ? await careRouteRepository.startRoute(record.route.id, currentUser)
          : record;
      setActiveRoute(route);
      setSelectedDogId(route.routeDogs[0]?.id);
      setView({ name: 'route', routeId: route.route.id });
      await loadCalendar();
    } catch (startError) {
      Alert.alert('Route not started', startError instanceof Error ? startError.message : 'Try again.');
    }
  };

  const refreshActiveRoute = async (routeId: string) => {
    const route = await careRouteRepository.getRoute(routeId);
    setActiveRoute(route);
    await loadCalendar();
    return route;
  };

  const finishRoute = async () => {
    if (!activeRoute) {
      return;
    }

    try {
      const finished = await careRouteRepository.finishRoute(activeRoute.route.id, currentUser);
      setActiveRoute(finished);
      setFinishReviewOpen(false);
      setView({ name: 'summary', routeId: finished.route.id });
      await loadCalendar();
    } catch (finishError) {
      Alert.alert('Route cannot be finished', finishError instanceof Error ? finishError.message : 'Try again.');
    }
  };

  const selectedActivity =
    activeRoute && view.name === 'activity'
      ? activeRoute.activities.find((activity) => activity.id === view.activityId)
      : undefined;

  const selectedDog =
    activeRoute && selectedActivity
      ? activeRoute.routeDogs.find((routeDog) => routeDog.id === selectedActivity.routeDogId)
      : undefined;

  if (view.name === 'activity' && activeRoute && selectedActivity && selectedDog) {
    return (
      <ActivityExecutionView
        activity={selectedActivity}
        dog={selectedDog}
        record={activeRoute}
        onBack={() => setView({ name: 'route', routeId: activeRoute.route.id })}
        onSaved={async () => {
          const refreshed = await refreshActiveRoute(activeRoute.route.id);
          const currentDogActivities =
            refreshed?.activities.filter((activity) => activity.routeDogId === selectedDog.id) ?? [];
          const nextPending = currentDogActivities.find((activity) => {
            const execution = refreshed ? getLatestExecution(activity.id, refreshed.executions) : undefined;
            return !execution || execution.status === 'draft';
          });

          if (nextPending) {
            setView({ name: 'activity', routeId: activeRoute.route.id, activityId: nextPending.id });
            return;
          }

          setSelectedDogId(selectedDog.id);
          setView({ name: 'route', routeId: activeRoute.route.id });
        }}
      />
    );
  }

  if ((view.name === 'summary' || activeRoute?.route.status === 'completed') && activeRoute) {
    return (
      <RouteSummaryView
        record={activeRoute}
        onBack={() => {
          setView({ name: 'calendar' });
          setActiveRoute(undefined);
        }}
      />
    );
  }

  if (view.name === 'route' && activeRoute) {
    return (
      <RouteDetailView
        record={activeRoute}
        selectedDogId={selectedDogId}
        onSelectDog={setSelectedDogId}
        onBack={() => {
          setView({ name: 'calendar' });
          setActiveRoute(undefined);
        }}
        onOpenActivity={(activityId) => setView({ name: 'activity', routeId: activeRoute.route.id, activityId })}
        onOpenSummary={() => setView({ name: 'summary', routeId: activeRoute.route.id })}
        onOpenFinishReview={() => {
          const validation = validateRouteCanFinish(activeRoute);
          if (!validation.ok) {
            Alert.alert('Outstanding activities', validation.errors.join('\n'));
            return;
          }

          setFinishReviewOpen(true);
        }}
        finishReviewOpen={finishReviewOpen}
        onCloseFinishReview={() => setFinishReviewOpen(false)}
        onFinishRoute={finishRoute}
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <View style={styles.titleBlock}>
            <Text style={styles.eyebrow}>Daily operations</Text>
            <Text style={styles.title}>Care Routes</Text>
            <Text style={styles.description}>
              Select a date, start a route, record care activity results, and preserve the execution history.
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="More route options"
            onPress={() => setOptionsOpen((open) => !open)}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryButtonText}>More route options</Text>
          </Pressable>
        </View>

        {optionsOpen ? (
          <View style={styles.optionsPanel}>
            <Text style={styles.optionsTitle}>Route controls</Text>
            <Text style={styles.optionsText}>Signed in as {currentUser.name}. Managers can review history and correct completed records with audit tracking.</Text>
          </View>
        ) : null}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.calendarStrip}
          accessibilityLabel="Route date selector"
        >
          {calendarDays.map((day) => {
            const selected = day.date === selectedDate;
            const isToday = day.date === todayKey();
            const meta = day.status ? statusMeta[day.status] : undefined;

            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${formatLongDate(day.date)}. ${isToday ? 'Today. ' : ''}${day.label}${
                  meta ? `. Status ${meta.label}` : ''
                }`}
                accessibilityState={{ selected }}
                key={day.date}
                onPress={() => {
                  setSelectedDate(day.date);
                  setView({ name: 'calendar' });
                }}
                style={({ pressed }) => [
                  styles.dayButton,
                  selected && styles.dayButtonSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.dayName, selected && styles.dayTextSelected]}>{formatDate(day.date).split(',')[0]}</Text>
                <Text style={[styles.dayNumber, selected && styles.dayTextSelected]}>
                  {new Date(`${day.date}T00:00:00`).getDate()}
                </Text>
                <Text style={[styles.todayText, selected && styles.dayTextSelected]}>{isToday ? 'Today' : ' '}</Text>
                {meta ? (
                  <View style={styles.dayStatusRow}>
                    <View style={[styles.statusDot, { backgroundColor: meta.color }]} />
                    <Text style={[styles.dayStatusText, selected && styles.dayTextSelected]} numberOfLines={1}>
                      {meta.label}
                    </Text>
                  </View>
                ) : (
                  <Text style={[styles.dayStatusText, selected && styles.dayTextSelected]}>No route</Text>
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        {loadState === 'loading' ? (
          <View style={styles.messageBox}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.messageText}>Loading daily care routes...</Text>
          </View>
        ) : null}

        {loadState === 'error' ? (
          <View style={[styles.messageBox, styles.errorBox]}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable accessibilityRole="button" onPress={loadCalendar}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{formatLongDate(selectedDate)}</Text>
          <Text style={styles.sectionMeta}>{routes.length} route{routes.length === 1 ? '' : 's'}</Text>
        </View>

        {loadState === 'ready' && routes.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No care routes scheduled</Text>
            <Text style={styles.emptyText}>Historical and future routes remain available from nearby dates.</Text>
          </View>
        ) : null}

        <View style={styles.cardList}>
          {routes.map((record) => (
            <RouteCard key={record.route.id} record={record} onPress={() => startRoute(record)} onOpen={() => openRoute(record.route.id)} />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

function RouteCard({ record, onPress, onOpen }: { record: CareRouteRecord; onPress: () => void; onOpen: () => void }) {
  const progress = calculateRouteProgress(record);
  const route = record.route;
  const meta = statusMeta[route.status];
  const percent = progress.total === 0 ? 0 : Math.round((progress.resolved / progress.total) * 100);

  return (
    <View style={styles.routeCard}>
      <Pressable accessibilityRole="button" onPress={onOpen} style={({ pressed }) => [styles.routeCardMain, pressed && styles.pressed]}>
        <View style={styles.cardTopRow}>
          <View style={styles.cardTitleBlock}>
            <Text style={styles.cardTitle}>{route.name}</Text>
            <Text style={styles.cardSubtitle}>
              {formatLongDate(route.date)} at {route.scheduledStartTime} · {route.period}
            </Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: meta.tone }]}>
            <View style={[styles.statusDot, { backgroundColor: meta.color }]} />
            <Text style={styles.statusPillText}>{meta.label}</Text>
          </View>
        </View>

        <View style={styles.metricGrid}>
          <Metric label="Dogs" value={String(record.routeDogs.length)} />
          <Metric label="Activities" value={String(progress.total)} />
          <Metric label="Completed" value={`${progress.resolved}/${progress.total}`} />
          <Metric label="Assigned" value={route.assignedUserId ? currentUser.name : 'Open'} />
        </View>
        <ProgressBar value={percent} label={`${progress.resolved} of ${progress.total} activities resolved`} />
      </Pressable>
      <PrimaryButton label={getRouteActionLabel(route.status)} onPress={onPress} />
    </View>
  );
}

function RouteDetailView({
  record,
  selectedDogId,
  onSelectDog,
  onBack,
  onOpenActivity,
  onOpenSummary,
  onOpenFinishReview,
  finishReviewOpen,
  onCloseFinishReview,
  onFinishRoute,
}: {
  record: CareRouteRecord;
  selectedDogId?: string;
  onSelectDog: (id: string) => void;
  onBack: () => void;
  onOpenActivity: (activityId: string) => void;
  onOpenSummary: () => void;
  onOpenFinishReview: () => void;
  finishReviewOpen: boolean;
  onCloseFinishReview: () => void;
  onFinishRoute: () => void;
}) {
  const progress = calculateRouteProgress(record);
  const route = record.route;
  const readonly = route.status === 'completed' || route.status === 'completed-with-issues';
  const percent = progress.total === 0 ? 0 : Math.round((progress.resolved / progress.total) * 100);

  return (
    <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <BackButton label="Back to calendar" onPress={onBack} />
        <View style={styles.detailHero}>
          <View style={styles.titleBlock}>
            <Text style={styles.eyebrow}>Route in progress</Text>
            <Text style={styles.title}>{route.name}</Text>
            <Text style={styles.description}>
              {formatLongDate(route.date)} · {route.period} · Executor {route.executorUserId ? currentUser.name : 'Not started'}
            </Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: statusMeta[route.status].tone }]}>
            <View style={[styles.statusDot, { backgroundColor: statusMeta[route.status].color }]} />
            <Text style={styles.statusPillText}>{statusMeta[route.status].label}</Text>
          </View>
        </View>
        <View style={styles.summaryBand}>
          <Metric label="Started" value={formatTime(route.startedAt)} />
          <Metric label="Progress" value={`${progress.resolved}/${progress.total}`} />
          <Metric label="Issues" value={String(progress.incidents + progress.changedQuantityOrDosage + progress.notCompleted + progress.postponed)} />
        </View>
        <ProgressBar value={percent} label={`${progress.resolved} of ${progress.total} activities completed or resolved`} />

        {record.routeDogs.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No dogs assigned</Text>
            <Text style={styles.emptyText}>Add dogs to the route before execution.</Text>
          </View>
        ) : null}

        <View style={styles.cardList}>
          {record.routeDogs
            .slice()
            .sort((first, second) => first.displayOrder - second.displayOrder)
            .map((routeDog) => (
              <DogCard
                key={routeDog.id}
                routeDog={routeDog}
                record={record}
                expanded={routeDog.id === selectedDogId}
                readonly={readonly}
                onSelect={() => onSelectDog(routeDog.id)}
                onOpenActivity={onOpenActivity}
              />
            ))}
        </View>

        <View style={styles.bottomAction}>
          {readonly ? (
            <PrimaryButton label="View route summary" onPress={onOpenSummary} />
          ) : (
            <PrimaryButton label="Finish route" onPress={onOpenFinishReview} />
          )}
        </View>
      </View>
      <FinishRouteModal
        visible={finishReviewOpen}
        record={record}
        onClose={onCloseFinishReview}
        onFinish={onFinishRoute}
      />
    </ScrollView>
  );
}

function DogCard({
  routeDog,
  record,
  expanded,
  readonly,
  onSelect,
  onOpenActivity,
}: {
  routeDog: RouteDog;
  record: CareRouteRecord;
  expanded: boolean;
  readonly: boolean;
  onSelect: () => void;
  onOpenActivity: (activityId: string) => void;
}) {
  const dogActivities = record.activities
    .filter((activity) => activity.routeDogId === routeDog.id)
    .sort((first, second) => first.displayOrder - second.displayOrder);
  const progress = calculateDogProgress(routeDog.id, record.activities, record.executions);
  const status = deriveDogStatus(routeDog, record.activities, record.executions);
  const percent = progress.total === 0 ? 0 : Math.round((progress.resolved / progress.total) * 100);

  return (
    <View style={styles.dogCard}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={onSelect} style={styles.dogHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{routeDog.dog.name.slice(0, 1)}</Text>
        </View>
        <View style={styles.dogInfo}>
          <Text style={styles.dogName}>{routeDog.dog.name}</Text>
          <Text style={styles.cardSubtitle}>{routeDog.dog.internalId ?? 'No internal ID'} · {dogStatusLabels[status]}</Text>
          {routeDog.dog.alerts[0] ? <Text style={styles.alertText}>{routeDog.dog.alerts[0]}</Text> : null}
        </View>
        <Text style={styles.chevron}>{expanded ? '⌃' : '›'}</Text>
      </Pressable>
      <ProgressBar value={percent} label={`${progress.resolved} of ${progress.total} activities resolved`} compact />
      {expanded ? (
        <View style={styles.activityList}>
          {dogActivities.length === 0 ? (
            <View style={styles.emptyStateSmall}>
              <Text style={styles.emptyTitle}>No activities for this dog</Text>
            </View>
          ) : null}
          {dogActivities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              execution={getLatestExecution(activity.id, record.executions)}
              readonly={readonly}
              onPress={() => onOpenActivity(activity.id)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function ActivityCard({
  activity,
  execution,
  readonly,
  onPress,
}: {
  activity: CareActivity;
  execution: ReturnType<typeof getLatestExecution>;
  readonly: boolean;
  onPress: () => void;
}) {
  const changed = activityHasChangedQuantityOrDosage(activity, execution);
  const hasIssue = changed || Boolean(execution?.incidentType) || activity.status === 'not-completed' || activity.status === 'postponed';

  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.activityCard, pressed && styles.pressed]}>
      <View style={styles.activityIcon}>
        <Text style={styles.activityIconText}>{activity.type === 'medication' ? 'Rx' : '✓'}</Text>
      </View>
      <View style={styles.activityBody}>
        <Text style={styles.activityType}>{activity.type.replace('-', ' ')}</Text>
        <Text style={styles.activityName}>{activity.name}</Text>
        <Text style={styles.cardSubtitle}>
          {formatTime(activity.scheduledAt)} · Planned {activity.plannedDosage ?? activity.plannedQuantity ?? 'as instructed'} {unitLabel(activity.unit)}
        </Text>
        <Text style={hasIssue ? styles.issueText : styles.activityStatusText}>
          {hasIssue ? 'Issue: ' : ''}{activityStatusLabels[activity.status]}{readonly ? ' · read only' : ''}
        </Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

function ActivityExecutionView({
  record,
  dog,
  activity,
  onBack,
  onSaved,
}: {
  record: CareRouteRecord;
  dog: RouteDog;
  activity: CareActivity;
  onBack: () => void;
  onSaved: () => void;
}) {
  const latestExecution = getLatestExecution(activity.id, record.executions);
  const readonly = record.route.status === 'completed' || record.route.status === 'completed-with-issues';
  const [actualQuantity, setActualQuantity] = useState(latestExecution?.actualQuantity ?? activity.plannedQuantity ?? '');
  const [actualDosage, setActualDosage] = useState(latestExecution?.actualDosage ?? activity.plannedDosage ?? '');
  const [unit, setUnit] = useState<CareUnit | undefined>(latestExecution?.unit ?? activity.unit);
  const [observation, setObservation] = useState(latestExecution?.observation ?? '');
  const [justification, setJustification] = useState(latestExecution?.justification ?? '');
  const [incidentType, setIncidentType] = useState<IncidentType | undefined>(latestExecution?.incidentType);
  const [incidentDetails, setIncidentDetails] = useState(latestExecution?.incidentDetails ?? '');
  const [postponedUntil, setPostponedUntil] = useState(latestExecution?.postponedUntil ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | undefined>();
  const [dirty, setDirty] = useState(false);

  const markDirty = (update: () => void) => {
    setDirty(true);
    update();
  };

  const submit = async (status: CareActivityFinalStatus) => {
    const input: ActivityExecutionInput = {
      status,
      actualQuantity,
      actualDosage,
      unit,
      observation,
      justification,
      incidentType,
      incidentDetails,
      postponedUntil,
      idempotencyKey: `${activity.id}-${status}-${Date.now()}`,
    };
    const validation = validateActivityExecution(activity, input);

    if (!validation.ok) {
      setFormError(validation.errors.join('\n'));
      return;
    }

    setSubmitting(true);
    setFormError(undefined);

    try {
      await careRouteRepository.completeActivity(record.route.id, activity.id, input, currentUser);
      setDirty(false);
      await onSaved();
    } catch (saveError) {
      setFormError(saveError instanceof Error ? saveError.message : 'Could not save activity.');
    } finally {
      setSubmitting(false);
    }
  };

  const saveDraft = async () => {
    setSubmitting(true);
    setFormError(undefined);

    try {
      await careRouteRepository.saveActivityDraft(
        record.route.id,
        activity.id,
        {
          actualQuantity,
          actualDosage,
          unit,
          observation,
          justification,
          incidentType,
          incidentDetails,
          postponedUntil,
          idempotencyKey: `${activity.id}-draft-${Date.now()}`,
        },
        currentUser,
      );
      setDirty(false);
      await onSaved();
    } catch (saveError) {
      setFormError(saveError instanceof Error ? saveError.message : 'Could not save draft.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    if (!dirty) {
      onBack();
      return;
    }

    Alert.alert('Unsaved changes', 'Leave without saving this activity record?', [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: onBack },
    ]);
  };

  const changed = activityHasChangedQuantityOrDosage(activity, { actualQuantity, actualDosage, status: 'completed', idempotencyKey: 'preview' });

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <BackButton label="Back to dog activities" onPress={handleBack} />
        <View style={styles.detailHero}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarText}>{dog.dog.name.slice(0, 1)}</Text>
          </View>
          <View style={styles.titleBlock}>
            <Text style={styles.eyebrow}>{dog.dog.internalId ?? 'Care activity'}</Text>
            <Text style={styles.title}>{dog.dog.name}</Text>
            {dog.dog.alerts.map((alert) => (
              <Text key={alert} style={styles.alertText}>{alert}</Text>
            ))}
            {dog.dog.allergies?.map((allergy) => (
              <Text key={allergy} style={styles.issueText}>Allergy/contraindication: {allergy}</Text>
            ))}
          </View>
        </View>

        <View style={styles.twoColumn}>
          <View style={styles.infoCard}>
            <Text style={styles.cardTitle}>Planned instructions</Text>
            <InfoLine label="Activity" value={activity.name} />
            <InfoLine label="Type" value={activity.type.replace('-', ' ')} />
            <InfoLine label="Scheduled time" value={formatTime(activity.scheduledAt)} />
            <InfoLine label="Planned quantity" value={`${activity.plannedQuantity ?? 'Not applicable'} ${unitLabel(activity.unit)}`} />
            <InfoLine label="Planned dosage" value={`${activity.plannedDosage ?? 'Not applicable'} ${unitLabel(activity.unit)}`} />
            <InfoLine label="Route" value={activity.administrationRoute ?? 'Not applicable'} />
            <InfoLine label="Frequency" value={activity.frequency ?? 'As scheduled'} />
            <InfoLine label="Instructions" value={activity.instructions} />
            <InfoLine label="Prescriber" value={activity.prescriber ?? 'Not recorded'} />
            <InfoLine label="Last administration" value={activity.lastAdministration ?? 'Not recorded'} />
            {activity.warnings?.map((warning) => (
              <Text key={warning} style={styles.issueText}>{warning}</Text>
            ))}
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.cardTitle}>Execution record</Text>
            {readonly ? (
              <Text style={styles.warningText}>Completed route records are read-only for volunteers. Managers can correct records with audit history.</Text>
            ) : null}
            <TextField
              label="Actual quantity"
              value={actualQuantity}
              onChangeText={(value) => markDirty(() => setActualQuantity(value))}
              editable={!readonly}
              keyboardType="decimal-pad"
            />
            <TextField
              label="Actual dosage"
              value={actualDosage}
              onChangeText={(value) => markDirty(() => setActualDosage(value))}
              editable={!readonly}
              keyboardType="decimal-pad"
            />
            <Text style={styles.fieldLabel}>Unit</Text>
            <View style={styles.wrapButtons}>
              {unitOptions.map((option) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: unit === option }}
                  disabled={readonly}
                  key={option}
                  onPress={() => markDirty(() => setUnit(option))}
                  style={[styles.choiceButton, unit === option && styles.choiceButtonSelected, readonly && styles.disabled]}
                >
                  <Text style={[styles.choiceText, unit === option && styles.choiceTextSelected]}>{unitLabel(option)}</Text>
                </Pressable>
              ))}
            </View>
            {changed ? <Text style={styles.issueText}>Actual value differs from plan. A justification is required and the plan will remain unchanged.</Text> : null}
            <TextField
              label="Volunteer observations"
              value={observation}
              onChangeText={(value) => markDirty(() => setObservation(value))}
              editable={!readonly}
              multiline
            />
            <TextField
              label="Justification"
              value={justification}
              onChangeText={(value) => markDirty(() => setJustification(value))}
              editable={!readonly}
              multiline
            />
            <TextField
              label="Postponed until"
              value={postponedUntil}
              onChangeText={(value) => markDirty(() => setPostponedUntil(value))}
              editable={!readonly}
              placeholder="Example: 2026-07-12 14:00"
            />
            <Text style={styles.fieldLabel}>Incident or health concern</Text>
            <View style={styles.wrapButtons}>
              {incidentOptions.map((option) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: incidentType === option.value }}
                  disabled={readonly}
                  key={option.value}
                  onPress={() => markDirty(() => setIncidentType(incidentType === option.value ? undefined : option.value))}
                  style={[styles.choiceButton, incidentType === option.value && styles.choiceButtonSelected, readonly && styles.disabled]}
                >
                  <Text style={[styles.choiceText, incidentType === option.value && styles.choiceTextSelected]}>{option.label}</Text>
                </Pressable>
              ))}
            </View>
            <TextField
              label="Incident details"
              value={incidentDetails}
              onChangeText={(value) => markDirty(() => setIncidentDetails(value))}
              editable={!readonly}
              multiline
            />
            {formError ? (
              <View style={[styles.messageBox, styles.errorBox]}>
                <Text style={styles.errorText}>{formError}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {!readonly ? (
          <View style={styles.actionGrid}>
            {(Object.keys(finalStatusLabels) as CareActivityFinalStatus[]).map((status) => (
              <PrimaryButton key={status} label={finalStatusLabels[status]} onPress={() => submit(status)} disabled={submitting} />
            ))}
            <Pressable accessibilityRole="button" disabled={submitting} onPress={saveDraft} style={styles.secondaryAction}>
              <Text style={styles.secondaryButtonText}>{submitting ? 'Saving...' : 'Save draft'}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={handleBack} style={styles.secondaryAction}>
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

function RouteSummaryView({ record, onBack }: { record: CareRouteRecord; onBack: () => void }) {
  const progress = calculateRouteProgress(record);
  const route = record.route;
  const incidents = record.executions.filter((execution) => execution.incidentType);
  const observations = record.executions.filter((execution) => execution.observation);

  return (
    <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <BackButton label="Back to routes" onPress={onBack} />
        <View style={styles.detailHero}>
          <View style={styles.titleBlock}>
            <Text style={styles.eyebrow}>Historical record</Text>
            <Text style={styles.title}>{route.name}</Text>
            <Text style={styles.description}>
              {formatLongDate(route.date)} · {route.period} · {statusMeta[route.status].label}
            </Text>
          </View>
        </View>
        <View style={styles.summaryBand}>
          <Metric label="Dogs attended" value={String(record.routeDogs.length)} />
          <Metric label="Total" value={String(progress.total)} />
          <Metric label="Completed" value={String(progress.completed)} />
          <Metric label="Partial" value={String(progress.partiallyCompleted)} />
          <Metric label="Not done" value={String(progress.notCompleted)} />
          <Metric label="Postponed" value={String(progress.postponed)} />
          <Metric label="Changed dose" value={String(progress.changedQuantityOrDosage)} />
          <Metric label="Incidents" value={String(progress.incidents)} />
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Route timing</Text>
          <InfoLine label="Executor" value={route.executorUserId ? currentUser.name : 'Not recorded'} />
          <InfoLine label="Start time" value={formatTime(route.startedAt)} />
          <InfoLine label="End time" value={formatTime(route.completedAt)} />
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Incidents and observations</Text>
          {incidents.length === 0 && observations.length === 0 ? <Text style={styles.emptyText}>No incidents or volunteer observations recorded.</Text> : null}
          {incidents.map((execution) => (
            <Text key={execution.id} style={styles.issueText}>
              {execution.incidentType}: {execution.incidentDetails ?? execution.observation}
            </Text>
          ))}
          {observations.map((execution) => (
            <Text key={`${execution.id}-observation`} style={styles.optionsText}>{execution.observation}</Text>
          ))}
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Audit history</Text>
          {record.auditLogs.length === 0 ? <Text style={styles.emptyText}>No audit entries for this seeded route.</Text> : null}
          {record.auditLogs.map((audit) => (
            <InfoLine key={audit.id} label={audit.action} value={`${audit.changedByUserId} · ${formatTime(audit.createdAt)}`} />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

function FinishRouteModal({
  visible,
  record,
  onClose,
  onFinish,
}: {
  visible: boolean;
  record: CareRouteRecord;
  onClose: () => void;
  onFinish: () => void;
}) {
  const progress = calculateRouteProgress(record);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <View style={styles.reviewModal}>
          <Text style={styles.cardTitle}>Review route before finishing</Text>
          <InfoLine label="Route" value={record.route.name} />
          <InfoLine label="Date" value={formatLongDate(record.route.date)} />
          <InfoLine label="Period" value={record.route.period} />
          <InfoLine label="Executor" value={record.route.executorUserId ? currentUser.name : 'Not recorded'} />
          <InfoLine label="Started" value={formatTime(record.route.startedAt)} />
          <InfoLine label="Dogs attended" value={String(record.routeDogs.length)} />
          <InfoLine label="Total activities" value={String(progress.total)} />
          <InfoLine label="Completed" value={String(progress.completed)} />
          <InfoLine label="Partially completed" value={String(progress.partiallyCompleted)} />
          <InfoLine label="Not completed" value={String(progress.notCompleted)} />
          <InfoLine label="Postponed" value={String(progress.postponed)} />
          <InfoLine label="Changed dosage or quantity" value={String(progress.changedQuantityOrDosage)} />
          <InfoLine label="Incidents" value={String(progress.incidents)} />
          <View style={styles.actionGrid}>
            <PrimaryButton label="Finish route" onPress={onFinish} />
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.secondaryAction}>
              <Text style={styles.secondaryButtonText}>Back</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function ProgressBar({ value, label, compact = false }: { value: number; label: string; compact?: boolean }) {
  return (
    <View style={compact ? styles.progressCompact : styles.progressBlock}>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.max(0, Math.min(100, value))}%` }]} />
      </View>
      <Text style={styles.progressLabel}>{label}</Text>
    </View>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue} numberOfLines={1}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoLine}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function TextField({
  label,
  value,
  onChangeText,
  editable,
  multiline = false,
  placeholder,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  editable: boolean;
  multiline?: boolean;
  placeholder?: string;
  keyboardType?: 'default' | 'decimal-pad';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        editable={editable}
        keyboardType={keyboardType}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={placeholder}
        style={[styles.input, multiline && styles.textArea, !editable && styles.inputDisabled]}
        value={value}
      />
    </View>
  );
}

function BackButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
      <Text style={styles.backButtonText}>‹ {label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: {
    alignItems: 'center',
    padding: 20,
    paddingBottom: 64,
    backgroundColor: colors.background,
  },
  content: {
    width: '100%',
    maxWidth: 1120,
    gap: 18,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 14,
  },
  titleBlock: {
    flex: 1,
    minWidth: 250,
  },
  eyebrow: {
    color: colors.pinkVibrant,
    fontFamily: typography.subtitle,
    fontSize: 16,
  },
  title: {
    color: colors.primary,
    fontFamily: typography.title,
    fontSize: 36,
    lineHeight: 40,
  },
  description: {
    maxWidth: 700,
    color: colors.mutedText,
    fontFamily: typography.body,
    fontSize: 14,
    lineHeight: 21,
  },
  secondaryButton: {
    minHeight: 44,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.lilacLight,
    borderRadius: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.white,
  },
  secondaryButtonText: {
    color: colors.primary,
    fontFamily: typography.bodyBold,
    fontSize: 14,
    textAlign: 'center',
  },
  optionsPanel: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
    backgroundColor: colors.white,
  },
  optionsTitle: {
    color: colors.blueDark,
    fontFamily: typography.bodyBold,
    fontSize: 15,
  },
  optionsText: {
    marginTop: 6,
    color: colors.mutedText,
    fontFamily: typography.body,
    fontSize: 13,
    lineHeight: 20,
  },
  calendarStrip: {
    gap: 10,
    paddingVertical: 4,
  },
  dayButton: {
    width: 118,
    minHeight: 126,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 12,
    backgroundColor: colors.white,
  },
  dayButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  dayName: {
    color: colors.mutedText,
    fontFamily: typography.bodyBold,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  dayNumber: {
    marginTop: 4,
    color: colors.blueDark,
    fontFamily: typography.title,
    fontSize: 32,
    lineHeight: 36,
  },
  todayText: {
    color: colors.pinkVibrant,
    fontFamily: typography.bodyBold,
    fontSize: 11,
  },
  dayTextSelected: {
    color: colors.white,
  },
  dayStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  dayStatusText: {
    marginTop: 8,
    color: colors.mutedText,
    fontFamily: typography.bodyMedium,
    fontSize: 10,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  messageBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 16,
    padding: 14,
    backgroundColor: '#f1e8fa',
  },
  messageText: {
    color: colors.primary,
    fontFamily: typography.bodyMedium,
    fontSize: 13,
  },
  errorBox: {
    backgroundColor: '#fde9ef',
  },
  errorText: {
    color: colors.danger,
    fontFamily: typography.bodyMedium,
    fontSize: 13,
    lineHeight: 20,
  },
  retryText: {
    color: colors.primary,
    fontFamily: typography.bodyBold,
    fontSize: 13,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    color: colors.blueDark,
    fontFamily: typography.subtitle,
    fontSize: 24,
  },
  sectionMeta: {
    color: colors.mutedText,
    fontFamily: typography.bodyMedium,
    fontSize: 13,
  },
  emptyState: {
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 24,
    backgroundColor: colors.white,
  },
  emptyStateSmall: {
    borderRadius: 14,
    padding: 14,
    backgroundColor: '#faf7fd',
  },
  emptyTitle: {
    color: colors.primary,
    fontFamily: typography.bodyBold,
    fontSize: 15,
  },
  emptyText: {
    marginTop: 4,
    color: colors.mutedText,
    fontFamily: typography.body,
    fontSize: 13,
    lineHeight: 20,
  },
  cardList: {
    gap: 14,
  },
  routeCard: {
    gap: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: 16,
    backgroundColor: colors.white,
  },
  routeCardMain: {
    gap: 14,
  },
  cardTopRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardTitleBlock: {
    flex: 1,
    minWidth: 220,
  },
  cardTitle: {
    color: colors.blueDark,
    fontFamily: typography.subtitle,
    fontSize: 22,
  },
  cardSubtitle: {
    color: colors.mutedText,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  statusPill: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 17,
    paddingHorizontal: 12,
  },
  statusPillText: {
    color: colors.blueDark,
    fontFamily: typography.bodyBold,
    fontSize: 12,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metric: {
    minWidth: 112,
    flexGrow: 1,
    borderRadius: 16,
    padding: 12,
    backgroundColor: '#faf7fd',
  },
  metricValue: {
    color: colors.primary,
    fontFamily: typography.bodyBold,
    fontSize: 16,
  },
  metricLabel: {
    marginTop: 2,
    color: colors.mutedText,
    fontFamily: typography.body,
    fontSize: 11,
  },
  progressBlock: {
    gap: 7,
  },
  progressCompact: {
    gap: 5,
    marginHorizontal: 14,
    marginBottom: 12,
  },
  progressTrack: {
    height: 9,
    overflow: 'hidden',
    borderRadius: 5,
    backgroundColor: '#eee7f6',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: colors.pinkVibrant,
  },
  progressLabel: {
    color: colors.mutedText,
    fontFamily: typography.bodyMedium,
    fontSize: 12,
  },
  detailHero: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: 18,
    backgroundColor: colors.white,
  },
  summaryBand: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  dogCard: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    backgroundColor: colors.white,
  },
  dogHeader: {
    minHeight: 96,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 14,
  },
  avatar: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 29,
    backgroundColor: '#f1e8fa',
  },
  avatarLarge: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 38,
    backgroundColor: '#f1e8fa',
  },
  avatarText: {
    color: colors.primary,
    fontFamily: typography.title,
    fontSize: 30,
  },
  dogInfo: {
    flex: 1,
  },
  dogName: {
    color: colors.blueDark,
    fontFamily: typography.subtitle,
    fontSize: 24,
  },
  alertText: {
    marginTop: 4,
    color: '#775f00',
    fontFamily: typography.bodyBold,
    fontSize: 12,
    lineHeight: 18,
  },
  chevron: {
    color: colors.primary,
    fontFamily: typography.title,
    fontSize: 28,
  },
  activityList: {
    gap: 10,
    padding: 14,
    paddingTop: 0,
  },
  activityCard: {
    minHeight: 92,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    padding: 12,
    backgroundColor: '#faf7fd',
  },
  activityIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: colors.white,
  },
  activityIconText: {
    color: colors.pinkVibrant,
    fontFamily: typography.bodyBold,
    fontSize: 14,
  },
  activityBody: {
    flex: 1,
  },
  activityType: {
    color: colors.pinkVibrant,
    fontFamily: typography.bodyBold,
    fontSize: 11,
    textTransform: 'uppercase',
  },
  activityName: {
    color: colors.blueDark,
    fontFamily: typography.bodyBold,
    fontSize: 16,
  },
  activityStatusText: {
    marginTop: 4,
    color: colors.success,
    fontFamily: typography.bodyBold,
    fontSize: 12,
  },
  issueText: {
    marginTop: 4,
    color: colors.danger,
    fontFamily: typography.bodyBold,
    fontSize: 12,
    lineHeight: 18,
  },
  warningText: {
    color: '#775f00',
    fontFamily: typography.bodyMedium,
    fontSize: 13,
    lineHeight: 20,
  },
  bottomAction: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 18,
  },
  twoColumn: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  infoCard: {
    flex: 1,
    minWidth: 300,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: 16,
    backgroundColor: colors.white,
  },
  infoLine: {
    gap: 3,
  },
  infoLabel: {
    color: colors.mutedText,
    fontFamily: typography.bodyBold,
    fontSize: 11,
    textTransform: 'uppercase',
  },
  infoValue: {
    color: colors.blueDark,
    fontFamily: typography.body,
    fontSize: 14,
    lineHeight: 20,
  },
  field: {
    gap: 7,
  },
  fieldLabel: {
    color: colors.blueDark,
    fontFamily: typography.bodyBold,
    fontSize: 13,
  },
  input: {
    minHeight: 46,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.blueDark,
    fontFamily: typography.body,
    fontSize: 14,
    backgroundColor: colors.white,
  },
  textArea: {
    minHeight: 94,
    textAlignVertical: 'top',
  },
  inputDisabled: {
    opacity: 0.65,
    backgroundColor: '#faf7fd',
  },
  wrapButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choiceButton: {
    minHeight: 38,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.lilacLight,
    borderRadius: 13,
    paddingHorizontal: 11,
    backgroundColor: colors.white,
  },
  choiceButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  choiceText: {
    color: colors.primary,
    fontFamily: typography.bodyBold,
    fontSize: 12,
  },
  choiceTextSelected: {
    color: colors.white,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  secondaryAction: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.lilacLight,
    borderRadius: 16,
    paddingHorizontal: 20,
    backgroundColor: colors.white,
  },
  backButton: {
    alignSelf: 'flex-start',
    minHeight: 40,
    justifyContent: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#f1e8fa',
  },
  backButtonText: {
    color: colors.primary,
    fontFamily: typography.bodyBold,
    fontSize: 13,
  },
  modalRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: colors.overlay,
  },
  reviewModal: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '92%',
    gap: 12,
    borderRadius: 24,
    padding: 20,
    backgroundColor: colors.white,
  },
  pressed: {
    opacity: 0.78,
  },
  disabled: {
    opacity: 0.55,
  },
});
