import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { mockUploadFileName, simulateMockUpload } from '../utils/mockUpload';

interface PhotoUploadAreaProps {
  photoFileName: string | null;
  readOnly?: boolean;
  onPhotoSelected: (fileName: string) => void;
}

export default function PhotoUploadArea({
  photoFileName,
  readOnly = false,
  onPhotoSelected,
}: PhotoUploadAreaProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const mockUpload = async () => {
    if (readOnly || uploading) return;
    setError('');
    setUploading(true);
    try {
      await simulateMockUpload();
      onPhotoSelected(mockUploadFileName('photo'));
    } catch {
      setError('Upload failed. Try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Photo (required)</Text>
      <Pressable
        style={[styles.area, photoFileName && styles.areaUploaded, readOnly && styles.areaDisabled]}
        onPress={() => void mockUpload()}
        disabled={readOnly || uploading}
      >
        {uploading ? (
          <>
            <ActivityIndicator color="#0066cc" size="small" />
            <Text style={styles.hint}>Uploading…</Text>
          </>
        ) : (
          <>
            <Text style={styles.title}>
              {photoFileName ? 'Tap to replace photo' : 'Tap to upload photo'}
            </Text>
            {photoFileName ? (
              <Text style={styles.fileName} numberOfLines={1}>
                {photoFileName}
              </Text>
            ) : (
              <Text style={styles.hint}>JPG or PNG</Text>
            )}
          </>
        )}
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontSize: 12, fontWeight: '600', color: '#777' },
  area: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#d0d0d0',
    borderRadius: 8,
    backgroundColor: '#fafafa',
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    gap: 4,
  },
  areaUploaded: {
    borderColor: '#a5d6a7',
    backgroundColor: '#f1f8f4',
  },
  areaDisabled: { opacity: 0.6 },
  title: { fontSize: 13, fontWeight: '600', color: '#555' },
  fileName: { fontSize: 12, color: '#2e7d32', fontWeight: '600', maxWidth: '100%' },
  hint: { fontSize: 11, color: '#aaa' },
  error: { fontSize: 12, color: '#c00' },
});
