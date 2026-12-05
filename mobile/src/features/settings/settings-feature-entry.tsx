import Constants from 'expo-constants'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useStore } from '@nanostores/react'
import { Link } from 'expo-router'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { Pressable, Text, View } from 'react-native'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { ShellUiThemeSwitcher } from '@/features/shell/ui/shell-ui-theme-switcher'
import { $lang, useT } from '@/features/kalkan/i18n'
import packageJson from '../../../package.json'

export function SettingsFeatureEntry() {
  const { tintColor } = useTheme()
  const appName = Constants.expoConfig?.name ?? 'Mobile'
  const appVersion = packageJson.version
  const lang = useStore($lang)
  const { t } = useT()

  return (
    <ShellUiPage contentClassName="flex-1 justify-between gap-0">
      <View className="gap-6">
        <Link asChild href="/settings/cluster">
          <Pressable accessibilityRole="button">
            <Card className="gap-2 p-5">
              <View className="flex-row items-center gap-2">
                <Ionicons color={tintColor} name="server-outline" size={22} />
                <Card.Title className="flex-1 text-xl font-bold">{t('network')}</Card.Title>
                <Ionicons color={tintColor} name="chevron-forward" size={18} />
              </View>
              <Card.Description className="leading-relaxed">{t('networkHelp')}</Card.Description>
            </Card>
          </Pressable>
        </Link>
        <Card className="gap-3 p-5">
          <Card.Title className="text-xl font-bold">🌐 {t('language')}</Card.Title>
          <View className="flex-row gap-2">
            <Button className="flex-1" variant={lang === 'tr' ? 'primary' : 'outline'} onPress={() => $lang.set('tr')}>
              Türkçe
            </Button>
            <Button className="flex-1" variant={lang === 'en' ? 'primary' : 'outline'} onPress={() => $lang.set('en')}>
              English
            </Button>
          </View>
        </Card>
        <ShellUiThemeSwitcher />
      </View>
      <Text className="w-full py-3 text-center text-muted">{`${appName} v${appVersion} · ${t('dataBy')} · ${t('disclaimer')}`}</Text>
    </ShellUiPage>
  )
}
