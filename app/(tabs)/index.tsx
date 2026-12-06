import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { Calendar, Users, ArrowUpDown, LogIn, LogOut, Info } from 'lucide-react-native';
import { useAuth } from '../../lib/AuthContext';

type RecentSearch = {
  origin: string;
  destination: string;
  mode: 'Bus' | 'Aeroplane' | 'Train';
  travelDate: string;
};

const RECENT_SEARCHES_KEY = 'ticket_yatra_recent_searches';

export default function HomeScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();

  const [mode, setMode] = useState<'Bus' | 'Aeroplane' | 'Train'>('Bus');
  const [tripType, setTripType] = useState<'One way' | 'Round Trip' | 'Multicity'>('One way');
  const [origin, setOrigin] = useState('Delhi');
  const [destination, setDestination] = useState('Jaipur');
  const [date, setDate] = useState(new Date());
  const [adults, setAdults] = useState(1);
  const [showPicker, setShowPicker] = useState(false);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);

  // Load saved searches on startup
  useEffect(() => {
    AsyncStorage.getItem(RECENT_SEARCHES_KEY).then((stored) => {
      if (stored) {
        try {
          setRecentSearches(JSON.parse(stored));
        } catch {
          setRecentSearches([]);
        }
      }
    });
  }, []);

  const saveSearch = async (entry: RecentSearch) => {
    const filtered = recentSearches.filter(
      (item) =>
        !(
          item.origin.toLowerCase() === entry.origin.toLowerCase() &&
          item.destination.toLowerCase() === entry.destination.toLowerCase() &&
          item.mode === entry.mode
        )
    );
    const updated = [entry, ...filtered].slice(0, 5);
    setRecentSearches(updated);
    await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  };

  const clearSearches = async () => {
    setRecentSearches([]);
    await AsyncStorage.removeItem(RECENT_SEARCHES_KEY);
  };

  const swapCities = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const handleSearch = async () => {
    const cleanOrigin = origin.trim();
    const cleanDest = destination.trim();
    if (!cleanOrigin || !cleanDest) {
      return Alert.alert('Invalid Input', 'Please enter both origin and destination cities.');
    }
    if (cleanOrigin.toLowerCase() === cleanDest.toLowerCase()) {
      return Alert.alert('Invalid Route', 'Origin and destination cannot be identical.');
    }

    const travelDate = date.toISOString().split('T')[0];
    await saveSearch({ origin: cleanOrigin, destination: cleanDest, mode, travelDate });

    router.push({
      pathname: '/results',
      params: { origin: cleanOrigin, destination: cleanDest, travelDate, mode },
    });
  };

  const handleRecentPress = (item: RecentSearch) => {
    setOrigin(item.origin);
    setDestination(item.destination);
    setMode(item.mode);

    const todayStr = new Date().toISOString().split('T')[0];
    const searchDate = item.travelDate >= todayStr ? item.travelDate : todayStr;

    router.push({
      pathname: '/results',
      params: {
        origin: item.origin,
        destination: item.destination,
        travelDate: searchDate,
        mode: item.mode,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Book your Trip{'\n'}With us</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
  <TouchableOpacity style={styles.infoBtn} onPress={() => router.push('/about')}>
    <Info size={18} color="#0A357A" />
  </TouchableOpacity>
  <TouchableOpacity
    style={styles.authPill}
    onPress={() => (user ? signOut() : router.push('/auth'))}
  >
    {user ? <LogOut size={16} color="#0A357A" /> : <LogIn size={16} color="#0A357A" />}
    <Text style={styles.authPillText}>{user ? 'Logout' : 'Login'}</Text>
  </TouchableOpacity>
</View>
        </View>

        {/* Transport Mode Pills */}
        <View style={styles.pillRow}>
          {(['Bus', 'Aeroplane', 'Train'] as const).map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => setMode(item)}
              style={[styles.modePill, mode === item && styles.modePillActive]}
            >
              <Text style={[styles.modeText, mode === item && styles.modeTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Main Bright Blue Search Card */}
        <View style={styles.searchCard}>
          <View style={styles.tripTypeRow}>
            {(['One way', 'Round Trip', 'Multicity'] as const).map((type) => (
              <TouchableOpacity
                key={type}
                onPress={() => setTripType(type)}
                style={[styles.tripPill, tripType === type && styles.tripPillActive]}
              >
                <Text style={[styles.tripText, tripType === type && styles.tripTextActive]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.inputGroup}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>From</Text>
              <TextInput
                style={styles.fieldInput}
                value={origin}
                onChangeText={setOrigin}
                placeholder="Origin city"
                placeholderTextColor="rgba(255,255,255,0.65)"
              />
            </View>
            <TouchableOpacity style={styles.swapBtn} onPress={swapCities}>
              <ArrowUpDown size={16} color="#2E90FA" />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <View style={styles.inputGroup}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>To</Text>
              <TextInput
                style={styles.fieldInput}
                value={destination}
                onChangeText={setDestination}
                placeholder="Destination city"
                placeholderTextColor="rgba(255,255,255,0.65)"
              />
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.metaRow}>
            <TouchableOpacity style={styles.metaCol} onPress={() => setShowPicker(true)}>
              <Text style={styles.fieldLabel}>Depart</Text>
              <View style={styles.metaValueRow}>
                <Calendar size={16} color="#fff" />
                <Text style={styles.metaValue}>
                  {date.toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.metaCol}
              onPress={() => setAdults((a) => (a >= 6 ? 1 : a + 1))}
            >
              <Text style={styles.fieldLabel}>No. of Adult</Text>
              <View style={styles.metaValueRow}>
                <Users size={16} color="#fff" />
                <Text style={styles.metaValue}>0{adults} Adult</Text>
              </View>
            </TouchableOpacity>
          </View>

          {showPicker && (
            <DateTimePicker
              value={date}
              mode="date"
              minimumDate={new Date()}
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(_e, selectedDate) => {
                setShowPicker(false);
                if (selectedDate) setDate(selectedDate);
              }}
            />
          )}

          <TouchableOpacity style={styles.ctaBtn} onPress={handleSearch}>
            <Text style={styles.ctaText}>Book Now</Text>
          </TouchableOpacity>
        </View>

        {/* Your Last Search (Dynamic) */}
        <View style={styles.recentHeader}>
          <Text style={styles.recentTitle}>Your Last Search</Text>
          {recentSearches.length > 0 && (
            <TouchableOpacity onPress={clearSearches}>
              <Text style={styles.clearText}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        {recentSearches.length === 0 ? (
          <Text style={styles.emptyRecent}>
            Your recent searches will appear here after you search a route.
          </Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
            {recentSearches.map((item, idx) => (
              <TouchableOpacity
                key={`${item.origin}-${item.destination}-${item.mode}-${idx}`}
                style={styles.recentCard}
                onPress={() => handleRecentPress(item)}
              >
                <Text style={styles.recentRoute}>
                  {item.origin} → {item.destination}
                </Text>
                <Text style={styles.recentMeta}>
                  {item.mode} • {item.travelDate}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A357A' },
  container: { padding: 20, paddingBottom: 120 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  title: { fontSize: 28, fontWeight: '800', color: '#FFFFFF', lineHeight: 34 },
  authPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 22,
  },
  authPillText: { color: '#0A357A', fontWeight: '800', fontSize: 13 },
  pillRow: { flexDirection: 'row', gap: 10, marginTop: 22 },
  modePill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
  },
  modePillActive: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  modeText: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
  modeTextActive: { color: '#0A357A' },
  searchCard: {
    backgroundColor: '#2E90FA',
    borderRadius: 28,
    padding: 20,
    marginTop: 20,
  },
  tripTypeRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(10, 53, 122, 0.25)',
    borderRadius: 24,
    padding: 4,
    marginBottom: 18,
  },
  tripPill: { flex: 1, paddingVertical: 8, borderRadius: 20, alignItems: 'center' },
  tripPillActive: { backgroundColor: '#FFFFFF' },
  tripText: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '600' },
  tripTextActive: { color: '#0A357A' },
  inputGroup: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  fieldLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginBottom: 4 },
  fieldInput: { color: '#FFFFFF', fontSize: 17, fontWeight: '700', paddingVertical: 2 },
  swapBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.22)', marginVertical: 10 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  metaCol: { flex: 1 },
  metaValueRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  metaValue: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  ctaBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 22,
  },
  ctaText: { color: '#0A357A', fontWeight: '800', fontSize: 16 },
  recentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24 },
  recentTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  clearText: { color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: '600' },
  emptyRecent: { color: 'rgba(255,255,255,0.65)', fontSize: 13, marginTop: 10 },
  recentCard: {
    backgroundColor: '#2E90FA',
    borderRadius: 18,
    padding: 16,
    marginRight: 12,
    width: 195,
  },
  recentRoute: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  infoBtn: {
  width: 38,
  height: 38,
  borderRadius: 19,
  backgroundColor: '#FFFFFF',
  justifyContent: 'center',
  alignItems: 'center',
},
creditBox: {
  marginTop: 26,
  alignItems: 'center',
},
creditText: {
  color: 'rgba(255,255,255,0.7)',
  fontSize: 12,
  fontWeight: '600',
},
  recentMeta: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 4 },
});