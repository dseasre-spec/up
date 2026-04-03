import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Colors, CategoryKey, CategoryMeta } from '../constants/colors';

interface Props {
  category: CategoryKey;
  selected: boolean;
  onPress: () => void;
  size?: 'sm' | 'md';
}

export default function CategoryChip({ category, selected, onPress, size = 'md' }: Props) {
  const meta = CategoryMeta[category];
  const isSmall = size === 'sm';

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: meta.dimColor,
          borderColor: selected ? meta.color : 'transparent',
          paddingHorizontal: isSmall ? 10 : 14,
          paddingVertical: isSmall ? 5 : 8,
          borderRadius: isSmall ? 16 : 20,
        },
      ]}
      activeOpacity={0.75}
    >
      <Text style={[styles.emoji, { fontSize: isSmall ? 12 : 15 }]}>{meta.emoji}</Text>
      <Text style={[styles.label, { color: meta.color, fontSize: isSmall ? 10 : 12 }]}>
        {meta.label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1.5,
  },
  emoji: {},
  label: { fontWeight: '600' },
});
