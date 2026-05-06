import { View, StyleSheet } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { router } from 'expo-router';
import { Colors } from '@/core/config/theme';

export default function NotFoundScreen() {
  return (
    <View style={styles.container}>
      <Text variant="displayMedium" style={styles.title}>404</Text>
      <Text variant="bodyLarge" style={styles.subtitle}>Page non trouvée</Text>
      <Button onPress={() => router.replace('/(app)')} mode="contained" buttonColor={Colors.primary}>
        Retour à l'accueil
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, backgroundColor: Colors.background },
  title: { color: Colors.primary },
  subtitle: { color: Colors.onSurfaceVariant },
});