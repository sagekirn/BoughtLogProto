import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit,
  Timestamp,
  QueryConstraint,
  where,
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Log, CreateLogInput } from '@/types/log';

const LOGS_COLLECTION = 'logs';

/**
 * 새로운 구매 로그를 생성합니다.
 */
export async function createLog(input: CreateLogInput): Promise<string> {
  try {
    const logData = {
      ...input,
      createdAt: Timestamp.now(),
    };
    
    const docRef = await addDoc(collection(db, LOGS_COLLECTION), logData);
    return docRef.id;
  } catch (error) {
    console.error('로그 생성 실패:', error);
    throw error;
  }
}

/**
 * 로그 목록을 조회합니다.
 * @param maxResults 최대 조회 개수 (기본값: 50)
 * @param userId 특정 사용자의 로그만 조회 (선택사항)
 */
export async function getLogs(
  maxResults: number = 50,
  userId?: string
): Promise<Log[]> {
  try {
    const constraints: QueryConstraint[] = [
      orderBy('createdAt', 'desc'),
      limit(maxResults),
    ];
    
    // userId가 제공되면 필터 추가
    if (userId) {
      constraints.unshift(where('userId', '==', userId));
    }
    
    const q = query(collection(db, LOGS_COLLECTION), ...constraints);
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt as Timestamp,
    })) as Log[];
  } catch (error) {
    console.error('로그 조회 실패:', error);
    throw error;
  }
}

/**
 * 실시간 구매 트렌드를 조회합니다 (최근 로그들)
 */
export async function getTrendingLogs(maxResults: number = 20): Promise<Log[]> {
  return getLogs(maxResults);
}

