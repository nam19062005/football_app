import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Image, useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { allTeams, allTournaments, type MatchPlayer } from '../../data/mockData';
import { footballApi } from '../../services/footballApi';

type TabType = 'events' | 'squads';

function TeamLogo({ logo, emoji, size = 48 }: { logo?: string; emoji?: string; size?: number }) {
  if (logo && logo.startsWith('http')) {
    return <Image source={{ uri: logo }} style={{ width: size, height: size, borderRadius: size / 2 }} resizeMode="contain" />;
  }
  return <Text style={{ fontSize: size }}>{emoji || '⚽'}</Text>;
}

function RatingBadge({ rating }: { rating: number }) {
  const bg =
    rating >= 8.5 ? '#10b981' :
    rating >= 7.5 ? '#22c55e' :
    rating >= 6.5 ? '#eab308' : '#ef4444';
  const textColor = rating >= 6.5 && rating < 7.5 ? '#000' : '#fff';
  return (
    <View style={[styles.ratingBadge, { backgroundColor: bg }]}>
      <Text style={[styles.ratingText, { color: textColor }]}>{rating.toFixed(1)}</Text>
    </View>
  );
}

function PlayerRow({ p, side }: { p: any; side: 'home' | 'away' }) {
  const isAway = side === 'away';
  return (
    <View style={[styles.playerRow, isAway && styles.playerRowReverse]}>
      <Text style={styles.playerNum}>{p.number}</Text>
      {p.avatar ? (
        <Image source={{ uri: p.avatar }} style={styles.playerRowAvatar} />
      ) : (
        <Ionicons name="person-circle-outline" size={20} color={Colors.textMuted} style={isAway ? { marginLeft: 6 } : { marginRight: 6 }} />
      )}
      <View style={[styles.playerInfo, isAway && { alignItems: 'flex-end' }]}>
        <View style={[styles.playerNameRow, isAway && { flexDirection: 'row-reverse' }]}>
          <Text style={styles.playerName} numberOfLines={1}>{p.name}</Text>
          {/* Sẽ hiển thị bàn thắng/thẻ phạt thực tế từ events */}
          {!!p.goals && <Text style={styles.eventIcon}>⚽×{p.goals}</Text>}
          {!!p.assists && <Text style={styles.eventIcon}>🅰️×{p.assists}</Text>}
          {p.yellowCard && <Text style={styles.eventIcon}>🟨</Text>}
          {p.redCard && <Text style={styles.eventIcon}>🟥</Text>}
        </View>
        <Text style={styles.playerPos}>{p.position}</Text>
      </View>
      <RatingBadge rating={p.rating} />
    </View>
  );
}

// Mapping vị trí -> hàng chiến thuật (0 = thủ môn, 1 = hậu vệ, 2 = tiền vệ, 3 = tiền đạo)
function positionToRow(pos: string): number {
  const p = (pos || '').toUpperCase();
  if (p === 'GK' || p === 'GOALKEEPER') return 0;
  if (['CB', 'LB', 'RB', 'WB', 'DEFENDER', 'DEF'].some(x => p.includes(x))) return 1;
  if (['CDM', 'CM', 'CAM', 'LM', 'RM', 'MIDFIELDER', 'MID'].some(x => p.includes(x))) return 2;
  if (['ST', 'CF', 'LW', 'RW', 'FORWARD', 'ATT', 'ATTACKER'].some(x => p.includes(x))) return 3;
  return 2; // default midfield
}

