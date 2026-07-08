import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Image, Dimensions, ActivityIndicator, Linking, useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { allTournaments, allTeams } from '../../data/mockData';
import { footballApi } from '../../services/footballApi';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

type TabType = 'news' | 'live' | 'upcoming' | 'completed';

function TeamLogo({ logo, emoji, size = 30 }: { logo?: string; emoji?: string; size?: number }) {
  if (logo && logo.startsWith('http')) {
    return <Image source={{ uri: logo }} style={{ width: size, height: size, borderRadius: size / 2 }} resizeMode="contain" />;
  }
  return <Text style={{ fontSize: size }}>{emoji || '⚽'}</Text>;
}

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isLargeScreen = width >= 768;
  const [activeTab, setActiveTab] = useState<TabType>('news');
  const [liveMatches, setLiveMatches] = useState<any[]>([]);
  const [upcomingMatches, setUpcomingMatches] = useState<any[]>([]);
  const [completedMatchesList, setCompletedMatchesList] = useState<any[]>([]);
  const [newsList, setNewsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [goalNotification, setGoalNotification] = useState<any>(null);

  const liveScoreRef = React.useRef<Record<string, { home: number; away: number }>>({});

  const triggerDemoGoal = () => {
    setGoalNotification({
      matchId: 'demo',
      title: '⚽ VÀOOO !!!',
      message: `Manchester United ghi bàn nâng tỷ số lên 1 - 0!`,
      sub: `Manchester United vs Chelsea`,
      time: 'Phút 72',
    });
    setTimeout(() => {
      setGoalNotification(null);
    }, 6000);
  };

  useEffect(() => {
    async function loadMatches() {
      try {
        const data = await footballApi.getTodayMatches();
        
        // Theo dõi sự thay đổi tỉ số đối với các trận đấu đang diễn ra
        data.live.forEach((match: any) => {
          const oldScore = liveScoreRef.current[match.id];
          if (oldScore) {
            if (match.homeScore > oldScore.home || match.awayScore > oldScore.away) {
              const scoringTeam = match.homeScore > oldScore.home ? match.homeTeamName : match.awayTeamName;
              setGoalNotification({
                matchId: match.id,
                title: '⚽ VÀOOO !!!',
                message: `${scoringTeam} vừa ghi bàn nâng tỷ số lên ${match.homeScore} - ${match.awayScore}!`,
                sub: `${match.homeTeamName} vs ${match.awayTeamName}`,
                time: `Phút ${match.minute || '?'}'`,
              });
              setTimeout(() => {
                setGoalNotification(null);
              }, 6000);
            }
          }
          liveScoreRef.current[match.id] = { home: match.homeScore, away: match.awayScore };
        });

        setLiveMatches(data.live);
        setUpcomingMatches(data.upcoming);
        setCompletedMatchesList(data.completed);
      } catch (error) {
        console.error('Lỗi tải dữ liệu trận đấu hôm nay:', error);
      }
    }

    async function loadNews() {
      try {
        const news = await footballApi.getNews();
        setNewsList(news);
      } catch (error) {
        console.error('Lỗi tải tin tức RSS:', error);
      }
    }

    async function initData() {
      setLoading(true);
      try {
        await AsyncStorage.clear();
        console.log('AsyncStorage cleared successfully on start!');
      } catch (e) {
        console.warn('Failed to clear AsyncStorage:', e);
      }
      await Promise.all([loadMatches(), loadNews()]);
      setLoading(false);
    }

    initData();

    // 10 phút gọi lại 1 lần để cập nhật tin tức (600000 ms)
    const interval = setInterval(() => {
      console.log('[Interval Update] Đang tải lại tin tức...');
      loadNews();
    }, 600000);

    // Cứ 30 giây gọi lại 1 lần để check tỉ số trực tiếp nhanh hơn
    const liveInterval = setInterval(() => {
      loadMatches();
    }, 30000);

    return () => {
      clearInterval(interval);
      clearInterval(liveInterval);
    };
  }, []);

  return (
    <View style={styles.container}>
      {/* Goal Notification Popup */}
      {goalNotification && (
        <View style={styles.popupContainer}>
          <TouchableOpacity 
            style={styles.popupCard}
            onPress={() => goalNotification.matchId !== 'demo' && router.push(`/matches/${goalNotification.matchId}`)}
            activeOpacity={0.9}
          >
            <View style={styles.popupHeader}>
              <View style={styles.popupLeft}>
                <Text style={styles.popupTitle}>{goalNotification.title}</Text>
                <View style={styles.goalIndicator} />
              </View>
              <Text style={styles.popupTime}>{goalNotification.time}</Text>
            </View>
            <Text style={styles.popupMsg}>{goalNotification.message}</Text>
            <Text style={styles.popupSub}>{goalNotification.sub}</Text>
            <TouchableOpacity style={styles.popupClose} onPress={() => setGoalNotification(null)}>
              <Ionicons name="close" size={16} color="#fff" />
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      )}

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>⚽ Bóng Đá</Text>
          <Text style={styles.headerSubtitle}>Cập nhật mới nhất</Text>
        </View>
        <TouchableOpacity style={styles.bellBtn} onPress={triggerDemoGoal} activeOpacity={0.7}>
          <Ionicons name="notifications-outline" size={22} color={Colors.text} />
        </TouchableOpacity>
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        {(['news', 'live', 'upcoming', 'completed'] as TabType[]).map((tab) => {
          let iconName: any = 'newspaper-outline';
          let label = '';
          if (tab === 'news') {
            iconName = 'newspaper-outline';
            label = 'Tin tức';
          } else if (tab === 'live') {
            iconName = 'pulse';
            label = 'Trực tiếp';
          } else if (tab === 'upcoming') {
            iconName = 'calendar-outline';
            label = 'Sắp đấu';
          } else if (tab === 'completed') {
            iconName = 'checkmark-circle-outline';
            label = 'Đã đấu';
          }
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Ionicons
                name={iconName}
                size={14}
                color={activeTab === tab ? Colors.accent : Colors.textSecondary}
              />
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]} numberOfLines={1}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {loading ? (
          <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 40 }} />
        ) : (
          <>
            {activeTab === 'news' && (
              /* NEWS TAB */
              newsList.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="newspaper-outline" size={48} color={Colors.textMuted} />
                  <Text style={styles.emptyText}>Không có tin tức bóng đá mới nhất</Text>
                </View>
              ) : (
                <View style={styles.newsGrid}>
                  {newsList.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={[styles.newsCard, { width: isLargeScreen ? (width - 44) / 2 : '100%' }]}
                      onPress={() => item.link && Linking.openURL(item.link)}
                      activeOpacity={0.8}
                    >
                      <View style={styles.newsImageContainer}>
                        <Image
                          source={{ uri: item.image }}
                          style={styles.newsImage}
                          resizeMode="contain"
                        />
                        {item.isHot && (
                          <View style={styles.hotBadge}>
                            <Text style={styles.hotBadgeText}>🔥 HOT</Text>
                          </View>
                        )}
                      </View>
                      <View style={styles.newsContent}>
                        <View style={styles.tournamentBadge}>
                          <Text style={styles.tournamentBadgeText}>{item.tournament}</Text>
                        </View>
                        <Text style={styles.newsTitle}>{item.title}</Text>
                        <Text style={styles.newsDesc}>{item.description}</Text>
                        <View style={styles.timeRow}>
                          <Ionicons name="time-outline" size={12} color={Colors.textSecondary} />
                          <Text style={styles.timeText}>{item.time}</Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )
            )}

            {activeTab === 'live' && (
              /* LIVE TAB */
              liveMatches.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="pulse" size={48} color={Colors.textMuted} />
                  <Text style={styles.emptyText}>Không có trận đấu nào đang trực tiếp</Text>
                </View>
              ) : (
                liveMatches.map((match) => {
                  const homeMock = allTeams.find((t) => t.id === match.homeTeamId);
                  const awayMock = allTeams.find((t) => t.id === match.awayTeamId);
                  return (
                    <TouchableOpacity
                      key={match.id}
                      style={[styles.matchCard, styles.matchCardLive]}
                      onPress={() => router.push(`/matches/${match.id}`)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.matchCardHeader}>
                        <View style={styles.tournamentBadge}>
                          <Text style={styles.tournamentBadgeText}>{match.tournamentName}</Text>
                        </View>
                        <View style={styles.liveIndicatorHome}>
                          <Text style={styles.liveIndicatorHomeText}>● TRỰC TIẾP {match.minute}'</Text>
                        </View>
                      </View>
                      <View style={styles.matchTeams}>
                        <View style={styles.matchTeamSide}>
                          <TeamLogo logo={match.homeTeamLogo} emoji={homeMock?.logo} />
                          <Text style={styles.matchTeamName} numberOfLines={2}>{match.homeTeamName}</Text>
                        </View>
                        <View style={styles.matchScore}>
                          <Text style={styles.matchScoreText}>{match.homeScore} – {match.awayScore}</Text>
                          {!!match.penaltyText && (
                            <Text style={styles.matchPenaltyText}>{match.penaltyText}</Text>
                          )}
                        </View>
                        <View style={styles.matchTeamSide}>
                          <TeamLogo logo={match.awayTeamLogo} emoji={awayMock?.logo} />
                          <Text style={styles.matchTeamName} numberOfLines={2}>{match.awayTeamName}</Text>
                        </View>
                      </View>
                      <View style={styles.matchTime}>
                        <Ionicons name="location-outline" size={13} color={Colors.textSecondary} />
                        <Text style={styles.matchTimeText}>{match.stadium}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })
              )
            )}

            {activeTab === 'upcoming' && (
              /* UPCOMING TAB */
              upcomingMatches.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="calendar-outline" size={48} color={Colors.textMuted} />
                  <Text style={styles.emptyText}>Không có trận đấu nào sắp diễn ra trong 2 ngày tới</Text>
                </View>
              ) : (
                upcomingMatches.map((match) => {
                  const homeMock = allTeams.find((t) => t.id === match.homeTeamId);
                  const awayMock = match.awayTeamId ? allTeams.find((t) => t.id === match.awayTeamId) : null;
                  return (
                    <TouchableOpacity
                      key={match.id}
                      style={styles.matchCard}
                      onPress={() => router.push(`/matches/${match.id}`)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.matchCardHeader}>
                        <View style={styles.tournamentBadge}>
                          <Text style={styles.tournamentBadgeText}>{match.tournamentName}</Text>
                        </View>
                      </View>
                      <View style={styles.matchTeams}>
                        <View style={styles.matchTeamSide}>
                          <TeamLogo logo={match.homeTeamLogo} emoji={homeMock?.logo} />
                          <Text style={styles.matchTeamName} numberOfLines={2}>{match.homeTeamName}</Text>
                        </View>
                        <View style={styles.matchVs}>
                          <Text style={styles.matchVsText}>vs</Text>
                        </View>
                        <View style={styles.matchTeamSide}>
                          <TeamLogo logo={match.awayTeamLogo} emoji={awayMock?.logo} />
                          <Text style={styles.matchTeamName} numberOfLines={2}>{match.awayTeamName}</Text>
                        </View>
                      </View>
                      <View style={styles.matchTime}>
                        <Ionicons name="time-outline" size={13} color={Colors.textSecondary} />
                        <Text style={styles.matchTimeText}>
                          {match.date ? `${match.date} - ${match.time}` : match.time}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })
              )
            )}

            {activeTab === 'completed' && (
              /* COMPLETED TAB */
              completedMatchesList.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="checkmark-circle-outline" size={48} color={Colors.textMuted} />
                  <Text style={styles.emptyText}>Không có trận đấu nào đã kết thúc trong 2 ngày gần nhất</Text>
                </View>
              ) : (
                completedMatchesList.map((match) => {
                  const homeMock = allTeams.find((t) => t.id === match.homeTeamId);
                  const awayMock = allTeams.find((t) => t.id === match.awayTeamId);
                  return (
                    <TouchableOpacity
                      key={match.id}
                      style={styles.matchCard}
                      onPress={() => router.push(`/matches/${match.id}`)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.matchCardHeader}>
                        <View style={styles.tournamentBadge}>
                          <Text style={styles.tournamentBadgeText}>{match.tournamentName}</Text>
                        </View>
                        {match.date && (
                          <View style={styles.dateBadge}>
                            <Text style={styles.dateBadgeText}>{match.date}</Text>
                          </View>
                        )}
                      </View>
                      <View style={styles.matchTeams}>
                        <View style={styles.matchTeamSide}>
                          <TeamLogo logo={match.homeTeamLogo} emoji={homeMock?.logo} />
                          <Text style={styles.matchTeamName} numberOfLines={2}>{match.homeTeamName}</Text>
                        </View>
                        <View style={styles.matchScore}>
                          <Text style={styles.matchScoreText}>{match.homeScore} – {match.awayScore}</Text>
                          {!!match.penaltyText && (
                            <Text style={styles.matchPenaltyText}>{match.penaltyText}</Text>
                          )}
                        </View>
                        <View style={styles.matchTeamSide}>
                          <TeamLogo logo={match.awayTeamLogo} emoji={awayMock?.logo} />
                          <Text style={styles.matchTeamName} numberOfLines={2}>{match.awayTeamName}</Text>
                        </View>
                      </View>
                      <View style={styles.matchTime}>
                        <Ionicons name="checkmark-done" size={13} color={Colors.win} />
                        <Text style={[styles.matchTimeText, { color: Colors.win, fontWeight: '600' }]}>Kết thúc</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })
              )
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 56, paddingBottom: 14,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: Colors.text },
  headerSubtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  bellBtn: { padding: 8, borderRadius: 20, backgroundColor: Colors.surfaceElevated },
  tabBar: {
    flexDirection: 'row', backgroundColor: Colors.background,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 12,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: Colors.accent },
  tabText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: Colors.accent, fontWeight: '700' },
  scrollContent: { padding: 14, gap: 14, paddingBottom: 24 },

  newsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  // News card
  newsCard: {
    backgroundColor: Colors.surface, borderRadius: 14, overflow: 'hidden',
    borderWidth: 1, borderColor: Colors.border,
  },
  newsImageContainer: { height: 180, position: 'relative', backgroundColor: '#000' },
  newsImage: { width: '100%', height: '100%' },
  hotBadge: {
    position: 'absolute', top: 10, left: 10,
    backgroundColor: '#ef4444', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4,
  },
  hotBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  newsContent: { padding: 14, gap: 6 },
  tournamentBadge: {
    alignSelf: 'flex-start', backgroundColor: Colors.surfaceElevated,
    borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, marginBottom: 2,
  },
  tournamentBadgeText: { color: Colors.textSecondary, fontSize: 11, fontWeight: '600' },
  tournamentRow: { marginBottom: 4 },
  newsTitle: { fontSize: 15, fontWeight: '700', color: Colors.text },
  newsDesc: { fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },
  teamLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  teamLink: { fontSize: 12, color: Colors.accent },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timeText: { fontSize: 11, color: Colors.textSecondary },

  // Match card
  matchCard: {
    backgroundColor: Colors.surface, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: Colors.border, gap: 10,
  },
  matchTeams: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  matchTeamSide: { flex: 1, alignItems: 'center', gap: 4 },
  matchTeamEmoji: { fontSize: 30 },
  matchTeamName: { fontSize: 13, fontWeight: '600', color: Colors.text, textAlign: 'center' },
  matchVs: { paddingHorizontal: 8 },
  matchVsText: { fontSize: 14, color: Colors.textMuted, fontWeight: '600' },
  matchTime: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  matchTimeText: { fontSize: 12, color: Colors.textSecondary },
  matchCardLive: {
    borderColor: '#ef4444',
    borderWidth: 1.2,
  },
  matchCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  liveIndicatorHome: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  liveIndicatorHomeText: {
    color: '#ef4444',
    fontSize: 10,
    fontWeight: '700',
  },
  matchScore: {
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchScoreText: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  dateBadge: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  dateBadgeText: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    gap: 12,
  },
  emptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  popupContainer: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    zIndex: 9999,
  },
  popupCard: {
    backgroundColor: '#ef4444',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.44,
    shadowRadius: 10.32,
    elevation: 16,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#fca5a5',
  },
  popupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  popupLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  popupTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 1,
  },
  goalIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fff',
  },
  popupTime: {
    fontSize: 11,
    color: '#fecaca',
    fontWeight: '700',
  },
  popupMsg: {
    fontSize: 14,
    fontWeight: '800',
    color: '#fff',
    lineHeight: 20,
  },
  popupSub: {
    fontSize: 12,
    color: '#fecaca',
    marginTop: 2,
    fontWeight: '500',
  },
  popupClose: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 2,
  },
  matchPenaltyText: {
    fontSize: 9,
    color: Colors.textSecondary,
    opacity: 0.8,
    marginTop: 2,
    textAlign: 'center',
    fontWeight: '600',
  },
});
