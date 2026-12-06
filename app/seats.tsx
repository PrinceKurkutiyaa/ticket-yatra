import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Disc } from 'lucide-react-native';
import { supabase } from '../lib/supabase';

export default function SeatsScreen() {
  const { busId, operator, busType, fare, routeLabel, travelDate } = useLocalSearchParams<{
    busId: string;
    operator: string;
    busType?: string;
    fare: string;
    routeLabel: string;
    travelDate: string;
  }>();
  const router = useRouter();
  const unitFare = Number(fare);

  const [seats, setSeats] = useState<any[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSeats() {
      const { data } = await supabase
        .from('seats')
        .select('*')
        .eq('bus_id', busId)
        .order('seat_number', { ascending: true });
      if (data) setSeats(data);
      setLoading(false);
    }
    loadSeats();
  }, [busId]);

  const toggleSeat = (seatNumber: string, isBooked: boolean) => {
    if (isBooked) return;
    if (selectedSeats.includes(seatNumber)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatNumber));
    } else {
      if (selectedSeats.length >= 6) {
        return Alert.alert('Limit Reached', 'Maximum 6 seats per booking allowed.');
      }
      setSelectedSeats([...selectedSeats, seatNumber]);
    }
  };

  // Group seats into rows of 4 (2 left + aisle + 2 right)
  const seatRows: any[][] = [];
  for (let i = 0; i < seats.length; i += 4) {
    seatRows.push(seats.slice(i, i + 4));
  }

  const totalFare = selectedSeats.length * unitFare;

  const renderSeat = (seat: any) => {
    if (!seat) return <View style={styles.seatPlaceholder} />;
    const isSelected = selectedSeats.includes(seat.seat_number);

    return (
      <TouchableOpacity
        key={seat.id}
        activeOpacity={0.8}
        disabled={seat.is_booked}
        onPress={() => toggleSeat(seat.seat_number, seat.is_booked)}
        style={[
          styles.seat,
          seat.is_booked
            ? styles.seatBooked
            : isSelected
            ? styles.seatSelected
            : styles.seatAvailable,
        ]}
      >
        <Text
          style={[
            styles.seatNum,
            isSelected && { color: '#FFFFFF' },
            seat.is_booked && { color: '#94A3B8' },
          ]}
        >
          {seat.seat_number}
        </Text>
        <View
          style={[
            styles.seatCushion,
            seat.is_booked
              ? { backgroundColor: '#CBD5E1' }
              : isSelected
              ? { backgroundColor: '#93C5FD' }
              : { backgroundColor: '#BFDBFE' },
          ]}
        />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Custom Navy Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color="#0A357A" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {operator}
          </Text>
          <Text style={styles.headerSub}>
            {routeLabel} {busType ? `• ${busType}` : ''}
          </Text>
        </View>
      </View>

      {/* Legend */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, { backgroundColor: '#EFF6FF', borderColor: '#2E90FA' }]} />
          <Text style={styles.legendText}>Available</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, { backgroundColor: '#2E90FA', borderColor: '#2E90FA' }]} />
          <Text style={styles.legendText}>Selected</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, { backgroundColor: '#E2E8F0', borderColor: '#CBD5E1' }]} />
          <Text style={styles.legendText}>Booked</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#FFFFFF" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* White Bus Cabin Card */}
          <View style={styles.cabinCard}>
            {/* Front / Driver Row */}
            <View style={styles.driverRow}>
              <Text style={styles.frontLabel}>FRONT DECK</Text>
              <View style={styles.driverBadge}>
                <Disc size={18} color="#64748B" />
                <Text style={styles.driverText}>Driver</Text>
              </View>
            </View>

            <View style={styles.cabinDivider} />

            {/* 2 + 2 Seat Rows with Aisle */}
            {seatRows.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.seatRow}>
                <View style={styles.seatPair}>
                  {renderSeat(row[0])}
                  {renderSeat(row[1])}
                </View>

                <View style={styles.aisle}>
                  <Text style={styles.aisleNum}>{rowIndex + 1}</Text>
                </View>

                <View style={styles.seatPair}>
                  {renderSeat(row[2])}
                  {renderSeat(row[3])}
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      {/* Bottom Checkout Bar */}
      <View style={styles.footer}>
        <View style={{ flex: 1 }}>
          <Text style={styles.footerLabel}>
            {selectedSeats.length > 0
              ? `Seats: ${selectedSeats.join(', ')}`
              : 'Tap available seats to select'}
          </Text>
          <Text style={styles.footerTotal}>₹{totalFare}</Text>
        </View>

        <TouchableOpacity
          style={[styles.continueBtn, selectedSeats.length === 0 && { opacity: 0.45 }]}
          disabled={selectedSeats.length === 0}
          onPress={() =>
            router.push({
              pathname: '/checkout',
              params: {
                busId,
                operator,
                routeLabel,
                travelDate,
                seats: JSON.stringify(selectedSeats),
                totalFare: String(totalFare),
              },
            })
          }
        >
          <Text style={styles.continueText}>Continue</Text>
        </TouchableOpacity>
      </View>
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
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 2 },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 22,
    marginTop: 18,
    marginBottom: 14,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  legendBox: { width: 16, height: 16, borderRadius: 5, borderWidth: 1.5 },
  legendText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 24 },
  cabinCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  driverRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  frontLabel: { fontSize: 11, fontWeight: '800', color: '#94A3B8', letterSpacing: 1 },
  driverBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  driverText: { fontSize: 12, fontWeight: '700', color: '#64748B' },
  cabinDivider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 14 },
  seatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  seatPair: { flexDirection: 'row', gap: 10 },
  aisle: { width: 28, alignItems: 'center' },
  aisleNum: { fontSize: 11, fontWeight: '700', color: '#CBD5E1' },
  seatPlaceholder: { width: 52, height: 50 },
  seat: {
    width: 52,
    height: 50,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 5,
  },
  seatAvailable: { backgroundColor: '#EFF6FF', borderColor: '#93C5FD' },
  seatSelected: { backgroundColor: '#2E90FA', borderColor: '#2E90FA' },
  seatBooked: { backgroundColor: '#F1F5F9', borderColor: '#E2E8F0' },
  seatNum: { fontSize: 13, fontWeight: '800', color: '#0A357A' },
  seatCushion: { width: 28, height: 4, borderRadius: 2 },
  footer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  footerLabel: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  footerTotal: { fontSize: 22, fontWeight: '900', color: '#0A357A', marginTop: 2 },
  continueBtn: {
    backgroundColor: '#2E90FA',
    paddingVertical: 13,
    paddingHorizontal: 26,
    borderRadius: 22,
  },
  continueText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
});