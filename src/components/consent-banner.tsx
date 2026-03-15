'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CookieConsent } from '@/lib/types';

interface ConsentBannerProps {
  consent: CookieConsent | null;
  onAccept: (consent: CookieConsent) => void;
}

export function ConsentBanner({ consent, onAccept }: ConsentBannerProps) {
  // Derive visibility directly from consent - no useEffect needed
  // Banner is visible when there's no consent (null)
  const isVisible = consent === null;

  if (!isVisible) return null;

  const handleAcceptAll = () => {
    onAccept({
      necessary: true,
      analytics: true,
      timestamp: new Date().toISOString(),
    });
  };

  const handleAcceptNecessary = () => {
    onAccept({
      necessary: true,
      analytics: false,
      timestamp: new Date().toISOString(),
    });
  };

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 z-50 p-4"
      role="dialog"
      aria-labelledby="consent-title"
      aria-describedby="consent-description"
    >
      <Card className="mx-auto max-w-2xl border-border/50 bg-card/95 backdrop-blur-sm shadow-xl">
        <CardHeader className="pb-3">
          <CardTitle id="consent-title" className="text-lg">Cookie Preferences</CardTitle>
          <CardDescription id="consent-description" className="text-sm">
            This app uses cookies to store your preferences and consent settings. 
            All data is stored locally on your device.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2 pt-0">
          <Button onClick={handleAcceptAll} size="sm" className="flex-1 sm:flex-none">
            Accept All
          </Button>
          <Button 
            onClick={handleAcceptNecessary} 
            variant="outline" 
            size="sm"
            className="flex-1 sm:flex-none"
          >
            Necessary Only
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
