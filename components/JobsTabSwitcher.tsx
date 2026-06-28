import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { JobsHomeTab } from '../utils/jobListFilters';

interface JobsTabSwitcherProps {
  activeTab: JobsHomeTab;
  onTabChange: (tab: JobsHomeTab) => void;
  liveCount: number;
  preEntryCount: number;
}

export default function JobsTabSwitcher({
  activeTab,
  onTabChange,
  liveCount,
  preEntryCount,
}: JobsTabSwitcherProps) {
  const liveActive = activeTab === 'live';
  const preEntryActive = activeTab === 'pre-entry';

  return (
    <View style={styles.tabBar}>
      <Pressable
        style={[styles.tab, liveActive && styles.tabActive]}
        onPress={() => onTabChange('live')}
      >
        <Ionicons
          name={liveActive ? 'pulse' : 'pulse-outline'}
          size={18}
          color={liveActive ? '#0066cc' : '#888'}
        />
        <Text style={[styles.tabLabel, liveActive && styles.tabLabelActive]}>
          Live ({liveCount})
        </Text>
      </Pressable>
      <Pressable
        style={[styles.tab, preEntryActive && styles.tabActive]}
        onPress={() => onTabChange('pre-entry')}
      >
        <Ionicons
          name={preEntryActive ? 'clipboard' : 'clipboard-outline'}
          size={18}
          color={preEntryActive ? '#0066cc' : '#888'}
        />
        <Text style={[styles.tabLabel, preEntryActive && styles.tabLabelActive]}>
          Pre-entry ({preEntryCount})
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 4,
    gap: 4,
    marginBottom: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
  },
  tabActive: { backgroundColor: '#e8f2fc' },
  tabLabel: { fontSize: 13, fontWeight: '600', color: '#888' },
  tabLabelActive: { color: '#0066cc' },
});
