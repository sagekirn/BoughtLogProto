import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../lib/FirebaseConfig.js';

const LOGS_COLLECTION = 'logs';

/**
 * 지수 감쇠 기반 트렌딩 점수를 계산합니다.
 * @param {number} count - 태그별 카운트
 * @param {number} hoursAgo - 현재로부터 몇 시간 전인지
 * @param {number} decayRate - 감쇠율 (기본값: 0.1, 0~1 사이 값)
 * @returns {number} 트렌딩 점수
 */
export function computeTrendingScore(count, hoursAgo, decayRate = 0.1) {
  // 지수 감쇠 공식: score = count * e^(-decayRate * hoursAgo)
  // 또는 더 간단한 방식: score = count * (1 - decayRate)^hoursAgo
  // 여기서는 지수 함수를 사용합니다.
  const decayFactor = Math.exp(-decayRate * hoursAgo);
  return count * decayFactor;
}

/**
 * 24시간 이내의 로그를 가져와서 태그별로 그룹핑하고 랭킹을 계산합니다.
 * @returns {Promise<Array>} { rank, tagName, displayName, count, thumbnailUrl } 형태의 배열
 */
export async function getRanking() {
  try {
    // 24시간 전의 타임스탬프 계산
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const twentyFourHoursAgoTimestamp = Timestamp.fromDate(twentyFourHoursAgo);

    // Firestore 쿼리: createdAt이 24시간 이내인 문서들
    const q = query(
      collection(db, LOGS_COLLECTION),
      where('createdAt', '>', twentyFourHoursAgoTimestamp)
    );

    const querySnapshot = await getDocs(q);

    // 클라이언트에서 tagName으로 그룹핑
    const tagMap = new Map();

    querySnapshot.docs.forEach((doc) => {
      const data = doc.data();
      const tagName = data.category || data.tagName || '기타'; // category 또는 tagName 필드 사용
      
      if (!tagMap.has(tagName)) {
        tagMap.set(tagName, {
          tagName,
          count: 0,
          logs: [], // 가장 최근 이미지를 찾기 위해 로그 저장
        });
      }

      const tagData = tagMap.get(tagName);
      tagData.count += 1;
      
      // 이미지가 있는 로그만 저장 (가장 최근 것 찾기 위해)
      if (data.imageUrl) {
        tagData.logs.push({
          imageUrl: data.imageUrl,
          createdAt: data.createdAt,
        });
      }
    });

    // Map을 배열로 변환하고 count 내림차순 정렬
    const rankingArray = Array.from(tagMap.values())
      .map((tagData) => {
        // 가장 최근 이미지 찾기 (createdAt 기준 내림차순)
        const sortedLogs = tagData.logs.sort((a, b) => {
          const timeA = a.createdAt?.toMillis?.() || a.createdAt?.getTime?.() || 0;
          const timeB = b.createdAt?.toMillis?.() || b.createdAt?.getTime?.() || 0;
          return timeB - timeA; // 내림차순
        });

        return {
          tagName: tagData.tagName,
          displayName: tagData.tagName, // displayName은 tagName과 동일하게 설정 (필요시 수정 가능)
          count: tagData.count,
          thumbnailUrl: sortedLogs.length > 0 ? sortedLogs[0].imageUrl : null,
        };
      })
      .sort((a, b) => b.count - a.count); // count 내림차순 정렬

    // rank 추가
    const rankedArray = rankingArray.map((item, index) => ({
      rank: index + 1,
      ...item,
    }));

    return rankedArray;
  } catch (error) {
    console.error('랭킹 조회 실패:', error);
    throw error;
  }
}

/**
 * 트렌딩 점수를 포함한 랭킹을 가져옵니다.
 * @param {number} decayRate - 감쇠율 (기본값: 0.1)
 * @returns {Promise<Array>} { rank, tagName, displayName, count, thumbnailUrl, trendingScore } 형태의 배열
 */
export async function getRankingWithTrendingScore(decayRate = 0.1) {
  try {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const twentyFourHoursAgoTimestamp = Timestamp.fromDate(twentyFourHoursAgo);

    const q = query(
      collection(db, LOGS_COLLECTION),
      where('createdAt', '>', twentyFourHoursAgoTimestamp)
    );

    const querySnapshot = await getDocs(q);

    const tagMap = new Map();

    querySnapshot.docs.forEach((doc) => {
      const data = doc.data();
      const tagName = data.category || data.tagName || '기타';
      
      if (!tagMap.has(tagName)) {
        tagMap.set(tagName, {
          tagName,
          count: 0,
          logs: [],
          timestamps: [], // 트렌딩 점수 계산을 위해 타임스탬프 저장
        });
      }

      const tagData = tagMap.get(tagName);
      tagData.count += 1;
      tagData.timestamps.push(data.createdAt);
      
      if (data.imageUrl) {
        tagData.logs.push({
          imageUrl: data.imageUrl,
          createdAt: data.createdAt,
        });
      }
    });

    // 트렌딩 점수 계산
    const rankingArray = Array.from(tagMap.values())
      .map((tagData) => {
        const sortedLogs = tagData.logs.sort((a, b) => {
          const timeA = a.createdAt?.toMillis?.() || a.createdAt?.getTime?.() || 0;
          const timeB = b.createdAt?.toMillis?.() || b.createdAt?.getTime?.() || 0;
          return timeB - timeA;
        });

        // 각 로그의 시간을 기반으로 트렌딩 점수 계산
        let totalTrendingScore = 0;
        tagData.timestamps.forEach((timestamp) => {
          const logTime = timestamp?.toMillis?.() || timestamp?.getTime?.() || now.getTime();
          const hoursAgo = (now.getTime() - logTime) / (1000 * 60 * 60);
          totalTrendingScore += computeTrendingScore(1, hoursAgo, decayRate);
        });

        return {
          tagName: tagData.tagName,
          displayName: tagData.tagName,
          count: tagData.count,
          thumbnailUrl: sortedLogs.length > 0 ? sortedLogs[0].imageUrl : null,
          trendingScore: totalTrendingScore,
        };
      })
      .sort((a, b) => b.trendingScore - a.trendingScore); // 트렌딩 점수 기준 정렬

    const rankedArray = rankingArray.map((item, index) => ({
      rank: index + 1,
      ...item,
    }));

    return rankedArray;
  } catch (error) {
    console.error('트렌딩 점수 포함 랭킹 조회 실패:', error);
    throw error;
  }
}

