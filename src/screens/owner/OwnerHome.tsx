import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useCallback, useContext, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import { COLORS } from 'const/colors';
import { BORDER_RADIUS, SHADOWS } from 'const/styling';
import { AuthContext } from '@/store/auth.store';
import { DashboardStats, fetchDashboardStats } from '@/service/dashboardService';

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardLabel}>{label}</Text>
      <Text style={styles.cardValue}>{value}</Text>
      {hint ? <Text style={styles.cardHint}>{hint}</Text> : null}
    </View>
  );
}

export default function OwnerHome() {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      const data = await fetchDashboardStats();
      setStats(data);
    } catch (e: any) {
      setError(
        e?.response?.data?.message || e?.message || 'Failed to load dashboard',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const revenue = Number(stats?.salesTodayRevenue ?? 0);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => load(true)}
          tintColor={COLORS.primary}
        />
      }
    >
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>Malakar Tailor</Text>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.sub}>Welcome, {user?.name || 'Manager'}</Text>
        <Text style={styles.date}>
          {stats?.date ? `Today · ${stats.date}` : 'Today'}
        </Text>
      </View>

      {loading && !stats ? (
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
          style={{ marginTop: 24 }}
        />
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {stats ? (
        <>
          <Text style={styles.section}>Today’s operations</Text>
          <View style={styles.grid}>
            <StatCard
              label="Sales today"
              value={stats.salesTodayCount}
              hint={`₹${revenue.toFixed(2)} revenue`}
            />
            <StatCard
              label="Deliveries today"
              value={stats.deliveriesScheduledToday}
              hint="Scheduled (pending)"
            />
            <StatCard label="In progress" value={stats.ordersInProgress} />
            <StatCard
              label="Ready"
              value={stats.ordersReady}
              hint="Ready for delivery"
            />
            <StatCard label="Open work jobs" value={stats.openWorkJobs} />
          </View>

          <Text style={styles.section}>Shop overview</Text>
          <View style={styles.grid}>
            <StatCard label="Customers" value={stats.totalCustomers} />
            <StatCard label="Products" value={stats.totalProducts} />
            <StatCard label="Workers" value={stats.totalWorkers} />
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  container: { paddingBottom: 28 },
  hero: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.xl,
    padding: 18,
    marginBottom: 8,
  },
  eyebrow: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 4,
  },
  sub: {
    fontSize: 16,
    marginTop: 6,
    color: 'rgba(255,255,255,0.9)',
  },
  date: {
    marginTop: 4,
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
  },
  section: {
    marginTop: 20,
    marginBottom: 10,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: 0.2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  card: {
    width: '48%',
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.large,
    padding: 14,
    minHeight: 100,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  cardLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  cardValue: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 6,
  },
  cardHint: {
    marginTop: 4,
    fontSize: 12,
    color: COLORS.muted,
  },
  error: { color: COLORS.error, marginTop: 12 },
});
