import { useMutation } from '@tanstack/react-query'
import { router } from 'expo-router'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'

import { scanWallet } from './api'
import { useT } from './i18n'
import { LEVEL } from './ui/level'

const fmt = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : n.toLocaleString('en-US', { maximumFractionDigits: 4 }))

// Public wallet of Solana's co-founder: it receives hundreds of spam airdrops, so it shows the feature
// even when the reviewer's test wallet is empty. Read-only, nothing is signed.
const DEMO_WALLET = '86xCnPeV69n6t3DnyGvkKobf9FdN2H9oiVDdaMpo2MMY'

// Scans a wallet's token holdings with the same risk engine and lists the risky ones first.
export function WalletScanFeature({ address }: { address?: string }) {
  const { t, pick } = useT()
  const scan = useMutation({ mutationFn: (owner: string) => scanWallet(owner) })
  const d = scan.data
  const count = (l: string) => d?.tokens.filter((x) => x.verdict?.level === l || (l === 'red' && x.unknown)).length ?? 0

  return (
    <Card className="gap-3 p-4">
      <Card.Title className="text-xl font-bold">🔎 {t('walletScanTitle')}</Card.Title>
      <Card.Description className="leading-relaxed">{t('walletScanHelp')}</Card.Description>
      {address ? (
        <Button isDisabled={scan.isPending} onPress={() => scan.mutate(address)}>
          {scan.isPending && scan.variables === address ? t('walletScanning') : t('walletScan')}
        </Button>
      ) : null}
      <Button variant={address ? 'ghost' : 'secondary'} isDisabled={scan.isPending} onPress={() => scan.mutate(DEMO_WALLET)}>
        {scan.isPending && scan.variables === DEMO_WALLET ? t('walletScanning') : `🧪 ${t('demoWallet')}`}
      </Button>
      {!address ? <Text className="text-xs text-neutral-500 dark:text-neutral-400">{t('demoWalletHelp')}</Text> : null}
      {scan.isPending ? <ActivityIndicator /> : null}
      {scan.isError ? <Text style={{ color: '#B91C1C' }}>{scan.error.message}</Text> : null}
      {d && !scan.isPending ? (
        <View className="gap-2">
          <Text className="font-semibold text-neutral-900 dark:text-neutral-100">
            {d.tokens.length
              ? t('walletSummary', { green: count('green'), red: count('red'), scanned: d.scanned, total: d.total, yellow: count('yellow') })
              : t('walletEmpty')}
          </Text>
          {d.tokens.map((tk) => {
            const lv = LEVEL[tk.verdict?.level ?? 'red']
            return (
              <Pressable
                key={tk.address}
                onPress={() => router.navigate({ params: { address: tk.address, at: String(Date.now()) }, pathname: '/' })}
                style={{ backgroundColor: lv.bg, borderRadius: 12, padding: 12 }}
              >
                <Text style={{ color: lv.fg, fontWeight: '700' }}>
                  {lv.emoji} {tk.symbol || tk.name || `${tk.address.slice(0, 6)}…`} · {fmt(tk.amount)}
                </Text>
                <Text style={{ color: lv.fg }} numberOfLines={2}>
                  {tk.unknown ? t('unknownToken') : pick(tk.verdict?.text)}
                </Text>
              </Pressable>
            )
          })}
          <Text className="text-xs text-neutral-500 dark:text-neutral-400">{t('dataBy')}</Text>
        </View>
      ) : null}
    </Card>
  )
}
