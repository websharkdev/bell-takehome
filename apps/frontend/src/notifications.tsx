import Alert, { type AlertColor } from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';

type Notification = {
  key: number;
  message: string;
  severity: AlertColor;
};

type NotifyFn = (message: string, severity?: AlertColor) => void;

const NotificationsContext = createContext<NotifyFn | null>(null);

/** One-at-a-time toast messages, used to surface failed mutations. */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Notification | null>(null);

  const notify = useCallback<NotifyFn>((message, severity = 'error') => {
    setCurrent({ key: Date.now(), message, severity });
  }, []);

  const handleClose = () => setCurrent(null);

  return (
    <NotificationsContext.Provider value={notify}>
      {children}
      <Snackbar
        key={current?.key}
        open={current !== null}
        autoHideDuration={5000}
        onClose={(_event, reason) => {
          if (reason !== 'clickaway') handleClose();
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {current ? (
          <Alert
            severity={current.severity}
            variant="filled"
            onClose={handleClose}
            sx={{ width: '100%' }}
          >
            {current.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </NotificationsContext.Provider>
  );
}

export function useNotify(): NotifyFn {
  const notify = useContext(NotificationsContext);
  if (!notify) {
    throw new Error('useNotify must be used within NotificationsProvider');
  }
  return notify;
}
