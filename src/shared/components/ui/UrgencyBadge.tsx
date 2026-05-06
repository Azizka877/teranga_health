import React from 'react';
import { StyleSheet } from 'react-native';
import { Chip } from 'react-native-paper';
import { Colors } from '@/core/config/theme';

export type UrgencyLevel = 'CRITIQUE' | 'URGENT' | 'MODÉRÉ' | 'STABLE';

interface UrgencyBadgeProps {
  level: UrgencyLevel;
  style?: any;
  showIcon?: boolean;
}

const urgencyConfig: Record<UrgencyLevel, { 
  color: string; 
  bgColor: string; 
  icon: string;
  borderColor: string;
}> = {
  CRITIQUE: { 
    color: Colors.error, 
    bgColor: Colors.errorContainer, 
    icon: 'alert-circle',
    borderColor: Colors.error,
  },
  URGENT: { 
    color: '#E65100', 
    bgColor: Colors.warningContainer, 
    icon: 'alert',
    borderColor: '#E65100',
  },
  MODÉRÉ: { 
    color: Colors.secondary, 
    bgColor: Colors.secondaryContainer, 
    icon: 'information',
    borderColor: Colors.secondary,
  },
  STABLE: { 
    color: Colors.success, 
    bgColor: Colors.successContainer, 
    icon: 'check-circle',
    borderColor: Colors.success,
  },
};

export const UrgencyBadge: React.FC<UrgencyBadgeProps> = ({ 
  level, 
  style,
  showIcon = true,
}) => {
  const config = urgencyConfig[level];

  return (
    <Chip
      icon={showIcon ? config.icon : undefined}
      style={[
        styles.chip,
        { 
          backgroundColor: config.bgColor, 
          borderColor: config.borderColor,
        },
        style,
      ]}
      textStyle={[styles.text, { color: config.color }]}
      mode="outlined"
    >
      {level}
    </Chip>
  );
};

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1.5,
    borderRadius: 6,
    height: 32,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});