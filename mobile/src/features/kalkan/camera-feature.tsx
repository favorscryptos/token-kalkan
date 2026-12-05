import { CameraView, useCameraPermissions } from 'expo-camera'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { Button } from 'heroui-native/button'
import { useRef, useState } from 'react'
import { Text, View } from 'react-native'

import { extractAddress } from './api'
import { useT } from './i18n'

// Full-screen QR scanner. Reads token QR codes, solana: payment URIs and links that contain an address.
export function CameraFeature() {
  const { lang, t } = useT()
  const [permission, requestPermission] = useCameraPermissions()
  const [hint, setHint] = useState('')
  const done = useRef(false)

  if (!permission) return <View className="flex-1 bg-black" />
  if (!permission.granted) {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-black p-6">
        <Text className="text-center text-white">
          {lang === 'tr'
            ? 'QR kodu okumak için kamera izni gerekiyor. Görüntü telefonundan çıkmaz.'
            : 'Camera access is needed to read QR codes. Images never leave your phone.'}
        </Text>
        <Button onPress={requestPermission}>{lang === 'tr' ? 'Kameraya izin ver' : 'Allow camera'}</Button>
        <Button variant="ghost" onPress={() => router.back()}>
          {t('cancel')}
        </Button>
      </View>
    )
  }

  return (
    <View className="flex-1 bg-black">
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={({ data }) => {
          if (done.current) return
          const address = extractAddress(data)
          if (!address) {
            setHint(t('noAddress'))
            return
          }
          done.current = true
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
          router.dismissTo({ params: { address, at: String(Date.now()) }, pathname: '/' })
        }}
      />
      <View className="absolute bottom-10 left-0 right-0 items-center gap-3 px-6">
        <Text className="rounded-xl bg-black/70 px-4 py-2 text-center text-white">
          {hint || (lang === 'tr' ? 'Token QR kodunu çerçeveye getir' : 'Point at a token QR code')}
        </Text>
        <Button variant="secondary" onPress={() => router.back()}>
          {t('cancel')}
        </Button>
      </View>
    </View>
  )
}
