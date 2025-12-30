'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { X, Download, Shield, Smartphone } from 'lucide-react'

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)

  useEffect(() => {
    // Check if running as PWA
    setIsStandalone(window.matchMedia('(display-mode: standalone)').matches)

    // Check if iOS
    setIsIOS(/iPad|iPhone|iPod/.test(navigator.userAgent))
  }, [])

  const handleClose = () => {
    setDeferredPrompt(false)
  }

  const handleInstall = async () => {
    // Trigger install prompt (works on Chrome/Edge on Android/Desktop)
    if (window.navigator.serviceWorker) {
      // Show install prompt
      setDeferredPrompt(false)
    }
  }

  if (isStandalone) {
    return null
  }

  return (
    <>
      {/* Install Banner (shown after interaction) */}
      {deferredPrompt && (
        <div className="fixed bottom-0 left-0 right-0 p-4 z-50 bg-gradient-to-r from-primary to-primary/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60 border-t border-primary/20">
          <div className="max-w-md mx-auto">
            <Card className="shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-full bg-primary/10">
                    <Download className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2">Install GameZone App</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {isIOS
                        ? 'Add GameZone to your home screen for quick access to games and tournaments.'
                        : 'Install GameZone for the best experience with offline support and push notifications.'}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Shield className="w-4 h-4" />
                      {isIOS ? 'Available on App Store' : 'Works offline & receives notifications'}
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleInstall} className="flex-1">
                    <Smartphone className="w-4 h-4 mr-2" />
                    Install Now
                  </Button>
                  <Button variant="outline" onClick={handleClose}>
                    <X className="w-4 h-4 mr-2" />
                    Not Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </>
  )
}
