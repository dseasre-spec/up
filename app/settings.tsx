import React from 'react';
import {
  View, Text, ScrollView, Switch, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, CategoryKey, CategoryMeta } from '../constants/colors';
import { useSettings, CategorySettings } from '../contexts/SettingsContext';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function HourPicker({ value, onChange }: { value: number; onChange: (h: number) => void }) {
  return (
    <View style={styles.hourRow}>
      <TouchableOpacity onPress={() => onChange((value - 1 + 24) % 24)} style={styles.hourBtn}>
        <Ionicons name="chevron-back" size={14} color={Colors.text2} />
      </TouchableOpacity>
      <Text style={styles.hourText}>{value.toString().padStart(2, '0')}:00</Text>
      <TouchableOpacity onPress={() => onChange((value + 1) % 24)} style={styles.hourBtn}>
        <Ionicons name="chevron-forward" size={14} color={Colors.text2} />
      </TouchableOpacity>
    </View>
  );
}

function DayPicker({ selected, onChange }: { selected: number[]; onChange: (d: number[]) => void }) {
  const toggle = (d: number) => {
    onChange(selected.includes(d) ? selected.filter(x => x !== d) : [...selected, d].sort());
  };
  return (
    <View style={styles.daysRow}>
      {DAYS.map((label, i) => {
        const active = selected.includes(i);
        return (
          <TouchableOpacity
            key={i}
            onPress={() => toggle(i)}
            style={[styles.dayChip, active && styles.dayChipActive]}
          >
            <Text style={[styles.dayLabel, active && styles.dayLabelActive]}>{label[0]}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function CategoryBlock({ cat }: { cat: CategoryKey }) {
  const { settings, updateCategory, requestPermission, permissionGranted } = useSettings();
  const s = settings[cat];
  const meta = CategoryMeta[cat];

  const handleToggle = async (val: boolean) => {
    if (val && !permissionGranted) {
      const granted = await requestPermission();
      if (!granted) { Alert.alert('Notifications blocked', 'Enable them in Settings'); return; }
    }
    updateCategory(cat, { enabled: val });
  };

  return (
    <View style={styles.catBlock}>
      <View style={styles.catBlockHeader}>
        <View style={styles.catLabelRow}>
          <View style={[styles.dot, { backgroundColor: meta.color }]} />
          <View>
            <Text style={styles.catBlockTitle}>{meta.label}</Text>
            <Text style={styles.catBlockSub}>{s.enabled ? 'Active' : 'Muted'}</Text>
          </View>
        </View>
        <Switch
          value={s.enabled}
          onValueChange={handleToggle}
          trackColor={{ false: Colors.bg4, true: Colors.blueDim }}
          thumbColor={s.enabled ? Colors.blue : Colors.text3}
        />
      </View>

      {s.enabled && (
        <View style={styles.catBlockBody}>
          <Text style={styles.settingLabel}>Notification time</Text>
          <HourPicker value={s.hour} onChange={h => updateCategory(cat, { hour: h })} />
          <Text style={styles.settingLabel} style={{ marginTop: 12 }}>Repeat days (empty = daily)</Text>
          <DayPicker selected={s.days} onChange={d => updateCategory(cat, { days: d })} />
        </View>
      )}
    </View>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={Colors.text2} />
        </TouchableOpacity>
        <Text style={styles.arabicTitle}>الإعدادات</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionLabel}>NOTIFICATIONS PER CATEGORY</Text>
        {(['every', 'fire', 'ideas', 'notes'] as CategoryKey[]).map(cat => (
          <CategoryBlock key={cat} cat={cat} />
        ))}

        <Text style={styles.sectionLabel} style={{ marginTop: 24 }}>APP INFO</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Version</Text>
            <Text style={styles.infoValue}>1.0.0 (Expo SDK 52)</Text>
          </View>
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.infoLabel}>Storage</Text>
            <Text style={styles.infoValue}>AsyncStorage (local)</Text>
          </View>
        </View>
        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingBottom: 16, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  arabicTitle: { fontSize: 22, fontWeight: '700', color: Colors.text, writingDirection: 'rtl' },
  iconBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: Colors.bg3, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingHorizontal: 22, paddingTop: 16 },
  sectionLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1.5, color: Colors.text3, marginBottom: 12 },

  catBlock: { backgroundColor: Colors.bg2, borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 0.5, borderColor: Colors.border },
  catBlockHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  catLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  catBlockTitle: { fontSize: 14, fontWeight: '600', color: Colors.text },
  catBlockSub: { fontSize: 11, color: Colors.text3, marginTop: 2 },
  catBlockBody: { marginTop: 14, paddingTop: 14, borderTopWidth: 0.5, borderTopColor: Colors.border },
  settingLabel: { fontSize: 11, color: Colors.text3, marginBottom: 8, fontWeight: '500', letterSpacing: 0.4 },
  hourRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.bg3, borderRadius: 10, alignSelf: 'flex-start', overflow: 'hidden' },
  hourBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  hourText: { fontSize: 14, fontWeight: '600', color: Colors.text, paddingHorizontal: 4, minWidth: 52, textAlign: 'center' },
  daysRow: { flexDirection: 'row', gap: 6 },
  dayChip: { width: 34, height: 34, borderRadius: 10, backgroundColor: Colors.bg3, alignItems: 'center', justifyContent: 'center' },
  dayChipActive: { backgroundColor: Colors.blueDim },
  dayLabel: { fontSize: 11, fontWeight: '600', color: Colors.text3 },
  dayLabelActive: { color: Colors.blue },

  infoCard: { backgroundColor: Colors.bg2, borderRadius: 14, borderWidth: 0.5, borderColor: Colors.border },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  infoLabel: { fontSize: 13, color: Colors.text2 },
  infoValue: { fontSize: 13, color: Colors.text3 },
});
