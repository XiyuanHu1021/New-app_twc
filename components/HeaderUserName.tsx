import { StyleSheet, Text, View } from 'react-native';
import { useCurrentUserName } from '../hooks/useCurrentUser';

export default function HeaderUserName() {
  const name = useCurrentUserName();

  return (
    <View style={styles.wrap}>
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginRight: 12, maxWidth: 140 },
  name: { fontSize: 14, fontWeight: '600', color: '#333' },
});
