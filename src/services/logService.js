import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/FirebaseConfig.js';

const LOGS_COLLECTION = 'logs';

/**
 * Firestore logs 컬렉션에 로그 문서를 추가합니다.
 * @param {Object} logData - 로그 데이터
 * @param {string} logData.deviceId - 기기 ID
 * @param {string} logData.tagName - 정규화된 태그명
 * @param {string} logData.originalTag - 원본 태그명
 * @param {string} logData.imageUrl - 이미지 URL
 * @returns {Promise<string>} 생성된 문서 ID
 */
export async function createLog(logData) {
  try {
    const docRef = await addDoc(collection(db, LOGS_COLLECTION), {
      ...logData,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error('로그 생성 실패:', error);
    throw error;
  }
}

