import React, { useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, PanResponder, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, CategoryKey, CategoryMeta } from '../constants/colors';
import { Note } from '../contexts/NotesContext';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

const { width: W } = Dimensions.get('window');
const DELETE_THRESHOLD = -W * 0.35;

interface Props {
  note: Note;
  onPress: () => void;
  onDelete: () => void;
  onPin?: () => void;
}

export default function NoteCard({ note, onPress, onDelete, onPin }: Props) {
  const meta = CategoryMeta[note.category as CategoryKey];
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dy) < 20,
      onPanResponderMove: (_, g) => {
        if (g.dx < 0) translateX.setValue(g.dx);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dx < DELETE_THRESHOLD) {
          Animated.parallel([
            Animated.timing(translateX, { toValue: -W, duration: 220, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
          ]).start(onDelete);
        } else {
          Animated.spring(translateX, { toValue: 0, useNativeDriver: true, tension: 180, friction: 12 }).start();
        }
      },
    }),
  ).current;

  const deleteScale = translateX.interpolate({
    inputRange: [DELETE_THRESHOLD, 0],
    outputRange: [1.1, 0.85],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.wrapper}>
      {/* Delete hint behind the card */}
      <Animated.View style={[styles.deleteHint, { transform: [{ scale: deleteScale }] }]}>
        <Ionicons name="trash-outline" size={20} color="#fff" />
        <Text style={styles.deleteText}>Delete</Text>
      </Animated.View>

      <Animated.View
        style={[styles.card, { transform: [{ translateX }], opacity }]}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.cardInner}>
          <View style={[styles.accent, { backgroundColor: meta.color }]} />
          <View style={styles.body}>
            <View style={styles.row}>
              <Text style={styles.title} numberOfLines={1}>{note.title}</Text>
              {note.pinned && (
                <Ionicons name="bookmark" size={13} color={meta.color} style={{ marginLeft: 6 }} />
              )}
            </View>
            {note.body ? (
              <Text style={styles.preview} numberOfLines={2}>{note.body}</Text>
            ) : null}
            <View style={styles.footer}>
              <Text style={[styles.catLabel, { color: meta.color }]}>{meta.emoji} {meta.label}</Text>
              <Text style={styles.date}>{dayjs(note.createdAt).fromNow()}</Text>
            </View>
          </View>
          {onPin && (
            <TouchableOpacity onPress={onPin} hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}>
              <Ionicons
                name={note.pinned ? 'bookmark' : 'bookmark-outline'}
                size={16} color={Colors.text3}
              />
            </TouchableOpacity>
          )}
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'relative', marginHorizontal: 20, marginBottom: 8 },
  deleteHint: {
    position: 'absolute', right: 12, top: 0, bottom: 0,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.red, borderRadius: 14,
    paddingHorizontal: 18, flexDirection: 'row', gap: 6,
  },
  deleteText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  card: {
    backgroundColor: Colors.bg2, borderRadius: 14,
    borderWidth: 0.5, borderColor: Colors.border, overflow: 'hidden',
  },
  cardInner: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  accent: { width: 3, alignSelf: 'stretch', borderRadius: 2, marginRight: 12 },
  body: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  title: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.text },
  preview: { fontSize: 12, color: Colors.text2, lineHeight: 18 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  catLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.4 },
  date: { fontSize: 10, color: Colors.text3 },
});
