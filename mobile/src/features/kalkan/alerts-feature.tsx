import { useMutation, useQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { Pressable, Text, View } from 'react-native'

import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { ensureNotificationPermission } from './background'
import { useT } from './i18n'
import { LEVEL } from './ui/level'
import { recheckWatchlist, unwatch, useWatchlist } from './watchlist'

export function AlertsFeature() {
  const { lang, t } = useT()
  const list = useWatchlist()
  const perm = useQuery({ queryFn: () => ensureNotificationPermission(false), queryKey: ['notif-perm'] })
  const recheck = useMutation({ mutationFn: recheckWatchlist })

  return (
    <ShellUiPage>
      <Card className="gap-3 p-4">
        <Card.Title className="text-xl font-bold">🔔 {t('alertsTitle')}</Card.Title>
        <Card.Description className="leading-relaxed">{t('alertsHelp')}</Card.Description>
        {perm.data === false ? (
          <View className="gap-2">
            <Text style={{ color: '#92400E' }}>{t('notifOff')}</Text>
            <Button variant="outline" onPress={async () => { await ensureNotificationPermission(true); void perm.refetch() }}>
              {t('enableNotif')}
            </Button>
          </View>
        ) : null}
        {list.length ? (
          <Button variant="secondary" isDisabled={recheck.isPending} onPress={() => recheck.mutate()}>
            {recheck.isPending ? '…' : t('checkNow')}
          </Button>
        ) : null}
      </Card>

      {!list.length ? <Text className="text-center text-neutral-500 dark:text-neutral-400">{t('alertsEmpty')}</Text> : null}
      {list.map((w) => {
        const lv = LEVEL[w.level]
        return (
          <Pressable
            key={w.address}
            onPress={() => router.navigate({ params: { address: w.address, at: String(Date.now()) }, pathname: '/' })}
            style={{ backgroundColor: lv.bg, borderRadius: 14, padding: 14 }}
          >
            <View className="flex-row items-center justify-between">
              <Text style={{ color: lv.fg, fontSize: 16, fontWeight: '700' }}>
                {lv.emoji} {w.symbol} · {t(`level_${w.level}`)}
              </Text>
              <Pressable onPress={() => unwatch(w.address)} hitSlop={10}>
                <Text style={{ color: lv.fg }}>{t('remove')}</Text>
              </Pressable>
            </View>
            <Text style={{ color: lv.fg, fontSize: 12, marginTop: 4 }}>
              {t('lastCheck')}: {new Date(w.checkedAt).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')}
            </Text>
          </Pressable>
        )
      })}
    </ShellUiPage>
  )
}