// Map tên đội -> màu áo thi đấu (có thể mở rộng)
const TEAM_COLORS: Record<string, string> = {
  'argentina': '#75AADB', 'brazil': '#009C3B', 'france': '#002395',
  'germany': '#E3E3E3', 'spain': '#AA151B', 'england': '#CF081F',
  'portugal': '#006600', 'netherlands': '#FF6600', 'belgium': '#EF3340',
  'colombia': '#FCD116', 'switzerland': '#FF0000', 'mexico': '#006847',
  'usa': '#002868', 'united states': '#002868', 'japan': '#BE0028',
  'morocco': '#006233', 'senegal': '#00853F', 'australia': '#00843D',
  'croatia': '#FF0000', 'uruguay': '#5EB6E4', 'ecuador': '#FFD100',
  'canada': '#FF0000', 'south korea': '#003478', 'ghana': '#006B3F',
  'iran': '#239F40', 'saudi arabia': '#006C35', 'qatar': '#8D1B3D',
  'poland': '#DC143C', 'denmark': '#C60C30', 'serbia': '#C6363C',
  'cameroon': '#007A5E', 'wales': '#C8102E', 'chile': '#D52B1E',
  'norway': '#EF2B2D', 'sweden': '#006AA7', 'austria': '#ED2939',
  'ivory coast': '#F77F00', "côte d'ivoire": '#F77F00',
  'manchester united': '#DA291C', 'manchester city': '#6CABDD',
  'real madrid': '#FEBE10', 'barcelona': '#004D98', 'liverpool': '#C8102E',
  'arsenal': '#EF0107', 'chelsea': '#034694', 'tottenham': '#132257',
  'juventus': '#000000', 'inter milan': '#010E80', 'ac milan': '#FB090B',
  'psg': '#004170', 'paris saint-germain': '#004170',
  'bayern munich': '#DC052D', 'borussia dortmund': '#FDE100',
  'atletico madrid': '#CB3524', 'ajax': '#D2122E',
  'porto': '#003DA5', 'benfica': '#EE1233',
};

function getTeamColor(teamName: string): string {
  if (!teamName) return '#3b82f6';
  const key = teamName.toLowerCase();
  for (const [k, v] of Object.entries(TEAM_COLORS)) {
    if (key.includes(k) || k.includes(key)) return v;
  }
  return '#3b82f6'; // default blue
}

