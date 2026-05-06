import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { Colors } from '@/core/config/theme';

export default function ChatListScreen() {
  return (
    <View style={styles.container}>
      <Text variant="headlineLarge">Conversations</Text>
      <Text variant="bodyMedium" style={styles.subtitle}>Aucune conversation active</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  subtitle: { marginTop: 8, color: Colors.onSurfaceVariant },
});