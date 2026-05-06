import { View, StyleSheet } from 'react-native';
import { Text, Button, Avatar } from 'react-native-paper';
import { useAuthStore } from '@/features/auth/store/authStore';
import { Colors } from '@/core/config/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();

  return (
    <View style={styles.container}>
      <Avatar.Text size={80} label={user?.firstName?.[0] || 'U'} style={styles.avatar} />
      <Text variant="headlineLarge" style={styles.name}>{user?.firstName} {user?.lastName}</Text>
      <Text variant="bodyMedium" style={styles.role}>{user?.role}</Text>
      
      <Button mode="contained" onPress={logout} buttonColor={Colors.error} style={styles.button}>
        Déconnexion
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16, backgroundColor: Colors.background },
  avatar: { backgroundColor: Colors.primary, marginBottom: 16 },
  name: { marginBottom: 4 },
  role: { color: Colors.onSurfaceVariant, marginBottom: 32, textTransform: 'uppercase' },
  button: { width: '100%' },
});