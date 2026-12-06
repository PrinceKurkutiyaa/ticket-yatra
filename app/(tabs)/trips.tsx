import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Bus, Ticket, ArrowLeft, LogIn, LogOut } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/AuthContext';

export default function TripsScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'All' | 'Upcoming' | 'Completed'>('All');
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!user) {
        setBookings([]);
        return;
      }
      setLoading(true);
      supabase
        .from('bookings')
        .select('*, buses(operator_name, bus_type, routes(origin_city, destination_city))')
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          if (data) setBookings(data);
          setLoading(false);
        });
    }, [user])
  );

  const today = new Date().toISOString().split('T')[0];

  const filteredBookings = useMemo(() => {
    if (filter === 'Upcoming') return bookings.filter((b) => b.travel_date >= today);
    if (filter === 'Completed') return bookings.filter((b) => b.travel_date < today);
    return bookings;
  }, [bookings, filter, today]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Tickets</Text>
          <Text style={styles.headerSub}>
            {user ? `${bookings.length} booked journey(s)` : 'Sign in to view your trips'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => (user ? signOut() : router.push('/auth'))}
        >
          {user ? <LogOut size={20} color="#0A357A" /> : <LogIn size={20} color="#0A357A" />}
        </TouchableOpacity>
      </View>

      {!user ? (
        <View style={styles.emptyBox}>
          <View style={styles.emptyCircle}>
            <Ticket size={34} color="#0A357A" />
          </View>
          <Text style={styles.emptyTitle}>You're not logged in</Text>
          <Text style={styles.emptySub}>
            Log in to see your upcoming boarding passes and past travel history.
          </Text>
          <TouchableOpacity style={styles.whiteBtn} onPress={() => router.push('/auth')}>
            <Text style={styles.whiteBtnText}>Login / Sign Up</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* Filter Pills */}
          <View style={styles.filterRow}>
            {(['All', 'Upcoming', 'Completed'] as const).map((tab) => (
              <TouchableOpacity
                key={tab}
                onPress={() => setFilter(tab)}
                style={[styles.filterPill, filter === tab && styles.filterPillActive]}
              >
                <Text style={[styles.filterText, filter === tab && styles.filterTextActive]}>
                  {tab}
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
              data={filteredBookings}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyBox}>
                  <View style={styles.emptyCircle}>
                    <Ticket size={32} color="#0A357A" />
                  </View>
                  <Text style={styles.emptyTitle}>No {filter.toLowerCase()} tickets</Text>
                  <Text style={styles.emptySub}>
                    Book a bus, train, or flight from Home and your ticket will appear here.
                  </Text>
                </View>
              }
              renderItem={({ item }) => {
                const isUpcoming = item.travel_date >= today;
                const origin = item.buses?.routes?.origin_city || 'Origin';
                const dest = item.buses?.routes?.destination_city || 'Destination';

                return (
                  <TouchableOpacity
                    activeOpacity={0.92}
                    style={styles.ticketCard}
                    onPress={() => setSelectedTicket(item)}
                  >
                    {/* Top Route Row */}
                    <View style={styles.routeRow}>
                      <View>
                        <Text style={styles.cityCode}>{origin.slice(0, 3).toUpperCase()}</Text>
                        <Text style={styles.cityName}>{origin}</Text>
                      </View>

                      <View style={styles.routeMid}>
                        <View style={styles.busBadge}>
                          <Bus size={16} color="#0A357A" />
                        </View>
                        <Text style={styles.operatorSmall} numberOfLines={1}>
                          {item.buses?.operator_name || 'Ticket Yatra'}
                        </Text>
                      </View>

                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.cityCode}>{dest.slice(0, 3).toUpperCase()}</Text>
                        <Text style={styles.cityName}>{dest}</Text>
                      </View>
                    </View>

                    {/* Notched Divider */}
                    <View style={styles.notchRow}>
                      <View style={[styles.notch, { left: -30 }]} />
                      <View style={styles.dashedLine} />
                      <View style={[styles.notch, { right: -30 }]} />
                    </View>

                    {/* Bottom Meta Row */}
                    <View style={styles.metaRow}>
                      <View>
                        <Text style={styles.metaLabel}>PNR</Text>
                        <Text style={styles.metaVal}>{item.pnr_code}</Text>
                      </View>
                      <View>
                        <Text style={styles.metaLabel}>DATE</Text>
                        <Text style={styles.metaVal}>{item.travel_date}</Text>
                      </View>
                      <View>
                        <Text style={styles.metaLabel}>SEATS</Text>
                        <Text style={styles.metaVal}>{item.seat_numbers?.join(', ')}</Text>
                      </View>
                      <View
                        style={[
                          styles.statusPill,
                          { backgroundColor: isUpcoming ? '#DCFCE7' : '#E2E8F0' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            { color: isUpcoming ? '#15803D' : '#475569' },
                          ]}
                        >
                          {isUpcoming ? 'Upcoming' : 'Completed'}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </>
      )}

      {/* Full Boarding Pass Modal */}
      <Modal visible={!!selectedTicket} animationType="slide">
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
          <View style={styles.modalHeader}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => setSelectedTicket(null)}>
              <ArrowLeft size={20} color="#0A357A" />
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>Ticket Details</Text>
              <Text style={styles.headerSub}>{selectedTicket?.travel_date}</Text>
            </View>
          </View>

          {selectedTicket && (
            <View style={styles.modalBody}>
              <View style={styles.ticketCard}>
                <View style={styles.routeRow}>
                  <View>
                    <Text style={styles.cityCode}>
                      {(selectedTicket.buses?.routes?.origin_city || 'ORI').slice(0, 3).toUpperCase()}
                    </Text>
                    <Text style={styles.cityName}>
                      {selectedTicket.buses?.routes?.origin_city || 'Origin'}
                    </Text>
                  </View>
                  <View style={styles.busBadge}>
                    <Bus size={20} color="#0A357A" />
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.cityCode}>
                      {(selectedTicket.buses?.routes?.destination_city || 'DST').slice(0, 3).toUpperCase()}
                    </Text>
                    <Text style={styles.cityName}>
                      {selectedTicket.buses?.routes?.destination_city || 'Destination'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.refBig}>Ref. {selectedTicket.pnr_code}</Text>
                <View style={styles.solidDivider} />

                <View style={styles.gridRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.metaLabel}>PASSENGER</Text>
                    <Text style={styles.metaVal}>{selectedTicket.passenger_name}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.metaLabel}>SEAT NO.</Text>
                    <Text style={styles.metaVal}>{selectedTicket.seat_numbers?.join(', ')}</Text>
                  </View>
                </View>

                <View style={[styles.gridRow, { marginTop: 16 }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.metaLabel}>OPERATOR</Text>
                    <Text style={styles.metaVal}>{selectedTicket.buses?.operator_name}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.metaLabel}>TOTAL PAID</Text>
                    <Text style={styles.metaVal}>₹{selectedTicket.total_amount}</Text>
                  </View>
                </View>

                <View style={styles.notchRow}>
                  <View style={[styles.notch, { left: -30 }]} />
                  <View style={styles.dashedLine} />
                  <View style={[styles.notch, { right: -30 }]} />
                </View>

                <View style={styles.passFooter}>
                  <Text style={styles.passFooterText}>
                    CONFIRMED • SHOW THIS PNR AT BOARDING
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.whiteBtn, { marginTop: 24, width: '100%' }]}
                onPress={() => setSelectedTicket(null)}
              >
                <Text style={styles.whiteBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A357A' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  headerTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 2 },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginTop: 14, marginBottom: 8 },
  filterPill: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  filterPillActive: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  filterText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  filterTextActive: { color: '#0A357A' },
  listContent: { padding: 20, paddingTop: 10, paddingBottom: 120 },
  emptyBox: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32, marginTop: 60 },
  emptyCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', textAlign: 'center' },
  emptySub: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  whiteBtn: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 26,
    marginTop: 22,
    alignItems: 'center',
  },
  whiteBtnText: { color: '#0A357A', fontWeight: '800', fontSize: 15 },
  ticketCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 10,
  },
  routeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cityCode: { fontSize: 20, fontWeight: '900', color: '#0A357A' },
  cityName: { fontSize: 12, color: '#64748B', marginTop: 2 },
  routeMid: { alignItems: 'center', flex: 1, paddingHorizontal: 10 },
  busBadge: {
    backgroundColor: '#EFF6FF',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  operatorSmall: { fontSize: 11, fontWeight: '700', color: '#64748B', marginTop: 4 },
  notchRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 16, position: 'relative' },
  notch: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#0A357A', position: 'absolute' },
  dashedLine: { flex: 1, height: 1, borderWidth: 1, borderColor: '#CBD5E1', borderStyle: 'dashed' },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  metaLabel: { fontSize: 10, fontWeight: '700', color: '#94A3B8' },
  metaVal: { fontSize: 13, fontWeight: '800', color: '#0F172A', marginTop: 2 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  statusText: { fontSize: 11, fontWeight: '800' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingTop: 10 },
  modalBody: { flex: 1, padding: 20, justifyContent: 'center' },
  refBig: { fontSize: 17, fontWeight: '900', color: '#2E90FA', marginTop: 16 },
  solidDivider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 14 },
  gridRow: { flexDirection: 'row', justifyContent: 'space-between' },
  passFooter: { backgroundColor: '#EFF6FF', borderRadius: 14, padding: 14, alignItems: 'center' },
  passFooterText: { color: '#0A357A', fontWeight: '800', fontSize: 12 },
});