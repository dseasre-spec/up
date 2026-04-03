import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, CategoryKey, CategoryMeta } from '../../constants/colors';
import { useNotes } from '../../contexts/NotesContext';
import * as Haptics from 'expo-haptics';

const CATS: CategoryKey[] = ['every', 'fire', 'ideas', 'notes'];

export default function NoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { notes, addNote, updateNote, deleteNote, togglePin } = useNotes();

  const isNew = id === 'new';
  const existing = !isNew ? notes.find(n => n.id === id) : null;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [body, setBody] = useState(existing?.body ?? '');
  const [category, setCategory] = useState<CategoryKey>(existing?.category ?? 'every');

  useEffect(() => {
    if (existing) {
      setTitle(existing.title);
      setBody(existing.body);
      setCategory(existing.category);
    }
  }, [existing?.id]);

  const meta = CategoryMeta[category];

  const handleSave = async () => {
    if (!title.trim()) { Alert.alert('Title required'); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (isNew) {
      await addNote({ title: title.trim(), body: body.trim(), category, pinned: false });
    } else if (existing) {
      await updateNote(existing.id, { title: title.trim(), body: body.trim(), category });
    }
    router.back();
  };

  const handleDelete = () => {
    if (!existing) return;
    Alert.alert('Delete note?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteNote(existing.id); router.back(); } },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="close" size={22} color={Colors.text2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isNew ? 'New reminder' : 'Edit reminder'}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {!isNew && existing && (
            <>
              <TouchableOpacity onPress={() => togglePin(existing.id)} style={styles.iconBtn}>
                <Ionicons name={existing.pinned ? 'bookmark' : 'bookmark-outline'} size={20} color={meta.color} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDelete} style={styles.iconBtn}>
                <Ionicons name="trash-outline" size={20} color={Colors.red} />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      <ScrollView style={styles.body} keyboardShouldPersistTaps="handled">
        {/* Category selector */}
        <View style={styles.catRow}>
          {CATS.map(cat => {
            const m = CategoryMeta[cat];
            const sel = cat === category;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, { backgroundColor: m.dimColor, borderColor: sel ? m.color : 'transparent', borderWidth: sel ? 1.5 : 0 }]}
                onPress={() => setCategory(cat)}
              >
                <Text style={styles.catChipEmoji}>{m.emoji}</Text>
                <Text style={[styles.catChipLabel, { color: m.color }]}>{m.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Accent line */}
        <View style={[styles.accentBar, { backgroundColor: meta.color }]} />

        {/* Title */}
        <TextInput
          style={styles.titleInput}
          placeholder="Title..."
          placeholderTextColor={Colors.text3}
          value={title}
          onChangeText={setTitle}
          autoFocus={isNew}
          maxLength={120}
          multiline
        />

        {/* Body */}
        <TextInput
          style={styles.bodyInput}
          placeholder="Add details..."
          placeholderTextColor={Colors.text3}
          value={body}
          onChangeText={setBody}
          multiline
          textAlignVertical="top"
        />

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Save button */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity style={[styles.saveBtn, { backgroundColor: meta.color }]} onPress={handleSave}>
          <Text style={styles.saveBtnText}>{isNew ? 'Add Reminder' : 'Save Changes'}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingBottom: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  headerTitle: { fontSize: 15, fontWeight: '600', color: Colors.text },
  iconBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.bg3, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, paddingHorizontal: 22 },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 20, marginBottom: 16 },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  catChipEmoji: { fontSize: 14 },
  catChipLabel: { fontSize: 12, fontWeight: '600' },
  accentBar: { height: 2, borderRadius: 1, marginBottom: 16 },
  titleInput: { fontSize: 22, fontWeight: '700', color: Colors.text, lineHeight: 30, marginBottom: 12 },
  bodyInput: { fontSize: 15, color: Colors.text2, lineHeight: 24, minHeight: 120 },
  footer: { paddingHorizontal: 22, paddingTop: 12, borderTopWidth: 0.5, borderTopColor: Colors.border },
  saveBtn: { borderRadius: 16, paddingVertical: 15, alignItems: 'center' },
  saveBtnText: { fontSize: 16, fontWeight: '700', color: Colors.bg },
});
