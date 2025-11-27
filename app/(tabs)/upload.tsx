import { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { Image } from 'expo-image';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useDeviceId } from '@/src/hooks/useDeviceId';
import { normalizeTag } from '@/src/utils/normalizeTag';
import { uploadImage } from '@/src/lib/uploadImage';
import { createLog } from '@/src/services/logService';

export default function UploadScreen() {
  const deviceId = useDeviceId();
  const [tag, setTag] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // 이미지 선택 권한 요청
  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (cameraStatus !== 'granted' || mediaStatus !== 'granted') {
      Alert.alert(
        '권한 필요',
        '이미지를 선택하려면 카메라 및 갤러리 접근 권한이 필요합니다.'
      );
      return false;
    }
    return true;
  };

  // 카메라에서 이미지 선택
  const pickImageFromCamera = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        await processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('카메라 오류:', error);
      Alert.alert('오류', '카메라를 열 수 없습니다.');
    }
  };

  // 갤러리에서 이미지 선택
  const pickImageFromGallery = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        await processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('갤러리 오류:', error);
      Alert.alert('오류', '갤러리를 열 수 없습니다.');
    }
  };

  // 이미지 리사이즈 및 압축
  const processImage = async (uri: string) => {
    try {
      const manipulatedImage = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1080 } }], // 최대 1080px로 리사이즈
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG } // 압축
      );
      setSelectedImage(manipulatedImage.uri);
    } catch (error) {
      console.error('이미지 처리 오류:', error);
      Alert.alert('오류', '이미지 처리에 실패했습니다.');
    }
  };

  // 업로드 처리
  const handleUpload = async () => {
    if (!deviceId) {
      Alert.alert('오류', '기기 ID를 불러오는 중입니다. 잠시 후 다시 시도해주세요.');
      return;
    }

    if (!tag.trim()) {
      Alert.alert('입력 오류', '태그를 입력해주세요.');
      return;
    }

    if (!selectedImage) {
      Alert.alert('입력 오류', '이미지를 선택해주세요.');
      return;
    }

    setUploading(true);

    try {
      // 태그 정규화
      const originalTag = tag.trim();
      const normalizedTag = normalizeTag(originalTag);

      if (!normalizedTag) {
        Alert.alert('입력 오류', '태그는 영문/숫자만 사용 가능합니다.');
        setUploading(false);
        return;
      }

      // Firebase Storage에 이미지 업로드
      const imageUrl = await uploadImage(selectedImage, 'logs/images/');

      // Firestore에 로그 추가
      await createLog({
        deviceId,
        tagName: normalizedTag,
        originalTag,
        imageUrl,
      });

      Alert.alert('성공', '이미지가 업로드되었습니다!', [
        {
          text: '확인',
          onPress: () => {
            setTag('');
            setSelectedImage(null);
          },
        },
      ]);
    } catch (error) {
      console.error('업로드 실패:', error);
      Alert.alert('오류', '업로드에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setUploading(false);
    }
  };

  if (!deviceId) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
          <ThemedText style={styles.loadingText}>기기 정보를 불러오는 중...</ThemedText>
        </ThemedView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Upload</ThemedText>
        <ThemedText type="defaultSemiBold">구매 로그 업로드</ThemedText>
      </ThemedView>

      <ThemedView style={styles.content}>
        {/* 태그 입력 */}
        <ThemedView style={styles.inputGroup}>
          <ThemedText type="defaultSemiBold">태그 *</ThemedText>
          <TextInput
            style={styles.input}
            value={tag}
            onChangeText={setTag}
            placeholder="태그를 입력하세요 (영문/숫자만)"
            placeholderTextColor="#999"
            autoCapitalize="none"
          />
        </ThemedView>

        {/* 이미지 선택 버튼 */}
        <ThemedView style={styles.imageSection}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            이미지 선택
          </ThemedText>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.imageButton}
              onPress={pickImageFromCamera}
              disabled={uploading}
            >
              <ThemedText style={styles.buttonText}>카메라</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.imageButton}
              onPress={pickImageFromGallery}
              disabled={uploading}
            >
              <ThemedText style={styles.buttonText}>갤러리</ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>

        {/* 선택된 이미지 미리보기 */}
        {selectedImage && (
          <ThemedView style={styles.previewSection}>
            <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
              미리보기
            </ThemedText>
            <View style={styles.imagePreview}>
              <Image
                source={{ uri: selectedImage }}
                style={styles.previewImage}
                contentFit="contain"
              />
            </View>
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => setSelectedImage(null)}
              disabled={uploading}
            >
              <ThemedText style={styles.removeButtonText}>이미지 제거</ThemedText>
            </TouchableOpacity>
          </ThemedView>
        )}

        {/* 업로드 버튼 */}
        <TouchableOpacity
          style={[styles.uploadButton, uploading && styles.uploadButtonDisabled]}
          onPress={handleUpload}
          disabled={uploading || !selectedImage || !tag.trim()}
        >
          {uploading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <ThemedText style={styles.uploadButtonText}>업로드</ThemedText>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    padding: 16,
    paddingTop: 60,
    gap: 4,
  },
  content: {
    padding: 16,
    gap: 24,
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
  imageSection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  imageButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  previewSection: {
    gap: 12,
  },
  imagePreview: {
    width: '100%',
    height: 300,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  removeButton: {
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ff3b30',
    borderRadius: 8,
  },
  removeButtonText: {
    color: '#ff3b30',
    fontSize: 14,
    fontWeight: '600',
  },
  uploadButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  uploadButtonDisabled: {
    opacity: 0.6,
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

