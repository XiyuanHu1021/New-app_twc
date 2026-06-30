import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import JobListCard from '../../components/JobListCard';
import ProfileAvatar from '../../components/ProfileAvatar';
import ResetPasswordModal from '../../components/ResetPasswordModal';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import { useJobStore } from '../../store/jobStore';
import { useUserStore } from '../../store/userStore';
import { isHistoryJob } from '../../utils/jobStatus';

type ProfileTab = 'account' | 'history';

export default function ProfileScreen() {
  const user = useCurrentUser();
  const resetPassword = useUserStore((s) => s.resetPassword);
  const logout = useUserStore((s) => s.logout);
  const jobs = useJobStore((s) => s.jobs);
  const historyJobs = jobs.filter(isHistoryJob);
  const [activeTab, setActiveTab] = useState<ProfileTab>('account');
  const [resetVisible, setResetVisible] = useState(false);

  const handlePasswordReset = async (newPassword: string) => {
    await resetPassword(newPassword);
    setResetVisible(false);
    Alert.alert('Password updated', 'Your password has been reset successfully.');
  };

  const handleSignOut = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <ProfileAvatar
            name={user.name}
            imageUri={user.profileImageUri}
            size={96}
          />
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>

        <View style={styles.tabBar}>
          <Pressable
            style={[styles.tab, activeTab === 'account' && styles.tabActive]}
            onPress={() => setActiveTab('account')}
          >
            <Ionicons
              name={activeTab === 'account' ? 'person' : 'person-outline'}
              size={18}
              color={activeTab === 'account' ? '#0066cc' : '#888'}
            />
            <Text style={[styles.tabLabel, activeTab === 'account' && styles.tabLabelActive]}>
              Account
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tab, activeTab === 'history' && styles.tabActive]}
            onPress={() => setActiveTab('history')}
          >
            <Ionicons
              name={activeTab === 'history' ? 'time' : 'time-outline'}
              size={18}
              color={activeTab === 'history' ? '#0066cc' : '#888'}
            />
            <Text style={[styles.tabLabel, activeTab === 'history' && styles.tabLabelActive]}>
              Job history ({historyJobs.length})
            </Text>
          </Pressable>
        </View>

        {activeTab === 'account' ? (
          <View style={styles.panel}>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Signed in as</Text>
              <Text style={styles.infoValue}>{user.name}</Text>
              <Text style={styles.infoMeta}>{user.email}</Text>
              {user.passwordUpdatedAt ? (
                <Text style={styles.infoMeta}>
                  Password last updated {new Date(user.passwordUpdatedAt).toLocaleDateString()}
                </Text>
              ) : null}
            </View>

            <Pressable style={styles.actionRow} onPress={() => setResetVisible(true)}>
              <View style={styles.actionIcon}>
                <Ionicons name="key-outline" size={20} color="#0066cc" />
              </View>
              <View style={styles.actionText}>
                <Text style={styles.actionTitle}>Reset password</Text>
                <Text style={styles.actionHint}>Update your sign-in password</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#bbb" />
            </Pressable>

            <Pressable style={styles.signOutRow} onPress={() => void handleSignOut()}>
              <View style={styles.signOutIcon}>
                <Ionicons name="log-out-outline" size={20} color="#c62828" />
              </View>
              <View style={styles.actionText}>
                <Text style={styles.signOutTitle}>Sign out</Text>
                <Text style={styles.actionHint}>Return to the login screen</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#bbb" />
            </Pressable>
          </View>
        ) : (
          <View style={styles.panel}>
            <Text style={styles.sectionHint}>
              Completed and closed permits appear here.
            </Text>
            {historyJobs.length > 0 ? (
              <View style={styles.jobList}>
                {[...historyJobs].reverse().map((job) => (
                  <JobListCard key={job.id} job={job} />
                ))}
              </View>
            ) : (
              <Text style={styles.empty}>No completed jobs yet.</Text>
            )}
          </View>
        )}
      </ScrollView>

      <ResetPasswordModal
        visible={resetVisible}
        onClose={() => setResetVisible(false)}
        onSubmit={handlePasswordReset}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 24, gap: 16 },
  header: { alignItems: 'center', gap: 8, paddingBottom: 4 },
  name: { fontSize: 22, fontWeight: '700', color: '#111' },
  email: { fontSize: 14, color: '#666' },
  tabBar: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 4,
    gap: 4,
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
  panel: { gap: 12 },
  infoCard: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 16,
    backgroundColor: '#fafafa',
    gap: 4,
  },
  infoLabel: { fontSize: 13, color: '#888' },
  infoValue: { fontSize: 18, fontWeight: '700', color: '#111' },
  infoMeta: { fontSize: 13, color: '#666' },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 14,
    gap: 12,
    backgroundColor: '#fff',
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e8f2fc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: { flex: 1, gap: 2 },
  actionTitle: { fontSize: 15, fontWeight: '600', color: '#111' },
  actionHint: { fontSize: 13, color: '#888' },
  signOutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ffcdd2',
    borderRadius: 8,
    padding: 14,
    gap: 12,
    backgroundColor: '#fff',
  },
  signOutIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffebee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutTitle: { fontSize: 15, fontWeight: '600', color: '#c62828' },
  sectionHint: { fontSize: 13, color: '#888' },
  jobList: { gap: 10 },
  empty: { fontSize: 14, color: '#888', textAlign: 'center', marginTop: 8 },
});
