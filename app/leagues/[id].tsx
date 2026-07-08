import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { allTournaments, allTeams } from '../../data/mockData';
import { footballApi } from '../../services/footballApi';
import { BracketRound } from '../../data/bracketData';
import AsyncStorage from '@react-native-async-storage/async-storage';

type TabType = 'standings' | 'results' | 'bracket';

function TeamLogo({ logo, emoji, size = 18 }: { logo?: string; emoji?: string; size?: number }) {
  if (logo && logo.startsWith('http')) {
    return <Image source={{ uri: logo }} style={{ width: size, height: size, marginRight: 8 }} resizeMode="contain" />;
  }
  return <Text style={{ fontSize: size, marginRight: 8 }}>{emoji || '⚽'}</Text>;
}

export default function LeagueDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('standings');
  const [selectedSeason, setSelectedSeason] = useState(id === 'WC' ? '2026' : '2025');
  const [leagueData, setLeagueData] = useState<any>(null);
  const [matches, setMatches] = useState<any[]>([]);
  const [bracketData, setBracketData] = useState<BracketRound[] | null>(null);
  const [loading, setLoading] = useState(true);

  const hasBracket = id === 'WC' || id === 'CL' || id === 'EC' || id === '3';
  const tabs: TabType[] = hasBracket 
    ? ['standings', 'results', 'bracket'] 
    : ['standings', 'results'];

  // Lọc năm cho các giải đấu 4 năm 1 lần
  const getSeasonsList = (leagueId: string) => {
    if (leagueId === 'WC') {
      return ['2026', '2022', '2018', '2014', '2010'];
    }
    if (leagueId === 'EC') {
      return ['2024', '2020', '2016', '2012'];
    }
    return ['2025', '2024', '2023', '2022', '2021', '2020'];
  };

  const SEASONS = getSeasonsList(id || '');

  // Tự động đồng bộ mùa giải khi đổi giải đấu
  useEffect(() => {
    if (id === 'WC') {
      setSelectedSeason('2026');
    } else if (id === 'EC') {
      setSelectedSeason('2024');
    } else {
      setSelectedSeason('2025');
    }
  }, [id]);

  useEffect(() => {
    async function loadLeagueDetails() {
      if (!id) return;
      try {
        setLoading(true);
        
        // Buộc xóa cache cũ của giải đấu hiện tại để tránh hiển thị bảng xếp hạng phẳng
        try {
          const mapEntry = id ? (footballApi as any).LEAGUE_MAP?.[id] : null;
          const code = mapEntry ? mapEntry.code : id;
          await AsyncStorage.removeItem(`standings_${code}_${selectedSeason}`);
          await AsyncStorage.removeItem(`standings_${code}_${selectedSeason}_v2`);
          await AsyncStorage.removeItem(`matches_${code}_${selectedSeason}`);
          await AsyncStorage.removeItem(`matches_${code}_${selectedSeason}_v2`);
        } catch (e) {}

        const standings = await footballApi.getLeagueStandings(id, selectedSeason);
        setLeagueData(standings);
        
        const leagueMatches = await footballApi.getLeagueMatches(id, selectedSeason);
        setMatches(leagueMatches);

        if (hasBracket) {
          try {
            const bracket = await footballApi.getLeagueBracket(id, selectedSeason);
            setBracketData(bracket);
          } catch (bracketErr) {
            console.warn('Lỗi tải nhánh đấu từ API:', bracketErr);
            setBracketData(null);
          }
        } else {
          setBracketData(null);
        }
      } catch (err) {
        console.error('Lỗi tải chi tiết giải đấu:', err);
      } finally {
        setLoading(false);
      }
    }
    loadLeagueDetails();
  }, [id, selectedSeason]);

  const formColor = (r: string) => {
    if (r === 'W') return Colors.win;
    if (r === 'D') return Colors.draw;
    return Colors.lose;
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </SafeAreaView>
    );
  }

  if (!leagueData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.notFound}>
          <Text style={{ fontSize: 48 }}>🏆</Text>
          <Text style={styles.notFoundText}>Không tìm thấy giải đấu</Text>
          <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/')}>
            <Text style={styles.backLink}>← Quay lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const hasGroups = leagueData && leagueData.standings 
    ? leagueData.standings.some((st: any) => st.group !== null) 
    : false;
    
  const displayStandings = leagueData && leagueData.standings 
    ? (hasGroups ? leagueData.standings : [leagueData.standings[0]].filter(Boolean))
    : [];

  const renderBracket = () => {
    if (!bracketData) {
      return (
        <View style={{ alignItems: 'center', paddingVertical: 40 }}>
          <Text style={{ color: Colors.textSecondary }}>Không có dữ liệu nhánh đấu cho giải đấu này từ API.</Text>
        </View>
      );
    }

    const totalMatchesCount = bracketData[0]?.matches?.length || 4;
    let containerHeight = 480;
    if (totalMatchesCount === 8) {
      containerHeight = 760;
    } else if (totalMatchesCount === 16) {
      containerHeight = 1440;
    }

    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={[styles.bracketContainer, { height: containerHeight }]}>
          {bracketData.map((round, roundIdx) => (
            <View key={roundIdx} style={styles.bracketColumn}>
              <View style={styles.roundHeaderContainer}>
                <Text style={styles.bracketRoundTitle}>{round.title}</Text>
              </View>
              <View style={styles.bracketMatchesContainer}>
                {round.matches.map((match) => {
                  const isHomeWinner = match.winner === 'home';
                  const isAwayWinner = match.winner === 'away';
                  return (
                    <View key={match.id} style={styles.bracketMatchCard}>
                      {/* Home Team */}
                      <View style={styles.bracketTeamRow}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                          <TeamLogo logo={match.homeLogo} size={16} />
                          <Text style={[styles.bracketTeamName, isHomeWinner && styles.bracketTeamNameWinner]} numberOfLines={1}>
                            {match.homeTeam}
                          </Text>
                        </View>
                        <Text style={[styles.bracketTeamScore, isHomeWinner && styles.bracketTeamScoreWinner]}>
                          {match.homeScore ?? '-'}
                        </Text>
                      </View>

                      {/* Divider */}
                      <View style={styles.bracketDivider} />

                      {/* Away Team */}
                      <View style={styles.bracketTeamRow}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                          <TeamLogo logo={match.awayLogo} size={16} />
                          <Text style={[styles.bracketTeamName, isAwayWinner && styles.bracketTeamNameWinner]} numberOfLines={1}>
                            {match.awayTeam}
                          </Text>
                        </View>
                        <Text style={[styles.bracketTeamScore, isAwayWinner && styles.bracketTeamScoreWinner]}>
                          {match.awayScore ?? '-'}
                        </Text>
                      </View>

                      {/* Info (e.g. Penalties or details) */}
                      {(match.info || match.date) && (
                        <View style={styles.bracketMetaRow}>
                          <Text style={styles.bracketMetaText}>
                            {match.info || match.date}
                          </Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <SafeAreaView style={styles.headerSafe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/')} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <TeamLogo logo={leagueData.logo} emoji="🏆" size={28} />
            <View>
              <Text style={styles.headerTitle}>{leagueData.name}</Text>
              <Text style={styles.headerSub}>{leagueData.country} • {leagueData.season}</Text>
            </View>
          </View>
          <View style={styles.teamsBadge}>
            <Text style={styles.teamsBadgeText}>{leagueData.teams} đội</Text>
          </View>
        </View>
      </SafeAreaView>

      {/* Description */}
      <View style={styles.descBox}>
        <Text style={styles.descText}>{leagueData.description}</Text>
      </View>

      {/* Season Picker */}
      <View style={styles.seasonPickerContainer}>
        <Text style={styles.seasonPickerLabel}>Mùa giải:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.seasonsList}>
          {SEASONS.map(year => (
            <TouchableOpacity
              key={year}
              style={[styles.seasonChip, selectedSeason === year && styles.seasonChipActive]}
              onPress={() => setSelectedSeason(year)}
              activeOpacity={0.7}
            >
              <Text style={[styles.seasonChipText, selectedSeason === year && styles.seasonChipTextActive]}>
                {year}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Ionicons
              name={
                tab === 'standings' 
                  ? 'podium-outline' 
                  : tab === 'results' 
                  ? 'calendar-outline' 
                  : 'git-network-outline'
              }
              size={15}
              color={activeTab === tab ? Colors.accent : Colors.textSecondary}
            />
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'standings' ? 'Bảng xếp hạng' : tab === 'results' ? 'Kết quả gần đây' : 'Nhánh đấu'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={[
          styles.scrollContent,
          activeTab === 'bracket' && { paddingHorizontal: 0 }
        ]}
      >
        {activeTab === 'standings' ? (
          displayStandings.length === 0 ? (
            <View style={[styles.card, { alignItems: 'center', paddingVertical: 40 }]}>
              <Text style={{ color: Colors.textSecondary }}>Không có dữ liệu bảng xếp hạng</Text>
            </View>
          ) : (
            // Kiểm tra xem giải đấu có nhiều bảng hay chỉ 1 bảng duy nhất
            displayStandings.length === 1 && !displayStandings[0].group ? (
              /* GIẢI ĐẤU 1 BẢNG (VĐQG như Premier League) */
              <View style={styles.card}>
                {/* Table header */}
                <View style={styles.tableHeader}>
                  <Text style={[styles.tableHeaderCell, { width: 28 }]}>#</Text>
                  <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'left', paddingLeft: 8 }]}>Đội</Text>
                  <Text style={styles.tableHeaderCell}>T</Text>
                  <Text style={styles.tableHeaderCell}>T/H/B</Text>
                  <Text style={styles.tableHeaderCell}>HS</Text>
                  <Text style={[styles.tableHeaderCell, { color: Colors.accent }]}>PTS</Text>
                </View>
                {displayStandings[0].table.map((row: any, i: number) => {
                  const mockTeam = allTeams.find(t => t.id === row.teamId);
                  return (
                    <View key={`${row.teamId || i}-${row.pos}`} style={[styles.tableRow, i % 2 === 0 && styles.tableRowAlt]}>
                      <View style={[styles.posCell, { width: 28 }]}>
                        {row.pos <= 4 ? (
                          <View style={[styles.posDot, { backgroundColor: row.pos <= 2 ? Colors.accent : Colors.draw }]} />
                        ) : null}
                        <Text style={styles.posText}>{row.pos}</Text>
                      </View>
                      <TouchableOpacity
                        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 8 }}
                        onPress={() => router.push(`/teams/${row.teamId}`)}
                      >
                        <TeamLogo logo={row.logo} emoji={mockTeam?.logo} size={18} />
                        <Text style={styles.teamCell} numberOfLines={1}>{row.team}</Text>
                      </TouchableOpacity>
                      <Text style={styles.statCell}>{row.played}</Text>
                      <Text style={styles.statCell}>{row.won}/{row.drawn}/{row.lost}</Text>
                      <Text style={[styles.statCell, { color: row.gd > 0 ? Colors.win : row.gd < 0 ? Colors.lose : Colors.text }]}>
                        {row.gd > 0 ? '+' : ''}{row.gd}
                      </Text>
                      <Text style={[styles.statCell, { fontWeight: '700', color: Colors.accent }]}>{row.pts}</Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              /* GIẢI ĐẤU NHIỀU BẢNG ĐẤU (Cup như Champions League, World Cup) */
              displayStandings.map((groupData: any, groupIndex: number) => (
                <View key={groupData.group || groupIndex} style={[styles.card, { marginBottom: 16 }]}>
                  <View style={styles.groupHeader}>
                    <Text style={styles.groupHeaderText}>🏆 {groupData.group || `Bảng ${groupIndex + 1}`}</Text>
                  </View>
                  {/* Table header */}
                  <View style={styles.tableHeader}>
                    <Text style={[styles.tableHeaderCell, { width: 28 }]}>#</Text>
                    <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'left', paddingLeft: 8 }]}>Đội</Text>
                    <Text style={styles.tableHeaderCell}>T</Text>
                    <Text style={styles.tableHeaderCell}>T/H/B</Text>
                    <Text style={styles.tableHeaderCell}>HS</Text>
                    <Text style={[styles.tableHeaderCell, { color: Colors.accent }]}>PTS</Text>
                  </View>
                  {groupData.table.map((row: any, i: number) => {
                    const mockTeam = allTeams.find(t => t.id === row.teamId);
                    return (
                      <View key={`${row.teamId || i}-${row.pos}`} style={[styles.tableRow, i % 2 === 0 && styles.tableRowAlt]}>
                        <View style={[styles.posCell, { width: 28 }]}>
                          {row.pos <= 2 ? (
                            <View style={[styles.posDot, { backgroundColor: Colors.accent }]} />
                          ) : null}
                          <Text style={styles.posText}>{row.pos}</Text>
                        </View>
                        <TouchableOpacity
                          style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 8 }}
                          onPress={() => router.push(`/teams/${row.teamId}`)}
                        >
                          <TeamLogo logo={row.logo} emoji={mockTeam?.logo} size={18} />
                          <Text style={styles.teamCell} numberOfLines={1}>{row.team}</Text>
                        </TouchableOpacity>
                        <Text style={styles.statCell}>{row.played}</Text>
                        <Text style={styles.statCell}>{row.won}/{row.drawn}/{row.lost}</Text>
                        <Text style={[styles.statCell, { color: row.gd > 0 ? Colors.win : row.gd < 0 ? Colors.lose : Colors.text }]}>
                          {row.gd > 0 ? '+' : ''}{row.gd}
                        </Text>
                        <Text style={[styles.statCell, { fontWeight: '700', color: Colors.accent }]}>{row.pts}</Text>
                      </View>
                    );
                  })}
                </View>
              ))
            )
          )
        ) : activeTab === 'results' ? (
          matches.length === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: 40 }}>
              <Text style={{ color: Colors.textSecondary }}>Không có trận đấu nào gần đây</Text>
            </View>
          ) : (
            matches.map((match, i) => (
              <TouchableOpacity
                key={`${match.id || i}-${i}`}
                style={styles.matchCard}
                onPress={() => router.push(`/matches/${match.id}`)}
                activeOpacity={0.7}
              >
                <View style={styles.matchTeams}>
                  <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                    <TeamLogo logo={match.homeLogo} size={16} />
                    <Text style={styles.matchTeam} numberOfLines={1}>{match.home}</Text>
                  </View>
                  {match.score ? (
                    <View style={styles.scorePill}>
                      <Text style={styles.scoreText}>{match.score}</Text>
                    </View>
                  ) : (
                    <View style={styles.scorePill}>
                      <Text style={[styles.scoreText, { fontSize: 11, color: Colors.textMuted }]}>{match.time}</Text>
                    </View>
                  )}
                  <View style={{ flex: 1, flexDirection: 'row-reverse', alignItems: 'center' }}>
                    <TeamLogo logo={match.awayLogo} size={16} />
                    <Text style={[styles.matchTeam, { textAlign: 'right' }]} numberOfLines={1}>{match.away}</Text>
                  </View>
                </View>
                <View style={styles.matchMeta}>
                  <Text style={styles.matchDate}>{match.date}</Text>
                  <View style={styles.detailLink}>
                    <Text style={styles.detailLinkText}>Xem chi tiết</Text>
                    <Ionicons name="chevron-forward" size={12} color={Colors.accent} />
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )
        ) : (
          /* BRACKET TAB */
          renderBracket()
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerSafe: { backgroundColor: Colors.surface },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingTop: 8, paddingBottom: 14,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { padding: 6, borderRadius: 20, backgroundColor: Colors.surfaceElevated },
  headerInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  headerEmoji: { fontSize: 28 },
  headerTitle: { fontSize: 16, fontWeight: '700', color: Colors.text },
  headerSub: { fontSize: 12, color: Colors.textSecondary },
  teamsBadge: {
    backgroundColor: Colors.surfaceElevated, borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  teamsBadgeText: { fontSize: 11, color: Colors.textSecondary, fontWeight: '600' },
  descBox: { backgroundColor: Colors.surface, padding: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  descText: { fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },
  tabBar: {
    flexDirection: 'row', backgroundColor: Colors.background,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: Colors.accent },
  tabText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: Colors.accent, fontWeight: '700' },
  scrollContent: { padding: 14, gap: 10, paddingBottom: 24 },
  card: {
    backgroundColor: Colors.surface, borderRadius: 12,
    borderWidth: 1, borderColor: Colors.border, overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: Colors.surfaceElevated, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  tableHeaderCell: { fontSize: 11, color: Colors.textSecondary, fontWeight: '700', width: 42, textAlign: 'center' },
  tableRow: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  tableRowAlt: { backgroundColor: 'rgba(255,255,255,0.02)' },
  posCell: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  posDot: { width: 4, height: 16, borderRadius: 2 },
  posText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
  teamCell: { fontSize: 13, color: Colors.text, fontWeight: '500' },
  statCell: { width: 42, textAlign: 'center', fontSize: 12, color: Colors.textSecondary },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  notFoundText: { fontSize: 16, color: Colors.text, fontWeight: '600' },
  backLink: { fontSize: 14, color: Colors.accent },
  matchCard: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: Colors.border, gap: 8,
  },
  matchTeams: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  matchTeam: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.text },
  scorePill: {
    backgroundColor: Colors.surfaceElevated, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  scoreText: { fontSize: 14, fontWeight: '700', color: Colors.text },
  matchMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  matchDate: { fontSize: 12, color: Colors.textSecondary },
  detailLink: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  detailLinkText: { fontSize: 12, color: Colors.accent },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  teamRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.surface, borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: Colors.border, marginBottom: 6,
  },
  teamEmoji: { fontSize: 22 },
  teamName: { flex: 1, fontSize: 14, fontWeight: '500', color: Colors.text },
  formRow: { flexDirection: 'row', gap: 3 },
  formDot: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  formDotText: { fontSize: 9, fontWeight: '700', color: '#fff' },
  seasonPickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  seasonPickerLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginRight: 10,
  },
  seasonsList: {
    gap: 8,
    paddingRight: 16,
  },
  seasonChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  seasonChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  seasonChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  seasonChipTextActive: {
    color: '#fff',
  },
  groupHeader: {
    backgroundColor: Colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  groupHeaderText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.accent,
  },
  bracketContainer: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    gap: 16,
  },
  bracketColumn: {
    width: 220,
    height: '100%',
    justifyContent: 'space-between',
    paddingBottom: 10,
  },
  roundHeaderContainer: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 10,
  },
  bracketRoundTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.accent,
  },
  bracketMatchesContainer: {
    flex: 1,
    justifyContent: 'space-around',
  },
  bracketMatchCard: {
    backgroundColor: Colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 10,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
    gap: 6,
  },
  bracketTeamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  bracketTeamName: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  bracketTeamNameWinner: {
    color: Colors.text,
    fontWeight: '700',
  },
  bracketTeamScore: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  bracketTeamScoreWinner: {
    color: Colors.accent,
    fontWeight: '700',
  },
  bracketDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 2,
  },
  bracketMetaRow: {
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 6,
    alignItems: 'center',
  },
  bracketMetaText: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
});
