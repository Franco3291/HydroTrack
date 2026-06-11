import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import ErrorBoundary from './src/components/ErrorBoundary';
import { HydrationEntry } from './src/types';
import { generateId, formatAmount } from './src/utils/helpers';
import {
  TARGET_ML,
  REMINDER_HOURS,
  getAverageDailyIntake,
  getDailyTotal,
  getGoalHistory,
  getIntervalBuckets,
  getReminderResponseCount,
  getTopHydrationInterval,
  getWeeklyChartPoints
} from './src/utils/hydration';
import { loadEntries, loadReminderIds, saveEntries, saveReminderIds } from './src/services/storage';
import IntervalHeatmap from './src/components/IntervalHeatmap';
import ProgressBar from './src/components/ProgressBar';
import WeeklyChart from './src/components/WeeklyChart';
import { Bottle } from './src/types';
import { loadBottles, saveBottles } from './src/services/bottleStorage';
import BottleManager from './src/components/BottleManager';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false
  })
});

const QUICK_AMOUNTS = [100, 250, 500];

export default function App() {
  // eslint-disable-next-line no-console
  console.log('App render');
  const [entries, setEntries] = useState<HydrationEntry[]>([]);
  const [customAmount, setCustomAmount] = useState('250');
  const [loading, setLoading] = useState(true);
  const [settingReminders, setSettingReminders] = useState(false);
  const [bottles, setBottles] = useState<Bottle[]>([]);

  useEffect(() => {
    async function initialize() {
      const storedEntries = await loadEntries();
      setEntries(storedEntries);
      const storedBottles = await loadBottles();
      setBottles(storedBottles);
      setLoading(false);
      await ensureReminders();
    }

    initialize();
  }, []);

  const today = new Date();
  const todayTotal = useMemo(() => getDailyTotal(entries, today), [entries, today]);
  const progress = Math.min(1, todayTotal / TARGET_ML);
  const weeklyPoints = useMemo(() => getWeeklyChartPoints(entries, today), [entries, today]);
  const averageIntake = useMemo(() => getAverageDailyIntake(entries, today), [entries, today]);
  const goalHistory = useMemo(() => getGoalHistory(entries, today), [entries, today]);
  const intervalBuckets = useMemo(() => getIntervalBuckets(entries, today), [entries, today]);
  const topInterval = useMemo(() => getTopHydrationInterval(intervalBuckets), [intervalBuckets]);
  const remindersResponded = useMemo(() => getReminderResponseCount(entries, today), [entries, today]);
  const achievedDays = goalHistory.filter((entry) => entry.achieved).length;

  async function ensureReminders() {
    setSettingReminders(true);
    try {
      const permission = await Notifications.getPermissionsAsync();
      let granted = permission.granted || permission.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;

      if (!granted) {
        const requestResult = await Notifications.requestPermissionsAsync();
        granted = requestResult.granted || requestResult.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
      }

      if (!granted) {
        return;
      }

      const existingIds = await loadReminderIds();
      if (existingIds?.length) {
        return;
      }

      const scheduledIds: string[] = [];
      for (const hour of REMINDER_HOURS) {
        const id = await Notifications.scheduleNotificationAsync({
          content: {
            title: 'HydroTrack reminder',
            body: `Drink water and stay on track for 1.5 L today.`,
            sound: 'default'
          },
          trigger: {
            hour,
            minute: 0,
            repeats: true
          }
        });
        scheduledIds.push(id);
      }

      await saveReminderIds(scheduledIds);
    } catch (error) {
      Alert.alert('Reminder setup failed', 'Unable to enable hydration reminders at this time.');
    } finally {
      setSettingReminders(false);
    }
  }

  async function handleAddWater(amount: number) {
    const entry: HydrationEntry = {
      id: generateId(),
      amount,
      timestamp: Date.now()
    };

    const nextEntries = [entry, ...entries];
    setEntries(nextEntries);
    await saveEntries(nextEntries);
  }

  async function handleAddFromBottle(capacityMl: number) {
    await handleAddWater(capacityMl);
  }

  async function handleAddBottle(bottle: Bottle) {
    const next = [bottle, ...bottles];
    setBottles(next);
    await saveBottles(next);
  }

  async function handleDeleteBottle(id: string) {
    const next = bottles.filter((b) => b.id !== id);
    setBottles(next);
    await saveBottles(next);
  }

  async function handleCustomAdd() {
    const amount = Number(customAmount);
    if (!amount || amount <= 0) {
      Alert.alert('Invalid amount', 'Enter a positive water amount in millilitres.');
      return;
    }
    await handleAddWater(amount);
    setCustomAmount('250');
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2a9d8f" />
      </SafeAreaView>
    );
  }

  return (
    <ErrorBoundary>
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.brand}>HydroTrack</Text>
          <Text style={styles.subtitle}>Daily hydration monitoring and reminders</Text>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Today's progress</Text>
            <Text style={styles.largeText}>{formatAmount(todayTotal)} L / 1.50 L</Text>
            <ProgressBar progress={progress} />
            <Text style={styles.smallText}>{Math.round(progress * 100)}% of target</Text>
            <Text style={styles.metric}>{todayTotal >= TARGET_ML ? 'Daily goal achieved ✅' : 'Keep drinking — you can reach your goal!'}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Quick water intake</Text>
            <View style={styles.buttonRow}>
              {QUICK_AMOUNTS.map((amount) => (
                <TouchableOpacity key={amount} style={styles.quickButton} onPress={() => handleAddWater(amount)}>
                  <Text style={styles.quickButtonText}>{amount} ml</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={[styles.buttonRow, { marginTop: 12 }]}> 
              {bottles.length === 0 ? (
                <Text style={styles.smallText}>Add a bottle profile below to quick-add bottle sizes.</Text>
              ) : (
                bottles.map((b) => (
                  <TouchableOpacity key={b.id} style={[styles.quickButton, { flex: 0.9 }]} onPress={() => handleAddFromBottle(b.capacityMl)}>
                    <Text style={styles.quickButtonText}>{b.name} • {(b.capacityMl/1000).toFixed(2)} L</Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
            <View style={styles.customRow}>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                placeholder="Custom ml"
                value={customAmount}
                onChangeText={setCustomAmount}
              />
              <TouchableOpacity style={styles.addButton} onPress={handleCustomAdd}>
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>

            <BottleManager bottles={bottles} onAdd={handleAddBottle} onDelete={handleDeleteBottle} />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Hydration report</Text>
            <Text style={styles.metric}>Average daily intake: {averageIntake.toFixed(2)} L</Text>
            <Text style={styles.metric}>Reminders responded: {remindersResponded}</Text>
            <Text style={styles.metric}>Goal days in last 7 days: {achievedDays} / 7</Text>
            <Text style={styles.metric}>Most active interval: {topInterval}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Weekly progress</Text>
            <WeeklyChart data={weeklyPoints} />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Consumption by interval</Text>
            <IntervalHeatmap buckets={intervalBuckets} />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Goal history</Text>
            <View style={styles.historyRow}>
              {goalHistory.map((day) => (
                <View key={day.date} style={styles.historyItem}>
                  <Text style={styles.historyLabel}>{day.date}</Text>
                  <Text style={[styles.historyValue, day.achieved ? styles.achieved : styles.missed]}>
                    {day.achieved ? 'Achieved' : 'Missed'}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Reminder setup</Text>
            <Text style={styles.smallText}>
              {settingReminders
                ? 'Scheduling your hydration reminders...'
                : 'Reminders are scheduled for the day at regular intervals between 7:00 a.m. and 8:00 p.m.'}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fb'
  },
  content: {
    padding: 20,
    paddingBottom: 40
  },
  brand: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1d3557',
    marginBottom: 4
  },
  subtitle: {
    fontSize: 16,
    color: '#4a5568',
    marginBottom: 20
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    color: '#264653'
  },
  largeText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2a9d8f'
  },
  smallText: {
    fontSize: 14,
    color: '#718096',
    marginTop: 6
  },
  metric: {
    fontSize: 15,
    marginTop: 10,
    color: '#2f4858'
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  quickButton: {
    flex: 1,
    margin: 4,
    backgroundColor: '#2a9d8f',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center'
  },
  quickButtonText: {
    color: '#ffffff',
    fontWeight: '700'
  },
  customRow: {
    flexDirection: 'row',
    marginTop: 16,
    alignItems: 'center'
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
    marginRight: 12,
    color: '#1d3557'
  },
  addButton: {
    backgroundColor: '#264653',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14
  },
  addButtonText: {
    color: '#ffffff',
    fontWeight: '700'
  },
  historyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  historyItem: {
    width: '48%',
    marginBottom: 12,
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#f1f5f9'
  },
  historyLabel: {
    fontSize: 14,
    color: '#334155',
    marginBottom: 6
  },
  historyValue: {
    fontSize: 14,
    fontWeight: '700'
  },
  achieved: {
    color: '#2a9d8f'
  },
  missed: {
    color: '#d00000'
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  }
});
