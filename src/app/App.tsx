import * as React from 'react';
import { Linking, StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthScreen, HomeScreen, StartScreen } from '../screens';

type Session = {
  token: string;
  role: 'user' | 'admin';
  name: string;
};

const parseQueryParam = (url: string, key: string) => {
  const safeKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = url.match(new RegExp(`[?&]${safeKey}=([^&]+)`));
  return match ? decodeURIComponent(match[1]) : null;
};

function App(): React.JSX.Element {
  const systemTheme = useColorScheme();
  const [themeMode, setThemeMode] = React.useState<'light' | 'dark'>(
    systemTheme === 'dark' ? 'dark' : 'light',
  );
  const [session, setSession] = React.useState<Session | null>(null);
  const [initialMessage, setInitialMessage] = React.useState('');
  const [hasStarted, setHasStarted] = React.useState(false);

  React.useEffect(() => {
    const bootTimer = setTimeout(() => {
      setHasStarted(true);
    }, 2200);

    const handleUrl = (url: string) => {
      const token = parseQueryParam(url, 'token');
      const verified = parseQueryParam(url, 'verified');
      const name = parseQueryParam(url, 'name');

      if (token) {
        setSession({ token, role: 'user', name: name || 'User' });
        setInitialMessage('');
        setHasStarted(true);
        return;
      }

      if (verified === 'true') {
        setInitialMessage('Email verified. Now login with your email and password.');
        setHasStarted(true);
      }
    };

    const subscription = Linking.addEventListener('url', ({ url }) => handleUrl(url));

    Linking.getInitialURL().then((url) => {
      if (url) {
        handleUrl(url);
      }
    });

    return () => {
      clearTimeout(bootTimer);
      subscription.remove();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={themeMode === 'dark' ? 'light-content' : 'dark-content'} />
      {!hasStarted ? (
        <StartScreen onStart={() => setHasStarted(true)} themeMode={themeMode} />
      ) : session ? (
        <HomeScreen
          name={session.name}
          token={session.token}
          role={session.role}
          themeMode={themeMode}
          onThemeChange={setThemeMode}
          onLogout={() => {
            setSession(null);
            setInitialMessage('Logged out successfully');
          }}
        />
      ) : (
        <AuthScreen
          themeMode={themeMode}
          initialMessage={initialMessage}
          onLoginSuccess={(nextSession) => setSession(nextSession)}
        />
      )}
    </SafeAreaProvider>
  );
}

export default App;

