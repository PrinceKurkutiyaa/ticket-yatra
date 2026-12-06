import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X, Mail, Lock, User, Phone, Eye, EyeOff, Bus } from 'lucide-react-native';
import { supabase } from '../lib/supabase';

export default function AuthScreen() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    if (!email.trim() || !password) {
      return Alert.alert('Missing Fields', 'Email and password are required.');
    }
    if (isSignUp && !fullName.trim()) {
      return Alert.alert('Missing Name', 'Please enter your full name.');
    }

    setLoading(true);
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) throw error;

        if (data.user) {
          await supabase.from('profiles').insert([
            {
              id: data.user.id,
              full_name: fullName.trim(),
              phone_number: phone.trim(),
            },
          ]);
        }
        Alert.alert('Welcome!', 'Your account has been created.');
        router.back();
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        router.back();
      }
    } catch (err: any) {
      Alert.alert(isSignUp ? 'Sign Up Failed' : 'Login Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Close Button */}
          <View style={styles.topRow}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
              <X size={20} color="#0A357A" />
            </TouchableOpacity>
          </View>

          {/* Brand Header */}
          <View style={styles.brandBox}>
            <View style={styles.logoCircle}>
              <Bus size={28} color="#0A357A" />
            </View>
            <Text style={styles.title}>
              {isSignUp ? 'Create Account' : 'Welcome Back'}
            </Text>
            <Text style={styles.subtitle}>
              {isSignUp
                ? 'Sign up to book tickets and track your trips'
                : 'Login to access your bookings and PNR receipts'}
            </Text>
          </View>

          {/* Bright Blue Auth Card */}
          <View style={styles.card}>
            {/* Login / Sign Up Switcher */}
            <View style={styles.switcher}>
              <TouchableOpacity
                style={[styles.switchPill, !isSignUp && styles.switchPillActive]}
                onPress={() => setIsSignUp(false)}
              >
                <Text style={[styles.switchText, !isSignUp && styles.switchTextActive]}>
                  Login
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.switchPill, isSignUp && styles.switchPillActive]}
                onPress={() => setIsSignUp(true)}
              >
                <Text style={[styles.switchText, isSignUp && styles.switchTextActive]}>
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>

            {/* Sign Up Extra Fields */}
            {isSignUp && (
              <>
                <Text style={styles.label}>FULL NAME</Text>
                <View style={styles.inputWrap}>
                  <User size={18} color="rgba(255,255,255,0.8)" />
                  <TextInput
                    style={styles.input}
                    placeholder="Aarav Sharma"
                    placeholderTextColor="rgba(255,255,255,0.6)"
                    value={fullName}
                    onChangeText={setFullName}
                  />
                </View>

                <Text style={styles.label}>PHONE NUMBER</Text>
                <View style={styles.inputWrap}>
                  <Phone size={18} color="rgba(255,255,255,0.8)" />
                  <TextInput
                    style={styles.input}
                    placeholder="98XXXXXXXX"
                    placeholderTextColor="rgba(255,255,255,0.6)"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                  />
                </View>
              </>
            )}

            {/* Email */}
            <Text style={styles.label}>EMAIL ADDRESS</Text>
            <View style={styles.inputWrap}>
              <Mail size={18} color="rgba(255,255,255,0.8)" />
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor="rgba(255,255,255,0.6)"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            {/* Password */}
            <Text style={styles.label}>PASSWORD</Text>
            <View style={styles.inputWrap}>
              <Lock size={18} color="rgba(255,255,255,0.8)" />
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="rgba(255,255,255,0.6)"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword((prev) => !prev)}>
                {showPassword ? (
                  <EyeOff size={18} color="rgba(255,255,255,0.85)" />
                ) : (
                  <Eye size={18} color="rgba(255,255,255,0.85)" />
                )}
              </TouchableOpacity>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.ctaBtn, loading && { opacity: 0.7 }]}
              onPress={handleAuth}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#0A357A" />
              ) : (
                <Text style={styles.ctaText}>
                  {isSignUp ? 'Create Account' : 'Login'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A357A' },
  container: { flexGrow: 1, padding: 20, justifyContent: 'center' },
  topRow: { position: 'absolute', top: 12, right: 20, zIndex: 10 },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandBox: { alignItems: 'center', marginBottom: 24, marginTop: 28 },
  logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: { fontSize: 26, fontWeight: '800', color: '#FFFFFF' },
  subtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: '#2E90FA',
    borderRadius: 28,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  switcher: {
    flexDirection: 'row',
    backgroundColor: 'rgba(10, 53, 122, 0.28)',
    borderRadius: 24,
    padding: 4,
    marginBottom: 14,
  },
  switchPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
  },
  switchPillActive: { backgroundColor: '#FFFFFF' },
  switchText: { color: 'rgba(255,255,255,0.85)', fontWeight: '700', fontSize: 14 },
  switchTextActive: { color: '#0A357A' },
  label: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 53, 122, 0.22)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  ctaBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 24,
  },
  ctaText: { color: '#0A357A', fontWeight: '800', fontSize: 16 },
});