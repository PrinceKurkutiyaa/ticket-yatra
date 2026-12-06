import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Wifi, Coffee, Zap, Bus, Plane, Train } from 'lucide-react-native';
import { supabase } from '../lib/supabase';

function getArrivalTime(departureIso: string, durationStr: string) {
  const dep = new Date(departureIso);
  const hoursMatch = durationStr?.match(/(\d+)\s*h/i);
  const minsMatch = durationStr?.match(/(\d+)\s*m/i);
  const addMs =
    ((hoursMatch ? parseInt(hoursMatch[1], 10) : 5) * 60 +
      (minsMatch ? parseInt(minsMatch[1], 10) : 0)) *
    60 *
    1000;
  return new Date(dep.getTime() + addMs).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ResultsScreen() {
  const { origin, destination, travelDate, mode = 'Bus' } = useLocalSearchParams<{
    origin: string;
    destination: string;
    travelDate: string;
    mode?: string;
  }>();
  const router = useRouter();
  const [buses, setBuses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'Departure' | 'Lowest Price' | 'Duration'>('Departure');

  useEffect(() => {
    async function fetchSchedules() {
      const { data, error } = await supabase
        .from('routes')
        .select('id, origin_city, destination_city, estimated_duration, buses(*)')
        .ilike('origin_city', origin)
        .ilike('destination_city', destination);

      if (!error && data) {
        const flatBuses = data.flatMap((route) =>
          route.buses
            .filter((bus: any) => (bus.transport_mode || 'Bus') === mode)
            .map((bus: any) => ({
              ...bus,
              origin_city: route.origin_city,
              destination_city: route.destination_city,
              estimated_duration: route.estimated_duration || '5h 20m',
            }))
        );
        setBuses(flatBuses);
      }
      setLoading(false);
    }
    fetchSchedules();
  }, [origin, destination, mode]);

  const sortedBuses = useMemo(() => {
    const list = [...buses];
    if (activeFilter === 'Lowest Price') {
      return list.sort((a, b) => Number(a.fare_amount) - Number(b.fare_amount));
    }
    if (activeFilter === 'Departure') {
      return list.sort(
        (a, b) => new Date(a.departure_time).getTime() - new Date(b.departure_time).getTime()
      );
    }
    return list;
  }, [buses, activeFilter]);

  const ModeIcon = mode === 'Aeroplane' ? Plane : mode === 'Train' ? Train : Bus;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color="#0A357A" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {origin} → {destination}
          </Text>
          <Text style={styles.headerSub}>
            {travelDate} • {mode}
          </Text>
        </View>
      </View>

      {/* Filter Pills */}
      <View style={styles.filterRow}>
        {(['Departure', 'Lowest Price', 'Duration'] as const).map((filter) => (
          <TouchableOpacity
            key={filter}
            onPress={() => setActiveFilter(filter)}
            style={[styles.filterPill, activeFilter === filter && styles.filterPillActive]}
          >
            <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>
              {filter}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#FFFFFF" />
        </View>
      ) : (
        <FlatList
          data={sortedBuses}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 20, paddingTop: 10 }}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <ModeIcon size={40} color="rgba(255,255,255,0.5)" />
              <Text style={styles.emptyTitle}>No {mode}s Available</Text>
              <Text style={styles.emptySub}>Try another date or route.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const depTime = new Date(item.departure_time).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });
            const arrTime = getArrivalTime(item.departure_time, item.estimated_duration);

            return (
              <TouchableOpacity
                activeOpacity={0.92}
                style={styles.card}
                onPress={() =>
                  router.push({
                    pathname: '/seats',
                    params: {
                      busId: item.id,
                      operator: item.operator_name,
                      busType: item.bus_type,
                      fare: String(item.fare_amount),
                      routeLabel: `${item.origin_city} → ${item.destination_city}`,
                      travelDate,
                    },
                  })
                }
              >
                {/* Operator & Price */}
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.operator}>{item.operator_name}</Text>
                    <View style={styles.typeBadge}>
                      <Text style={styles.busType}>{item.bus_type}</Text>
                    </View>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.price}>₹{item.fare_amount}</Text>
                    <Text style={styles.perSeat}>per seat</Text>
                  </View>
                </View>

                {/* Timeline */}
                <View style={styles.timelineRow}>
                  <View>
                    <Text style={styles.timeText}>{depTime}</Text>
                    <Text style={styles.cityText}>{item.origin_city}</Text>
                  </View>

                  <View style={styles.timelineCenter}>
                    <View style={styles.dot} />
                    <View style={styles.dashedLine} />
                    <View style={styles.durationPill}>
                      <Text style={styles.durationText}>{item.estimated_duration}</Text>
                    </View>
                    <View style={styles.dashedLine} />
                    <View style={styles.dot} />
                  </View>

                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.timeText}>{arrTime}</Text>
                    <Text style={styles.cityText}>{item.destination_city}</Text>
                  </View>
                </View>

                {/* Footer */}
                <View style={styles.cardFooter}>
                  <View style={styles.amenities}>
                    <View style={styles.amenityIcon}>
                      <Wifi size={13} color="#fff" />
                    </View>
                    <View style={styles.amenityIcon}>
                      <Coffee size={13} color="#fff" />
                    </View>
                    <View style={styles.amenityIcon}>
                      <Zap size={13} color="#fff" />
                    </View>
                  </View>

                  <View style={styles.selectPill}>
                    <Text style={styles.selectPillText}>Select Seats</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A357A' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 2 },
  filterRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginTop: 14, marginBottom: 8 },
  filterPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  filterPillActive: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  filterText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  filterTextActive: { color: '#0A357A' },
  emptyBox: { alignItems: 'center', marginTop: 80, gap: 8 },
  emptyTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  emptySub: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
  card: {
    backgroundColor: '#2E90FA',
    borderRadius: 26,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  operator: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  typeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(10, 53, 122, 0.28)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginTop: 6,
  },
  busType: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  price: { color: '#FFFFFF', fontSize: 22, fontWeight: '900' },
  perSeat: { color: 'rgba(255,255,255,0.75)', fontSize: 11 },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  timeText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  cityText: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 },
  timelineCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#FFFFFF' },
  dashedLine: { flex: 1, height: 1.5, backgroundColor: 'rgba(255,255,255,0.45)' },
  durationPill: {
    backgroundColor: 'rgba(10, 53, 122, 0.35)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  durationText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  amenities: { flexDirection: 'row', gap: 8 },
  amenityIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectPill: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 18,
  },
  selectPillText: { color: '#0A357A', fontWeight: '800', fontSize: 12 },
});