import { StyleSheet, FlatList, RefreshControl } from 'react-native';
import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { getRanking } from '@/src/services/RankingService';

interface RankingItem {
  rank: number;
  tagName: string;
  displayName: string;
  count: number;
  thumbnailUrl: string | null;
}

export default function TrendScreen() {
  const [ranking, setRanking] = useState<RankingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadRanking = async () => {
    try {
      const data = await getRanking();
      setRanking(data);
    } catch (error) {
      console.error('랭킹 로드 실패:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadRanking();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadRanking();
  };

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.loadingContainer}>
          <ThemedText>로딩 중...</ThemedText>
        </ThemedView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Trend</ThemedText>
        <ThemedText type="defaultSemiBold">24시간 랭킹</ThemedText>
      </ThemedView>
      <FlatList
        data={ranking}
        keyExtractor={(item) => `${item.rank}-${item.tagName}`}
        renderItem={({ item }) => (
          <ThemedView style={styles.rankingItem}>
            <ThemedView style={styles.rankContainer}>
              <ThemedText type="defaultSemiBold" style={styles.rank}>
                {item.rank}
              </ThemedText>
            </ThemedView>
            <ThemedView style={styles.contentContainer}>
              <ThemedText type="defaultSemiBold" style={styles.displayName}>
                {item.displayName}
              </ThemedText>
              <ThemedText style={styles.count}>{item.count}개</ThemedText>
            </ThemedView>
            {item.thumbnailUrl && (
              <ThemedView style={styles.thumbnailContainer}>
                <Image
                  source={{ uri: item.thumbnailUrl }}
                  style={styles.thumbnail}
                  contentFit="cover"
                />
              </ThemedView>
            )}
          </ThemedView>
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <ThemedView style={styles.emptyContainer}>
            <ThemedText>아직 랭킹 데이터가 없습니다.</ThemedText>
          </ThemedView>
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 16,
    paddingTop: 60,
    gap: 4,
  },
  listContent: {
    padding: 16,
  },
  rankingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    gap: 12,
  },
  rankContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rank: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  contentContainer: {
    flex: 1,
    gap: 4,
  },
  displayName: {
    fontSize: 18,
  },
  count: {
    fontSize: 14,
    color: '#666',
  },
  thumbnailContainer: {
    width: 60,
    height: 60,
    borderRadius: 8,
    overflow: 'hidden',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
});
