import { useMutation } from '@tanstack/react-query'
import * as Clipboard from 'expo-clipboard'
import * as Haptics from 'expo-haptics'
import { router, useLocalSearchParams } from 'expo-router'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { Input } from 'heroui-native/input'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'

import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { checkToken, extractAddress, newestToken } from './api'
import { useT } from './i18n'
import { RiskCard } from './ui/risk-card'

export function ScanFeature() {
  const { t } = useT()
  const params = useLocalSearchParams<{ address?: string; at?: string }>()
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const check = useMutation({
    mutationFn: checkToken,
    onSuccess: (d) => {
      setText(d.address)
      const kind =
        d.verdict.level === 'red'
          ? Haptics.NotificationFeedbackType.Error
          : d.verdict.level === 'yellow'
            ? Haptics.NotificationFeedbackType.Warning
            : Haptics.NotificationFeedbackType.Success
      void Haptics.notificationAsync(kind)
    },
  })

  function run(raw: string) {
    const address = extractAddress(raw)
    setError('')
    if (!address) {
      setError(t('noAddress'))
      return
    }
    setText(address)
    check.mutate(address)
  }

  // The camera screen, wallet list and alerts send an address here; `at` makes the same address re-run.
  const { mutate } = check
  useEffect(() => {
    const address = params.address ? extractAddress(params.address) : null
    if (address) mutate(address)
  }, [params.address, params.at, mutate])

  return (
    <ShellUiPage>
      <Card className="gap-3 p-4">
        <Card.Title className="text-2xl font-extrabold">🛡️ {t('scanTitle')}</Card.Title>
        <Card.Description className="leading-relaxed">{t('scanHelp')}</Card.Description>
        <Button size="lg" onPress={() => router.push('/camera')}>
          {`📷  ${t('scanQr')}`}
        </Button>
        <View className="flex-row gap-2">
          <View className="flex-1">
            <Input
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setText}
              onSubmitEditing={() => run(text)}
              placeholder={t('placeholder')}
              returnKeyType="search"
              value={text}
            />
          </View>
          <Button variant="outline" onPress={async () => run(await Clipboard.getStringAsync())}>
            {t('paste')}
          </Button>
        </View>
        <Button variant="secondary" isDisabled={!text.trim() || check.isPending} onPress={() => run(text)}>
          {t('check')}
        </Button>
        <Button
          variant="ghost"
          isDisabled={check.isPending}
          onPress={async () => {
            try {
              const { address } = await newestToken()
              if (address) run(address)
            } catch (e) {
              setError(String((e as Error).message))
            }
          }}
        >
          {`⚡ ${t('newest')}`}
        </Button>
        {error ? <Text style={{ color: '#B91C1C' }}>{error}</Text> : null}
      </Card>

      {check.isPending ? (
        <View className="items-center gap-2 py-6">
          <ActivityIndicator />
          <Text className="text-neutral-500 dark:text-neutral-400">{t('checking')}</Text>
        </View>
      ) : null}
      {check.isError ? <Text style={{ color: '#B91C1C' }}>{String(check.error.message)}</Text> : null}
      {check.data && !check.isPending ? <RiskCard data={check.data} /> : null}
    </ShellUiPage>
  )
}
