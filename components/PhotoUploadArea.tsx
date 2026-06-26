import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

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

  const pickPhoto = async () => {
    if (readOnly || uploading) return;
    setError('');
    setUploading(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'image/*',
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled) return;
      const fileName = result.assets[0]?.name ?? 'photo.jpg';
      onPhotoSelected(fileName);
    } catch {
      setError('Could not open photo picker. Try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Photo (required)</Text>
      <Pressable
        style={[styles.area, readOnly && styles.areaDisabled]}
        onPress={() => void pickPhoto()}
        disabled={readOnly || uploading}
      >
        {uploading ? (
          <ActivityIndicator color="#999" size="small" />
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
              <Text style={styles.hint}>Camera or gallery image</Text>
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
    gap: 2,
  },
  areaDisabled: { opacity: 0.6 },
  title: { fontSize: 13, fontWeight: '600', color: '#555' },
  fileName: { fontSize: 12, color: '#777', maxWidth: '100%' },
  hint: { fontSize: 11, color: '#aaa' },
  error: { fontSize: 12, color: '#c00' },
});
