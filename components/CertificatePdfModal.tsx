import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { loadCertificatePdfUri } from '../utils/certificatePdf';

interface CertificatePdfModalProps {
  visible: boolean;
  title: string;
  onClose: () => void;
}

export default function CertificatePdfModal({
  visible,
  title,
  onClose,
}: CertificatePdfModalProps) {
  const [pdfUri, setPdfUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) {
      setPdfUri(null);
      setError('');
      return;
    }

    let cancelled = false;
    setLoading(true);
    void loadCertificatePdfUri()
      .then((uri) => {
        if (!cancelled) setPdfUri(uri);
      })
      .catch(() => {
        if (!cancelled) setError('Unable to load certificate PDF.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [visible]);

  const viewerUri = pdfUri ? `${pdfUri}#toolbar=1&navpanes=0` : null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title} numberOfLines={2}>
              {title}
            </Text>
            <Text style={styles.subtitle}>Training certificate (PDF)</Text>
          </View>
          <Pressable style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>Close</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#0066cc" />
          </View>
        ) : error ? (
          <View style={styles.center}>
            <Text style={styles.error}>{error}</Text>
          </View>
        ) : viewerUri ? (
          <WebView
            source={{ uri: viewerUri }}
            style={styles.webview}
            originWhitelist={['*']}
            startInLoadingState
            renderLoading={() => (
              <View style={styles.center}>
                <ActivityIndicator size="large" color="#0066cc" />
              </View>
            )}
          />
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'web' ? 16 : 56,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 12,
  },
  headerText: { flex: 1, gap: 2 },
  title: { fontSize: 17, fontWeight: '700', color: '#111' },
  subtitle: { fontSize: 13, color: '#666' },
  closeBtn: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  closeBtnText: { fontSize: 14, fontWeight: '600', color: '#333' },
  webview: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  error: { fontSize: 14, color: '#c62828', textAlign: 'center', paddingHorizontal: 24 },
});
