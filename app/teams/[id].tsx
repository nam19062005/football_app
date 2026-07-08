import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Image, Modal, Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { allTeams, allTournaments } from '../../data/mockData';
import { footballApi } from '../../services/footballApi';

type TabType = 'info' | 'squad' | 'schedule';

const positionColor: Record<string, string> = {
  GK: '#ca8a04', CB: '#2563eb', LB: '#3b82f6', RB: '#3b82f6',
  CDM: '#16a34a', CM: '#22c55e', CAM: '#059669',
  LW: '#ea580c', RW: '#ea580c', ST: '#dc2626',
};

function TeamLogo({ logo, emoji, size = 28 }: { logo?: string; emoji?: string; size?: number }) {
  if (logo && logo.startsWith('http')) {
    return <Image source={{ uri: logo }} style={{ width: size, height: size, borderRadius: size / 2 }} resizeMode="contain" />;
  }
  return <Text style={{ fontSize: size }}>{emoji || '⚽'}</Text>;
}

export default function TeamDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('info');
  const [teamData, setTeamData] = useState<any>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTeamDetails() {
      if (!id) return;
      try {
        setLoading(true);
        const data = await footballApi.getTeamDetails(id);
        setTeamData(data);
      } catch (err) {
        console.error('Lỗi tải thông tin đội bóng:', err);
      } finally {
        setLoading(false);
      }
    }
    loadTeamDetails();
  }, [id]);

  const formBg = (r: string) => {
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

  if (!teamData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.notFound}>
          <Text style={{ fontSize: 48 }}>⚽</Text>
          <Text style={styles.notFoundText}>Không tìm thấy đội bóng</Text>
          <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/')}>
            <Text style={styles.backLink}>← Quay lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const starters = teamData.squad.slice(0, 11);
  const bench = teamData.squad.slice(11);

  return (
    <View style={styles.container}>
      {/* Header */}
      <SafeAreaView style={styles.headerSafe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/')} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <TeamLogo logo={teamData.logo} emoji="⚽" size={32} />
            <View>
              <Text style={styles.headerTitle}>{teamData.name}</Text>
              <Text style={styles.headerSub}>{teamData.country}</Text>
            </View>
          </View>
        </View>
      </SafeAreaView>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        {(['info', 'squad', 'schedule'] as TabType[]).map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'info' ? 'Thông tin' : tab === 'squad' ? 'Đội hình' : 'Lịch đấu'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {activeTab === 'info' && (
          <>
            {/* Description */}
            <View style={styles.card}>
              <Text style={styles.descText}>{teamData.description}</Text>
            </View>

            {/* Stats grid */}
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>🏟️</Text>
                <Text style={styles.statLabel}>Sân vận động</Text>
                <Text style={styles.statValue} numberOfLines={1}>{teamData.stadium}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>📍</Text>
                <Text style={styles.statLabel}>Thành phố</Text>
                <Text style={styles.statValue} numberOfLines={1}>{teamData.city || 'Chưa rõ'}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>👥</Text>
                <Text style={styles.statLabel}>Sức chứa</Text>
                <Text style={styles.statValue}>
                  {teamData.capacity ? teamData.capacity.toLocaleString() : 'Chưa rõ'}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>📅</Text>
                <Text style={styles.statLabel}>Thành lập</Text>
                <Text style={styles.statValue}>{teamData.founded || 'Chưa rõ'}</Text>
              </View>
            </View>

            {/* Social Networks */}
            {teamData.social && (teamData.social.facebook || teamData.social.twitter || teamData.social.instagram || teamData.social.website) && (
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Mạng xã hội chính thức</Text>
                <View style={styles.socialRow}>
                  {!!teamData.social.facebook && (
                    <TouchableOpacity onPress={() => Linking.openURL(`https://${teamData.social.facebook}`)} style={styles.socialBtn}>
                      <Ionicons name="logo-facebook" size={24} color="#1877F2" />
                      <Text style={styles.socialBtnText}>Facebook</Text>
                    </TouchableOpacity>
                  )}
                  {!!teamData.social.twitter && (
                    <TouchableOpacity onPress={() => Linking.openURL(`https://${teamData.social.twitter}`)} style={styles.socialBtn}>
                      <Ionicons name="logo-twitter" size={24} color="#1DA1F2" />
                      <Text style={styles.socialBtnText}>Twitter</Text>
                    </TouchableOpacity>
                  )}
                  {!!teamData.social.instagram && (
                    <TouchableOpacity onPress={() => Linking.openURL(`https://${teamData.social.instagram}`)} style={styles.socialBtn}>
                      <Ionicons name="logo-instagram" size={24} color="#E1306C" />
                      <Text style={styles.socialBtnText}>Instagram</Text>
                    </TouchableOpacity>
                  )}
                  {!!teamData.social.website && (
                    <TouchableOpacity onPress={() => Linking.openURL(teamData.social.website.startsWith('http') ? teamData.social.website : `https://${teamData.social.website}`)} style={styles.socialBtn}>
                      <Ionicons name="globe-outline" size={24} color={Colors.accent} />
                      <Text style={styles.socialBtnText}>Website</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}

            {/* Form */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Phong độ 5 trận gần nhất</Text>
              <View style={styles.formRow}>
                {teamData.form.map((r: string, i: number) => (
                  <View key={i} style={[styles.formDot, { backgroundColor: formBg(r) }]}>
                    <Text style={styles.formDotText}>{r}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Recent matches */}
            <View>
              <Text style={styles.sectionTitle}>Kết quả gần đây</Text>
              {teamData.recentMatches.length === 0 ? (
                <View style={[styles.card, { alignItems: 'center', paddingVertical: 20 }]}>
                  <Text style={{ color: Colors.textSecondary }}>Không có trận đấu nào gần đây</Text>
                </View>
              ) : (
                teamData.recentMatches.map((m: any, i: number) => {
                  const resultColor = m.outcome === 'W' ? Colors.win : m.outcome === 'D' ? Colors.draw : Colors.lose;
                  return (
                    <TouchableOpacity
                      key={i}
                      style={styles.matchRow}
                      onPress={() => m.completedMatchId && router.push(`/matches/${m.completedMatchId}`)}
                      activeOpacity={m.completedMatchId ? 0.7 : 1}
                    >
                      <View style={[styles.resultDot, { backgroundColor: resultColor }]}>
                        <Text style={styles.resultDotText}>{m.outcome}</Text>
                      </View>
                      <Text style={styles.matchOpponent}>
                        {m.isHome ? 'vs' : '@'} {m.opponent}
                      </Text>
                      <View style={styles.matchResultBadge}>
                        <Text style={[styles.matchResultText, { color: resultColor }]}>{m.result}</Text>
                      </View>
                      <Text style={styles.matchDate}>{m.date}</Text>
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          </>
        )}

        {activeTab === 'squad' && (
          <>
            <Text style={styles.sectionTitle}>Đội hình chính thức</Text>
            {starters.length === 0 ? (
              <View style={[styles.card, { alignItems: 'center', paddingVertical: 20 }]}>
                <Text style={{ color: Colors.textSecondary }}>Không có dữ liệu đội hình</Text>
              </View>
            ) : (
              starters.map((p: any, i: number) => (
                <TouchableOpacity
                  key={p.id || i}
                  style={[styles.playerRow, i % 2 === 0 && styles.playerRowAlt]}
                  onPress={() => setSelectedPlayer(p)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.playerNumber}>#{p.number}</Text>
                  <View style={[styles.posBadge, { backgroundColor: positionColor[p.position] ?? '#666' }]}>
                    <Text style={styles.posBadgeText}>{p.position}</Text>
                  </View>
                  <Text style={styles.playerName} numberOfLines={1}>{p.name}</Text>
                  <Text style={styles.playerNat}>{p.nationality}</Text>
                  {p.avatar ? (
                    <Image source={{ uri: p.avatar }} style={styles.playerMiniAvatar} />
                  ) : (
                    <Ionicons name="person-circle-outline" size={20} color={Colors.textMuted} />
                  )}
                </TouchableOpacity>
              ))
            )}
            {bench.length > 0 && (
              <>
                <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Danh sách dự bị</Text>
                {bench.map((p: any, i: number) => (
                  <TouchableOpacity
                    key={p.id || i}
                    style={[styles.playerRow, i % 2 === 0 && styles.playerRowAlt]}
                    onPress={() => setSelectedPlayer(p)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.playerNumber}>#{p.number}</Text>
                    <View style={[styles.posBadge, { backgroundColor: positionColor[p.position] ?? '#666' }]}>
                      <Text style={styles.posBadgeText}>{p.position}</Text>
                    </View>
                    <Text style={styles.playerName} numberOfLines={1}>{p.name}</Text>
                    <Text style={styles.playerNat}>{p.nationality}</Text>
                    {p.avatar ? (
                      <Image source={{ uri: p.avatar }} style={styles.playerMiniAvatar} />
                    ) : (
                      <Ionicons name="person-circle-outline" size={20} color={Colors.textMuted} />
                    )}
                  </TouchableOpacity>
                ))}
              </>
            )}
          </>
        )}

        {/* Modal Hồ Sơ Cầu Thủ Chi Tiết */}
        {selectedPlayer && (
          <Modal
            animationType="slide"
            transparent={true}
            visible={!!selectedPlayer}
            onRequestClose={() => setSelectedPlayer(null)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={() => setSelectedPlayer(null)}
                >
                  <Ionicons name="close" size={24} color={Colors.text} />
                </TouchableOpacity>

                {/* Avatar cầu thủ cắt nền lớn */}
                <View style={styles.playerHeader}>
                  {selectedPlayer.avatar ? (
                    <View style={styles.avatarContainer}>
                      <Image source={{ uri: selectedPlayer.avatar }} style={styles.playerAvatarLarge} resizeMode="contain" />
                    </View>
                  ) : (
                    <View style={[styles.avatarPlaceholder, { backgroundColor: positionColor[selectedPlayer.position] ?? '#555' }]}>
                      <Text style={styles.avatarPlaceholderText}>{selectedPlayer.name.charAt(0)}</Text>
                    </View>
                  )}
                  <Text style={styles.playerProfileName}>{selectedPlayer.name}</Text>
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 4 }}>
                    <View style={[styles.posBadge, { backgroundColor: positionColor[selectedPlayer.position] ?? '#666', paddingHorizontal: 10, paddingVertical: 3 }]}>
                      <Text style={[styles.posBadgeText, { fontSize: 12 }]}>{selectedPlayer.position}</Text>
                    </View>
                    <Text style={styles.playerProfileNumber}>Số áo: #{selectedPlayer.number}</Text>
                  </View>
                </View>

                {/* Thông tin chi tiết */}
                <ScrollView contentContainerStyle={styles.profileDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Quốc tịch</Text>
                    <Text style={styles.detailVal}>{selectedPlayer.nationality}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Tuổi / Ngày sinh</Text>
                    <Text style={styles.detailVal}>{selectedPlayer.age} tuổi ({selectedPlayer.dateOfBirth || 'Chưa rõ'})</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Nơi sinh</Text>
                    <Text style={styles.detailVal}>{selectedPlayer.birthPlace || 'Chưa rõ'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Chiều cao</Text>
                    <Text style={styles.detailVal}>{selectedPlayer.height || 'Chưa rõ'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Cân nặng</Text>
                    <Text style={styles.detailVal}>{selectedPlayer.weight || 'Chưa rõ'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Tiền lương</Text>
                    <Text style={[styles.detailVal, { color: Colors.win, fontWeight: '700' }]}>{selectedPlayer.wage || 'Bảo mật / Chưa rõ'}</Text>
                  </View>
                </ScrollView>
              </View>
            </View>
          </Modal>
        )}

        {activeTab === 'schedule' && (
          <>
            <Text style={styles.sectionTitle}>Lịch thi đấu sắp tới</Text>
            {teamData.upcomingMatches.length === 0 ? (
              <View style={[styles.card, { alignItems: 'center', paddingVertical: 20 }]}>
                <Text style={{ color: Colors.textSecondary }}>Không có lịch thi đấu sắp tới</Text>
              </View>
            ) : (
              teamData.upcomingMatches.map((m: any, i: number) => (
                <View key={i} style={styles.upcomingCard}>
                  <View style={styles.upcomingVenue}>
                    <View style={[styles.venueBadge, { backgroundColor: m.isHome ? Colors.accentDim : Colors.surfaceElevated }]}>
                      <Text style={[styles.venueBadgeText, { color: m.isHome ? Colors.accent : Colors.textSecondary }]}>
                        {m.isHome ? 'SÂN NHÀ' : 'SÂN KHÁCH'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.upcomingTeams}>
                    <View style={styles.upcomingTeamSide}>
                      <TeamLogo logo={teamData.logo} emoji="⚽" size={26} />
                      <Text style={styles.upcomingTeamName} numberOfLines={1}>{teamData.name}</Text>
                    </View>
                    <View style={styles.upcomingVs}>
                      <Text style={styles.upcomingVsText}>vs</Text>
                    </View>
                    <View style={styles.upcomingTeamSide}>
                      <TeamLogo emoji="⚽" size={26} />
                      <Text style={styles.upcomingTeamName} numberOfLines={1}>{m.opponent}</Text>
                    </View>
                  </View>
                  <View style={styles.upcomingTime}>
                    <Ionicons name="time-outline" size={13} color={Colors.textSecondary} />
                    <Text style={styles.upcomingTimeText}>{m.time}</Text>
                  </View>
                </View>
              ))
            )}
          </>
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
  teamEmoji: { fontSize: 32 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: Colors.text },
  headerSub: { fontSize: 12, color: Colors.textSecondary },
  tabBar: {
    flexDirection: 'row', backgroundColor: Colors.background,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 12,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: Colors.accent },
  tabText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: Colors.accent, fontWeight: '700' },
  scrollContent: { padding: 14, gap: 12, paddingBottom: 24 },
  card: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: Colors.border, gap: 10,
  },
  descText: { fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statItem: {
    flex: 1, minWidth: '45%', backgroundColor: Colors.surface, borderRadius: 12,
    padding: 12, alignItems: 'center', gap: 4,
    borderWidth: 1, borderColor: Colors.border,
  },
  statIcon: { fontSize: 22 },
  statLabel: { fontSize: 11, color: Colors.textSecondary },
  statValue: { fontSize: 13, fontWeight: '700', color: Colors.text, textAlign: 'center' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  formRow: { flexDirection: 'row', gap: 6 },
  formDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  formDotText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  topScorerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topScorerName: { fontSize: 15, fontWeight: '600', color: Colors.text },
  goalBadge: { backgroundColor: Colors.accentDim, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  goalBadgeText: { fontSize: 13, fontWeight: '700', color: Colors.accent },
  matchRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.surface, borderRadius: 10, padding: 12,
    marginBottom: 6, borderWidth: 1, borderColor: Colors.border,
  },
  resultDot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  resultDotText: { fontSize: 10, fontWeight: '700', color: '#fff' },
  matchOpponent: { flex: 1, fontSize: 13, color: Colors.text },
  matchResultBadge: { paddingHorizontal: 8, paddingVertical: 2 },
  matchResultText: { fontSize: 14, fontWeight: '700' },
  matchDate: { fontSize: 11, color: Colors.textSecondary },
  playerRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 10, paddingHorizontal: 12,
    backgroundColor: Colors.surface, borderRadius: 8, marginBottom: 4,
    borderWidth: 1, borderColor: Colors.border,
  },
  playerRowAlt: { backgroundColor: Colors.surfaceElevated },
  playerNumber: { width: 30, fontSize: 12, color: Colors.textSecondary, textAlign: 'center' },
  posBadge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  posBadgeText: { fontSize: 10, fontWeight: '700', color: '#fff' },
  playerName: { flex: 1, fontSize: 13, color: Colors.text, fontWeight: '500' },
  playerNat: { fontSize: 11, color: Colors.textSecondary },
  playerStat: { fontSize: 11, color: Colors.textSecondary },
  upcomingCard: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 14, gap: 10,
    borderWidth: 1, borderColor: Colors.border,
  },
  upcomingVenue: { alignItems: 'flex-start' },
  venueBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  venueBadgeText: { fontSize: 11, fontWeight: '700' },
  upcomingTeams: { flexDirection: 'row', alignItems: 'center' },
  upcomingTeamSide: { flex: 1, alignItems: 'center', gap: 4 },
  upcomingTeamName: { fontSize: 12, fontWeight: '600', color: Colors.text, textAlign: 'center' },
  upcomingVs: { paddingHorizontal: 12 },
  upcomingVsText: { fontSize: 14, color: Colors.textMuted, fontWeight: '600' },
  upcomingTime: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  upcomingTimeText: { fontSize: 12, color: Colors.textSecondary },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  notFoundText: { fontSize: 16, color: Colors.text, fontWeight: '600' },
  backLink: { fontSize: 14, color: Colors.accent },
  socialRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 10, marginTop: 4 },
  socialBtn: { alignItems: 'center', gap: 4, padding: 8, minWidth: 60 },
  socialBtnText: { fontSize: 10, color: Colors.textSecondary, fontWeight: '500' },
  playerMiniAvatar: { width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.05)' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { width: '100%', maxWidth: 340, backgroundColor: Colors.surface, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  modalCloseBtn: { position: 'absolute', top: 12, right: 12, zIndex: 10, padding: 6, borderRadius: 20, backgroundColor: Colors.surfaceElevated },
  playerHeader: { alignItems: 'center', marginVertical: 14 },
  avatarContainer: { width: 140, height: 140, marginBottom: 12, justifyContent: 'center', alignItems: 'center' },
  playerAvatarLarge: { width: 130, height: 130 },
  avatarPlaceholder: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarPlaceholderText: { fontSize: 32, color: '#fff', fontWeight: '700' },
  playerProfileName: { fontSize: 18, fontWeight: '700', color: Colors.text, textAlign: 'center' },
  playerProfileNumber: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
  profileDetails: { marginTop: 10, gap: 10 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.border },
  detailLabel: { fontSize: 13, color: Colors.textSecondary },
  detailVal: { fontSize: 13, color: Colors.text, fontWeight: '600', textAlign: 'right', flex: 1, marginLeft: 10 },
});
