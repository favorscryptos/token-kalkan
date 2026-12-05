import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Card } from 'heroui-native/card'

import { useT } from '@/features/kalkan/i18n'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { WalletScanFeature } from '@/features/kalkan/wallet-scan-feature'
import { WalletFeatureConnected } from '@/features/wallet/wallet-feature-connected'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'

export function WalletFeatureEntry() {
  const wallet = useMobileWallet()
  const { account, connect } = wallet
  const { t } = useT()

  return (
    <ShellUiPage>
      {account ? (
        <WalletFeatureConnected account={account} wallet={wallet} />
      ) : (
        <Card className="gap-4 p-5">
          <Card.Title className="text-xl font-bold">🔐 {t('walletScanTitle')}</Card.Title>
          <Card.Description className="leading-relaxed">{t('connectHelp')}</Card.Description>
          <WalletUiConnectButton connect={connect} size="lg">
            {t('connectWallet')}
          </WalletUiConnectButton>
        </Card>
      )}
      {account ? null : <WalletScanFeature />}
    </ShellUiPage>
  )
}
