import { View, StyleSheet } from 'react-native';
import { Text, Button, Card } from 'react-native-paper';
import { router } from 'expo-router';
import { Colors } from '@/core/config/theme';

export default function DashboardScreen() {
  return (
    <View style={styles.container}>
      <Text variant="headlineLarge" style={styles.title}>Tableau de bord</Text>
      
      <Card style={styles.card} onPress={() => router.push('/(app)/asc/patients')}>
        <Card.Content>
          <Text variant="titleLarge">Patients</Text>
          <Text variant="bodyMedium">Gérer les patients</Text>
        </Card.Content>
      </Card>
      
      <Button mode="contained" onPress={() => router.push('/(app)/asc/patients')} style={styles.button}>
        Voir les patients
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: Colors.background },
  title: { marginBottom: 24, color: Colors.primary },
  card: { marginBottom: 16, backgroundColor: Colors.surface },
  button: { marginTop: 8, backgroundColor: Colors.primary },
});