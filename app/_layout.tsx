import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as Notifications from 'expo-notifications';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NotesProvider } from '../contexts/NotesContext';
import { SettingsProvider } from '../contexts/SettingsContext';
import { useNotificationSetup } from '../hooks/useNotifications';
import { Colors } from '../constants/colors';

SplashScreen.preventAutoHideAsync();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

function AppShell() {
  useNotificationSetup();
  useEffect(() => { SplashScreen.hideAsync(); }, []);

  return (
    <>
      <StatusBar style="light" backgroundColor={Colors.bg} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.bg }, animation: 'ios' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="fire" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="note/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SettingsProvider>
        <NotesProvider>
          <AppShell />
        </NotesProvider>
      </SettingsProvider>
    </GestureHandlerRootView>
  );
}
