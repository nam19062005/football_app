import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

const { width } = Dimensions.get('window');

interface LeagueItem {
  code: string;
  name: string;
  country: string;
  emoji: string;
  flag: string;
  category: 'International' | 'Europe' | 'Americas';
}

const LEAGUES_LIST: LeagueItem[] = [
  // Quốc tế
  { code: 'WC', name: 'FIFA World Cup', country: 'Quốc tế', emoji: '🏆', flag: '🌍', category: 'International' },
  { code: 'CL', name: 'UEFA Champions League', country: 'Châu Âu', emoji: '⭐', flag: '🇪🇺', category: 'International' },
  { code: 'EC', name: 'European Championship', country: 'Châu Âu', emoji: '🏆', flag: '🇪🇺', category: 'International' },
  // Châu Âu
  { code: 'PL', name: 'Premier League', country: 'Anh', emoji: '🦁', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', category: 'Europe' },
  { code: 'PD', name: 'La Liga (Primera Division)', country: 'Tây Ban Nha', emoji: '🇪🇸', flag: '🇪🇸', category: 'Europe' },
  { code: 'BL1', name: 'Bundesliga', country: 'Đức', emoji: '🇩🇪', flag: '🇩🇪', category: 'Europe' },
  { code: 'SA', name: 'Serie A', country: 'Ý', emoji: '🇮🇹', flag: '🇮🇹', category: 'Europe' },
  { code: 'FL1', name: 'Ligue 1', country: 'Pháp', emoji: '🇫🇷', flag: '🇫🇷', category: 'Europe' },
  { code: 'DED', name: 'Eredivisie', country: 'Hà Lan', emoji: '🇳🇱', flag: '🇳🇱', category: 'Europe' },
  { code: 'PPL', name: 'Primeira Liga', country: 'Bồ Đào Nha', emoji: '🇵🇹', flag: '🇵🇹', category: 'Europe' },
  { code: 'ELC', name: 'Championship', country: 'Anh', emoji: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', category: 'Europe' },
  // Nam Mỹ
  { code: 'BSA', name: 'Série A', country: 'Brazil', emoji: '🇧🇷', flag: '🇧🇷', category: 'Americas' },
];

export default function LeaguesScreen() {
  const router = useRouter();

  const renderCategory = (title: string, category: 'International' | 'Europe' | 'Americas') => {
    const list = LEAGUES_LIST.filter(l => l.category === category);
    if (list.length === 0) return null;

    return (
      <View style={styles.section} key={category}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <View style={styles.grid}>
          {list.map((league) => (
            <TouchableOpacity
              key={league.code}
              style={styles.card}
              onPress={() => router.push(`/leagues/${league.code}`)}
              activeOpacity={0.7}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.emoji}>{league.emoji}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{league.code}</Text>
                </View>
              </View>
              <Text style={styles.name} numberOfLines={2}>{league.name}</Text>
              <View style={styles.footer}>
                <Text style={styles.flag}>{league.flag}</Text>
                <Text style={styles.country} numberOfLines={1}>{league.country}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.headerSafe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🏆 Giải Đấu</Text>
          <Text style={styles.headerSubtitle}>Danh sách giải đấu bóng đá</Text>
        </View>
      </SafeAreaView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {renderCategory('Giải đấu Quốc tế', 'International')}
        {renderCategory('Giải vô địch Quốc gia Châu Âu', 'Europe')}
        {renderCategory('Giải vô địch Quốc gia Nam Mỹ', 'Americas')}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerSafe: { backgroundColor: Colors.surface },
  header: {
    paddingHorizontal: 16, paddingTop: 14, paddingBottom: 14,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: Colors.text },
  headerSubtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  scrollContent: { padding: 14, paddingBottom: 32 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.textSecondary, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: {
    width: (width - 40) / 2, // chia đôi màn hình trừ padding và gap
    backgroundColor: Colors.surface, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: Colors.border, gap: 10,
    justifyContent: 'space-between',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  emoji: { fontSize: 26 },
  badge: {
    backgroundColor: Colors.surfaceElevated, borderRadius: 6,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  badgeText: { fontSize: 10, color: Colors.accent, fontWeight: '700' },
  name: { fontSize: 14, fontWeight: '600', color: Colors.text, lineHeight: 18 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  flag: { fontSize: 14 },
  country: { fontSize: 12, color: Colors.textSecondary, flex: 1 },
});
