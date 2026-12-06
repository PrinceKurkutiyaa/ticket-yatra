import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Ticket } from 'lucide-react-native';

function CustomTabBar({ state }: any) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const tabs = [
    { name: 'index', label: 'Home', path: '/(tabs)', Icon: Home },
    { name: 'trips', label: 'My Tickets', path: '/(tabs)/trips', Icon: Ticket },
  ] as const;

  return (
    <View style={[styles.wrapper, { bottom: Math.max(insets.bottom, 12) + 8 }]}>
      <View style={styles.bar}>
        {tabs.map((tab, index) => {
          const isFocused = state?.index === index;
          const IconComponent = tab.Icon;

          return (
            <TouchableOpacity
              key={tab.name}
              activeOpacity={0.85}
              onPress={() => {
                if (!isFocused) {
                  router.navigate(tab.path);
                }
              }}
              style={[styles.tabItem, isFocused && styles.tabItemActive]}
            >
              <IconComponent size={20} color={isFocused ? '#FFFFFF' : '#0A357A'} />
              <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="trips" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 34,
    padding: 6,
    width: '100%',
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    gap: 8,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 28,
    gap: 8,
  },
  tabItemActive: {
    backgroundColor: '#2E90FA',
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0A357A',
  },
  tabLabelActive: {
    color: '#FFFFFF',
  },
});