import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Bus } from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';

export default function CheckoutScreen() {
  const { busId, operator, routeLabel, travelDate, seats, totalFare } = useLocalSearchParams<{
    busId: string;
    operator: string;
    routeLabel: string;
    travelDate: string;
    seats: string;
    totalFare: string;
  }>();
  const seatList: string[] = JSON.parse(seats || '[]');
  const [fromCity = 'Origin', toCity = 'Dest'] = (routeLabel || '').split('→').map((s) => s.trim());

  const router = useRouter();
  const { user } = useAuth();

  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedPnr, setConfirmedPnr] = useState<string | null>(null);

  const handleConfirmBooking = async () => {
    if (!fullName.trim() || !phone.trim()) {
      return Alert.alert('Missing Details', 'Full Name and Mobile Number are required.');
    }
    setSubmitting(true);
    const pnrCode = 'TY' + Math.random().toString(36).substring(2, 8).toUpperCase();

    const { error } = await supabase.from('bookings').insert([
      {
        pnr_code: pnrCode,
        user_id: user?.id ?? null,
        bus_id: busId,
        seat_numbers: seatList,
        total_amount: Number(totalFare),
        passenger_name: fullName.trim(),
        passenger_age: age ? Number(age) : null,
        passenger_gender: gender,
        passenger_phone: phone.trim(),
        travel_date: travelDate,
        booking_status: 'CONFIRMED',
      },
    ]);

    if (error) {
      setSubmitting(false);
      return Alert.alert('Booking Failed', error.message);
    }

    await supabase
      .from('seats')
      .update({ is_booked: true })
      .eq('bus_id', busId)
      .in('seat_number', seatList);

    setSubmitting(false);
    setConfirmedPnr(pnrCode);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color="#0A357A" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Passenger Details</Text>
          <Text style={styles.headerSub}>
            {routeLabel} • ₹{totalFare}
          </Text>
        </View>
      </View>

      <View style={styles.formCard}>
        <Text style={styles.label}>FULL NAME</Text>
        <TextInput style={styles.input} value={fullName} onChangeText={setFullName} placeholder="Aarav Sharma" placeholderTextColor="rgba(255,255,255,0.6)" />

        <Text style={styles.label}>AGE</Text>
        <TextInput style={styles.input} value={age} onChangeText={setAge} keyboardType="numeric" placeholder="24" placeholderTextColor="rgba(255,255,255,0.6)" />

        <Text style={styles.label}>GENDER</Text>
        <TextInput style={styles.input} value={gender} onChangeText={setGender} placeholder="Male / Female" placeholderTextColor="rgba(255,255,255,0.6)" />

        <Text style={styles.label}>MOBILE NUMBER</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="98XXXXXXXX" placeholderTextColor="rgba(255,255,255,0.6)" />

        <TouchableOpacity style={styles.whiteBtn} onPress={handleConfirmBooking} disabled={submitting}>
          <Text style={styles.whiteBtnText}>{submitting ? 'Processing...' : 'Confirm Booking'}</Text>
        </TouchableOpacity>
      </View>

      {/* Screen 3: Notched Boarding Pass Ticket Details Modal */}
      <Modal visible={!!confirmedPnr} animationType="slide">
        <SafeAreaView style={styles.safe}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => {
                setConfirmedPnr(null);
                router.replace('/(tabs)/trips');
              }}
            >
              <ArrowLeft size={20} color="#0A357A" />
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>Ticket Details</Text>
              <Text style={styles.headerSub}>{travelDate}</Text>
            </View>
          </View>

          <View style={styles.ticketWrapper}>
            <View style={styles.ticketCard}>
              {/* Route Header */}
              <View style={styles.ticketRouteRow}>
                <View>
                  <Text style={styles.cityCode}>{fromCity.slice(0, 3).toUpperCase()}</Text>
                  <Text style={styles.cityFull}>{fromCity}</Text>
                </View>
                <View style={styles.busIconWrap}>
                  <Bus size={20} color="#0A357A" />
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.cityCode}>{toCity.slice(0, 3).toUpperCase()}</Text>
                  <Text style={styles.cityFull}>{toCity}</Text>
                </View>
              </View>

              <Text style={styles.refText}>Ref. {confirmedPnr}</Text>
              <View style={styles.ticketDivider} />

              {/* 2x3 Info Grid */}
              <View style={styles.infoGrid}>
                <View style={styles.infoCell}>
                  <Text style={styles.infoLabel}>Travelling Date</Text>
                  <Text style={styles.infoVal}>{travelDate}</Text>
                </View>
                <View style={styles.infoCell}>
                  <Text style={styles.infoLabel}>Seat No.</Text>
                  <Text style={styles.infoVal}>{seatList.join(', ')}</Text>
                </View>
                <View style={styles.infoCell}>
                  <Text style={styles.infoLabel}>Operator</Text>
                  <Text style={styles.infoVal}>{operator}</Text>
                </View>
              </View>

              <View style={[styles.infoGrid, { marginTop: 16 }]}>
                <View style={styles.infoCell}>
                  <Text style={styles.infoLabel}>Passenger</Text>
                  <Text style={styles.infoVal}>{fullName}</Text>
                </View>
                <View style={styles.infoCell}>
                  <Text style={styles.infoLabel}>Total Fare</Text>
                  <Text style={styles.infoVal}>₹{totalFare}</Text>
                </View>
                <View style={styles.infoCell}>
                  <Text style={styles.infoLabel}>Status</Text>
                  <Text style={[styles.infoVal, { color: '#0F766E' }]}>Confirmed</Text>
                </View>
              </View>

              {/* Ticket Side Notches */}
              <View style={styles.notchRow}>
                <View style={[styles.notch, { left: -34 }]} />
                <View style={styles.dashedLine} />
                <View style={[styles.notch, { right: -34 }]} />
              </View>

              {/* Seat Badge Footer */}
              <View style={styles.seatBanner}>
                <Text style={styles.seatBannerLabel}>BOARDING PASS • SEAT {seatList.join(', ')}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.whiteBtn, { marginTop: 24 }]}
              onPress={() => {
                setConfirmedPnr(null);
                router.replace('/(tabs)/trips');
              }}
            >
              <Text style={styles.whiteBtnText}>Done • View My Trips</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A357A' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingTop: 14 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 2 },
  formCard: { backgroundColor: '#2E90FA', borderRadius: 28, padding: 20, margin: 20 },
  label: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '700', marginTop: 12, marginBottom: 4 },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.35)',
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    paddingVertical: 8,
  },
  whiteBtn: { backgroundColor: '#FFFFFF', borderRadius: 26, paddingVertical: 15, alignItems: 'center', marginTop: 24 },
  whiteBtnText: { color: '#0A357A', fontWeight: '800', fontSize: 16 },
  ticketWrapper: { flex: 1, padding: 20, justifyContent: 'center' },
  ticketCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 22 },
  ticketRouteRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cityCode: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  cityFull: { fontSize: 12, color: '#64748B', marginTop: 2 },
  busIconWrap: { backgroundColor: '#EFF6FF', padding: 10, borderRadius: 20 },
  refText: { fontSize: 16, fontWeight: '800', color: '#0A357A', marginTop: 18 },
  ticketDivider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 14 },
  infoGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  infoCell: { flex: 1 },
  infoLabel: { fontSize: 11, color: '#64748B' },
  infoVal: { fontSize: 13, fontWeight: '700', color: '#0F172A', marginTop: 3 },
  notchRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 22, position: 'relative' },
  notch: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#0A357A', position: 'absolute' },
  dashedLine: { flex: 1, height: 1, borderWidth: 1, borderColor: '#CBD5E1', borderStyle: 'dashed' },
  seatBanner: { backgroundColor: '#EFF6FF', borderRadius: 14, padding: 14, alignItems: 'center' },
  seatBannerLabel: { color: '#0A357A', fontWeight: '800', fontSize: 13 },
});