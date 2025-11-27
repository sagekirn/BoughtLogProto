/**
 * 태그 문자열을 정규화합니다.
 * - 소문자로 변환
 * - 공백 제거
 * - 영문/숫자만 남기기
 * 
 * @param {string} tag - 정규화할 태그 문자열
 * @returns {string} 정규화된 태그 문자열
 * 
 * @example
 * normalizeTag(" Nike Shoes ") // "nikeshoes"
 * normalizeTag("iPhone 15 Pro") // "iphone15pro"
 * normalizeTag("의류 & 액세서리") // ""
 */
export function normalizeTag(tag) {
  if (!tag || typeof tag !== 'string') {
    return '';
  }

  return tag
    .toLowerCase() // 소문자로 변환
    .replace(/\s+/g, '') // 공백 제거
    .replace(/[^a-z0-9]/g, ''); // 영문/숫자가 아닌 문자 제거
}

