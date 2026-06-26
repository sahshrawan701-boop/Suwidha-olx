import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { HeartToast } from './HeartToast';

interface ToastContextType {
  showToast: (isSaved: boolean) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
}

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [showToast, setShowToast] = useState(false);
  const [toastIsSaved, setToastIsSaved] = useState(false);

  // Stable reference — empty deps means this is created exactly once.
  // FavoriteButton's memo comparator will now correctly hold across renders.
  const showToastFunction = useCallback((isSaved: boolean) => {
    setToastIsSaved(isSaved);
    setShowToast(true);
  }, []);

  const hideToast = useCallback(() => {
    setShowToast(false);
  }, []);

  // Stable context value — only changes if showToastFunction changes (it won't).
  // Without this, every ToastProvider state change (show/hide) re-renders ALL
  // consumers even though showToast itself didn't change.
  const contextValue = useMemo(
    () => ({ showToast: showToastFunction }),
    [showToastFunction],
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <HeartToast visible={showToast} isSaved={toastIsSaved} onHide={hideToast} />
    </ToastContext.Provider>
  );
}