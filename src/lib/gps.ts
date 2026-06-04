import { GPSPosition } from '@/types';

/**
 * Check if the current context supports geolocation.
 * Mobile browsers require HTTPS (or localhost) for the Geolocation API.
 */
function isSecureContext(): boolean {
  if (typeof window === 'undefined') return false;
  // localhost is always treated as secure
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return true;
  }
  return window.isSecureContext === true;
}

/**
 * Get the current GPS position from the browser.
 * Returns a promise that resolves with latitude, longitude, and accuracy.
 */
export function getCurrentPosition(): Promise<GPSPosition> {
  return new Promise((resolve, reject) => {
    if (!isSecureContext()) {
      reject(
        new Error(
          'GPS requires HTTPS. Please access this site via HTTPS or localhost. ' +
          'You can use "npx next dev --experimental-https" to enable HTTPS locally.'
        )
      );
      return;
    }

    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            reject(new Error('Location permission denied. Please tap the lock icon in your browser address bar and allow location access.'));
            break;
          case error.POSITION_UNAVAILABLE:
            reject(new Error('Location unavailable. Please ensure GPS/Location Services are turned on in your phone settings.'));
            break;
          case error.TIMEOUT:
            reject(new Error('Location request timed out. Please move to an open area and try again.'));
            break;
          default:
            reject(new Error('An unknown error occurred while getting location.'));
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  });
}
