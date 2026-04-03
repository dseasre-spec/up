import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, CategoryKey, CategoryMeta } from '../constants/colors';

interface Props {
  category: CategoryKey;
  onAdd?: () => void;
}

export default function EmptyState({ category, onAdd }: Props) {
  const meta = CategoryMeta[category];

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{meta.emoji}</Text>
      <Text style={styles.title}>No {meta.label.toLowerCase()} yet</Text>
      <Text style={styles.hint}>Your {meta.label.toLowerCase()} will appear here once you add them.</Text>
      {onAdd && (
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: meta.dimColor, borderColor: meta.color }]}
          onPress={onAdd}
        >
          <Text style={[styles.btnText, { color: meta.color }]}>+ Add first {meta.label.toLowerCase()}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingTop: 60 },
  emoji: { fontSize: 52, marginBottom: 18 },
  title: { fontSize: 19, fontWeight: '700', color: Colors.text2, marginBottom: 8, textAlign: 'center' },
  hint: { fontSize: 14, color: Colors.text3, textAlign: 'center', lineHeight: 22 },
  btn: {
    marginTop: 24, paddingHorizontal: 22, paddingVertical: 12,
    borderRadius: 14, borderWidth: 1,
  },
  btnText: { fontSize: 14, fontWeight: '600' },
});
