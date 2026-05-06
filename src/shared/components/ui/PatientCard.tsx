import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Card, Avatar, Text, Button } from 'react-native-paper';
import { Colors } from '@/core/config/theme';
import { UrgencyBadge, UrgencyLevel } from './UrgencyBadge';

interface PatientCardProps {
  id: string;
  firstName: string;
  lastName: string;
  village: string;
  age: number;
  gender: 'M' | 'F';
  urgencyLevel?: UrgencyLevel;
  avatar?: string;
  onPress?: () => void;
  onAction?: () => void;
  actionLabel?: string;
  lastVisit?: string;
}

export const PatientCard: React.FC<PatientCardProps> = ({
  firstName,
  lastName,
  village,
  age,
  gender,
  urgencyLevel,
  avatar,
  onPress,
  onAction,
  actionLabel = 'Action',
  lastVisit,
}) => {
  const initials = `${firstName[0]}${lastName[0]}`.toUpperCase();
  const genderLabel = gender === 'M' ? 'Masculin' : 'Féminin';

  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content style={styles.content}>
        <View style={styles.header}>
          {avatar ? (
            <Avatar.Image size={48} source={{ uri: avatar }} style={styles.avatar} />
          ) : (
            <Avatar.Text 
              size={48} 
              label={initials} 
              style={styles.avatar}
              color={Colors.onPrimary}
            />
          )}
          <View style={styles.info}>
            <Text variant="titleMedium" style={styles.name}>
              {firstName} {lastName}
            </Text>
            <View style={styles.location}>
              <Avatar.Icon 
                size={16} 
                icon="map-marker" 
                style={styles.locationIcon}
                color={Colors.onSurfaceVariant}
              />
              <Text variant="bodySmall" style={styles.village}>{village}</Text>
            </View>
            {lastVisit && (
              <Text variant="labelSmall" style={styles.lastVisit}>
                Dernière visite: {lastVisit}
              </Text>
            )}
          </View>
          {urgencyLevel && <UrgencyBadge level={urgencyLevel} />}
        </View>

        <View style={styles.details}>
          <View style={styles.detailItem}>
            <Text variant="bodySmall" style={styles.detailLabel}>Âge</Text>
            <Text variant="bodyMedium" style={styles.detailValue}>{age} ans</Text>
          </View>
          <View style={styles.detailItem}>
            <Text variant="bodySmall" style={styles.detailLabel}>Genre</Text>
            <Text variant="bodyMedium" style={styles.detailValue}>{genderLabel}</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Button 
            mode="text" 
            onPress={onPress} 
            textColor={Colors.primary}
            compact
          >
            Détails
          </Button>
          {onAction && (
            <Button 
              mode="contained" 
              onPress={onAction}
              style={styles.actionButton}
              buttonColor={urgencyLevel === 'CRITIQUE' ? Colors.error : Colors.primary}
              compact
            >
              {actionLabel}
            </Button>
          )}
        </View>
      </Card.Content>
      {urgencyLevel === 'CRITIQUE' && <View style={styles.urgencyBorder} />}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    elevation: 2,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  avatar: {
    backgroundColor: Colors.primary,
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  name: {
    fontWeight: '600',
    color: Colors.onSurface,
    marginBottom: 2,
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  locationIcon: {
    backgroundColor: 'transparent',
    margin: 0,
    marginRight: 2,
  },
  village: {
    color: Colors.onSurfaceVariant,
  },
  lastVisit: {
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },
  details: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.outline + '30',
    paddingTop: 12,
    marginBottom: 12,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    color: Colors.onSurfaceVariant,
    marginBottom: 2,
  },
  detailValue: {
    color: Colors.onSurface,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    borderRadius: 8,
  },
  urgencyBorder: {
    position: 'absolute',
    right: 0,
    top: 12,
    bottom: 12,
    width: 4,
    backgroundColor: Colors.error,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
});