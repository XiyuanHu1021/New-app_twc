import { Alert, Platform } from 'react-native';

export function confirmDeleteJob(title: string, onConfirm: () => void): void {
  const message = `Delete "${title}"? This cannot be undone.`;

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(message)) {
      onConfirm();
    }
    return;
  }

  Alert.alert('Delete job', message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
}
