import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { useEffect, useState } from 'react';

const KEY = 'boughtlog:deviceId';

export function useDeviceId() {
  const [deviceId, setDeviceId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        let id = await AsyncStorage.getItem(KEY);

        if (!id) {
          id = Crypto.randomUUID();
          await AsyncStorage.setItem(KEY, id);
        }

        setDeviceId(id);
      } catch (err) {
        console.error('DeviceId 로드/생성 실패:', err);
        setDeviceId(null);
      }
    })();
  }, []);

  return deviceId;
}


