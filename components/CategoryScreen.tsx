import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  TextInput, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, CategoryKey, CategoryMeta } from '../../constants/colors';
import { useNotes, Note } from '../../contexts/NotesContext';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

interface Props {
  category: CategoryKey;
}

function NoteRow({ note, onPress, onDelete }: { note: Note; onPress: () => void; onDelete: () => void }) {
  const meta = CategoryMeta[note.category];
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.rowAccent, { backgroundColor: meta.color }]} />
      <View style={styles.rowBody}>
        <Text style={styles.rowTitle} numberOfLines={1}>{note.title}</Text>
        {note.body ? <Text style={styles.rowPreview} numberOfLines={1}>{note.body}</Text> : null}
        <Text style={styles.rowDate}>{dayjs(note.createdAt).fromNow()}</Text>
      </View>
      {note.pinned && <Ionicons name="bookmark" size={14} color={meta.color} style={{ marginRight: 6 }} />}
      <TouchableOpacity onPress={onDelete} hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}>
        <Ionicons name="trash-outline" size={16} color={Colors.text3} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

export default function CategoryScreen({ category }: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { notesByCategory, deleteNote } = useNotes();
  const [search, setSearch] = useState('');

  const meta = CategoryMeta[category];
  const all = notesByCategory(category);
  const filtered = search.trim()
    ? all.filter(n => n.title.toLowerCase().includes(search.toLowerCase()) || n.body.toLowerCase().includes(search.toLowerCase()))
    : all;

  const handleDelete = (id: string, title: string) => {
    Alert.alert('Delete', `Delete "${title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteNote(id) },
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.catBadge, { backgroundColor: meta.dimColor }]}>
          <Text style={styles.catEmoji}>{meta.emoji}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.title, { color: meta.color }]}>{meta.label}</Text>
          <Text style={styles.subtitle}>{all.length} items</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <Ionicons name="search-outline" size={16} color={Colors.text3} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          placeholderTextColor={Colors.text3}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={16} color={Colors.text3} />
          </TouchableOpacity>
        )}
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={n => n.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>{meta.emoji}</Text>
            <Text style={styles.emptyTitle}>No {meta.label.toLowerCase()} yet</Text>
            <Text style={styles.emptyHint}>Tap + to add one</Text>
          </View>
        }
        renderItem={({ item }) => (
          <NoteRow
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
  header: { flexDirection: 'row', alignItems: 'center', padding: 22, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  catBadge: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  catEmoji: { fontSize: 22 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 12, color: Colors.text2, marginTop: 2 },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 22, marginVertical: 12, backgroundColor: Colors.bg3, borderRadius: 12, paddingHorizontal: 12, height: 40 },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: Colors.text },
  row: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 22, marginBottom: 8, backgroundColor: Colors.bg2, borderRadius: 14, padding: 14, borderWidth: 0.5, borderColor: Colors.border, overflow: 'hidden' },
  rowAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, borderTopLeftRadius: 14, borderBottomLeftRadius: 14 },
  rowBody: { flex: 1, marginLeft: 12 },
  rowTitle: { fontSize: 14, fontWeight: '600', color: Colors.text },
  rowPreview: { fontSize: 12, color: Colors.text2, marginTop: 2 },
  rowDate: { fontSize: 10, color: Colors.text3, marginTop: 4 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyEmoji: { fontSize: 40, marginBottom: 14 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: Colors.text2 },
  emptyHint: { fontSize: 13, color: Colors.text3, marginTop: 6 },
});
