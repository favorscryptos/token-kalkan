import { Stack } from 'expo-router/stack'

import { useT } from '@/features/kalkan/i18n'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiHeaderTitle } from '@/features/shell/ui/shell-ui-page-header'

export default function ScanLayout() {
  const { foregroundColor, navigationHeaderOptions, tintColor } = useTheme()
  const { t } = useT()

  return (
    <Stack screenOptions={{ gestureEnabled: true, ...navigationHeaderOptions }}>
      <Stack.Screen
        name="index"
        options={{
          headerTitle: () => (
            <ShellUiHeaderTitle foregroundColor={foregroundColor} icon="shield-checkmark-outline" tintColor={tintColor} title="Token Kalkan" />
          ),
          title: 'Token Kalkan',
        }}
      />
      <Stack.Screen name="camera" options={{ headerShown: false, presentation: 'fullScreenModal', title: t('qrTitle') }} />
    </Stack>
  )
}
