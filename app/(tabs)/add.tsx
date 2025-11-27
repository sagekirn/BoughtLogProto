import { StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { getOrCreateUUID } from '@/lib/storage/uuid';
import { createLog } from '@/services/logService';
import { router } from 'expo-router';

export default function AddLogScreen() {
  const [itemName, setItemName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!itemName.trim() || !price.trim()) {
      Alert.alert('입력 오류', '상품명과 가격을 입력해주세요.');
      return;
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      Alert.alert('입력 오류', '올바른 가격을 입력해주세요.');
      return;
    }

    setLoading(true);
    try {
      const userId = await getOrCreateUUID();
      await createLog({
        userId,
        itemName: itemName.trim(),
        price: priceNum,
        category: category.trim() || undefined,
      });

      Alert.alert('성공', '구매 로그가 추가되었습니다!', [
        {
          text: '확인',
          onPress: () => {
            setItemName('');
            setPrice('');
            setCategory('');
            router.back();
          },
        },
      ]);
    } catch (error) {
      console.error('로그 생성 실패:', error);
      Alert.alert('오류', '구매 로그 추가에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">구매 로그 추가</ThemedText>
      </ThemedView>
      <ThemedView style={styles.form}>
        <ThemedView style={styles.inputGroup}>
          <ThemedText type="defaultSemiBold">상품명 *</ThemedText>
          <TextInput
            style={styles.input}
            value={itemName}
            onChangeText={setItemName}
            placeholder="구매한 상품명을 입력하세요"
            placeholderTextColor="#999"
          />
        </ThemedView>

        <ThemedView style={styles.inputGroup}>
          <ThemedText type="defaultSemiBold">가격 *</ThemedText>
          <TextInput
            style={styles.input}
            value={price}
            onChangeText={setPrice}
            placeholder="가격을 입력하세요"
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
        </ThemedView>

        <ThemedView style={styles.inputGroup}>
          <ThemedText type="defaultSemiBold">카테고리</ThemedText>
          <TextInput
            style={styles.input}
            value={category}
            onChangeText={setCategory}
            placeholder="카테고리 (선택사항)"
            placeholderTextColor="#999"
          />
        </ThemedView>

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <ThemedText style={styles.buttonText}>추가하기</ThemedText>
          )}
        </TouchableOpacity>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    paddingTop: 60,
  },
  form: {
    padding: 16,
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

