import { Tabs } from 'expo-router';
import { useAuthStore, UserRole } from '@/features/auth/store/authStore';
import { Colors } from '@/core/config/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface TabConfig {
  name: string;
  title: string;
  icon: string;
}

const ROLE_TABS: Record<UserRole, TabConfig[]> = {
  ASC: [
    { name: 'index', title: 'Accueil', icon: 'home' },
    { name: 'asc', title: 'Patients', icon: 'account-group' },
    { name: 'chat', title: 'Chat', icon: 'chat' },
    { name: 'profil', title: 'Profil', icon: 'account' },
  ],
  MEDECIN: [
    { name: 'index', title: 'File d\'attente', icon: 'format-list-numbered' },
    { name: 'medecin', title: 'Consultations', icon: 'medical-bag' },
    { name: 'chat', title: 'Chat', icon: 'chat' },
    { name: 'profil', title: 'Profil', icon: 'account' },
  ],
  PHARMACIEN: [
    { name: 'index', title: 'Accueil', icon: 'home' },
    { name: 'pharmacien', title: 'Prescriptions', icon: 'pill' },
    { name: 'chat', title: 'Chat', icon: 'chat' },
    { name: 'profil', title: 'Profil', icon: 'account' },
  ],
  ADMIN: [
    { name: 'index', title: 'Dashboard', icon: 'view-dashboard' },
    { name: 'profil', title: 'Profil', icon: 'account' },
  ],
};

export default function AppLayout() {
  const { user } = useAuthStore();
  const role = user?.role || 'ASC';
  const tabs = ROLE_TABS[role] || ROLE_TABS.ASC;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.onSurfaceVariant,
        tabBarStyle: {
          height: 80,
          paddingBottom: 20,
          paddingTop: 8,
          backgroundColor: Colors.surface,
          borderTopWidth: 1,
          borderTopColor: Colors.outline + '30',
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name={tab.icon as any} size={size} color={color} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}