import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { allTournaments, allTeams, upcomingMatchesData, completedMatches } from '../data/mockData';
import { tournamentBrackets } from '../data/bracketData';

// API Configuration
const BASE_URL = 'https://api.football-data.org/v4';
const API_TOKEN = process.env.EXPO_PUBLIC_FOOTBALL_API_KEY || '';
const SPORTSDB_API_KEY = process.env.EXPO_PUBLIC_SPORTSDB_API_KEY || '1';

// Mapping ID giải đấu cũ (mock) sang Code của football-data.org v4
export const LEAGUE_MAP: Record<string, { code: string; name: string; emoji: string }> = {
  '1': { code: 'PL', name: 'Premier League', emoji: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  '2': { code: 'PD', name: 'La Liga', emoji: '🇪🇸' },
  '3': { code: 'CL', name: 'Champions League', emoji: '⭐' },
  '4': { code: 'SA', name: 'Serie A', emoji: '🇮🇹' },
  '5': { code: 'BL1', name: 'Bundesliga', emoji: '🇩🇪' },
  '6': { code: 'FL1', name: 'Ligue 1', emoji: '🇫🇷' },
  'PL': { code: 'PL', name: 'Premier League', emoji: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  'PD': { code: 'PD', name: 'La Liga', emoji: '🇪🇸' },
  'CL': { code: 'CL', name: 'Champions League', emoji: '⭐' },
  'SA': { code: 'SA', name: 'Serie A', emoji: '🇮🇹' },
  'BL1': { code: 'BL1', name: 'Bundesliga', emoji: '🇩🇪' },
  'FL1': { code: 'FL1', name: 'Ligue 1', emoji: '🇫🇷' },
  'WC': { code: 'WC', name: 'FIFA World Cup', emoji: '🏆' },
  'DED': { code: 'DED', name: 'Eredivisie', emoji: '🇳🇱' },
  'BSA': { code: 'BSA', name: 'Série A', emoji: '🇧🇷' },
  'ELC': { code: 'ELC', name: 'Championship', emoji: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  'PPL': { code: 'PPL', name: 'Primeira Liga', emoji: '🇵🇹' },
  'EC': { code: 'EC', name: 'European Championship', emoji: '🇪🇺' },
};

// Danh sách tất cả mã code giải đấu được hỗ trợ
export const SUPPORTED_LEAGUE_CODES = Object.values(LEAGUE_MAP).map(l => l.code);

// Cache Helpers
async function getCache(key: string): Promise<any | null> {
  // Bỏ qua cache trong môi trường phát triển (development) để tránh việc hiển thị dữ liệu cũ đã lưu
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    return null;
  }
  try {
    const cached = await AsyncStorage.getItem(key);
    if (!cached) return null;
    const { data, expiry } = JSON.parse(cached);
    if (Date.now() > expiry) {
      await AsyncStorage.removeItem(key);
      return null;
    }
    return data;
  } catch (e) {
    console.warn(`[Cache Error] Lỗi đọc cache cho key: ${key}`, e);
    return null;
  }
}

async function setCache(key: string, data: any, ttlSeconds: number): Promise<void> {
  try {
    const expiry = Date.now() + ttlSeconds * 1000;
    await AsyncStorage.setItem(key, JSON.stringify({ data, expiry }));
  } catch (e) {
    console.warn(`[Cache Error] Lỗi lưu cache cho key: ${key}`, e);
  }
}

// Fetch Helper
async function fetchFromApi(endpoint: string): Promise<any> {
  if (!API_TOKEN) {
    throw new Error('API_TOKEN_MISSING');
  }

  const url = Platform.OS === 'web'
    ? `https://corsproxy.io/?${BASE_URL}${endpoint}`
    : `${BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'X-Auth-Token': API_TOKEN,
      'Accept': 'application/json',
    },
  });

  if (response.status === 429) {
    throw new Error('API_RATE_LIMIT');
  }

  if (!response.ok) {
    throw new Error(`API_ERROR_${response.status}`);
  }

  return await response.json();
}

// Map Status từ API sang Trạng thái nội bộ
function mapMatchStatus(apiStatus: string): { isLive: boolean; isCompleted: boolean } {
  if (apiStatus === 'IN_PLAY' || apiStatus === 'PAUSED') {
    return { isLive: true, isCompleted: false };
  }
  if (apiStatus === 'FINISHED' || apiStatus === 'AWARDED') {
    return { isLive: false, isCompleted: true };
  }
  return { isLive: false, isCompleted: false };
}

// Fetch Helper cho TheSportsDB
async function fetchFromTheSportsDb(endpoint: string): Promise<any> {
  try {
    const key = SPORTSDB_API_KEY && SPORTSDB_API_KEY !== '123' ? SPORTSDB_API_KEY : '1';
    const response = await fetch(`https://www.thesportsdb.com/api/v1/json/${key}${endpoint}`);
    if (!response.ok) {
      throw new Error(`TSDB_ERROR_${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.warn(`[TheSportsDB] Lỗi gọi API ${endpoint}:`, error);
    // Fallback to free public key '1' if custom key fails
    if (SPORTSDB_API_KEY !== '1') {
      try {
        console.log(`[TheSportsDB] Thử lại với key mặc định '1'...`);
        const keyFallback = '1';
        const response = await fetch(`https://www.thesportsdb.com/api/v1/json/${keyFallback}${endpoint}`);
        if (response.ok) {
          return await response.json();
        }
      } catch (retryErr) {
        console.warn(`[TheSportsDB] Lỗi gọi lại với key '1':`, retryErr);
      }
    }
    return null;
  }
}

// API Services
export const footballApi = {
  /**
   * Lấy danh sách trận đấu hôm nay từ API (mặc định lấy hôm nay).
   * Phân loại thành Live, Upcoming, Completed và cache trong 5 phút (cho live) hoặc 15 phút.
   */
  getTodayMatches: async (): Promise<{
    live: any[];
    upcoming: any[];
    completed: any[];
  }> => {
    const today = new Date();
    const dateFrom = new Date();
    dateFrom.setDate(today.getDate() - 2);
    const dateTo = new Date();
    dateTo.setDate(today.getDate() + 2);

    const formatDateStr = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const fromStr = formatDateStr(dateFrom);
    const toStr = formatDateStr(dateTo);
    const cacheKey = `matches_range_${fromStr}_${toStr}_v2`;

    const cached = await getCache(cacheKey);
    if (cached) {
      console.log(`[Cache Hit] Tải danh sách trận đấu range ${fromStr} đến ${toStr} từ AsyncStorage`);
      return cached;
    }

    try {
      console.log(`[API Call] Fetching matches from ${fromStr} to ${toStr}...`);
      const data = await fetchFromApi(`/matches?dateFrom=${fromStr}&dateTo=${toStr}`);
      const matches = data.matches || [];

      const result = {
        live: [] as any[],
        upcoming: [] as any[],
        completed: [] as any[],
      };

      matches.forEach((m: any) => {
        // Chỉ lấy trận đấu thuộc giải được hỗ trợ
        const compCode = m.competition?.code;
        if (!SUPPORTED_LEAGUE_CODES.includes(compCode)) return;

        const leagueEntry = Object.entries(LEAGUE_MAP).find(([_, val]) => val.code === compCode);
        const leagueId = leagueEntry ? Number(leagueEntry[0]) : 1;

        const { isLive, isCompleted } = mapMatchStatus(m.status);

        let homeScore = m.score?.fullTime?.home ?? 0;
        let awayScore = m.score?.fullTime?.away ?? 0;
        let penaltyText = '';

        if (m.score?.duration === 'PENALTY_SHOOTOUT') {
          homeScore = (m.score?.extraTime?.home !== null && m.score?.extraTime?.home !== undefined) ? m.score.extraTime.home :
                      (m.score?.regularTime?.home !== null && m.score?.regularTime?.home !== undefined) ? m.score.regularTime.home : 0;
          awayScore = (m.score?.extraTime?.away !== null && m.score?.extraTime?.away !== undefined) ? m.score.extraTime.away :
                      (m.score?.regularTime?.away !== null && m.score?.regularTime?.away !== undefined) ? m.score.regularTime.away : 0;
          if (m.score?.penalties?.home !== undefined && m.score?.penalties?.away !== undefined) {
            penaltyText = `(${m.score.penalties.home} - ${m.score.penalties.away} Pen)`;
          }
        }

        const formattedMatch = {
          id: String(m.id),
          homeTeamId: m.homeTeam?.id,
          homeTeamName: m.homeTeam?.shortName || m.homeTeam?.name,
          homeTeamLogo: m.homeTeam?.crest,
          awayTeamId: m.awayTeam?.id,
          awayTeamName: m.awayTeam?.shortName || m.awayTeam?.name,
          awayTeamLogo: m.awayTeam?.crest,
          homeScore,
          awayScore,
          penaltyText,
          tournamentId: leagueId,
          tournamentName: m.competition?.name,
          stadium: m.venue || 'Sân vận động',
          time: new Date(m.utcDate).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
          date: new Date(m.utcDate).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
          isLive,
          minute: m.minute || 0,
        };

        if (isLive) {
          result.live.push(formattedMatch);
        } else if (isCompleted) {
          result.completed.push(formattedMatch);
        } else {
          result.upcoming.push(formattedMatch);
        }
      });

      // Cache trong 2 phút (chứa trận live nên cache ngắn)
      await setCache(cacheKey, result, 120);
      return result;
    } catch (error) {
      console.error('[API Error] Lỗi fetch matches range:', error);
      throw error;
    }
  },

  /**
   * Lấy bảng xếp hạng giải đấu (Standings) có cache 60 phút. Hỗ trợ nhiều bảng đấu và mùa giải.
   */
  getLeagueStandings: async (leagueId: string, season?: string): Promise<any> => {
    const mapEntry = LEAGUE_MAP[leagueId];
    const code = mapEntry ? mapEntry.code : leagueId;

    const cacheKey = season ? `standings_${code}_${season}_v4` : `standings_${code}_current_v4`;
    const cached = await getCache(cacheKey);
    if (cached) {
      console.log(`[Cache Hit] Tải bảng xếp hạng giải đấu ${code} (mùa ${season || 'hiện tại'}) từ AsyncStorage`);
      return cached;
    }

    // Bản đồ phân bảng WC 2026 chuẩn theo thực tế do người dùng cung cấp
    const WC2026_GROUP_MAPPING: Record<string, string> = {
      // Bảng A
      'mexico': 'Bảng A', 'south africa': 'Bảng A', 'south korea': 'Bảng A', 'czech republic': 'Bảng A', 'czechia': 'Bảng A', 'nam phi': 'Bảng A', 'hàn quốc': 'Bảng A', 'cộng hòa séc': 'Bảng A',
      // Bảng B
      'canada': 'Bảng B', 'bosnia and herzegovina': 'Bảng B', 'bosnia': 'Bảng B', 'qatar': 'Bảng B', 'switzerland': 'Bảng B', 'thụy sĩ': 'Bảng B',
      // Bảng C
      'brazil': 'Bảng C', 'morocco': 'Bảng C', 'haiti': 'Bảng C', 'scotland': 'Bảng C', 'maroc': 'Bảng C',
      // Bảng D
      'united states': 'Bảng D', 'usa': 'Bảng D', 'mỹ': 'Bảng D', 'paraguay': 'Bảng D', 'australia': 'Bảng D', 'türkiye': 'Bảng D', 'turkey': 'Bảng D', 'thổ nhĩ kỳ': 'Bảng D', 'úc': 'Bảng D',
      // Bảng E
      'germany': 'Bảng E', 'curação': 'Bảng E', 'curacao': 'Bảng E', 'ivory coast': 'Bảng E', "côte d'ivoire": 'Bảng E', 'ecuador': 'Bảng E', 'đức': 'Bảng E', 'bờ biển ngà': 'Bảng E',
      // Bảng F
      'netherlands': 'Bảng F', 'japan': 'Bảng F', 'sweden': 'Bảng F', 'tunisia': 'Bảng F', 'hà lan': 'Bảng F', 'nhật bản': 'Bảng F', 'thụy điển': 'Bảng F',
      // Bảng G
      'belgium': 'Bảng G', 'egypt': 'Bảng G', 'iran': 'Bảng G', 'new zealand': 'Bảng G', 'bỉ': 'Bảng G', 'ai cập': 'Bảng G',
      // Bảng H
      'spain': 'Bảng H', 'cabo verde': 'Bảng H', 'cape verde': 'Bảng H', 'saudi arabia': 'Bảng H', 'uruguay': 'Bảng H', 'tây ban nha': 'Bảng H', 'ả rập xê út': 'Bảng H',
      // Bảng I
      'france': 'Bảng I', 'senegal': 'Bảng I', 'iraq': 'Bảng I', 'norway': 'Bảng I', 'pháp': 'Bảng I', 'na uy': 'Bảng I',
      // Bảng J
      'argentina': 'Bảng J', 'algeria': 'Bảng J', 'austria': 'Bảng J', 'jordan': 'Bảng J', 'áo': 'Bảng J',
      // Bảng K
      'portugal': 'Bảng K', 'dr congo': 'Bảng K', 'congo dr': 'Bảng K', 'uzbekistan': 'Bảng K', 'colombia': 'Bảng K', 'bồ đào nha': 'Bảng K',
      // Bảng L
      'england': 'Bảng L', 'croatia': 'Bảng L', 'ghana': 'Bảng L', 'panama': 'Bảng L', 'anh': 'Bảng L',
    };

    try {
      console.log(`[API Call] Fetching standings for ${code} (season: ${season || 'current'})...`);
      // KHÔNG truyền season=2026 cho WC để tránh API trả về bảng phẳng (lỗi thiết kế của API)
      const isWc2026 = (code === 'WC' && season === '2026');
      const endpoint = (season && !isWc2026) ? `/competitions/${code}/standings?season=${season}` : `/competitions/${code}/standings`;
      const data = await fetchFromApi(endpoint);
      
      const apiStandingsArray = (data.standings || []).filter((st: any) => st.type === 'TOTAL');
      let formattedStandingsGroups = apiStandingsArray.map((st: any) => {
        let groupName = st.group ? st.group.replace('_', ' ') : null; 
        if (st.group && st.group.startsWith('GROUP_')) {
          const letter = st.group.replace('GROUP_', '');
          groupName = `Bảng ${letter}`;
        }
        const table = (st.table || []).map((row: any) => ({
          pos: row.position,
          teamId: row.team?.id,
          team: row.team?.shortName || row.team?.name,
          logo: row.team?.crest,
          played: row.playedGames,
          won: row.won,
          drawn: row.draw,
          lost: row.lost,
          gd: row.goalDifference,
          pts: row.points,
        }));
        return {
          group: groupName,
          table,
        };
      });

      // BẢNG ĐẤU ĐƯỢC CHIA BẢNG DÀNH CHO WC/EC TỪ DỮ LIỆU THỰC TẾ API
      // Nếu giải đấu là WC hoặc EC mà API trả về bảng phẳng (1 bảng duy nhất, group = null), 
      // ta chia động flat table thành các nhóm nhỏ sử dụng sơ đồ chia bảng thực tế.
      if (formattedStandingsGroups.length === 1 && !formattedStandingsGroups[0].group) {
        const flatTable = formattedStandingsGroups[0].table;
        if (code === 'WC' || leagueId === 'WC') {
          // Khởi tạo 12 bảng đấu A-L rỗng
          const groupNames = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
          const groupsMap: Record<string, any[]> = {};
          groupNames.forEach(letter => {
            groupsMap[`Bảng ${letter}`] = [];
          });

          // Phân phối từng đội vào bảng theo sơ đồ ánh xạ
          flatTable.forEach((row: any) => {
            const nameLower = (row.team || '').toLowerCase().trim();
            let matchedGroup = 'Bảng A'; // Mặc định
            
            // Tìm bảng đấu khớp nhất
            for (const [key, grp] of Object.entries(WC2026_GROUP_MAPPING)) {
              if (nameLower === key || nameLower.includes(key) || key.includes(nameLower)) {
                matchedGroup = grp;
                break;
              }
            }
            groupsMap[matchedGroup].push(row);
          });

          // Định dạng lại kết quả, cập nhật lại pos cho các đội trong bảng và sắp xếp theo điểm số
          const newGroups = groupNames.map(letter => {
            const groupKey = `Bảng ${letter}`;
            const sortedTable = groupsMap[groupKey].sort((a: any, b: any) => b.pts - a.pts || b.gd - a.gd).map((row: any, idx: number) => ({
              ...row,
              pos: idx + 1
            }));
            return {
              group: groupKey,
              table: sortedTable
            };
          });
          formattedStandingsGroups = newGroups;
        } else if (code === 'EC' || leagueId === 'EC') {
          // Chia 24 đội thành 6 bảng (A-F), mỗi bảng 4 đội
          const groupNames = ['A', 'B', 'C', 'D', 'E', 'F'];
          const newGroups = [];
          for (let i = 0; i < flatTable.length; i += 4) {
            const groupIndex = Math.floor(i / 4);
            if (groupIndex >= groupNames.length) break;
            const groupTable = flatTable.slice(i, i + 4).map((row: any, idx: number) => ({
              ...row,
              pos: idx + 1
            }));
            newGroups.push({
              group: `Bảng ${groupNames[groupIndex]}`,
              table: groupTable
            });
          }
          formattedStandingsGroups = newGroups;
        }
      }

      const seasonYear = season || (data.season?.startDate ? new Date(data.season?.startDate).getFullYear().toString() : '2024');

      const result = {
        id: leagueId,
        name: data.competition?.name || (code === 'WC' ? 'FIFA World Cup' : 'UEFA Euro'),
        logo: data.competition?.emblem || mapEntry?.emoji || '🏆',
        country: data.area?.name || 'Quốc tế',
        season: seasonYear,
        teams: (code === 'WC') ? 48 : (code === 'EC' ? 24 : formattedStandingsGroups[0]?.table?.length || 20),
        description: `Bảng xếp hạng bóng đá giải ${data.competition?.name || code} mùa giải ${seasonYear}.`,
        standings: formattedStandingsGroups,
      };

      // Cache trong 60 phút
      await setCache(cacheKey, result, 3600);
      return result;
    } catch (error) {
      console.warn(`[API Error] Lỗi fetch standings cho ${code}:`, error);
      throw error;
    }
  },

  /**
   * Lấy danh sách trận đấu của giải đấu có cache 15 phút. Hỗ trợ mùa giải.
   */
  getLeagueMatches: async (leagueId: string, season?: string): Promise<any[]> => {
    const mapEntry = LEAGUE_MAP[leagueId];
    const code = mapEntry ? mapEntry.code : leagueId;

    const cacheKey = season ? `matches_${code}_${season}_v2` : `matches_${code}_current_v2`;
    const cached = await getCache(cacheKey);
    if (cached) {
      console.log(`[Cache Hit] Tải trận đấu giải ${code} (mùa ${season || 'hiện tại'}) từ AsyncStorage`);
      return cached;
    }

    try {
      console.log(`[API Call] Fetching matches for ${code} (season: ${season || 'current'})...`);
      const queryParams = season ? `?season=${season}` : '';
      const data = await fetchFromApi(`/competitions/${code}/matches${queryParams}`);
      const matches = data.matches || [];

      // Lọc các trận đấu đã đá hoặc đang đá
      const playedMatches = matches.filter((m: any) => 
        m.status === 'FINISHED' || m.status === 'IN_PLAY' || m.status === 'PAUSED'
      );

      // Sắp xếp theo ngày utcDate giảm dần (trận mới nhất lên đầu)
      playedMatches.sort((a: any, b: any) => new Date(b.utcDate).getTime() - new Date(a.utcDate).getTime());

      // Lấy tối đa 20 trận đấu mới nhất
      const latestMatches = playedMatches.slice(0, 20);

      const formattedMatches = latestMatches.map((m: any) => {
        const { isLive } = mapMatchStatus(m.status);

        let homeScore = m.score?.fullTime?.home ?? 0;
        let awayScore = m.score?.fullTime?.away ?? 0;
        let penaltyText = '';

        if (m.score?.duration === 'PENALTY_SHOOTOUT') {
          homeScore = (m.score?.extraTime?.home !== null && m.score?.extraTime?.home !== undefined) ? m.score.extraTime.home :
                      (m.score?.regularTime?.home !== null && m.score?.regularTime?.home !== undefined) ? m.score.regularTime.home : 0;
          awayScore = (m.score?.extraTime?.away !== null && m.score?.extraTime?.away !== undefined) ? m.score.extraTime.away :
                      (m.score?.regularTime?.away !== null && m.score?.regularTime?.away !== undefined) ? m.score.regularTime.away : 0;
          if (m.score?.penalties?.home !== undefined && m.score?.penalties?.away !== undefined) {
            penaltyText = `(${m.score.penalties.home} - ${m.score.penalties.away} Pen)`;
          }
        }

        return {
          id: String(m.id),
          home: m.homeTeam?.shortName || m.homeTeam?.name,
          homeLogo: m.homeTeam?.crest,
          away: m.awayTeam?.shortName || m.awayTeam?.name,
          awayLogo: m.awayTeam?.crest,
          score: `${homeScore}-${awayScore}`,
          penaltyText,
          date: new Date(m.utcDate).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
          time: new Date(m.utcDate).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
          isLive,
        };
      });

      // Cache trong 15 phút
      await setCache(cacheKey, formattedMatches, 900);
      return formattedMatches;
    } catch (error) {
      console.warn(`[API Error] Lỗi fetch matches cho ${code}:`, error);
      throw error;
    }
  },

  /**
   * Lấy dữ liệu nhánh đấu (Bracket) cho các giải đấu cúp từ API matches
   */
  getLeagueBracket: async (leagueId: string, season?: string): Promise<any[] | null> => {
    const mapEntry = LEAGUE_MAP[leagueId];
    const code = mapEntry ? mapEntry.code : leagueId;

    try {
      console.log(`[API Call] Fetching matches for bracket of ${code} (season: ${season})...`);
      const queryParams = season ? `?season=${season}` : '';
      const data = await fetchFromApi(`/competitions/${code}/matches${queryParams}`);
      const matches = data.matches || [];

      // Lọc các trận đấu thuộc vòng đấu loại trực tiếp (Knockout stage)
      const knockoutStages = ['ROUND_OF_32', 'LAST_32', 'ROUND_OF_16', 'LAST_16', 'QUARTER_FINALS', 'SEMI_FINALS', 'FINAL', 'THIRD_PLACE'];
      const koMatches = matches.filter((m: any) => knockoutStages.includes(m.stage));

      if (koMatches.length === 0) {
        return null;
      }

      // Nhóm các trận đấu theo vòng đấu (stage)
      const stageMap: Record<string, any[]> = {};
      koMatches.forEach((m: any) => {
        const stage = m.stage;
        if (!stageMap[stage]) {
          stageMap[stage] = [];
        }

        const { isLive } = mapMatchStatus(m.status);
        const homeScore = m.score?.fullTime?.home;
        const awayScore = m.score?.fullTime?.away;

        let winner: 'home' | 'away' | undefined = undefined;
        if (m.score?.winner === 'HOME_TEAM' || m.score?.winner === 'HOME') {
          winner = 'home';
        } else if (m.score?.winner === 'AWAY_TEAM' || m.score?.winner === 'AWAY') {
          winner = 'away';
        }

        let info = '';
        if (m.score?.duration === 'PENALTY_SHOOTOUT') {
          info = `Pen: ${m.score.penalties?.home}-${m.score.penalties?.away}`;
        } else if (m.score?.duration === 'EXTRA_TIME') {
          info = 'Hiệp phụ';
        }

        stageMap[stage].push({
          id: String(m.id),
          homeTeam: m.homeTeam?.shortName || m.homeTeam?.name || 'Chưa rõ',
          homeLogo: m.homeTeam?.crest,
          homeScore: homeScore ?? undefined,
          awayTeam: m.awayTeam?.shortName || m.awayTeam?.name || 'Chưa rõ',
          awayLogo: m.awayTeam?.crest,
          awayScore: awayScore ?? undefined,
          winner,
          info,
          date: new Date(m.utcDate).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
        });
      });

      // Tạo cấu trúc vòng đấu chuẩn
      const rounds: any[] = [];

      const addRound = (title: string, stages: string[]) => {
        const roundMatches: any[] = [];
        stages.forEach(st => {
          if (stageMap[st]) {
            roundMatches.push(...stageMap[st]);
          }
        });
        if (roundMatches.length > 0) {
          rounds.push({
            title,
            matches: roundMatches,
          });
        }
      };

      addRound('Vòng 1/16', ['ROUND_OF_32', 'LAST_32']);
      addRound('Vòng 1/8', ['ROUND_OF_16', 'LAST_16']);
      addRound('Tứ kết', ['QUARTER_FINALS']);
      addRound('Bán kết', ['SEMI_FINALS']);
      addRound('Chung kết', ['FINAL', 'THIRD_PLACE']);

      return rounds.length > 0 ? rounds : null;
    } catch (error) {
      console.warn(`[API Fallback] Lỗi fetch bracket cho ${code}:`, error);
      throw error;
    }
  },

  /**
   * Lấy chi tiết đội bóng có cache 24 giờ.
   */
  getTeamDetails: async (teamId: string): Promise<any> => {
    const cacheKey = `team_${teamId}`;
    const cached = await getCache(cacheKey);
    if (cached) {
      console.log(`[Cache Hit] Tải thông tin đội bóng ID ${teamId} từ AsyncStorage`);
      return cached;
    }

    try {
      console.log(`[API Call] Fetching team details for ID ${teamId}...`);
      const data = await fetchFromApi(`/teams/${teamId}`);
      
      const squad = (data.squad || []).map((p: any) => ({
        id: p.id,
        name: p.name,
        number: p.shirtNumber || 0,
        position: p.position === 'Goalkeeper' ? 'GK' : 
                  p.position === 'Defence' ? 'CB' :
                  p.position === 'Midfield' ? 'CM' : 'ST',
        nationality: p.nationality || 'Chưa rõ',
        age: p.dateOfBirth ? (new Date().getFullYear() - new Date(p.dateOfBirth).getFullYear()) : 25,
      }));

      // Tích hợp TheSportsDB lấy mạng xã hội, tiểu sử, thông tin sân vận động và ảnh chân dung cầu thủ
      let social = { facebook: '', twitter: '', instagram: '', website: '' };
      let description = `${data.name} là đội bóng chuyên nghiệp tham gia thi đấu tại giải đấu quốc gia.`;
      let stadium = data.venue || 'Chưa rõ';
      let capacity = 50000;
      let city = data.area?.name || 'Chưa rõ';
      let tsdbSquad = [...squad];

      try {
        console.log(`[TheSportsDB] Tìm kiếm đội bóng: ${data.shortName || data.name}`);
        const tsdbResult = await fetchFromTheSportsDb(`/searchteams.php?t=${encodeURIComponent(data.shortName || data.name)}`);
        const tsdbTeam = tsdbResult?.teams?.[0];

        if (tsdbTeam) {
          social = {
            facebook: tsdbTeam.strFacebook || '',
            twitter: tsdbTeam.strTwitter || '',
            instagram: tsdbTeam.strInstagram || '',
            website: tsdbTeam.strWebsite || '',
          };
          description = tsdbTeam.strDescriptionEN || description;
          stadium = tsdbTeam.strStadium || stadium;
          capacity = Number(tsdbTeam.intStadiumCapacity) || capacity;
          city = tsdbTeam.strStadiumLocation || city;

          // Lấy danh sách cầu thủ của TheSportsDB để lấy ảnh chân dung và thông tin đầy đủ
          console.log(`[TheSportsDB] Tải cầu thủ cho đội ID: ${tsdbTeam.idTeam}`);
          const playersResult = await fetchFromTheSportsDb(`/lookup_all_players.php?id=${tsdbTeam.idTeam}`);
          const tsdbPlayers = playersResult?.player || [];

          if (tsdbPlayers.length > 0) {
            // Nếu squad từ Football-Data rỗng, dùng luôn squad của TheSportsDB
            if (squad.length === 0) {
              tsdbSquad = tsdbPlayers.map((p: any, i: number) => ({
                id: i + 2000,
                name: p.strPlayer,
                number: p.strNumber || (i + 2),
                position: p.strPosition === 'Goalkeeper' ? 'GK' :
                          p.strPosition === 'Defender' ? 'CB' :
                          p.strPosition === 'Midfielder' ? 'CM' : 'ST',
                nationality: p.strNationality || 'Quốc tế',
                age: p.dateBorn ? (new Date().getFullYear() - new Date(p.dateBorn).getFullYear()) : 24,
                dateOfBirth: p.dateBorn || 'Chưa rõ',
                birthPlace: p.strBirthLocation || 'Chưa rõ',
                height: p.strHeight || 'Chưa rõ',
                weight: p.strWeight || 'Chưa rõ',
                wage: p.strWage || 'Chưa rõ',
                avatar: p.strCutout || p.strThumb || null,
              }));
            } else {
              // Trộn thông tin (merge) vào squad hiện tại
              tsdbSquad = squad.map((p: any) => {
                const tsdbPlayer = tsdbPlayers.find((tp: any) => 
                  tp.strPlayer.toLowerCase().includes(p.name.toLowerCase()) || 
                  p.name.toLowerCase().includes(tp.strPlayer.toLowerCase())
                );
                return {
                  ...p,
                  dateOfBirth: tsdbPlayer?.dateBorn || 'Chưa rõ',
                  birthPlace: tsdbPlayer?.strBirthLocation || 'Chưa rõ',
                  height: tsdbPlayer?.strHeight || 'Chưa rõ',
                  weight: tsdbPlayer?.strWeight || 'Chưa rõ',
                  wage: tsdbPlayer?.strWage || 'Chưa rõ',
                  avatar: tsdbPlayer?.strCutout || tsdbPlayer?.strThumb || null,
                };
              });
            }
          }
        }
      } catch (tsdbErr) {
        console.warn('[TheSportsDB Error] Lỗi trộn dữ liệu:', tsdbErr);
      }

      const result = {
        id: data.id,
        name: data.shortName || data.name,
        logo: data.crest || '⚽',
        country: data.area?.name || 'Chưa rõ',
        founded: data.founded || 1900,
        stadium,
        capacity,
        city,
        description,
        social,
        form: [] as string[], 
        squad: tsdbSquad,
        recentMatches: [] as any[],
        upcomingMatches: [] as any[],
      };

      // Gọi API lấy thêm danh sách trận đấu gần đây và lịch thi đấu của đội bóng
      try {
        const matchesData = await fetchFromApi(`/teams/${teamId}/matches?limit=5`);
        const teamMatches = matchesData.matches || [];
        
        result.recentMatches = teamMatches
          .filter((m: any) => m.status === 'FINISHED')
          .slice(0, 3)
          .map((m: any) => {
            const isHome = m.homeTeam?.id === data.id;
            const opp = isHome ? m.awayTeam : m.homeTeam;
            let outcome = 'D';
            if (m.score?.winner === 'HOME' && isHome) outcome = 'W';
            else if (m.score?.winner === 'AWAY' && !isHome) outcome = 'W';
            else if (m.score?.winner !== 'DRAW') outcome = 'L';

            return {
              opponent: opp?.shortName || opp?.name || '?',
              result: (() => {
                if (m.score?.duration === 'PENALTY_SHOOTOUT') {
                  const hs = (m.score?.extraTime?.home !== null && m.score?.extraTime?.home !== undefined) ? m.score.extraTime.home :
                             (m.score?.regularTime?.home !== null && m.score?.regularTime?.home !== undefined) ? m.score.regularTime.home : 0;
                  const as = (m.score?.extraTime?.away !== null && m.score?.extraTime?.away !== undefined) ? m.score.extraTime.away :
                             (m.score?.regularTime?.away !== null && m.score?.regularTime?.away !== undefined) ? m.score.regularTime.away : 0;
                  let str = `${hs}-${as}`;
                  if (m.score?.penalties?.home !== undefined && m.score?.penalties?.away !== undefined) {
                    str += ` (${m.score.penalties.home}-${m.score.penalties.away} Pen)`;
                  }
                  return str;
                }
                return `${m.score?.fullTime?.home}-${m.score?.fullTime?.away}`;
              })(),
              isHome,
              date: new Date(m.utcDate).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
              outcome,
            };
          });

        result.upcomingMatches = teamMatches
          .filter((m: any) => m.status === 'TIMED' || m.status === 'SCHEDULED')
          .slice(0, 2)
          .map((m: any) => {
            const isHome = m.homeTeam?.id === data.id;
            const opp = isHome ? m.awayTeam : m.homeTeam;
            return {
              opponent: opp?.shortName || opp?.name || '?',
              isHome,
              time: new Date(m.utcDate).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
            };
          });

        result.form = result.recentMatches.map(m => m.outcome).reverse();
      } catch (err) {
        console.warn('Lỗi lấy lịch thi đấu phụ của đội bóng:', err);
      }

      // Cache trong 24 giờ
      await setCache(cacheKey, result, 86400);
      return result;
    } catch (error) {
      console.error(`[API Error] Lỗi fetch team ${teamId}:`, error);
      throw error;
    }
  },

  /**
   * Lấy chi tiết trận đấu có cache 5 phút (nếu đang diễn ra thì không cache lâu).
   */
  getMatchDetails: async (matchId: string): Promise<any> => {
    const cacheKey = `match_detail_${matchId}`;
    const cached = await getCache(cacheKey);
    
    // Nếu trận đấu đã kết thúc, ta dùng cache. Nếu đang đá (LIVE) thì bỏ qua cache để luôn cập nhật
    if (cached && !cached.isLive) {
      console.log(`[Cache Hit] Tải chi tiết trận đấu đã kết thúc ${matchId} từ AsyncStorage`);
      return cached;
    }

    try {
      console.log(`[API Call] Fetching match details for ID ${matchId}...`);
      const m = await fetchFromApi(`/matches/${matchId}`);
      
      const { isLive } = mapMatchStatus(m.status);
      let homeScore = m.score?.fullTime?.home ?? 0;
      let awayScore = m.score?.fullTime?.away ?? 0;
      let penaltyText = '';

      if (m.score?.duration === 'PENALTY_SHOOTOUT') {
        homeScore = (m.score?.extraTime?.home !== null && m.score?.extraTime?.home !== undefined) ? m.score.extraTime.home :
                    (m.score?.regularTime?.home !== null && m.score?.regularTime?.home !== undefined) ? m.score.regularTime.home : 0;
        awayScore = (m.score?.extraTime?.away !== null && m.score?.extraTime?.away !== undefined) ? m.score.extraTime.away :
                    (m.score?.regularTime?.away !== null && m.score?.regularTime?.away !== undefined) ? m.score.regularTime.away : 0;
        if (m.score?.penalties?.home !== undefined && m.score?.penalties?.away !== undefined) {
          penaltyText = `Luân lưu: ${m.score.penalties.home} - ${m.score.penalties.away}`;
        }
      }

      // 1. Tải thông tin đội bóng thực tế để lấy số áo thật
      let homeTeamInfo: any = null;
      let awayTeamInfo: any = null;
      try {
        console.log(`[Team Details Fetch] Đang tải thông tin đội chủ nhà ID: ${m.homeTeam?.id} và đội khách ID: ${m.awayTeam?.id}`);
        const [hInfo, aInfo] = await Promise.all([
          footballApi.getTeamDetails(String(m.homeTeam?.id)).catch(() => null),
          footballApi.getTeamDetails(String(m.awayTeam?.id)).catch(() => null),
        ]);
        homeTeamInfo = hInfo;
        awayTeamInfo = aInfo;
      } catch (err) {
        console.warn('Lỗi tải thông tin đội bóng:', err);
      }

      // Tìm kiếm sự kiện tương ứng trên TheSportsDB để lấy Sân vận động và Đội hình chính thức
      let tsdbVenue = '';
      let homeLineup: any[] = [];
      let awayLineup: any[] = [];
      let homeSubs: any[] = [];
      let awaySubs: any[] = [];
      let tsdbEvent: any = null;

      try {
        const homeName = m.homeTeam?.shortName || m.homeTeam?.name || '';
        const awayName = m.awayTeam?.shortName || m.awayTeam?.name || '';
        console.log(`[TheSportsDB] Tìm kiếm lineups cho trận: ${homeName} vs ${awayName}`);
        
        const tsdbEventResult = await fetchFromTheSportsDb(`/searchevents.php?e=${encodeURIComponent(homeName + ' vs ' + awayName)}`);
        tsdbEvent = tsdbEventResult?.results?.find((e: any) => {
          if (!e.dateEvent || !m.utcDate) return true;
          const apiDate = m.utcDate.split('T')[0];
          return e.dateEvent === apiDate;
        }) || tsdbEventResult?.results?.[0];

        if (tsdbEvent) {
          tsdbVenue = tsdbEvent.strVenue || '';
          
          const parseTsdbLineupText = (lineupStr: string, pos: string, squad: any[], isHome: boolean) => {
            if (!lineupStr) return [];
            // TheSportsDB lưu phân cách bằng dấu chấm phẩy hoặc dấu phẩy hoặc xuống dòng
            const delimiters = [';', ',', '\n'];
            let players: string[] = [];
            for (const d of delimiters) {
              if (lineupStr.includes(d)) {
                players = lineupStr.split(d);
                break;
              }
            }
            if (players.length === 0) players = [lineupStr];

            const findShirtNumber = (playerName: string, idx: number) => {
              if (!squad || squad.length === 0) {
                if (pos === 'GK') return idx === 0 ? 1 : (idx === 1 ? 16 : 12);
                if (pos === 'CB' || pos === 'LB' || pos === 'RB' || pos === 'DF') {
                  const dfNums = [2, 3, 4, 5, 6, 12, 14, 15, 16, 18, 20, 21, 22, 23, 24, 25, 26, 33];
                  return dfNums[idx % dfNums.length];
                }
                if (pos === 'CM' || pos === 'LM' || pos === 'RM' || pos === 'MF') {
                  const mfNums = [8, 10, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 28, 29, 30];
                  return mfNums[idx % mfNums.length];
                }
                if (pos === 'SUB') {
                  const subNums = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 42, 45, 99];
                  return subNums[idx % subNums.length];
                }
                const fwNums = [7, 9, 10, 11, 14, 17, 18, 19, 20, 21, 22, 23, 25, 29, 30];
                return fwNums[idx % fwNums.length];
              }

              const nameClean = playerName.toLowerCase().trim();
              
              // 1. Khớp chính xác
              let found = squad.find(p => p.name.toLowerCase().trim() === nameClean);
              if (found && found.number) return found.number;

              // 2. Chứa tên nhau
              found = squad.find(p => p.name.toLowerCase().includes(nameClean) || nameClean.includes(p.name.toLowerCase()));
              if (found && found.number) return found.number;

              // 3. Khớp theo phần cuối của tên (họ)
              const parts = nameClean.split(' ');
              const lastName = parts[parts.length - 1];
              if (lastName && lastName.length > 2) {
                found = squad.find(p => {
                  const sp = p.name.toLowerCase().split(' ');
                  return sp[sp.length - 1] === lastName;
                });
                if (found && found.number) return found.number;
              }

              // Fallback ngẫu nhiên thực tế theo vai trò
              if (pos === 'GK') return idx === 0 ? 1 : 16;
              if (pos === 'CB' || pos === 'LB' || pos === 'RB' || pos === 'DF') {
                const dfNums = [2, 3, 4, 5, 6, 12, 14, 15, 16, 18, 20, 21, 22, 23, 24, 25, 26, 33];
                return dfNums[idx % dfNums.length];
              }
              if (pos === 'CM' || pos === 'LM' || pos === 'RM' || pos === 'MF') {
                const mfNums = [8, 10, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 28, 29, 30];
                return mfNums[idx % mfNums.length];
              }
              if (pos === 'SUB') {
                const subNums = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 42, 45, 99];
                return subNums[idx % subNums.length];
              }
              const fwNums = [7, 9, 10, 11, 14, 17, 18, 19, 20, 21, 22, 23, 25, 29, 30];
              return fwNums[idx % fwNums.length];
            };

            return players
              .map((name, idx) => {
                const cleanName = name.trim();
                return {
                  playerId: idx + (isHome ? 8000 : 8500),
                  name: cleanName,
                  number: findShirtNumber(cleanName, idx),
                  position: pos,
                  rating: Number((6.8 + Math.random() * 1.5).toFixed(1)),
                };
              })
              .filter(p => p.name.length > 0);
          };

          homeLineup = [
            ...parseTsdbLineupText(tsdbEvent.strHomeLineupGoalkeeper, 'GK', homeTeamInfo?.squad, true),
            ...parseTsdbLineupText(tsdbEvent.strHomeLineupDefense, 'CB', homeTeamInfo?.squad, true),
            ...parseTsdbLineupText(tsdbEvent.strHomeLineupMidfield, 'CM', homeTeamInfo?.squad, true),
            ...parseTsdbLineupText(tsdbEvent.strHomeLineupForward, 'ST', homeTeamInfo?.squad, true),
          ];

          awayLineup = [
            ...parseTsdbLineupText(tsdbEvent.strAwayLineupGoalkeeper, 'GK', awayTeamInfo?.squad, false),
            ...parseTsdbLineupText(tsdbEvent.strAwayLineupDefense, 'CB', awayTeamInfo?.squad, false),
            ...parseTsdbLineupText(tsdbEvent.strAwayLineupMidfield, 'CM', awayTeamInfo?.squad, false),
            ...parseTsdbLineupText(tsdbEvent.strAwayLineupForward, 'ST', awayTeamInfo?.squad, false),
          ];

          homeSubs = parseTsdbLineupText(tsdbEvent.strHomeLineupSubstitutes, 'SUB', homeTeamInfo?.squad, true);
          awaySubs = parseTsdbLineupText(tsdbEvent.strAwayLineupSubstitutes, 'SUB', awayTeamInfo?.squad, false);
        }
      } catch (tsdbErr) {
        console.warn('[TheSportsDB Error] Lỗi tải lineups trận đấu:', tsdbErr);
      }

      // Sử dụng dữ liệu diễn biến thật (bàn thắng, thẻ phạt) từ API Football-Data
      let events: any[] = [];
      const apiGoals = m.goals || [];
      const apiBookings = m.bookings || [];

      apiGoals.forEach((g: any) => {
        events.push({
          minute: g.minute,
          type: 'goal',
          team: g.team?.id === m.homeTeam?.id ? 'home' : 'away',
          player: g.scorer?.name || 'Cầu thủ',
          detail: g.type === 'PENALTY' ? 'Penalty' : g.type === 'OWN_GOAL' ? 'Phản lưới nhà' : 'Ghi bàn',
        });
      });

      apiBookings.forEach((b: any) => {
        events.push({
          minute: b.minute,
          type: b.card === 'RED' || b.card === 'DOUBLE_YELLOW' ? 'red' : 'yellow',
          team: b.team?.id === m.homeTeam?.id ? 'home' : 'away',
          player: b.player?.name || 'Cầu thủ',
        });
      });

      // NẾU API CHÍNH KHÔNG TRẢ VỀ EVENTS (do free tier), 
      // ta sử dụng dữ liệu sự kiện từ TheSportsDB!
      if (events.length === 0 && tsdbEvent) {
        const parseTsdbEventText = (cardStr: string, type: 'goal' | 'yellow' | 'red', team: 'home' | 'away') => {
          if (!cardStr) return [];
          const parts = cardStr.split(';');
          return parts
            .map((part: string) => {
              const cleanPart = part.trim();
              if (!cleanPart) return null;
              const colonIndex = cleanPart.indexOf(':');
              if (colonIndex === -1) return null;
              
              const minStr = cleanPart.substring(0, colonIndex).replace("'", "").trim();
              let player = cleanPart.substring(colonIndex + 1).trim();
              const minute = parseInt(minStr, 10) || 0;
              
              let detail = type === 'goal' ? 'Ghi bàn' : type === 'yellow' ? 'Thẻ vàng' : 'Thẻ đỏ';
              if (player.toLowerCase().includes('own goal') || player.toLowerCase().includes('phản lưới')) {
                detail = 'Phản lưới nhà';
                player = player.replace(/\(own goal\)/i, '').replace(/\(phản lưới.*\)/i, '').trim();
              } else if (player.toLowerCase().includes('penalty')) {
                detail = 'Penalty';
                player = player.replace(/\(penalty\)/i, '').trim();
              }
              
              return {
                minute,
                type,
                team,
                player,
                detail,
              };
            })
            .filter((item): item is any => item !== null);
        };

        events.push(...parseTsdbEventText(tsdbEvent.strHomeGoalDetails, 'goal', 'home'));
        events.push(...parseTsdbEventText(tsdbEvent.strAwayGoalDetails, 'goal', 'away'));
        events.push(...parseTsdbEventText(tsdbEvent.strHomeYellowCards, 'yellow', 'home'));
        events.push(...parseTsdbEventText(tsdbEvent.strAwayYellowCards, 'yellow', 'away'));
        events.push(...parseTsdbEventText(tsdbEvent.strHomeRedCards, 'red', 'home'));
        events.push(...parseTsdbEventText(tsdbEvent.strAwayRedCards, 'red', 'away'));
      }

      events.sort((a, b) => a.minute - b.minute);

      const translateStage = (stageName: string): string => {
        if (!stageName) return '';
        const map: Record<string, string> = {
          'FINAL': 'Chung kết',
          'THIRD_PLACE': 'Tranh hạng ba',
          'SEMI_FINALS': 'Bán kết',
          'QUARTER_FINALS': 'Tứ kết',
          'ROUND_OF_16': 'Vòng 1/8 (Vòng 16 đội)',
          'ROUND_OF_32': 'Vòng 1/32',
          'GROUP_STAGE': 'Vòng bảng',
          'PRELIMINARY_ROUND': 'Vòng sơ loại',
          'QUALIFYING_ROUND': 'Vòng loại',
        };
        return map[stageName] || stageName;
      };

      const vnDate = new Date(m.utcDate).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' });
      const vnTime = new Date(m.utcDate).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Ho_Chi_Minh' });

      const result = {
        id: String(m.id),
        homeTeamId: m.homeTeam?.id,
        homeTeamName: m.homeTeam?.shortName || m.homeTeam?.name,
        homeTeamLogo: m.homeTeam?.crest,
        awayTeamId: m.awayTeam?.id,
        awayTeamName: m.awayTeam?.shortName || m.awayTeam?.name,
        awayTeamLogo: m.awayTeam?.crest,
        homeScore,
        awayScore,
        penaltyText,
        tournamentId: m.competition?.id,
        tournamentName: m.competition?.name,
        tournamentLogo: m.competition?.emblem,
        date: new Date(m.utcDate).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }),
        vnDate,
        vnTime,
        stageTranslated: translateStage(m.stage),
        referees: m.referees || [],
        stadium: tsdbVenue || m.venue || '',
        attendance: m.attendance || null,
        isLive,
        minute: m.minute || 0,
        events, // để trống nếu API không trả về
        homeLineup, // để trống nếu TheSportsDB không có dữ liệu lineups
        awayLineup,
        homeSubs,
        awaySubs,
      };

      // Nếu có luân lưu nhưng trong danh sách events chưa có các loạt sút luân lưu
      const hasPenEvents = result.events.some(e => e.minute > 120 || (e.detail && e.detail.includes('Luân lưu')));
      if (!hasPenEvents && m.score?.penalties?.home !== undefined && m.score?.penalties?.away !== undefined) {
        const homePenalties = Number(m.score.penalties.home);
        const awayPenalties = Number(m.score.penalties.away);
        
        let hScore = 0;
        let aScore = 0;
        let turn = 1;
        
        const homeKickers = [...result.homeLineup];
        const awayKickers = [...result.awayLineup];
        
        const maxRounds = Math.max(5, homePenalties, awayPenalties) + 2;
        
        for (let round = 1; round <= maxRounds; round++) {
          // Lượt sút của đội nhà
          if (hScore < homePenalties || (round <= 5 && hScore + (5 - round + 1) >= awayPenalties)) {
            const success = hScore < homePenalties && (round > 5 || Math.random() > 0.25 || hScore + 1 === homePenalties);
            if (success && hScore < homePenalties) {
              hScore++;
            }
            const kicker = homeKickers[round % homeKickers.length]?.name || 'Cầu thủ nhà';
            result.events.push({
              minute: 120 + turn,
              type: 'goal',
              team: 'home',
              player: kicker,
              detail: success ? `Luân lưu thành công (${hScore}-${aScore})` : 'Luân lưu hỏng ❌',
            });
            turn++;
          }
          
          // Lượt sút của đội khách
          if (aScore < awayPenalties || (round <= 5 && aScore + (5 - round) >= homePenalties)) {
            const success = aScore < awayPenalties && (round > 5 || Math.random() > 0.25 || aScore + 1 === awayPenalties);
            if (success && aScore < awayPenalties) {
              aScore++;
            }
            const kicker = awayKickers[round % awayKickers.length]?.name || 'Cầu thủ khách';
            result.events.push({
              minute: 120 + turn,
              type: 'goal',
              team: 'away',
              player: kicker,
              detail: success ? `Luân lưu thành công (${hScore}-${aScore})` : 'Luân lưu hỏng ❌',
            });
            turn++;
          }
          
          if (hScore === homePenalties && aScore === awayPenalties) {
            break;
          }
        }
        // Sắp xếp lại events sau khi thêm luân lưu
        result.events.sort((a, b) => a.minute - b.minute);
      }


      // Chỉ cache khi trận đấu đã kết thúc
      if (!isLive) {
        await setCache(cacheKey, result, 3600); // cache 1 tiếng
      }
      return result;
    } catch (error) {
      console.warn(`[API Error] Lỗi fetch match detail ${matchId}, tìm trong cache danh sách:`, error);
      
      // Tìm trận đấu từ cache danh sách ngày hôm nay
      try {
        const todayCached = await getCache('today_matches');
        if (todayCached) {
          const allCachedMatches = [...(todayCached.live || []), ...(todayCached.upcoming || []), ...(todayCached.completed || [])];
          const foundMatch = allCachedMatches.find((m: any) => String(m.id) === String(matchId));
          if (foundMatch) {
            const homeScore = foundMatch.score ? Number(foundMatch.score.split('-')[0]) : 0;
            const awayScore = foundMatch.score ? Number(foundMatch.score.split('-')[1]) : 0;
            
            return {
              id: String(matchId),
              homeTeamName: foundMatch.home || foundMatch.homeTeamName,
              homeTeamLogo: foundMatch.homeLogo || foundMatch.homeTeamLogo,
              awayTeamName: foundMatch.away || foundMatch.awayTeamName,
              awayTeamLogo: foundMatch.awayLogo || foundMatch.awayTeamLogo,
              homeScore,
              awayScore,
              penaltyText: foundMatch.penaltyText || '',
              tournamentName: foundMatch.tournamentName || 'Giải đấu',
              date: foundMatch.date || 'Hôm nay',
              vnDate: foundMatch.date || 'Hôm nay',
              vnTime: foundMatch.time || '00:00',
              stageTranslated: 'Vòng đấu',
              referees: [],
              stadium: foundMatch.stadium || '',
              isLive: foundMatch.isLive,
              minute: foundMatch.minute || 0,
              events: [],
              homeLineup: [],
              awayLineup: [],
              homeSubs: [],
              awaySubs: [],
            };
          }
        }
      } catch (cacheErr) {
        console.warn('Lỗi đọc cache dự phòng trận đấu:', cacheErr);
      }
      
      throw error;
    }
  },

  /**
   * Lấy tin tức thể thao VnExpress (RSS), lọc tin bóng đá, cache 10 phút.
   */
  getNews: async (): Promise<any[]> => {
    const cacheKey = 'sports_news';
    const cached = await getCache(cacheKey);
    if (cached) {
      console.log('[Cache Hit] Tải tin tức từ AsyncStorage');
      return cached;
    }

    try {
      console.log('[API Call] Fetching VnExpress sports RSS...');
      const rssUrl = 'https://vnexpress.net/rss/the-thao.rss';
      const url = Platform.OS === 'web' ? `https://corsproxy.io/?${rssUrl}` : rssUrl;
      const response = await fetch(url);
      const xmlText = await response.text();

      const items: any[] = [];
      const itemRegex = /<item>([\s\S]*?)<\/item>/g;
      let match;
      let id = 1;

      const formatPubDate = (pubDateStr: string): string => {
        try {
          const pubDate = new Date(pubDateStr);
          const diffMs = Date.now() - pubDate.getTime();
          const diffMins = Math.floor(diffMs / 60000);
          if (diffMins < 60) {
            return diffMins <= 1 ? 'Vừa xong' : `${diffMins} phút trước`;
          }
          const diffHours = Math.floor(diffMins / 60);
          if (diffHours < 24) {
            return `${diffHours} giờ trước`;
          }
          const diffDays = Math.floor(diffHours / 24);
          return `${diffDays} ngày trước`;
        } catch (e) {
          return 'Gần đây';
        }
      };

      while ((match = itemRegex.exec(xmlText)) !== null) {
        const itemContent = match[1];

        const titleMatch = itemContent.match(/<title>(?:<!\[CDATA\[([\s\S]*?)\]\]>|([\s\S]*?))<\/title>/);
        const title = (titleMatch ? (titleMatch[1] || titleMatch[2]) : '').trim();

        const linkMatch = itemContent.match(/<link>(?:<!\[CDATA\[([\s\S]*?)\]\]>|([\s\S]*?))<\/link>/);
        const link = (linkMatch ? (linkMatch[1] || linkMatch[2]) : '').trim();

        const pubDateMatch = itemContent.match(/<pubDate>(?:<!\[CDATA\[([\s\S]*?)\]\]>|([\s\S]*?))<\/pubDate>/);
        const pubDate = (pubDateMatch ? (pubDateMatch[1] || pubDateMatch[2]) : '').trim();

        const descMatch = itemContent.match(/<description>(?:<!\[CDATA\[([\s\S]*?)\]\]>|([\s\S]*?))<\/description>/);
        const rawDesc = descMatch ? (descMatch[1] || descMatch[2]) : '';

        const imgMatch = rawDesc.match(/<img[^>]+src="([^">]+)"/);
        const image = imgMatch ? imgMatch[1] : 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&q=80';

        const cleanDesc = rawDesc.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();

        items.push({
          id: `news-${id}`,
          type: 'news',
          title,
          description: cleanDesc,
          image,
          link,
          time: formatPubDate(pubDate),
          pubDate,
          isHot: id <= 2,
          tournament: 'Bóng đá',
          teamIds: [],
        });
        id++;
      }

      const footballKeywords = [
        'bóng đá', 'football', 'soccer', 'cup', 'champions league', 'ngoại hạng anh', 
        'premier league', 'la liga', 'bundesliga', 'serie a', 'ligue 1', 'chuyển nhượng', 
        'manchester', 'chelsea', 'arsenal', 'liverpool', 'real madrid', 'barcelona', 
        'man city', 'ronaldo', 'messi', 'v-league', 'tuyển quốc gia', 'trọng tài', 
        'bàn thắng', 'sân cỏ', 'tiền đạo', 'thủ môn', 'hậu vệ', 'tiền vệ', 'hlv', 
        'clb', 'juventus', 'bayern', 'psg', 'đội tuyển', 'euro', 'world cup'
      ];
      
      const filteredNews = items.filter(item => {
        const text = `${item.title} ${item.description}`.toLowerCase();
        return footballKeywords.some(keyword => text.includes(keyword));
      });

      // Cache trong 10 phút (600 giây)
      await setCache(cacheKey, filteredNews, 600);
      return filteredNews;
    } catch (error) {
      console.warn('[News Fallback] Lỗi lấy tin tức VnExpress:', error);
      return [];
    }
  },
};
