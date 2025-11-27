import { StyleSheet, View } from 'react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { Log } from '@/types/log';
import { Timestamp } from 'firebase/firestore';

interface LogCardProps {
  log: Log;
}

export function LogCard({ log }: LogCardProps) {
  const formatDate = (timestamp: Timestamp | Date) => {
    const date = timestamp instanceof Timestamp ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
    }).format(price);
  };

  return (
    <ThemedView style={styles.card}>
      <View style={styles.header}>
        <ThemedText type="defaultSemiBold" style={styles.itemName}>
          {log.itemName}
        </ThemedText>
        <ThemedText type="defaultSemiBold" style={styles.price}>
          {formatPrice(log.price)}
        </ThemedText>
      </View>
      {log.category && (
        <ThemedText style={styles.category}>#{log.category}</ThemedText>
      )}
      <ThemedText style={styles.date}>{formatDate(log.createdAt)}</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 18,
    flex: 1,
  },
  price: {
    fontSize: 18,
    color: '#007AFF',
  },
  category: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: '#999',
  },
});

