import { useCallback, useRef } from 'react';
import { useRouter } from 'expo-router';

interface PreloadNavigationHook {
  preloadRoute: (route: string) => void;
  navigateToRoute: (route: string) => void;
}

export function usePreloadNavigation(): PreloadNavigationHook {
  const router = useRouter();
  const preloadedRoutes = useRef<Set<string>>(new Set());

  const preloadRoute = useCallback((route: string) => {
    if (!preloadedRoutes.current.has(route)) {
      // Preload the route by prefetching it
      router.prefetch?.(route);
      preloadedRoutes.current.add(route);
    }
  }, [router]);

  const navigateToRoute = useCallback((route: string) => {
    // Ensure route is preloaded before navigation
    preloadRoute(route);
    router.push(route);
  }, [router, preloadRoute]);

  return {
    preloadRoute,
    navigateToRoute,
  };
}
