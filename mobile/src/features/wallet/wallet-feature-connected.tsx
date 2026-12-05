import Ionicons from '@expo/vector-icons/Ionicons'
import type { Account, useMobileWallet } from '@wallet-ui/react-native-kit'
import { Link } from 'expo-router'
import { Button } from 'heroui-native/button'
import { View } from 'react-native'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { WalletFeatureAccount } from '@/features/wallet/wallet-feature-account'
import { WalletFeatureBalance } from '@/features/wallet/wallet-feature-balance'
import { useT } from '@/features/kalkan/i18n'
import { WalletScanFeature } from '@/features/kalkan/wallet-scan-feature'

export function WalletFeatureConnected({
  account,
  wallet,
}: {
  account: Account
  wallet: ReturnType<typeof useMobileWallet>
}) {
  const { tintColor } = useTheme()
  const { t } = useT()

  return (
    <View className="gap-6">
      <WalletFeatureAccount account={account} disconnect={wallet.disconnect} />
      <WalletFeatureBalance account={account} />
      <WalletScanFeature address={account.address} />
      <Link asChild href="./activity">
        <Button variant="outline">
          <View className="flex-row items-center justify-center gap-2">
            <Ionicons color={tintColor} name="time-outline" size={18} />
            <Button.Label>{t('activity')}</Button.Label>
          </View>
        </Button>
      </Link>
    </View>
  )
}
