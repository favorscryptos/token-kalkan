import '../global.css'

import Ionicons from '@expo/vector-icons/Ionicons'
import { Tabs } from 'expo-router/js-tabs'
import { useEffect } from 'react'

import { AppProviders } from '@/features/core/data-access/app-providers'
import { registerWatchTask } from '@/features/kalkan/background'
import { useT } from '@/features/kalkan/i18n'
import { useTheme } from '@/features/shell/data-access/use-theme'

export default function Layout() {
  useEffect(() => {
    void registerWatchTask().catch(() => undefined)
  }, [])

  return (
    <AppProviders>
      <AppTabs />
    </AppProviders>
  )
}

type IconName = React.ComponentProps<typeof Ionicons>['name']
function icon(on: IconName, off: IconName) {
  return function TabIcon({ color, focused, size }: { color: unknown; focused: boolean; size: number }) {
    return <Ionicons color={color as string} name={focused ? on : off} size={size} />
  }
}

function AppTabs() {
  const { backgroundColor, isDark, mutedColor, tintColor } = useTheme()
  const { t } = useT()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor },
        tabBarActiveTintColor: tintColor,
        tabBarHideOnKeyboard: true,
        tabBarInactiveTintColor: mutedColor,
        tabBarStyle: { backgroundColor, borderTopColor: isDark ? '#1F2937' : '#E5E7EB' },
      }}
    >
      <Tabs.Screen name="(scan)" options={{ tabBarIcon: icon('shield-checkmark', 'shield-checkmark-outline'), title: t('tabScan') }} />
      <Tabs.Screen name="wallet" options={{ tabBarIcon: icon('wallet', 'wallet-outline'), title: t('tabWallet') }} />
      <Tabs.Screen name="alerts" options={{ tabBarIcon: icon('notifications', 'notifications-outline'), title: t('tabAlerts') }} />
      <Tabs.Screen name="settings" options={{ tabBarIcon: icon('settings', 'settings-outline'), title: t('tabSettings') }} />
    </Tabs>
  )
}
