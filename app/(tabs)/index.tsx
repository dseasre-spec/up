import React, { useRef, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Animated, PanResponder, Dimensions, I18nManager,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, CategoryKey, CategoryMeta } from '../../constants/colors';
import { useNotes } from '../../contexts/NotesContext';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

const { width: W } = Dimensions.get('window');
const CARD_COLORS: Record<CategoryKey, [string, string]> = {
  every: Colors.blueGrad,
  fire:  Colors.redGrad,
  ideas: Colors.greenGrad,
  notes: Colors.yellowGrad,
};

function StackedCards() {
  const { recentNotes, notes } = useNotes();
  const router = useRouter();
  const [topIndex, setTopIndex] = useState(0);
  const pan = useRef(new Animated.ValueXY()).current;

  const displayNotes = recentNotes.length > 0 ? recentNotes : PLACEHOLDER_NOTES;
  const total = displayNotes.length;

  const panResponder = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10,
    onPanResponderMove: Animated.event([null, { dx: pan.x }], { useNativeDriver: false }),
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) > 80) {
        Animated.timing(pan, { toValue: { x: g.dx > 0 ? W : -W, y: 0 }, duration: 250, useNativeDriver: false }).start(() => {
          pan.setValue({ x: 0, y: 0 });
          setTopIndex(i => (i + 1) % total);
        });
      } else {
        Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
      }
    },
  })).current;

  return (
    <View style={styles.cardsZone}>
      {[2, 1, 0].map(offset => {
        const idx = (topIndex + offset) % total;
        const note = displayNotes[idx];
        const meta = CategoryMeta[note.category as CategoryKey];
        const isTop = offset === 0;
        const scale = 1 - offset * 0.04;
        const translateY = offset * 14;

        return (
          <Animated.View
            key={idx}
            style={[
              styles.card,
              {
                backgroundColor: CARD_COLORS[note.category as CategoryKey][0],
                transform: isTop
                  ? [{ translateX: pan.x }, { scale }, { translateY }]
                  : [{ scale }, { translateY }],
                zIndex: 3 - offset,
                opacity: 1 - offset * 0.25,
              },
            ]}
            {...(isTop ? panResponder.panHandlers : {})}
          >
            <Text style={[styles.cardCat, { color: meta.color }]}>{meta.emoji} {meta.label.toUpperCase()}</Text>
            <Text style={styles.cardTitle} numberOfLines={2}>{note.title}</Text>
            {note.body ? <Text style={styles.cardBody} numberOfLines={2}>{note.body}</Text> : null}
            <View style={styles.cardFooter}>
              <Text style={styles.cardDate}>{dayjs(note.createdAt || new Date()).fromNow()}</Text>
              <View style={[styles.cardTag, { backgroundColor: 'rgba(255,255,255,0.12)' }]}>
                <Text style={styles.cardTagText}>{meta.label}</Text>
              </View>
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}

const PLACEHOLDER_NOTES = [
  { id: 'p1', title: 'Morning Workout Routine', body: '30 min cardio + stretching before breakfast', category: 'every' as CategoryKey, pinned: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'p2', title: 'Submit Project Proposal', body: 'Final deadline — send to client before 3 PM', category: 'fire' as CategoryKey, pinned: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'p3', title: 'App Monetization Concept', body: 'Freemium model with premium AI-suggested categories', category: 'ideas' as CategoryKey, pinned: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { notes, notesByCategory } = useNotes();

  const counts: Record<CategoryKey, number> = {
    every: notesByCategory('every').length,
    fire:  notesByCategory('fire').length,
    ideas: notesByCategory('ideas').length,
    notes: notesByCategory('notes').length,
  };

  const pinned = notes.filter(n => n.pinned).slice(0, 5);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/settings')}>
          <Ionicons name="settings-outline" size={20} color={Colors.text2} />
        </TouchableOpacity>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.arabicTitle}>تذكيري</Text>
          <Text style={styles.headerSub}>{notes.length} مذكرة</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <StackedCards />

        {/* Category grid */}
        <Text style={styles.sectionLabel}>CATEGORIES</Text>
        <View style={styles.catGrid}>
          {(Object.keys(CategoryMeta) as CategoryKey[]).map(cat => {
            const meta = CategoryMeta[cat];
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catCard, { backgroundColor: meta.dimColor }]}
                onPress={() => router.push(`/(tabs)/${cat === 'every' ? 'every' : cat === 'fire' ? 'every' : cat}`)}
                activeOpacity={0.75}
              >
                <View style={[styles.catPill, { backgroundColor: meta.color }]} />
                <Text style={styles.catEmoji}>{meta.emoji}</Text>
                <Text style={[styles.catName, { color: meta.color }]}>{meta.label}</Text>
                <Text style={styles.catCount}>{counts[cat]} items</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Pinned */}
        {pinned.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>PINNED</Text>
            {pinned.map(note => {
              const meta = CategoryMeta[note.category];
              return (
                <TouchableOpacity
                  key={note.id}
                  style={styles.pinnedRow}
                  onPress={() => router.push(`/note/${note.id}`)}
                >
                  <View style={[styles.pinnedDot, { backgroundColor: meta.color }]} />
                  <View style={styles.pinnedText}>
                    <Text style={styles.pinnedTitle} numberOfLines={1}>{note.title}</Text>
                    <Text style={styles.pinnedMeta}>{meta.label} · {dayjs(note.createdAt).fromNow()}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={Colors.text3} />
                </TouchableOpacity>
              );
            })}
          </>
        )}
        <View style={{ height: 80 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingBottom: 16, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  arabicTitle: { fontSize: 28, fontWeight: '700', color: Colors.text, writingDirection: 'rtl' },
  headerSub: { fontSize: 11, color: Colors.text3, writingDirection: 'rtl' },
  iconBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: Colors.bg3, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingBottom: 20 },

  cardsZone: { height: 200, marginHorizontal: 22, marginTop: 20, marginBottom: 8 },
  card: { position: 'absolute', left: 0, right: 0, height: 160, borderRadius: 22, padding: 20 },
  cardCat: { fontSize: 10, fontWeight: '700', letterSpacing: 1.5, marginBottom: 10 },
  cardTitle: { fontSize: 17, fontWeight: '600', color: '#FFF', marginBottom: 6, lineHeight: 22 },
  cardBody: { fontSize: 12, color: 'rgba(255,255,255,0.65)', lineHeight: 18 },
  cardFooter: { position: 'absolute', bottom: 16, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardDate: { fontSize: 10, color: 'rgba(255,255,255,0.5)' },
  cardTag: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  cardTagText: { fontSize: 10, color: '#FFF', fontWeight: '500' },

  sectionLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1.5, color: Colors.text3, marginHorizontal: 22, marginTop: 20, marginBottom: 12 },

  catGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 16, gap: 10 },
  catCard: { width: (W - 44) / 2, borderRadius: 16, padding: 16, position: 'relative', overflow: 'hidden' },
  catPill: { position: 'absolute', top: 12, right: 12, width: 8, height: 8, borderRadius: 4 },
  catEmoji: { fontSize: 22, marginBottom: 10 },
  catName: { fontSize: 13, fontWeight: '600', marginBottom: 3 },
  catCount: { fontSize: 11, color: Colors.text2 },

  pinnedRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.bg2, marginHorizontal: 22, borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 0.5, borderColor: Colors.border },
  pinnedDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  pinnedText: { flex: 1 },
  pinnedTitle: { fontSize: 13, fontWeight: '500', color: Colors.text },
  pinnedMeta: { fontSize: 10, color: Colors.text3, marginTop: 2 },
});
