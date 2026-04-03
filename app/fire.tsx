import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, CategoryMeta } from '../constants/colors';
import { useNotes, Note } from '../contexts/NotesContext';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

function UrgencyBadge({ created }: { created: string }) {
  const hours = dayjs().diff(dayjs(created), 'hour');
  const label = hours < 1 ? 'Just added' : hours < 24 ? `${hours}h ago` : dayjs(created).fromNow();
  const color = hours < 6 ? Colors.red : hours < 48 ? '#FF9A3C' : Colors.text3;
  return <Text style={[styles.badge, { color }]}>{label}</Text>;
}

function FireCard({ note, onPress, onDelete }: { note: Note; onPress: () => void; onDelete: () => void }) {
  return (
    <TouchableOpacity style={styles.fireCard} onPress={onPress} activeOpacity={0.78}>
      <View style={styles.fireCardInner}>
        <View style={styles.fireCardTop}>
          <Text style={styles.fireTitle} numberOfLines={2}>{note.title}</Text>
          <TouchableOpacity onPress={onDelete} hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}>
            <Ionicons name="close-circle" size={18} color="rgba(255,95,108,0.5)" />
          </TouchableOpacity>
        </View>
        {note.body ? <Text style={styles.fireBody} numberOfLines={2}>{note.body}</Text> : null}
        <View style={styles.fireFooter}>
          <UrgencyBadge created={note.createdAt} />
          {note.pinned && (
            <View style={styles.pinnedBadge}>
              <Ionicons name="bookmark" size={10} color={Colors.red} />
              <Text style={styles.pinnedText}>Pinned</Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.fireStripe} />
    </TouchableOpacity>
  );
}

export default function FireScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { notesByCategory, deleteNote } = useNotes();
  const notes = notesByCategory('fire').sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const handleDelete = (id: string, title: string) => {
    Alert.alert('Remove from Fire Zone?', `"${title}" will be deleted permanently.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteNote(id) },
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={Colors.text2} />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 14 }}>
          <Text style={styles.title}>🔥 Fire Zone</Text>
          <Text style={styles.subtitle}>{notes.length} urgent items</Text>
        </View>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: Colors.redDim }]}
          onPress={() => router.push('/note/new')}
        >
          <Ionicons name="add" size={20} color={Colors.red} />
        </TouchableOpacity>
      </View>

      {/* Urgency banner */}
      {notes.length > 0 && (
        <View style={styles.urgencyBanner}>
          <Ionicons name="warning-outline" size={14} color={Colors.red} />
          <Text style={styles.urgencyText}>
            {notes.filter(n => dayjs().diff(dayjs(n.createdAt), 'hour') > 24).length} overdue · Tap to resolve
          </Text>
        </View>
      )}

      <FlatList
        data={notes}
        keyExtractor={n => n.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🔥</Text>
            <Text style={styles.emptyTitle}>No fires to fight</Text>
            <Text style={styles.emptyHint}>Add urgent tasks here</Text>
          </View>
        }
        renderItem={({ item }) => (
          <FireCard
            note={item}
            onPress={() => router.push(`/note/${item.id}`)}
            onDelete={() => handleDelete(item.id, item.title)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingBottom: 16,
    borderBottomWidth: 0.5, borderBottomColor: Colors.border,
  },
  iconBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: Colors.bg3, alignItems: 'center', justifyContent: 'center',
  },
  title: { fontSize: 22, fontWeight: '700', color: Colors.red },
  subtitle: { fontSize: 12, color: Colors.text2, marginTop: 2 },
  addBtn: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  urgencyBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 7,
    marginHorizontal: 20, marginTop: 12, marginBottom: 4,
    backgroundColor: Colors.redDim, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 0.5, borderColor: `${Colors.red}40`,
  },
  urgencyText: { fontSize: 12, color: Colors.red, fontWeight: '500' },
  list: { paddingHorizontal: 20, paddingTop: 14 },
  fireCard: {
    backgroundColor: Colors.bg2, borderRadius: 16, marginBottom: 10,
    borderWidth: 0.5, borderColor: Colors.border, overflow: 'hidden',
    flexDirection: 'row',
  },
  fireStripe: { width: 3, backgroundColor: Colors.red },
  fireCardInner: { flex: 1, padding: 14 },
  fireCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  fireTitle: { flex: 1, fontSize: 15, fontWeight: '600', color: Colors.text, lineHeight: 22 },
  fireBody: { fontSize: 12, color: Colors.text2, marginTop: 5, lineHeight: 18 },
  fireFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  badge: { fontSize: 11, fontWeight: '600' },
  pinnedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.redDim, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
  },
  pinnedText: { fontSize: 10, color: Colors.red, fontWeight: '600' },
  empty: { alignItems: 'center', marginTop: 100 },
  emptyEmoji: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: Colors.text2 },
  emptyHint: { fontSize: 13, color: Colors.text3, marginTop: 6 },
});
