import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';

const UUID_STORAGE_KEY = '@boughtlog:user_uuid';

/**
 * 사용자 UUID를 가져오거나 생성합니다.
 * AsyncStorage에 저장된 UUID가 없으면 새로 생성하여 저장합니다.
 */
export async function getOrCreateUUID(): Promise<string> {
  try {
    // 저장된 UUID 확인
    const storedUUID = await AsyncStorage.getItem(UUID_STORAGE_KEY);
    
    if (storedUUID) {
      return storedUUID;
    }
    
    // UUID가 없으면 새로 생성
    const newUUID = uuidv4();
    await AsyncStorage.setItem(UUID_STORAGE_KEY, newUUID);
    
    return newUUID;
  } catch (error) {
    console.error('UUID 가져오기/생성 실패:', error);
    // 에러 발생 시 임시 UUID 생성 (저장은 안 함)
    return uuidv4();
  }
}

/**
 * 저장된 UUID를 삭제합니다 (테스트/디버깅용)
 */
export async function clearUUID(): Promise<void> {
  try {
    await AsyncStorage.removeItem(UUID_STORAGE_KEY);
  } catch (error) {
    console.error('UUID 삭제 실패:', error);
  }
}

