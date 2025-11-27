import { Timestamp } from 'firebase/firestore';

/**
 * 구매 로그 데이터 타입
 */
export interface Log {
  id?: string; // Firestore 문서 ID
  userId: string; // 사용자 UUID
  itemName: string; // 구매한 상품명
  price: number; // 가격
  category?: string; // 카테고리 (선택사항)
  imageUrl?: string; // 이미지 URL (선택사항)
  createdAt: Timestamp | Date; // 생성 시간
  updatedAt?: Timestamp | Date; // 수정 시간 (선택사항)
}

/**
 * 로그 생성 시 사용하는 타입 (id, createdAt 제외)
 */
export interface CreateLogInput {
  userId: string;
  itemName: string;
  price: number;
  category?: string;
  imageUrl?: string;
}

