import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Text, TextInput, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { supabase, isConfigured } from '../lib/supabase';
import { theme } from '../lib/theme';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [signup, setSignup] = useState(false);

  async function submit() {
    if (!isConfigured || !supabase) {
      Alert.alert('Backend not connected', 'Add your Supabase URL and anon key to .env before signing in.');
      return;
    }
    if (!email.trim() || !password) return Alert.alert('Missing details', 'Enter your email and password.');
    setBusy(true);
    const result = signup
      ? await supabase.auth.signUp({ email: email.trim(), password })
      : await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (result.error) return Alert.alert('Sign-in error', result.error.message);
    if (signup && !result.data.session) {
      Alert.alert('Check your email', 'Confirm your email, then return here to sign in.');
      setSignup(false);
      return;
    }
    router.replace('/(tabs)');
  }

  const field = { backgroundColor: theme.white, borderColor: theme.border, borderWidth: 1, borderRadius: 14, padding: 15, marginTop: 12, color: theme.brown };
  return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: theme.bg }}>
    <Text style={{ fontSize: 38, color: theme.brown, fontWeight: '600', textAlign: 'center' }}>Only Us ♡</Text>
    <Text style={{ color: theme.muted, textAlign: 'center', marginTop: 8, marginBottom: 24 }}>Our little world, our little story.</Text>
    <Text style={{ color: theme.brown, fontSize: 20, fontWeight: '600' }}>{signup ? 'Create your account' : 'Welcome back'}</Text>
    <TextInput autoCapitalize="none" keyboardType="email-address" placeholder="Email address" value={email} onChangeText={setEmail} style={field} />
    <TextInput secureTextEntry placeholder="Password" value={password} onChangeText={setPassword} style={field} />
    <Pressable onPress={submit} disabled={busy} style={{ backgroundColor: theme.rose, padding: 16, borderRadius: 16, marginTop: 20 }}>
      <Text style={{ textAlign: 'center', color: theme.white, fontWeight: '700' }}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'}</Text>
    </Pressable>
    <Pressable onPress={() => setSignup(!signup)} style={{ padding: 16 }}>
      <Text style={{ color: theme.brown, textAlign: 'center' }}>{signup ? 'Already have an account? Log in' : 'New here? Create an account'}</Text>
    </Pressable>
    <Text style={{ color: theme.muted, fontSize: 12, textAlign: 'center' }}>Both people use their own account. Never share your password.</Text>
  </KeyboardAvoidingView>;
}
