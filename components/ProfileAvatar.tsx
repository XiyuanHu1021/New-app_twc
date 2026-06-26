import { Image, StyleSheet, Text, View } from 'react-native';
import { getInitials } from '../utils/userAvatar';

interface ProfileAvatarProps {
  name: string;
  imageUri?: string | null;
  size?: number;
}

export default function ProfileAvatar({ name, imageUri, size = 88 }: ProfileAvatarProps) {
  const initials = getInitials(name);

  if (imageUri) {
    return (
      <Image
        source={{ uri: imageUri }}
        style={[
          styles.image,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
        accessibilityLabel={`${name} profile photo`}
      />
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
      accessibilityLabel={`${name} profile photo`}
    >
      <Text style={[styles.initials, { fontSize: size * 0.34 }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { backgroundColor: '#e8e8e8' },
  fallback: {
    backgroundColor: '#0066cc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { color: '#fff', fontWeight: '700' },
});
