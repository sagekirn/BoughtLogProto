import { ref, uploadBytes, getDownloadURL, UploadResult } from 'firebase/storage';
import { storage } from './config';

/**
 * 이미지를 Firebase Storage에 업로드합니다.
 * @param uri 이미지 URI (로컬 파일 경로 또는 base64)
 * @param path Storage 경로 (예: 'logs/images/')
 * @returns 업로드된 이미지의 다운로드 URL
 */
export async function uploadImage(
  uri: string,
  path: string
): Promise<string> {
  try {
    // 파일명 생성 (타임스탬프 기반)
    const filename = `${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
    const storageRef = ref(storage, `${path}${filename}`);
    
    // URI를 Blob으로 변환
    const response = await fetch(uri);
    const blob = await response.blob();
    
    // 업로드
    const uploadResult: UploadResult = await uploadBytes(storageRef, blob);
    
    // 다운로드 URL 가져오기
    const downloadURL = await getDownloadURL(uploadResult.ref);
    
    return downloadURL;
  } catch (error) {
    console.error('이미지 업로드 실패:', error);
    throw error;
  }
}

