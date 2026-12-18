'use client';

import { useEffect, useState } from 'react';

export function usePlatformAuthenticator() {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    let active = true;
    if (window.isSecureContext && typeof PublicKeyCredential !== 'undefined' &&
      typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
      void PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
        .then((supported) => { if (active) setAvailable(supported); })
        .catch(() => {});
    }
    return () => { active = false; };
  }, []);
  return available;
}
