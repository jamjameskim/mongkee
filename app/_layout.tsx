import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppStore } from '../store/useAppStore';

export default function RootLayout() {
  const { isOnboarded, setIsOnboarded } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem('onboarded').then((v) => {
      if (v === 'true') setIsOnboarded(true);
      setLoading(false);
    });
  }, []);

  if (loading) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        {!isOnboarded ? (
          <Stack.Screen name="onboarding" />
        ) : (
          <Stack.Screen name="(tabs)" />
        )}
        <Stack.Screen name="walk/active" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="walk/result" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}
