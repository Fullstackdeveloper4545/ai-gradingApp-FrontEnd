import { NativeModules, Platform } from 'react-native';

// Keep likely LAN hosts to avoid breaking API calls when router/DHCP changes your laptop IP.
const MANUAL_API_HOSTS = ['192.168.1.8', '192.168.1.6', '192.168.1.2', '192.168.1.11'];
const API_PORT = 5000;

const parseMetroHost = (): string | null => {
  const scriptURL: string | undefined = NativeModules.SourceCode?.scriptURL;
  if (!scriptURL) {
    return null;
  }

  const match = scriptURL.match(/https?:\/\/([^/:]+)/);
  return match?.[1] || null;
};

const parseServerHost = (): string | null => {
  const serverHost: string | undefined = NativeModules.PlatformConstants?.ServerHost;
  if (!serverHost) {
    return null;
  }

  const [host] = serverHost.split(':');
  return host || null;
};

const uniqueHosts = (hosts: string[]) => [...new Set(hosts.filter(Boolean))];

export const getApiBaseUrls = (): string[] => {
  const metroHost = parseMetroHost();
  const serverHost = parseServerHost();
  const detectedHost = metroHost || serverHost;
  const toUrl = (host: string) => `http://${host}:${API_PORT}/api`;

  if (Platform.OS === 'android') {
    return uniqueHosts([
      detectedHost || '',
      ...MANUAL_API_HOSTS,
      '10.0.2.2',
      '10.0.3.2',
      '127.0.0.1',
      'localhost',
    ]).map(toUrl);
  }

  return uniqueHosts([detectedHost || '', ...MANUAL_API_HOSTS, '127.0.0.1', 'localhost']).map(toUrl);
};
