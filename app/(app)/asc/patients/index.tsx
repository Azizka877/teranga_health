import React, { useState, useCallback } from 'react';
import { 
  View, 
  StyleSheet, 
  FlatList, 
  RefreshControl, 
  Dimensions,
} from 'react-native';
import { 
  Appbar, 
  Searchbar, 
  Chip, 
  FAB, 
  Text,
  useTheme,
} from 'react-native-paper';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { PatientCard } from '@/shared/components/ui/PatientCard';
import { UrgencyLevel } from '@/shared/components/ui/UrgencyBadge';
import { Colors } from '@/core/config/theme';
import { apiClient } from '@/shared/services/api/apiClient';

const { width } = Dimensions.get('window');

type FilterType = 'TOUS' | 'AUJOURDHUI' | 'SEMAINE' | 'URGENTS';

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  village: string;
  age: number;
  gender: 'M' | 'F';
  urgency_level?: UrgencyLevel;
  avatar?: string;
  last_visit?: string;
}

const FILTERS: { key: FilterType; label: string }[] = [
  { key: 'TOUS', label: 'Tous' },
  { key: 'AUJOURDHUI', label: 'Aujourd\'hui' },
  { key: 'SEMAINE', label: 'Cette semaine' },
  { key: 'URGENTS', label: 'Urgents' },
];

export default function PatientsListScreen() {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('TOUS');
  const [refreshing, setRefreshing] = useState(false);

  const { data: patients, isLoading, refetch } = useQuery({
    queryKey: ['patients', activeFilter],
    queryFn: async () => {
      const response = await apiClient.get('/api/patients/', {
        params: { filter: activeFilter.toLowerCase() },
      });
      return response.data.results as Patient[];
    },
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const filteredPatients = patients?.filter(patient => 
    `${patient.first_name} ${patient.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.village.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderPatient = useCallback(({ item }: { item: Patient }) => (
    <PatientCard
      id={item.id}
      firstName={item.first_name}
      lastName={item.last_name}
      village={item.village}
      age={item.age}
      gender={item.gender}
      urgencyLevel={item.urgency_level}
      avatar={item.avatar}
      lastVisit={item.last_visit}
      onPress={() => router.push(`/(app)/asc/patients/${item.id}`)}
      onAction={() => router.push({
        pathname: '/(app)/asc/consultations/new',
        params: { patientId: item.id }
      })}
      actionLabel={item.urgency_level === 'CRITIQUE' ? 'Action' : 'Suivi'}
    />
  ), []);

  return (
    <View style={styles.container}>
      <Appbar.Header style={styles.header} elevated={false}>
        <Appbar.Action icon="menu" onPress={() => {}} color={Colors.onPrimary} />
        <Appbar.Content 
          title="Patients" 
          titleStyle={styles.headerTitle}
        />
        <Appbar.Action 
          icon="magnify" 
          onPress={() => {}} 
          color={Colors.onPrimary} 
        />
        <Appbar.Action 
          icon="filter-variant" 
          onPress={() => {}} 
          color={Colors.onPrimary} 
        />
        <Appbar.Action 
          icon="account-circle" 
          onPress={() => router.push('/(app)/profil')} 
          color={Colors.onPrimary} 
        />
      </Appbar.Header>

      <Searchbar
        placeholder="Rechercher un patient..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchBar}
        inputStyle={styles.searchInput}
        iconColor={Colors.onSurfaceVariant}
        placeholderTextColor={Colors.onSurfaceVariant}
        elevation={0}
      />

      <View style={styles.filtersContainer}>
        {FILTERS.map((filter) => (
          <Chip
            key={filter.key}
            selected={activeFilter === filter.key}
            onPress={() => setActiveFilter(filter.key)}
            style={[
              styles.filterChip,
              activeFilter === filter.key && styles.filterChipActive,
            ]}
            textStyle={activeFilter === filter.key ? styles.filterChipTextActive : styles.filterChipText}
            showSelectedCheck={false}
            compact
          >
            {filter.label}
          </Chip>
        ))}
      </View>

      <FlatList
        data={filteredPatients}
        keyExtractor={(item) => item.id}
        renderItem={renderPatient}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text variant="bodyLarge" style={styles.emptyText}>
              {isLoading ? 'Chargement...' : 'Aucun patient trouvé'}
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <FAB
        icon="account-plus"
        label="Nouveau Patient"
        onPress={() => router.push('/(app)/asc/patients/new')}
        style={styles.fab}
        color={Colors.onPrimary}
        variant="primary"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.primary,
    elevation: 0,
    shadowOpacity: 0,
  },
  headerTitle: {
    color: Colors.onPrimary,
    fontWeight: '600',
  },
  searchBar: {
    margin: 16,
    marginBottom: 12,
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 12,
    elevation: 0,
  },
  searchInput: {
    color: Colors.onSurface,
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 8,
    gap: 8,
  },
  filterChip: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 20,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
  },
  filterChipText: {
    color: Colors.onSurfaceVariant,
  },
  filterChipTextActive: {
    color: Colors.onPrimary,
  },
  listContent: {
    paddingBottom: 100,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 90,
    backgroundColor: Colors.secondary,
    borderRadius: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    color: Colors.onSurfaceVariant,
  },
});