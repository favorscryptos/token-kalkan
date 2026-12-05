import { useStore } from '@nanostores/react'
import { getBase58Decoder } from '@solana/kit'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { useState } from 'react'
import { Alert, Image, Linking, Pressable, Text, View } from 'react-native'

import { mainnetRpc } from '@/features/wallet/data-access/mainnet-rpc'
import { formatError } from '@/features/wallet/util/format-error'
import { BUY_SOL } from '../config'
import { useT } from '../i18n'
import { buildJupiterBuy } from '../swap'
import type { TokenCheck } from '../types'
import { $watch, unwatch, watch } from '../watchlist'
import { LEVEL } from './level'

const usd = (n: number | null) =>
  n == null ? '' : n >= 1 ? `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : `$${n.toPrecision(3)}`

export function RiskCard({ data }: { data: TokenCheck }) {
  const { t, pick } = useT()
  const wallet = useMobileWallet()
  const watched = useStore($watch).some((w) => w.address === data.address)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; text: string; sig?: string } | null>(null)
  const v = LEVEL[data.verdict.level]

  async function doBuy() {
    if (!wallet.account) {
      setResult({ ok: false, text: t('connectFirst') })
      return
    }
    setBusy(true)
    setResult(null)
    try {
      const tx = await buildJupiterBuy({ outputMint: data.address, owner: wallet.account.address, sol: BUY_SOL })
      const slot = await mainnetRpc.getSlot({ commitment: 'confirmed' }).send()
      const sig = await wallet.signAndSendTransaction(tx, slot)
      const s = getBase58Decoder().decode(sig as unknown as Uint8Array)
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      setResult({ ok: true, text: t('swapSent'), sig: s })
    } catch (e) {
      setResult({ ok: false, text: `${t('swapFailed')}: ${formatError(e)}` })
    } finally {
      setBusy(false)
    }
  }

  function onBuy() {
    if (data.verdict.level !== 'red') return void doBuy()
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
    Alert.alert(t('buyConfirmTitle'), t('buyConfirmBody'), [
      { style: 'cancel', text: t('cancel') },
      { onPress: () => void doBuy(), style: 'destructive', text: t('continue') },
    ])
  }

  return (
    <Card className="gap-3 p-4">
      <View className="flex-row items-center gap-3">
        {data.image ? <Image source={{ uri: data.image }} style={{ borderRadius: 20, height: 40, width: 40 }} /> : null}
        <View className="flex-1">
          <Text className="text-lg font-bold text-neutral-900 dark:text-neutral-100" numberOfLines={1}>
            {data.name || data.address.slice(0, 8)} {data.symbol ? `(${data.symbol})` : ''}
          </Text>
          <Text className="text-xs text-neutral-500 dark:text-neutral-400" numberOfLines={1}>
            {usd(data.priceUsd)} · {data.address.slice(0, 6)}…{data.address.slice(-4)}
          </Text>
        </View>
      </View>

      <View style={{ backgroundColor: v.bg, borderRadius: 14, padding: 14 }} accessibilityRole="summary">
        <Text style={{ color: v.fg, fontSize: 20, fontWeight: '800' }}>
          {v.emoji} {t(`level_${data.verdict.level}`)}
        </Text>
        <Text style={{ color: v.fg, marginTop: 4 }}>{pick(data.verdict.text)}</Text>
      </View>

      <View className="gap-2">
        {data.indicators.map((i) => (
          <View key={i.key} className="flex-row gap-3">
            <View style={{ backgroundColor: LEVEL[i.level].dot, borderRadius: 6, height: 12, marginTop: 4, width: 12 }} />
            <View className="flex-1">
              <Text className="font-semibold text-neutral-900 dark:text-neutral-100">{pick(i.title)}</Text>
              <Text className="text-sm text-neutral-500 dark:text-neutral-400">{pick(i.text)}</Text>
            </View>
          </View>
        ))}
      </View>

      <Pressable onPress={() => void Linking.openURL(data.source.url)} accessibilityRole="link">
        <Text className="text-xs text-neutral-500 dark:text-neutral-400 underline">{t('dataBy')} · GeckoTerminal ↗</Text>
      </Pressable>

      <Button variant={watched ? 'secondary' : 'outline'} onPress={() => (watched ? unwatch(data.address) : watch(data))}>
        {watched ? `🔔 ${t('watching')}` : `🔔 ${t('watch')}`}
      </Button>
      <Button variant={data.verdict.level === 'red' ? 'danger-soft' : 'primary'} isDisabled={busy} onPress={onBuy}>
        {busy ? '…' : `${data.verdict.level === 'red' ? t('buyRed') : t('buy')} · ${BUY_SOL} SOL`}
      </Button>
      <Text className="text-xs text-neutral-500 dark:text-neutral-400">{t('youSign')}</Text>
      {result ? (
        <Pressable disabled={!result.sig} onPress={() => result.sig && void Linking.openURL(`https://solscan.io/tx/${result.sig}`)}>
          <Text style={{ color: result.ok ? '#047857' : '#B91C1C' }}>
            {result.text}
            {result.sig ? ' · Solscan ↗' : ''}
          </Text>
        </Pressable>
      ) : null}
      <Text className="text-xs text-neutral-500 dark:text-neutral-400">{t('disclaimer')}</Text>
    </Card>
  )
}