function PitchView({
  homeLineup, awayLineup,
  homeName, awayName,
}: {
  homeLineup: any[]; awayLineup: any[];
  homeName: string; awayName: string;
}) {
  const { width } = useWindowDimensions();
  const pitchW = Math.min(width - 24, 600);
  const pitchH = pitchW * 1.45;
  const homeColor = getTeamColor(homeName);
  const awayColor = getTeamColor(awayName);

  // Tính màu chữ trên chấm (trắng/đen tùy độ sáng nền)
  const dotTextColor = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    return lum > 160 ? '#000' : '#fff';
  };

  // Nhóm cầu thủ theo hàng chiến thuật
  // Đọc thực tế số lượng cầu thủ từng hàng để dựng sơ đồ đúng
  const getPositions = (lineup: any[], isAway: boolean) => {
    const positions: {x: number; y: number; name: string; number: number}[] = [];

    // Nhóm cầu thủ theo hàng chiến thuật
    const gk = lineup.filter(p => positionToRow(p.position) === 0);
    const df = lineup.filter(p => positionToRow(p.position) === 1);
    const mf = lineup.filter(p => positionToRow(p.position) === 2);
    const fw = lineup.filter(p => positionToRow(p.position) === 3);

    // Tính số hàng có cầu thủ để phân bố y đều
    const rows: any[][] = [];
    if (gk.length > 0) rows.push(gk);
    if (df.length > 0) rows.push(df);
    if (mf.length > 0) rows.push(mf);
    if (fw.length > 0) rows.push(fw);

    const totalRows = rows.length;
    // Các mức y trong phần sân (0 = đường môn, 0.5 = giữa sân)
    // Phân bố đều từ 0.04 -> 0.46
    rows.forEach((rowPlayers, rowIdx) => {
      const y = totalRows === 1 ? 0.25 : 0.04 + (rowIdx / (totalRows - 1)) * 0.44;
      rowPlayers.forEach((p, i) => {
        const x = (i + 1) / (rowPlayers.length + 1);
        const absY = isAway ? y : 1 - y;
        positions.push({ x, y: absY, name: p.name?.split(' ').slice(-1)[0] || p.name, number: p.number });
      });
    });

    return positions;
  };

  const homePositions = getPositions(homeLineup, false);
  const awayPositions = getPositions(awayLineup, true);

  const DOT_R = 16;

  return (
    <View style={{ alignItems: 'center', marginBottom: 8 }}>
      <View style={[pitchStyles.pitch, { width: pitchW, height: pitchH }]}>
        {/* Đường kẻ sân */}
        {/* Biên ngoài */}
        <View style={[pitchStyles.line, pitchStyles.outerBorder]} />
        {/* Đường giữa */}
        <View style={[pitchStyles.line, { top: pitchH / 2, left: 0, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.3)' }]} />
        {/* Vòng tròn giữa */}
        <View style={[
          pitchStyles.circle,
          {
            width: pitchW * 0.28, height: pitchW * 0.28,
            borderRadius: pitchW * 0.14,
            top: pitchH / 2 - pitchW * 0.14,
            left: pitchW / 2 - pitchW * 0.14,
          }
        ]} />
        {/* Chấm giữa */}
        <View style={[pitchStyles.centerDot, { top: pitchH / 2 - 3, left: pitchW / 2 - 3 }]} />
        {/* Hộp 16m đội khách (trên) */}
        <View style={[pitchStyles.penaltyBox, { top: 0, left: pitchW * 0.2, width: pitchW * 0.6, height: pitchH * 0.16 }]} />
        {/* Hộp 16m đội nhà (dưới) */}
        <View style={[pitchStyles.penaltyBox, { bottom: 0, left: pitchW * 0.2, width: pitchW * 0.6, height: pitchH * 0.16 }]} />
        {/* Hộp 5m50 đội khách */}
        <View style={[pitchStyles.goalBox, { top: 0, left: pitchW * 0.35, width: pitchW * 0.3, height: pitchH * 0.065 }]} />
        {/* Hộp 5m50 đội nhà */}
        <View style={[pitchStyles.goalBox, { bottom: 0, left: pitchW * 0.35, width: pitchW * 0.3, height: pitchH * 0.065 }]} />

        {/* Cầu thủ đội nhà */}
        {homePositions.map((pos, i) => (
          <View
            key={`home-${i}`}
            style={[
              pitchStyles.playerDot,
              {
                backgroundColor: homeColor,
                width: DOT_R * 2, height: DOT_R * 2, borderRadius: DOT_R,
                left: pos.x * pitchW - DOT_R,
                top: pos.y * pitchH - DOT_R,
              }
            ]}
          >
            <Text style={[pitchStyles.dotNum, { color: dotTextColor(homeColor.length === 7 ? homeColor : '#3b82f6') }]}>
              {pos.number}
            </Text>
          </View>
        ))}
        {homePositions.map((pos, i) => (
          <Text
            key={`home-label-${i}`}
            numberOfLines={1}
            style={[
              pitchStyles.playerLabel,
              {
                left: pos.x * pitchW - 30,
                top: pos.y * pitchH + DOT_R + 1,
                width: 60,
              }
            ]}
          >
            {pos.name}
          </Text>
        ))}

        {/* Cầu thủ đội khách */}
        {awayPositions.map((pos, i) => (
          <View
            key={`away-${i}`}
            style={[
              pitchStyles.playerDot,
              {
                backgroundColor: awayColor,
                width: DOT_R * 2, height: DOT_R * 2, borderRadius: DOT_R,
                left: pos.x * pitchW - DOT_R,
                top: pos.y * pitchH - DOT_R,
              }
            ]}
          >
            <Text style={[pitchStyles.dotNum, { color: dotTextColor(awayColor.length === 7 ? awayColor : '#ef4444') }]}>
              {pos.number}
            </Text>
          </View>
        ))}
        {awayPositions.map((pos, i) => (
          <Text
            key={`away-label-${i}`}
            numberOfLines={1}
            style={[
              pitchStyles.playerLabel,
              {
                left: pos.x * pitchW - 30,
                top: pos.y * pitchH + DOT_R + 1,
                width: 60,
              }
            ]}
          >
            {pos.name}
          </Text>
        ))}

        {/* Nhãn tên đội */}
        <Text style={[pitchStyles.teamLabel, { bottom: 6, left: 8, color: homeColor === '#FFFFFF' || homeColor === '#E3E3E3' ? '#aaa' : homeColor }]}>
          {homeName}
        </Text>
        <Text style={[pitchStyles.teamLabel, { top: 6, right: 8, color: awayColor === '#FFFFFF' || awayColor === '#E3E3E3' ? '#aaa' : awayColor }]}>
          {awayName}
        </Text>
      </View>
    </View>
  );
}

export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [matchData, setMatchData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('squads');

  useEffect(() => {
    let interval: any;

    async function loadMatchDetails(showLoading = true) {
      if (!id) return;
      try {
        if (showLoading) setLoading(true);
        const data = await footballApi.getMatchDetails(id);
        setMatchData(data);
        if (showLoading && data && (data.isLive || data.homeScore !== undefined)) {
          setActiveTab('events');
        }
      } catch (err) {
        console.error('Lỗi tải chi tiết trận đấu:', err);
      } finally {
        if (showLoading) setLoading(false);
      }
    }

    loadMatchDetails(true);

    // Cập nhật diễn biến trận đấu 30s một lần
    interval = setInterval(() => {
      console.log('[Match Detail Live Update] Cập nhật diễn biến trận đấu...');
      loadMatchDetails(false);
    }, 30000);

    return () => clearInterval(interval);
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </SafeAreaView>
    );
  }

  if (!matchData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.notFound}>
          <Text style={{ fontSize: 48 }}>⚽</Text>
          <Text style={styles.notFoundText}>Không tìm thấy trận đấu</Text>
          <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/')}>
            <Text style={styles.backLink}>← Quay lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isLive = matchData.isLive;
  const isCompleted = matchData.homeScore !== undefined && !isLive && matchData.isCompleted !== false; // đã diễn ra hoặc hoàn tất
  const stadium = matchData.stadium;
  const homeTeam = allTeams.find(t => t.id === matchData.homeTeamId);
  const awayTeam = allTeams.find(t => t.id === matchData.awayTeamId);
  const tournament = allTournaments.find(t => t.id === matchData.tournamentId);
  const homeName = matchData.homeTeamName || homeTeam?.name || '?';
  const awayName = matchData.awayTeamName || awayTeam?.name || 'Chưa xác định';

  const formBg = (r: string) =>
    r === 'W' ? Colors.win : r === 'D' ? Colors.draw : Colors.lose;

  const eventIcon = (type: string) =>
    type === 'goal' ? '⚽' : type === 'yellow' ? '🟨' : type === 'red' ? '🟥' : '🔄';

  const tabs: TabType[] = (isCompleted || isLive) ? ['events', 'squads'] : ['squads'];

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Header + Scoreboard (index 0 — cuộn theo) */}
        <View>
          <SafeAreaView style={styles.headerSafe}>
            <View style={styles.header}>
              <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/')} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={22} color={Colors.text} />
              </TouchableOpacity>
              <View style={styles.headerInfo}>
                <Text style={styles.headerTitle} numberOfLines={1}>
                  {homeName} vs {awayName}
                </Text>
                <Text style={styles.headerSub}>
                  {isLive ? 'Trực tiếp' : matchData.date}
                </Text>
              </View>
              <View style={[
                styles.statusBadge,
                { borderColor: isLive ? '#ef4444' : isCompleted ? Colors.textMuted : Colors.accent }
              ]}>
                <Text style={[
                  styles.statusText,
                  { color: isLive ? '#ef4444' : isCompleted ? Colors.textSecondary : Colors.accent }
                ]}>
                  {isLive ? `LIVE ${matchData.minute}'` : isCompleted ? 'KT' : 'SắP'}
                </Text>
              </View>
            </View>
          </SafeAreaView>

          {/* Scoreboard hero */}
          <View style={styles.hero}>
            <View style={styles.matchMetaInfoBox}>
              <View style={styles.metaInfoRow}>
                <Ionicons name="trophy-outline" size={13} color={Colors.accent} />
                <Text style={styles.metaInfoText}>
                  {matchData.tournamentName} • {matchData.stageTranslated || 'Giải đấu'}
                </Text>
              </View>
              <View style={styles.metaInfoRow}>
                <Ionicons name="time-outline" size={13} color={Colors.accent} />
                <Text style={styles.metaInfoText}>
                  {matchData.vnTime} - {matchData.vnDate} (Giờ Việt Nam)
                </Text>
              </View>
              {!!matchData.stadium && (
                <View style={styles.metaInfoRow}>
                  <Ionicons name="location-outline" size={13} color={Colors.accent} />
                  <Text style={styles.metaInfoText}>
                    {matchData.stadium}
                  </Text>
                </View>
              )}
              {matchData.referees && matchData.referees.length > 0 && (
                <View style={styles.metaInfoRow}>
                  <Ionicons name="people-outline" size={13} color={Colors.accent} />
                  <Text style={styles.metaInfoText}>
                    Trọng tài: {matchData.referees.map((r: any) => {
                      const role = r.type === 'REFEREE' ? 'Trọng tài chính' : r.type === 'ASSISTANT_REFEREE_N1' || r.type === 'ASSISTANT_REFEREE_N2' ? 'Trọng tài biên' : 'Trọng tài';
                      return `${r.name} (${role}${r.nationality ? `, ${r.nationality}` : ''})`;
                    }).join(', ')}
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.scoreRow}>
              {/* Home team */}
              <TouchableOpacity
                style={styles.teamBlock}
                onPress={() => router.push(`/teams/${matchData.homeTeamId}`)}
              >
                <TeamLogo logo={matchData.homeTeamLogo} emoji={homeTeam?.logo} size={42} />
                <Text style={styles.teamBigName} numberOfLines={2}>{homeName}</Text>
                {homeTeam && (
                  <View style={styles.miniForm}>
                    {homeTeam.form.map((r, i) => (
                      <View key={i} style={[styles.miniFormDot, { backgroundColor: formBg(r) }]}>
                        <Text style={styles.miniFormText}>{r}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </TouchableOpacity>

              {/* Score */}
              <View style={styles.scoreCenter}>
                {isCompleted || isLive ? (
                  <>
                    <Text style={[styles.scoreText, isLive && { color: '#ef4444' }]}>
                      {matchData.homeScore} – {matchData.awayScore}
                    </Text>
                    {!!matchData.penaltyText && (
                      <Text style={styles.penaltyText}>
                        {matchData.penaltyText}
                      </Text>
                    )}
                    {isLive && (
                      <View style={styles.liveIndicator}>
                        <Text style={styles.liveIndicatorText}>● LIVE {matchData.minute}'</Text>
                      </View>
                    )}
                  </>
                ) : (
                  <Text style={styles.scoreVs}>VS</Text>
                )}
                {isCompleted && matchData.attendance && (
                  <View style={styles.attendanceRow}>
                    <Ionicons name="people-outline" size={12} color={Colors.textSecondary} />
                    <Text style={styles.attendanceText}>{matchData.attendance.toLocaleString()}</Text>
                  </View>
                )}
              </View>

              {/* Away team */}
              <TouchableOpacity
                style={styles.teamBlock}
                onPress={() => router.push(`/teams/${matchData.awayTeamId}`)}
              >
                <TeamLogo logo={matchData.awayTeamLogo} emoji={awayTeam?.logo} size={42} />
                <Text style={styles.teamBigName} numberOfLines={2}>{awayName}</Text>
                {awayTeam && (
                  <View style={styles.miniForm}>
                    {awayTeam.form.map((r, i) => (
                      <View key={i} style={[styles.miniFormDot, { backgroundColor: formBg(r) }]}>
                        <Text style={styles.miniFormText}>{r}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Tab bar (index 1 — sticky khi cuộn xuống) */}
        <View style={styles.tabBar}>
          {tabs.map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'events' ? 'Diễn biến' : 'Đội hình'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab content (index 2+) */}
        <View style={styles.scrollContent}>
          {/* EVENTS TAB */}
          {activeTab === 'events' && (isCompleted || isLive) && (
            matchData.events && matchData.events.length > 0 ? (
              matchData.events.map((evt: any, i: number) => (
                <View key={i} style={styles.eventRow}>
                  <Text style={styles.eventMinute}>{evt.minute}'</Text>
                  <View style={[styles.eventCard, { alignSelf: evt.team === 'home' ? 'flex-start' : 'flex-end', marginLeft: evt.team === 'home' ? 0 : 60, marginRight: evt.team === 'home' ? 60 : 0 }]}>
                    <View style={[styles.eventCardInner, { backgroundColor: evt.team === 'home' ? 'rgba(59,130,246,0.15)' : 'rgba(239,68,68,0.15)' }]}>
                      <Text style={styles.eventIconText}>{eventIcon(evt.type)}</Text>
                      <View>
                        <Text style={styles.eventPlayer}>{evt.player}</Text>
                        {evt.detail && <Text style={styles.eventDetail}>{evt.detail}</Text>}
                      </View>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                <Text style={{ color: Colors.textSecondary }}>Không có sự kiện nào được ghi nhận</Text>
              </View>
            )
          )}

          {/* SQUADS TAB */}
          {activeTab === 'squads' && (
            isCompleted && matchData.homeLineup && matchData.homeLineup.length > 0 ? (
              <>
                {/* Sân cỏ 2D */}
                {matchData.homeLineup?.length > 0 && matchData.awayLineup?.length > 0 && (
                  <PitchView
                    homeLineup={matchData.homeLineup}
                    awayLineup={matchData.awayLineup}
                    homeName={homeName}
                    awayName={awayName}
                  />
                )}

                {/* 2-column lineup list */}
                <View style={styles.lineupTwoCol}>
                  {/* Cột trái: đội nhà */}
                  <View style={styles.lineupCol}>
                    <View style={styles.lineupColHeader}>
                      <TeamLogo logo={matchData.homeTeamLogo} emoji={homeTeam?.logo} size={16} />
                      <Text style={styles.lineupColName} numberOfLines={1}>{homeName}</Text>
                    </View>
                    <Text style={styles.lineupSubLabel}>Xếp đầu</Text>
                    {matchData.homeLineup.map((p: any) => (
                      <View key={p.playerId} style={styles.lineupPlayerRow}>
                        <View style={styles.lineupPlayerInfo}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <Text style={styles.lineupPlayerNumInline}>#{p.number}</Text>
                            <Text style={styles.lineupPlayerName} numberOfLines={1}>{p.name}</Text>
                          </View>
                          <Text style={styles.lineupPlayerPos}>{p.position}</Text>
                        </View>
                        <RatingBadge rating={p.rating} />
                      </View>
                    ))}
                    {matchData.homeSubs?.length > 0 && (
                      <>
                        <Text style={[styles.lineupSubLabel, { marginTop: 8 }]}>Dự bị</Text>
                        {matchData.homeSubs.map((p: any) => (
                          <View key={p.playerId} style={[styles.lineupPlayerRow, styles.lineupPlayerRowSub]}>
                            <View style={styles.lineupPlayerInfo}>
                              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                <Text style={styles.lineupPlayerNumInline}>#{p.number}</Text>
                                <Text style={styles.lineupPlayerName} numberOfLines={1}>{p.name}</Text>
                              </View>
                              <Text style={styles.lineupPlayerPos}>{p.position}</Text>
                            </View>
                            <View style={styles.ratingBadgePlaceholder} />
                          </View>
                        ))}
                      </>
                    )}
                  </View>

                  {/* Divider */}
                  <View style={styles.lineupDivider} />

                  {/* Cột phải: đội khách */}
                  <View style={styles.lineupCol}>
                    <View style={[styles.lineupColHeader, { justifyContent: 'flex-end' }]}>
                      <Text style={[styles.lineupColName, { textAlign: 'right' }]} numberOfLines={1}>{awayName}</Text>
                      <TeamLogo logo={matchData.awayTeamLogo} emoji={awayTeam?.logo} size={16} />
                    </View>
                    <Text style={[styles.lineupSubLabel, { textAlign: 'right' }]}>Xếp đầu</Text>
                    {matchData.awayLineup.map((p: any) => (
                      <View key={p.playerId} style={[styles.lineupPlayerRow, { flexDirection: 'row-reverse' }]}>
                        <View style={[styles.lineupPlayerInfo, { alignItems: 'flex-end' }]}>
                          <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 4 }}>
                            <Text style={styles.lineupPlayerNumInline}>#{p.number}</Text>
                            <Text style={styles.lineupPlayerName} numberOfLines={1}>{p.name}</Text>
                          </View>
                          <Text style={styles.lineupPlayerPos}>{p.position}</Text>
                        </View>
                        <RatingBadge rating={p.rating} />
                      </View>
                    ))}
                    {matchData.awaySubs?.length > 0 && (
                      <>
                        <Text style={[styles.lineupSubLabel, { marginTop: 8, textAlign: 'right' }]}>Dự bị</Text>
                        {matchData.awaySubs.map((p: any) => (
                          <View key={p.playerId} style={[styles.lineupPlayerRow, styles.lineupPlayerRowSub, { flexDirection: 'row-reverse' }]}>
                            <View style={[styles.lineupPlayerInfo, { alignItems: 'flex-end' }]}>
                              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 4 }}>
                                <Text style={styles.lineupPlayerNumInline}>#{p.number}</Text>
                                <Text style={styles.lineupPlayerName} numberOfLines={1}>{p.name}</Text>
                              </View>
                              <Text style={styles.lineupPlayerPos}>{p.position}</Text>
                            </View>
                            <View style={styles.ratingBadgePlaceholder} />
                          </View>
                        ))}
                      </>
                    )}
                  </View>
                </View>
              </>
            ) : (
              <View style={styles.upcomingMsg}>
                <Text style={{ fontSize: 48 }}>⏰</Text>
                <Text style={styles.upcomingMsgText}>Đội hình chưa được công bố</Text>
                <Text style={styles.upcomingMsgSub}>Kiểm tra lại trước giờ đấu</Text>
              </View>
            )
          )}
        </View>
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
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 15, fontWeight: '700', color: Colors.text },
  headerSub: { fontSize: 11, color: Colors.textSecondary },
  statusBadge: { borderWidth: 1.5, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3 },
  statusText: { fontSize: 10, fontWeight: '700' },

  // Hero scoreboard
  hero: {
    backgroundColor: Colors.surface, paddingVertical: 16, paddingHorizontal: 14,
    gap: 12, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  tournamentBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center',
    backgroundColor: Colors.surfaceElevated, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5,
  },
  tournamentEmoji: { fontSize: 14 },
  tournamentName: { fontSize: 12, color: Colors.textSecondary, fontWeight: '600' },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  teamBlock: { flex: 1, alignItems: 'center', gap: 5 },
  teamBigEmoji: { fontSize: 42 },
  teamBigName: { fontSize: 13, fontWeight: '700', color: Colors.text, textAlign: 'center' },
  miniForm: { flexDirection: 'row', gap: 3 },
  miniFormDot: { width: 14, height: 14, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  miniFormText: { fontSize: 7, fontWeight: '700', color: '#fff' },
  scoreCenter: { alignItems: 'center', minWidth: 80, gap: 4 },
  scoreText: { fontSize: 36, fontWeight: '900', color: Colors.text },
  scoreVs: { fontSize: 24, fontWeight: '900', color: Colors.textMuted },
  attendanceRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  attendanceText: { fontSize: 11, color: Colors.textSecondary },
  stadiumRow: { flexDirection: 'row', justifyContent: 'center' },
  stadiumInfo: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stadiumText: { fontSize: 12, color: Colors.textSecondary },

  tabBar: {
    flexDirection: 'row', backgroundColor: Colors.background,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1, alignItems: 'center', paddingVertical: 12,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: Colors.accent },
  tabText: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: Colors.accent, fontWeight: '700' },
  scrollContent: { padding: 14, gap: 6, paddingBottom: 24 },

  // Events
  eventRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 6 },
  eventMinute: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary, width: 30, paddingTop: 8 },
  eventCard: { flex: 1 },
  eventCardInner: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 10, padding: 10 },
  eventIconText: { fontSize: 18 },
  eventPlayer: { fontSize: 13, fontWeight: '600', color: Colors.text },
  eventDetail: { fontSize: 11, color: Colors.textSecondary },

  // Player rows
  playerRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  playerRowReverse: { flexDirection: 'row-reverse' },
  playerRowAvatar: { width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.05)', marginHorizontal: 4 },
  playerNum: { width: 22, fontSize: 11, color: Colors.textSecondary, textAlign: 'center' },
  playerInfo: { flex: 1, gap: 2 },
  playerNameRow: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  playerName: { fontSize: 13, fontWeight: '500', color: Colors.text, flexShrink: 1 },
  eventIcon: { fontSize: 11 },
  playerPos: { fontSize: 11, color: Colors.textSecondary },
  ratingBadge: {
    width: 36, height: 24, borderRadius: 6, alignItems: 'center', justifyContent: 'center',
  },
  ratingText: { fontSize: 11, fontWeight: '700' },
  ratingBadgePlaceholder: { width: 36, height: 24 },

  // Ratings header
  ratingsTeamHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  ratingsTeamEmoji: { fontSize: 20 },
  ratingsTeamName: { flex: 1, fontSize: 14, fontWeight: '700', color: Colors.text },
  avgRating: { fontSize: 12, color: Colors.textSecondary },

  card: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: Colors.border,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.text, marginBottom: 6 },

  // Pitch
  pitch: {
    height: 90, backgroundColor: '#1a4d1a', borderRadius: 12,
    borderWidth: 1, borderColor: '#2d6a2d', alignItems: 'center',
    justifyContent: 'center', marginBottom: 4, position: 'relative',
  },
  pitchLine: {
    position: 'absolute', width: '100%', height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  pitchCircle: {
    width: 40, height: 40, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  pitchHomeLabel: {
    position: 'absolute', bottom: 8, left: 14,
    fontSize: 10, color: Colors.homeTeam, fontWeight: '700',
  },
  pitchAwayLabel: {
    position: 'absolute', top: 8, right: 14,
    fontSize: 10, color: Colors.awayTeam, fontWeight: '700',
  },

  // Form compare
  formCompare: { gap: 12 },
  formCompareTitle: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center' },
  formCompareRow: { flexDirection: 'row', gap: 10 },
  formCompareCard: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: 12, padding: 12, gap: 8,
    borderWidth: 1, borderColor: Colors.border,
  },
  formCompareName: { fontSize: 12, fontWeight: '700', color: Colors.text, textAlign: 'center' },
  formDots: { flexDirection: 'row', gap: 4, justifyContent: 'center' },
  formDot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  formDotText: { fontSize: 9, fontWeight: '700', color: '#fff' },
  recentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  recentOpp: { fontSize: 11, color: Colors.textSecondary, flex: 1 },
  recentResult: { fontSize: 11, fontWeight: '700', color: Colors.text },

  // Upcoming message
  upcomingMsg: { alignItems: 'center', paddingVertical: 48, gap: 8 },
  upcomingMsgText: { fontSize: 15, color: Colors.text, fontWeight: '600' },
  upcomingMsgSub: { fontSize: 13, color: Colors.textSecondary },

  // Not found
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  notFoundText: { fontSize: 16, color: Colors.text, fontWeight: '600' },
  backLink: { fontSize: 14, color: Colors.accent },
  liveIndicator: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 4,
  },
  liveIndicatorText: {
    color: '#ef4444',
    fontSize: 10,
    fontWeight: '700',
  },
  penaltyText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    opacity: 0.8,
  },
  matchMetaInfoBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    width: '100%',
    gap: 8,
  },
  metaInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaInfoText: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '500',
    flex: 1,
    lineHeight: 16,
  },

  // 2-column lineup
  lineupTwoCol: {
    flexDirection: 'row',
    gap: 0,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  lineupCol: {
    flex: 1,
    padding: 10,
    gap: 4,
  },
  lineupColHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: 2,
  },
  lineupColName: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
  },
  lineupSubLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginVertical: 4,
  },
  lineupPlayerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 3,
  },
  lineupPlayerRowSub: {
    opacity: 0.7,
  },
  lineupPlayerNum: {
    width: 18,
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textMuted,
    textAlign: 'center',
  },
  lineupPlayerNumInline: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.textMuted,
  },
  lineupPlayerInfo: {
    flex: 1,
    gap: 1,
  },
  lineupPlayerName: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.text,
  },
  lineupPlayerPos: {
    fontSize: 9,
    color: Colors.textSecondary,
  },
  lineupDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
});

const pitchStyles = StyleSheet.create({
  pitch: {
    backgroundColor: '#2d8a4e',
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  line: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  outerBorder: {
    top: 4, left: 4, right: 4, bottom: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'transparent',
    borderRadius: 6,
  },
  circle: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'transparent',
  },
  centerDot: {
    position: 'absolute',
    width: 6, height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  penaltyBox: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
    backgroundColor: 'transparent',
  },
  goalBox: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: 'transparent',
  },
  playerDot: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.7)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 5,
  },
  dotNum: {
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
  },
  playerLabel: {
    position: 'absolute',
    fontSize: 8.5,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  teamLabel: {
    position: 'absolute',
    fontSize: 10,
    fontWeight: '800',
    opacity: 0.9,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

