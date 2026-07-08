export type Position = "GK" | "CB" | "LB" | "RB" | "CDM" | "CM" | "CAM" | "LW" | "RW" | "ST";

export interface Player {
  id: number;
  name: string;
  number: number;
  position: Position;
  nationality: string;
  age: number;
  goals: number;
  assists: number;
}

export interface MatchPlayer {
  playerId: number;
  name: string;
  number: number;
  position: Position;
  rating: number;
  goals?: number;
  assists?: number;
  yellowCard?: boolean;
  redCard?: boolean;
  subOn?: number;
  subOff?: number;
}

export interface CompletedMatch {
  id: string;
  homeTeamId: number;
  awayTeamId: number;
  homeScore: number;
  awayScore: number;
  tournamentId: number;
  date: string;
  stadium: string;
  attendance: number;
  homeLineup: MatchPlayer[];
  awayLineup: MatchPlayer[];
  homeSubs: MatchPlayer[];
  awaySubs: MatchPlayer[];
  events: { minute: number; type: "goal" | "yellow" | "red" | "sub"; team: "home" | "away"; player: string; detail?: string }[];
  isLive?: boolean;
  minute?: number;
}

export const upcomingMatchesData = [
  { id: 1, homeTeamId: 7, awayTeamId: 1, tournamentId: 1, time: "Hôm nay, 21:00", stadium: "Emirates Stadium" },
  { id: 2, homeTeamId: 6, awayTeamId: null, tournamentId: 6, time: "Mai, 02:00", stadium: "Parc des Princes", awayTeamName: "Monaco" },
  { id: 3, homeTeamId: 8, awayTeamId: null, tournamentId: 4, time: "25/06, 01:45", stadium: "San Siro", awayTeamName: "Inter Milan" },
];

export const allTournaments = [
  {
    id: 1, name: "Premier League", country: "Anh", teams: 20, season: "2024/25", logo: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    description: "Giải bóng đá hàng đầu nước Anh, được coi là giải đấu câu lạc bộ hấp dẫn nhất thế giới.",
    standings: [
      { pos: 1, team: "Liverpool", played: 36, won: 26, drawn: 6, lost: 4, gd: 48, pts: 84 },
      { pos: 2, team: "Arsenal", played: 36, won: 24, drawn: 7, lost: 5, gd: 41, pts: 79 },
      { pos: 3, team: "Chelsea", played: 36, won: 21, drawn: 8, lost: 7, gd: 30, pts: 71 },
      { pos: 4, team: "Man City", played: 36, won: 20, drawn: 8, lost: 8, gd: 28, pts: 68 },
      { pos: 5, team: "Man Utd", played: 36, won: 16, drawn: 5, lost: 15, gd: -3, pts: 53 },
    ],
    recentMatches: [
      { home: "Liverpool", away: "Arsenal", score: "2-1", date: "20/06", completedMatchId: "pl-001" },
      { home: "Chelsea", away: "Man City", score: "1-1", date: "19/06", completedMatchId: null },
      { home: "Man Utd", away: "Tottenham", score: "3-2", date: "18/06", completedMatchId: "pl-002" },
    ],
  },
  {
    id: 2, name: "La Liga", country: "Tây Ban Nha", teams: 20, season: "2024/25", logo: "🇪🇸",
    description: "Giải bóng đá vô địch quốc gia Tây Ban Nha, nơi sinh ra những huyền thoại bóng đá thế giới.",
    standings: [
      { pos: 1, team: "Real Madrid", played: 36, won: 26, drawn: 5, lost: 5, gd: 52, pts: 83 },
      { pos: 2, team: "Barcelona", played: 36, won: 24, drawn: 6, lost: 6, gd: 44, pts: 78 },
      { pos: 3, team: "Atletico Madrid", played: 36, won: 22, drawn: 7, lost: 7, gd: 35, pts: 73 },
      { pos: 4, team: "Sevilla", played: 36, won: 16, drawn: 8, lost: 12, gd: 10, pts: 56 },
      { pos: 5, team: "Real Betis", played: 36, won: 14, drawn: 9, lost: 13, gd: 4, pts: 51 },
    ],
    recentMatches: [
      { home: "Real Madrid", away: "Barcelona", score: "3-1", date: "21/06", completedMatchId: "ll-001" },
      { home: "Atletico Madrid", away: "Sevilla", score: "2-0", date: "19/06", completedMatchId: null },
      { home: "Real Betis", away: "Valencia", score: "1-1", date: "18/06", completedMatchId: null },
    ],
  },
  {
    id: 3, name: "Champions League", country: "Châu Âu", teams: 32, season: "2024/25", logo: "⭐",
    description: "Giải đấu câu lạc bộ danh giá nhất châu Âu, quy tụ những đội bóng hàng đầu từ các quốc gia.",
    standings: [
      { pos: 1, team: "Real Madrid", played: 8, won: 6, drawn: 1, lost: 1, gd: 16, pts: 19 },
      { pos: 2, team: "Man City", played: 8, won: 5, drawn: 2, lost: 1, gd: 12, pts: 17 },
      { pos: 3, team: "Arsenal", played: 8, won: 5, drawn: 1, lost: 2, gd: 9, pts: 16 },
      { pos: 4, team: "Bayern Munich", played: 8, won: 5, drawn: 1, lost: 2, gd: 8, pts: 16 },
      { pos: 5, team: "Barcelona", played: 8, won: 4, drawn: 2, lost: 2, gd: 7, pts: 14 },
    ],
    recentMatches: [
      { home: "Real Madrid", away: "Bayern Munich", score: "4-1", date: "18/06", completedMatchId: "cl-001" },
      { home: "Arsenal", away: "PSG", score: "2-0", date: "17/06", completedMatchId: null },
      { home: "Man City", away: "Inter Milan", score: "1-0", date: "16/06", completedMatchId: null },
    ],
  },
  {
    id: 4, name: "Serie A", country: "Ý", teams: 20, season: "2024/25", logo: "🇮🇹",
    description: "Giải bóng đá vô địch quốc gia Ý, nổi tiếng với phong cách phòng thủ chiến thuật bậc thầy.",
    standings: [
      { pos: 1, team: "Inter Milan", played: 36, won: 25, drawn: 7, lost: 4, gd: 46, pts: 82 },
      { pos: 2, team: "AC Milan", played: 36, won: 23, drawn: 6, lost: 7, gd: 38, pts: 75 },
      { pos: 3, team: "Juventus", played: 36, won: 21, drawn: 8, lost: 7, gd: 30, pts: 71 },
      { pos: 4, team: "Napoli", played: 36, won: 19, drawn: 9, lost: 8, gd: 24, pts: 66 },
      { pos: 5, team: "Roma", played: 36, won: 17, drawn: 7, lost: 12, gd: 14, pts: 58 },
    ],
    recentMatches: [
      { home: "AC Milan", away: "Inter Milan", score: "1-2", date: "20/06", completedMatchId: null },
      { home: "Juventus", away: "Napoli", score: "2-2", date: "19/06", completedMatchId: null },
      { home: "Roma", away: "Lazio", score: "1-0", date: "18/06", completedMatchId: null },
    ],
  },
  {
    id: 5, name: "Bundesliga", country: "Đức", teams: 18, season: "2024/25", logo: "🇩🇪",
    description: "Giải bóng đá Đức, nổi tiếng với sân vận động chật kín khán giả và bóng đá tấn công mãn nhãn.",
    standings: [
      { pos: 1, team: "Bayern Munich", played: 34, won: 23, drawn: 5, lost: 6, gd: 56, pts: 74 },
      { pos: 2, team: "Bayer Leverkusen", played: 34, won: 22, drawn: 7, lost: 5, gd: 48, pts: 73 },
      { pos: 3, team: "Dortmund", played: 34, won: 20, drawn: 6, lost: 8, gd: 30, pts: 66 },
      { pos: 4, team: "RB Leipzig", played: 34, won: 18, drawn: 7, lost: 9, gd: 22, pts: 61 },
      { pos: 5, team: "Freiburg", played: 34, won: 14, drawn: 9, lost: 11, gd: 8, pts: 51 },
    ],
    recentMatches: [
      { home: "Bayern Munich", away: "Leverkusen", score: "2-1", date: "18/06", completedMatchId: null },
      { home: "Dortmund", away: "Leipzig", score: "3-1", date: "17/06", completedMatchId: null },
      { home: "Frankfurt", away: "Wolfsburg", score: "2-0", date: "16/06", completedMatchId: null },
    ],
  },
  {
    id: 6, name: "Ligue 1", country: "Pháp", teams: 20, season: "2024/25", logo: "🇫🇷",
    description: "Giải bóng đá vô địch quốc gia Pháp, nơi sinh ra nhiều tài năng trẻ xuất sắc nhất thế giới.",
    standings: [
      { pos: 1, team: "PSG", played: 36, won: 25, drawn: 7, lost: 4, gd: 60, pts: 82 },
      { pos: 2, team: "Monaco", played: 36, won: 22, drawn: 6, lost: 8, gd: 35, pts: 72 },
      { pos: 3, team: "Lyon", played: 36, won: 18, drawn: 8, lost: 10, gd: 18, pts: 62 },
      { pos: 4, team: "Marseille", played: 36, won: 17, drawn: 9, lost: 10, gd: 15, pts: 60 },
      { pos: 5, team: "Lille", played: 36, won: 16, drawn: 7, lost: 13, gd: 8, pts: 55 },
    ],
    recentMatches: [
      { home: "PSG", away: "Monaco", score: "3-0", date: "19/06", completedMatchId: null },
      { home: "Lyon", away: "Marseille", score: "2-1", date: "18/06", completedMatchId: null },
      { home: "Lille", away: "Nice", score: "1-1", date: "17/06", completedMatchId: null },
    ],
  },
];

export const allTeams = [
  {
    id: 1, name: "Manchester United", league: "Premier League", leagueId: 1, logo: "🔴",
    country: "Anh", founded: 1878, stadium: "Old Trafford", capacity: 74310,
    description: "Một trong những câu lạc bộ bóng đá thành công và nổi tiếng nhất thế giới.",
    form: ["W", "W", "D", "L", "W"],
    topScorer: { name: "Rasmus Højlund", goals: 16 },
    recentMatches: [
      { opponent: "Tottenham", result: "3-2", isHome: true, date: "18/06", completedMatchId: "pl-002" },
      { opponent: "Arsenal", result: "1-0", isHome: false, date: "14/06", completedMatchId: null },
      { opponent: "Chelsea", result: "1-1", isHome: true, date: "10/06", completedMatchId: null },
    ],
    upcomingMatches: [
      { opponent: "Everton", isHome: true, time: "Hôm nay, 21:00" },
      { opponent: "West Ham", isHome: false, time: "27/06, 22:00" },
    ],
    squad: [
      { id: 101, name: "André Onana", number: 24, position: "GK" as Position, nationality: "Cameroon", age: 28, goals: 0, assists: 0 },
      { id: 102, name: "Victor Lindelöf", number: 2, position: "CB" as Position, nationality: "Thụy Điển", age: 30, goals: 1, assists: 0 },
      { id: 103, name: "Raphaël Varane", number: 19, position: "CB" as Position, nationality: "Pháp", age: 31, goals: 0, assists: 1 },
      { id: 104, name: "Luke Shaw", number: 23, position: "LB" as Position, nationality: "Anh", age: 29, goals: 0, assists: 3 },
      { id: 105, name: "Diogo Dalot", number: 20, position: "RB" as Position, nationality: "Bồ Đào Nha", age: 25, goals: 2, assists: 4 },
      { id: 106, name: "Casemiro", number: 18, position: "CDM" as Position, nationality: "Brazil", age: 32, goals: 3, assists: 2 },
      { id: 107, name: "Bruno Fernandes", number: 8, position: "CAM" as Position, nationality: "Bồ Đào Nha", age: 30, goals: 10, assists: 13 },
      { id: 108, name: "Mason Mount", number: 7, position: "CM" as Position, nationality: "Anh", age: 25, goals: 4, assists: 5 },
      { id: 109, name: "Marcus Rashford", number: 10, position: "LW" as Position, nationality: "Anh", age: 26, goals: 8, assists: 6 },
      { id: 110, name: "Antony", number: 21, position: "RW" as Position, nationality: "Brazil", age: 24, goals: 3, assists: 2 },
      { id: 111, name: "Rasmus Højlund", number: 11, position: "ST" as Position, nationality: "Đan Mạch", age: 21, goals: 16, assists: 4 },
      { id: 112, name: "Tom Heaton", number: 22, position: "GK" as Position, nationality: "Anh", age: 38, goals: 0, assists: 0 },
      { id: 113, name: "Harry Maguire", number: 5, position: "CB" as Position, nationality: "Anh", age: 31, goals: 2, assists: 1 },
      { id: 114, name: "Jonny Evans", number: 35, position: "CB" as Position, nationality: "Bắc Ireland", age: 36, goals: 0, assists: 0 },
      { id: 115, name: "Kobbie Mainoo", number: 37, position: "CM" as Position, nationality: "Anh", age: 19, goals: 5, assists: 3 },
      { id: 116, name: "Scott McTominay", number: 39, position: "CM" as Position, nationality: "Scotland", age: 27, goals: 6, assists: 2 },
    ],
  },
  {
    id: 2, name: "Real Madrid", league: "La Liga", leagueId: 2, logo: "⚪",
    country: "Tây Ban Nha", founded: 1902, stadium: "Santiago Bernabéu", capacity: 81044,
    description: "Câu lạc bộ giàu danh hiệu nhất lịch sử Champions League với 15 lần vô địch.",
    form: ["W", "W", "W", "D", "W"],
    topScorer: { name: "Vinicius Jr", goals: 23 },
    recentMatches: [
      { opponent: "Barcelona", result: "3-1", isHome: true, date: "21/06", completedMatchId: "ll-001" },
      { opponent: "Bayern Munich", result: "4-1", isHome: true, date: "18/06", completedMatchId: "cl-001" },
      { opponent: "Atletico Madrid", result: "2-1", isHome: false, date: "14/06", completedMatchId: null },
    ],
    upcomingMatches: [
      { opponent: "Valencia", isHome: false, time: "26/06, 23:00" },
      { opponent: "Sevilla", isHome: true, time: "30/06, 20:00" },
    ],
    squad: [
      { id: 201, name: "Thibaut Courtois", number: 1, position: "GK" as Position, nationality: "Bỉ", age: 32, goals: 0, assists: 0 },
      { id: 202, name: "Éder Militão", number: 3, position: "CB" as Position, nationality: "Brazil", age: 26, goals: 2, assists: 0 },
      { id: 203, name: "Antonio Rüdiger", number: 22, position: "CB" as Position, nationality: "Đức", age: 31, goals: 3, assists: 1 },
      { id: 204, name: "Ferland Mendy", number: 23, position: "LB" as Position, nationality: "Pháp", age: 29, goals: 0, assists: 4 },
      { id: 205, name: "Dani Carvajal", number: 2, position: "RB" as Position, nationality: "Tây Ban Nha", age: 32, goals: 4, assists: 6 },
      { id: 206, name: "Aurélien Tchouaméni", number: 18, position: "CDM" as Position, nationality: "Pháp", age: 24, goals: 2, assists: 2 },
      { id: 207, name: "Luka Modrić", number: 10, position: "CM" as Position, nationality: "Croatia", age: 38, goals: 3, assists: 7 },
      { id: 208, name: "Toni Kroos", number: 8, position: "CM" as Position, nationality: "Đức", age: 34, goals: 4, assists: 10 },
      { id: 209, name: "Vinicius Jr", number: 7, position: "LW" as Position, nationality: "Brazil", age: 23, goals: 23, assists: 11 },
      { id: 210, name: "Rodrygo", number: 11, position: "RW" as Position, nationality: "Brazil", age: 23, goals: 12, assists: 8 },
      { id: 211, name: "Jude Bellingham", number: 5, position: "CAM" as Position, nationality: "Anh", age: 20, goals: 19, assists: 13 },
      { id: 215, name: "Eduardo Camavinga", number: 12, position: "CM" as Position, nationality: "Pháp", age: 21, goals: 3, assists: 4 },
      { id: 216, name: "Joselu", number: 14, position: "ST" as Position, nationality: "Tây Ban Nha", age: 34, goals: 8, assists: 3 },
    ],
  },
  {
    id: 3, name: "Barcelona", league: "La Liga", leagueId: 2, logo: "🔵",
    country: "Tây Ban Nha", founded: 1899, stadium: "Camp Nou", capacity: 99354,
    description: "Câu lạc bộ nổi tiếng toàn cầu với triết lý bóng đá tiki-taka đặc trưng.",
    form: ["L", "W", "W", "W", "D"],
    topScorer: { name: "Robert Lewandowski", goals: 20 },
    recentMatches: [
      { opponent: "Real Madrid", result: "1-3", isHome: false, date: "21/06", completedMatchId: "ll-001" },
      { opponent: "Villarreal", result: "4-0", isHome: true, date: "16/06", completedMatchId: null },
      { opponent: "Athletic Bilbao", result: "2-1", isHome: false, date: "12/06", completedMatchId: null },
    ],
    upcomingMatches: [
      { opponent: "Osasuna", isHome: true, time: "25/06, 22:00" },
      { opponent: "Real Sociedad", isHome: false, time: "29/06, 23:00" },
    ],
    squad: [
      { id: 301, name: "Marc-André ter Stegen", number: 1, position: "GK" as Position, nationality: "Đức", age: 32, goals: 0, assists: 0 },
      { id: 302, name: "Ronald Araújo", number: 4, position: "CB" as Position, nationality: "Uruguay", age: 25, goals: 2, assists: 0 },
      { id: 303, name: "Pau Cubarsí", number: 33, position: "CB" as Position, nationality: "Tây Ban Nha", age: 17, goals: 0, assists: 1 },
      { id: 304, name: "Alejandro Balde", number: 3, position: "LB" as Position, nationality: "Tây Ban Nha", age: 20, goals: 1, assists: 6 },
      { id: 305, name: "Jules Koundé", number: 23, position: "RB" as Position, nationality: "Pháp", age: 25, goals: 3, assists: 5 },
      { id: 306, name: "Frenkie de Jong", number: 21, position: "CM" as Position, nationality: "Hà Lan", age: 26, goals: 3, assists: 5 },
      { id: 307, name: "Pedri", number: 8, position: "CM" as Position, nationality: "Tây Ban Nha", age: 21, goals: 5, assists: 9 },
      { id: 308, name: "Gavi", number: 6, position: "CM" as Position, nationality: "Tây Ban Nha", age: 19, goals: 4, assists: 7 },
      { id: 309, name: "Raphinha", number: 11, position: "RW" as Position, nationality: "Brazil", age: 27, goals: 14, assists: 9 },
      { id: 310, name: "Lamine Yamal", number: 27, position: "RW" as Position, nationality: "Tây Ban Nha", age: 16, goals: 10, assists: 12 },
      { id: 311, name: "Robert Lewandowski", number: 9, position: "ST" as Position, nationality: "Ba Lan", age: 35, goals: 20, assists: 7 },
    ],
  },
  {
    id: 4, name: "Liverpool", league: "Premier League", leagueId: 1, logo: "🔴",
    country: "Anh", founded: 1892, stadium: "Anfield", capacity: 61276,
    description: "Câu lạc bộ với bầu không khí sân nhà huyền thoại và lịch sử vẻ vang.",
    form: ["W", "W", "W", "W", "D"],
    topScorer: { name: "Mohamed Salah", goals: 28 },
    recentMatches: [
      { opponent: "Arsenal", result: "2-1", isHome: true, date: "20/06", completedMatchId: "pl-001" },
      { opponent: "Man City", result: "2-0", isHome: false, date: "15/06", completedMatchId: null },
      { opponent: "Chelsea", result: "3-1", isHome: true, date: "11/06", completedMatchId: null },
    ],
    upcomingMatches: [
      { opponent: "Bournemouth", isHome: false, time: "26/06, 20:00" },
      { opponent: "Newcastle", isHome: true, time: "30/06, 22:00" },
    ],
    squad: [
      { id: 401, name: "Alisson Becker", number: 1, position: "GK" as Position, nationality: "Brazil", age: 31, goals: 0, assists: 1 },
      { id: 402, name: "Virgil van Dijk", number: 4, position: "CB" as Position, nationality: "Hà Lan", age: 32, goals: 4, assists: 1 },
      { id: 403, name: "Ibrahima Konaté", number: 5, position: "CB" as Position, nationality: "Pháp", age: 25, goals: 3, assists: 0 },
      { id: 404, name: "Andrew Robertson", number: 26, position: "LB" as Position, nationality: "Scotland", age: 30, goals: 1, assists: 7 },
      { id: 405, name: "Trent Alexander-Arnold", number: 66, position: "RB" as Position, nationality: "Anh", age: 25, goals: 5, assists: 15 },
      { id: 406, name: "Alexis Mac Allister", number: 10, position: "CM" as Position, nationality: "Argentina", age: 25, goals: 6, assists: 5 },
      { id: 407, name: "Dominik Szoboszlai", number: 8, position: "CM" as Position, nationality: "Hungary", age: 23, goals: 7, assists: 8 },
      { id: 408, name: "Wataru Endo", number: 3, position: "CDM" as Position, nationality: "Nhật Bản", age: 31, goals: 1, assists: 2 },
      { id: 409, name: "Luis Díaz", number: 7, position: "LW" as Position, nationality: "Colombia", age: 27, goals: 13, assists: 8 },
      { id: 410, name: "Mohamed Salah", number: 11, position: "RW" as Position, nationality: "Ai Cập", age: 31, goals: 28, assists: 12 },
      { id: 411, name: "Darwin Núñez", number: 9, position: "ST" as Position, nationality: "Uruguay", age: 24, goals: 15, assists: 6 },
      { id: 415, name: "Cody Gakpo", number: 18, position: "LW" as Position, nationality: "Hà Lan", age: 25, goals: 12, assists: 6 },
    ],
  },
  {
    id: 5, name: "Bayern Munich", league: "Bundesliga", leagueId: 5, logo: "🔴",
    country: "Đức", founded: 1900, stadium: "Allianz Arena", capacity: 75024,
    description: "Đội bóng thành công nhất nước Đức với kỷ lục vô địch Bundesliga liên tiếp.",
    form: ["W", "L", "W", "W", "W"],
    topScorer: { name: "Harry Kane", goals: 30 },
    recentMatches: [
      { opponent: "Leverkusen", result: "2-1", isHome: true, date: "18/06", completedMatchId: null },
      { opponent: "Real Madrid", result: "1-4", isHome: false, date: "18/06", completedMatchId: "cl-001" },
      { opponent: "Dortmund", result: "3-0", isHome: true, date: "13/06", completedMatchId: null },
    ],
    upcomingMatches: [
      { opponent: "Stuttgart", isHome: false, time: "25/06, 21:30" },
      { opponent: "Freiburg", isHome: true, time: "29/06, 19:30" },
    ],
    squad: [
      { id: 501, name: "Manuel Neuer", number: 1, position: "GK" as Position, nationality: "Đức", age: 38, goals: 0, assists: 0 },
      { id: 502, name: "Dayot Upamecano", number: 2, position: "CB" as Position, nationality: "Pháp", age: 25, goals: 1, assists: 0 },
      { id: 503, name: "Min-jae Kim", number: 3, position: "CB" as Position, nationality: "Hàn Quốc", age: 27, goals: 2, assists: 0 },
      { id: 504, name: "Alphonso Davies", number: 19, position: "LB" as Position, nationality: "Canada", age: 23, goals: 1, assists: 8 },
      { id: 505, name: "Noussair Mazraoui", number: 40, position: "RB" as Position, nationality: "Morocco", age: 26, goals: 2, assists: 5 },
      { id: 506, name: "Joshua Kimmich", number: 6, position: "CM" as Position, nationality: "Đức", age: 29, goals: 4, assists: 12 },
      { id: 507, name: "Leon Goretzka", number: 8, position: "CM" as Position, nationality: "Đức", age: 29, goals: 5, assists: 4 },
      { id: 508, name: "Thomas Müller", number: 25, position: "CAM" as Position, nationality: "Đức", age: 34, goals: 7, assists: 16 },
      { id: 509, name: "Leroy Sané", number: 10, position: "LW" as Position, nationality: "Đức", age: 28, goals: 11, assists: 10 },
      { id: 511, name: "Harry Kane", number: 9, position: "ST" as Position, nationality: "Anh", age: 30, goals: 30, assists: 8 },
      { id: 515, name: "Jamal Musiala", number: 42, position: "CAM" as Position, nationality: "Đức", age: 21, goals: 18, assists: 11 },
    ],
  },
  {
    id: 6, name: "PSG", league: "Ligue 1", leagueId: 6, logo: "🔵",
    country: "Pháp", founded: 1970, stadium: "Parc des Princes", capacity: 47929,
    description: "Câu lạc bộ giàu nhất nước Pháp, được đầu tư mạnh mẽ từ Qatar.",
    form: ["W", "W", "W", "W", "W"],
    topScorer: { name: "Kylian Mbappé", goals: 25 },
    recentMatches: [
      { opponent: "Monaco", result: "3-0", isHome: true, date: "19/06", completedMatchId: null },
      { opponent: "Arsenal", result: "0-2", isHome: false, date: "17/06", completedMatchId: null },
      { opponent: "Lyon", result: "2-1", isHome: false, date: "13/06", completedMatchId: null },
    ],
    upcomingMatches: [
      { opponent: "Brest", isHome: true, time: "25/06, 22:00" },
      { opponent: "Nantes", isHome: false, time: "28/06, 21:00" },
    ],
    squad: [
      { id: 601, name: "Gianluigi Donnarumma", number: 99, position: "GK" as Position, nationality: "Ý", age: 25, goals: 0, assists: 0 },
      { id: 602, name: "Marquinhos", number: 5, position: "CB" as Position, nationality: "Brazil", age: 30, goals: 3, assists: 2 },
      { id: 604, name: "Nuno Mendes", number: 25, position: "LB" as Position, nationality: "Bồ Đào Nha", age: 21, goals: 1, assists: 6 },
      { id: 605, name: "Achraf Hakimi", number: 2, position: "RB" as Position, nationality: "Morocco", age: 25, goals: 4, assists: 11 },
      { id: 607, name: "Vitinha", number: 17, position: "CM" as Position, nationality: "Bồ Đào Nha", age: 24, goals: 5, assists: 8 },
      { id: 609, name: "Ousmane Dembélé", number: 10, position: "RW" as Position, nationality: "Pháp", age: 27, goals: 16, assists: 14 },
      { id: 610, name: "Bradley Barcola", number: 29, position: "LW" as Position, nationality: "Pháp", age: 21, goals: 14, assists: 8 },
      { id: 611, name: "Kylian Mbappé", number: 7, position: "ST" as Position, nationality: "Pháp", age: 25, goals: 25, assists: 10 },
    ],
  },
  {
    id: 7, name: "Arsenal", league: "Premier League", leagueId: 1, logo: "🔴",
    country: "Anh", founded: 1886, stadium: "Emirates Stadium", capacity: 60704,
    description: "Đội bóng nổi tiếng với phong cách tấn công đẹp mắt và lực lượng trẻ đầy tài năng.",
    form: ["L", "W", "W", "W", "W"],
    topScorer: { name: "Bukayo Saka", goals: 18 },
    recentMatches: [
      { opponent: "Liverpool", result: "1-2", isHome: false, date: "20/06", completedMatchId: "pl-001" },
      { opponent: "Man Utd", result: "0-1", isHome: true, date: "14/06", completedMatchId: null },
      { opponent: "Tottenham", result: "3-1", isHome: true, date: "10/06", completedMatchId: null },
    ],
    upcomingMatches: [
      { opponent: "Wolves", isHome: false, time: "26/06, 21:00" },
      { opponent: "Aston Villa", isHome: true, time: "30/06, 21:00" },
    ],
    squad: [
      { id: 701, name: "David Raya", number: 22, position: "GK" as Position, nationality: "Tây Ban Nha", age: 28, goals: 0, assists: 0 },
      { id: 702, name: "William Saliba", number: 12, position: "CB" as Position, nationality: "Pháp", age: 23, goals: 2, assists: 1 },
      { id: 703, name: "Gabriel Magalhães", number: 6, position: "CB" as Position, nationality: "Brazil", age: 26, goals: 5, assists: 1 },
      { id: 704, name: "Oleksandr Zinchenko", number: 35, position: "LB" as Position, nationality: "Ukraine", age: 27, goals: 1, assists: 4 },
      { id: 705, name: "Ben White", number: 4, position: "RB" as Position, nationality: "Anh", age: 26, goals: 2, assists: 7 },
      { id: 706, name: "Thomas Partey", number: 5, position: "CDM" as Position, nationality: "Ghana", age: 30, goals: 2, assists: 3 },
      { id: 707, name: "Martin Ødegaard", number: 8, position: "CAM" as Position, nationality: "Na Uy", age: 25, goals: 12, assists: 10 },
      { id: 708, name: "Declan Rice", number: 41, position: "CM" as Position, nationality: "Anh", age: 25, goals: 8, assists: 7 },
      { id: 709, name: "Leandro Trossard", number: 19, position: "LW" as Position, nationality: "Bỉ", age: 29, goals: 10, assists: 6 },
      { id: 710, name: "Bukayo Saka", number: 7, position: "RW" as Position, nationality: "Anh", age: 22, goals: 18, assists: 13 },
      { id: 711, name: "Gabriel Jesus", number: 9, position: "ST" as Position, nationality: "Brazil", age: 27, goals: 9, assists: 8 },
      { id: 716, name: "Kai Havertz", number: 29, position: "ST" as Position, nationality: "Đức", age: 24, goals: 13, assists: 9 },
    ],
  },
  {
    id: 8, name: "AC Milan", league: "Serie A", leagueId: 4, logo: "🔴",
    country: "Ý", founded: 1899, stadium: "San Siro", capacity: 75923,
    description: "Câu lạc bộ lịch sử của bóng đá Ý với 7 lần vô địch Champions League.",
    form: ["L", "W", "W", "D", "W"],
    topScorer: { name: "Rafael Leão", goals: 17 },
    recentMatches: [
      { opponent: "Inter Milan", result: "1-2", isHome: true, date: "20/06", completedMatchId: null },
      { opponent: "Juventus", result: "2-1", isHome: false, date: "15/06", completedMatchId: null },
      { opponent: "Napoli", result: "1-1", isHome: true, date: "11/06", completedMatchId: null },
    ],
    upcomingMatches: [
      { opponent: "Lazio", isHome: false, time: "25/06, 20:45" },
      { opponent: "Roma", isHome: true, time: "29/06, 20:45" },
    ],
    squad: [
      { id: 801, name: "Mike Maignan", number: 16, position: "GK" as Position, nationality: "Pháp", age: 28, goals: 0, assists: 0 },
      { id: 802, name: "Fikayo Tomori", number: 23, position: "CB" as Position, nationality: "Anh", age: 26, goals: 2, assists: 0 },
      { id: 803, name: "Pierre Kalulu", number: 20, position: "CB" as Position, nationality: "Pháp", age: 24, goals: 1, assists: 1 },
      { id: 804, name: "Theo Hernández", number: 19, position: "LB" as Position, nationality: "Pháp", age: 26, goals: 7, assists: 9 },
      { id: 805, name: "Davide Calabria", number: 2, position: "RB" as Position, nationality: "Ý", age: 27, goals: 2, assists: 4 },
      { id: 807, name: "Tijjani Reijnders", number: 14, position: "CM" as Position, nationality: "Hà Lan", age: 25, goals: 8, assists: 5 },
      { id: 809, name: "Rafael Leão", number: 10, position: "LW" as Position, nationality: "Bồ Đào Nha", age: 24, goals: 17, assists: 11 },
      { id: 810, name: "Christian Pulisic", number: 11, position: "RW" as Position, nationality: "Mỹ", age: 25, goals: 14, assists: 9 },
      { id: 811, name: "Olivier Giroud", number: 9, position: "ST" as Position, nationality: "Pháp", age: 37, goals: 10, assists: 5 },
    ],
  },
];

export const completedMatches: CompletedMatch[] = [
  {
    id: "live-001", homeTeamId: 1, awayTeamId: 4, homeScore: 2, awayScore: 2,
    tournamentId: 1, date: "Hôm nay", stadium: "Old Trafford", attendance: 74310,
    isLive: true, minute: 75,
    events: [
      { minute: 12, type: "goal", team: "home", player: "Rasmus Højlund" },
      { minute: 34, type: "goal", team: "away", player: "Mohamed Salah" },
      { minute: 56, type: "goal", team: "home", player: "Bruno Fernandes" },
      { minute: 68, type: "goal", team: "away", player: "Darwin Núñez" },
    ],
    homeLineup: [],
    awayLineup: [],
    homeSubs: [],
    awaySubs: []
  },
  {
    id: "live-002", homeTeamId: 2, awayTeamId: 3, homeScore: 1, awayScore: 0,
    tournamentId: 2, date: "Hôm nay", stadium: "Santiago Bernabéu", attendance: 81044,
    isLive: true, minute: 34,
    events: [
      { minute: 23, type: "goal", team: "home", player: "Vinicius Jr" },
    ],
    homeLineup: [],
    awayLineup: [],
    homeSubs: [],
    awaySubs: []
  },
  {
    id: "pl-001", homeTeamId: 4, awayTeamId: 7, homeScore: 2, awayScore: 1,
    tournamentId: 1, date: "20/06/2025", stadium: "Anfield", attendance: 61276,
    events: [
      { minute: 23, type: "goal", team: "home", player: "Mohamed Salah", detail: "Sút phạt" },
      { minute: 51, type: "goal", team: "away", player: "Bukayo Saka", detail: "Cú sút chéo góc" },
      { minute: 67, type: "yellow", team: "away", player: "Thomas Partey" },
      { minute: 78, type: "goal", team: "home", player: "Darwin Núñez", detail: "Đánh đầu" },
      { minute: 82, type: "sub", team: "home", player: "Luis Díaz → Cody Gakpo" },
    ],
    homeLineup: [
      { playerId: 401, name: "Alisson Becker", number: 1, position: "GK", rating: 7.8 },
      { playerId: 402, name: "Virgil van Dijk", number: 4, position: "CB", rating: 8.1 },
      { playerId: 403, name: "Ibrahima Konaté", number: 5, position: "CB", rating: 7.5 },
      { playerId: 404, name: "Andrew Robertson", number: 26, position: "LB", rating: 7.2 },
      { playerId: 405, name: "Trent Alexander-Arnold", number: 66, position: "RB", rating: 8.4, assists: 1 },
      { playerId: 406, name: "Alexis Mac Allister", number: 10, position: "CM", rating: 7.6 },
      { playerId: 407, name: "Dominik Szoboszlai", number: 8, position: "CM", rating: 7.3 },
      { playerId: 408, name: "Wataru Endo", number: 3, position: "CDM", rating: 6.9 },
      { playerId: 409, name: "Luis Díaz", number: 7, position: "LW", rating: 7.4, subOff: 82 },
      { playerId: 410, name: "Mohamed Salah", number: 11, position: "RW", rating: 9.1, goals: 1 },
      { playerId: 411, name: "Darwin Núñez", number: 9, position: "ST", rating: 8.0, goals: 1 },
    ],
    awayLineup: [
      { playerId: 701, name: "David Raya", number: 22, position: "GK", rating: 7.1 },
      { playerId: 702, name: "William Saliba", number: 12, position: "CB", rating: 7.4 },
      { playerId: 703, name: "Gabriel Magalhães", number: 6, position: "CB", rating: 6.8 },
      { playerId: 704, name: "Oleksandr Zinchenko", number: 35, position: "LB", rating: 6.5 },
      { playerId: 705, name: "Ben White", number: 4, position: "RB", rating: 7.0 },
      { playerId: 706, name: "Thomas Partey", number: 5, position: "CDM", rating: 5.9, yellowCard: true },
      { playerId: 707, name: "Martin Ødegaard", number: 8, position: "CAM", rating: 7.2 },
      { playerId: 708, name: "Declan Rice", number: 41, position: "CM", rating: 7.0 },
      { playerId: 709, name: "Leandro Trossard", number: 19, position: "LW", rating: 6.7 },
      { playerId: 710, name: "Bukayo Saka", number: 7, position: "RW", rating: 8.3, goals: 1 },
      { playerId: 711, name: "Gabriel Jesus", number: 9, position: "ST", rating: 6.4 },
    ],
    homeSubs: [
      { playerId: 415, name: "Cody Gakpo", number: 18, position: "LW", rating: 7.1, subOn: 82 },
    ],
    awaySubs: [
      { playerId: 716, name: "Kai Havertz", number: 29, position: "ST", rating: 6.5, subOn: 70 },
    ],
  },
  {
    id: "ll-001", homeTeamId: 2, awayTeamId: 3, homeScore: 3, awayScore: 1,
    tournamentId: 2, date: "21/06/2025", stadium: "Santiago Bernabéu", attendance: 81044,
    events: [
      { minute: 14, type: "goal", team: "home", player: "Vinicius Jr", detail: "Đột phá cánh trái" },
      { minute: 35, type: "goal", team: "away", player: "Robert Lewandowski", detail: "Penalty" },
      { minute: 44, type: "yellow", team: "away", player: "Frenkie de Jong" },
      { minute: 58, type: "goal", team: "home", player: "Jude Bellingham", detail: "Volley" },
      { minute: 73, type: "goal", team: "home", player: "Rodrygo", detail: "Phản công" },
      { minute: 85, type: "red", team: "away", player: "Ronald Araújo" },
    ],
    homeLineup: [
      { playerId: 201, name: "Thibaut Courtois", number: 1, position: "GK", rating: 8.2 },
      { playerId: 202, name: "Éder Militão", number: 3, position: "CB", rating: 8.0 },
      { playerId: 203, name: "Antonio Rüdiger", number: 22, position: "CB", rating: 7.9 },
      { playerId: 204, name: "Ferland Mendy", number: 23, position: "LB", rating: 7.5 },
      { playerId: 205, name: "Dani Carvajal", number: 2, position: "RB", rating: 8.1, assists: 1 },
      { playerId: 206, name: "Aurélien Tchouaméni", number: 18, position: "CDM", rating: 7.6 },
      { playerId: 207, name: "Luka Modrić", number: 10, position: "CM", rating: 8.5, assists: 1 },
      { playerId: 208, name: "Toni Kroos", number: 8, position: "CM", rating: 8.7, assists: 1 },
      { playerId: 209, name: "Vinicius Jr", number: 7, position: "LW", rating: 9.3, goals: 1 },
      { playerId: 210, name: "Rodrygo", number: 11, position: "RW", rating: 8.6, goals: 1 },
      { playerId: 211, name: "Jude Bellingham", number: 5, position: "CAM", rating: 9.0, goals: 1 },
    ],
    awayLineup: [
      { playerId: 301, name: "Marc-André ter Stegen", number: 1, position: "GK", rating: 6.4 },
      { playerId: 302, name: "Ronald Araújo", number: 4, position: "CB", rating: 5.8, redCard: true },
      { playerId: 303, name: "Pau Cubarsí", number: 33, position: "CB", rating: 6.5 },
      { playerId: 304, name: "Alejandro Balde", number: 3, position: "LB", rating: 6.2 },
      { playerId: 305, name: "Jules Koundé", number: 23, position: "RB", rating: 6.7 },
      { playerId: 306, name: "Frenkie de Jong", number: 21, position: "CM", rating: 5.9, yellowCard: true },
      { playerId: 307, name: "Pedri", number: 8, position: "CM", rating: 7.1 },
      { playerId: 309, name: "Raphinha", number: 11, position: "RW", rating: 6.3 },
      { playerId: 310, name: "Lamine Yamal", number: 27, position: "RW", rating: 7.4 },
      { playerId: 311, name: "Robert Lewandowski", number: 9, position: "ST", rating: 7.2, goals: 1 },
      { playerId: 308, name: "Gavi", number: 6, position: "CM", rating: 6.8 },
    ],
    homeSubs: [{ playerId: 215, name: "Eduardo Camavinga", number: 12, position: "CM", rating: 7.0, subOn: 80 }],
    awaySubs: [{ playerId: 309, name: "Ferran Torres", number: 7, position: "LW", rating: 6.1, subOn: 65 }],
  },
  {
    id: "cl-001", homeTeamId: 2, awayTeamId: 5, homeScore: 4, awayScore: 1,
    tournamentId: 3, date: "18/06/2025", stadium: "Santiago Bernabéu", attendance: 80000,
    events: [
      { minute: 8, type: "goal", team: "home", player: "Jude Bellingham", detail: "Đánh đầu" },
      { minute: 29, type: "goal", team: "home", player: "Vinicius Jr", detail: "Sút xa" },
      { minute: 41, type: "goal", team: "away", player: "Harry Kane", detail: "Penalty" },
      { minute: 55, type: "yellow", team: "away", player: "Joshua Kimmich" },
      { minute: 67, type: "goal", team: "home", player: "Rodrygo", detail: "Phối hợp nhóm" },
      { minute: 88, type: "goal", team: "home", player: "Joselu", detail: "Đánh đầu" },
    ],
    homeLineup: [
      { playerId: 201, name: "Thibaut Courtois", number: 1, position: "GK", rating: 7.5 },
      { playerId: 202, name: "Éder Militão", number: 3, position: "CB", rating: 7.8 },
      { playerId: 203, name: "Antonio Rüdiger", number: 22, position: "CB", rating: 8.2 },
      { playerId: 204, name: "Ferland Mendy", number: 23, position: "LB", rating: 7.4 },
      { playerId: 205, name: "Dani Carvajal", number: 2, position: "RB", rating: 7.9 },
      { playerId: 206, name: "Aurélien Tchouaméni", number: 18, position: "CDM", rating: 7.5 },
      { playerId: 207, name: "Luka Modrić", number: 10, position: "CM", rating: 8.1, assists: 1 },
      { playerId: 208, name: "Toni Kroos", number: 8, position: "CM", rating: 8.4, assists: 2 },
      { playerId: 209, name: "Vinicius Jr", number: 7, position: "LW", rating: 9.2, goals: 1 },
      { playerId: 210, name: "Rodrygo", number: 11, position: "RW", rating: 8.5, goals: 1 },
      { playerId: 211, name: "Jude Bellingham", number: 5, position: "CAM", rating: 9.0, goals: 1 },
    ],
    awayLineup: [
      { playerId: 501, name: "Manuel Neuer", number: 1, position: "GK", rating: 6.2 },
      { playerId: 502, name: "Dayot Upamecano", number: 2, position: "CB", rating: 5.8 },
      { playerId: 503, name: "Min-jae Kim", number: 3, position: "CB", rating: 6.1 },
      { playerId: 504, name: "Alphonso Davies", number: 19, position: "LB", rating: 6.4 },
      { playerId: 505, name: "Noussair Mazraoui", number: 40, position: "RB", rating: 5.9 },
      { playerId: 506, name: "Joshua Kimmich", number: 6, position: "CM", rating: 6.5, yellowCard: true },
      { playerId: 507, name: "Leon Goretzka", number: 8, position: "CM", rating: 6.0 },
      { playerId: 508, name: "Thomas Müller", number: 25, position: "CAM", rating: 6.3 },
      { playerId: 509, name: "Leroy Sané", number: 10, position: "LW", rating: 6.7 },
      { playerId: 515, name: "Jamal Musiala", number: 42, position: "CAM", rating: 7.0 },
      { playerId: 511, name: "Harry Kane", number: 9, position: "ST", rating: 7.4, goals: 1 },
    ],
    homeSubs: [{ playerId: 216, name: "Joselu", number: 14, position: "ST", rating: 8.0, subOn: 76, goals: 1 }],
    awaySubs: [{ playerId: 514, name: "Konrad Laimer", number: 27, position: "CM", rating: 6.0, subOn: 60 }],
  },
  {
    id: "pl-002", homeTeamId: 1, awayTeamId: 0, homeScore: 3, awayScore: 2,
    tournamentId: 1, date: "18/06/2025", stadium: "Old Trafford", attendance: 73823,
    events: [
      { minute: 12, type: "goal", team: "home", player: "Rasmus Højlund", detail: "Cú sút tinh tế" },
      { minute: 28, type: "goal", team: "away", player: "Son Heung-min", detail: "Cú vô lê" },
      { minute: 45, type: "goal", team: "home", player: "Bruno Fernandes", detail: "Sút phạt" },
      { minute: 59, type: "yellow", team: "home", player: "Casemiro" },
      { minute: 71, type: "goal", team: "away", player: "James Maddison", detail: "Đi bóng solo" },
      { minute: 84, type: "goal", team: "home", player: "Marcus Rashford", detail: "Phản công nhanh" },
    ],
    homeLineup: [
      { playerId: 101, name: "André Onana", number: 24, position: "GK", rating: 7.4 },
      { playerId: 102, name: "Victor Lindelöf", number: 2, position: "CB", rating: 7.0 },
      { playerId: 103, name: "Raphaël Varane", number: 19, position: "CB", rating: 7.2 },
      { playerId: 104, name: "Luke Shaw", number: 23, position: "LB", rating: 7.1 },
      { playerId: 105, name: "Diogo Dalot", number: 20, position: "RB", rating: 7.5, assists: 1 },
      { playerId: 106, name: "Casemiro", number: 18, position: "CDM", rating: 6.8, yellowCard: true },
      { playerId: 107, name: "Bruno Fernandes", number: 8, position: "CAM", rating: 8.7, goals: 1, assists: 1 },
      { playerId: 108, name: "Mason Mount", number: 7, position: "CM", rating: 7.0 },
      { playerId: 109, name: "Marcus Rashford", number: 10, position: "LW", rating: 8.2, goals: 1 },
      { playerId: 110, name: "Antony", number: 21, position: "RW", rating: 6.5 },
      { playerId: 111, name: "Rasmus Højlund", number: 11, position: "ST", rating: 8.5, goals: 1 },
    ],
    awayLineup: [
      { playerId: 901, name: "Guglielmo Vicario", number: 1, position: "GK", rating: 6.8 },
      { playerId: 902, name: "Cristian Romero", number: 17, position: "CB", rating: 7.2 },
      { playerId: 903, name: "Micky van de Ven", number: 37, position: "CB", rating: 7.0 },
      { playerId: 904, name: "Destiny Udogie", number: 38, position: "LB", rating: 6.9 },
      { playerId: 905, name: "Pedro Porro", number: 23, position: "RB", rating: 7.1 },
      { playerId: 906, name: "Rodrigo Bentancur", number: 30, position: "CM", rating: 6.7 },
      { playerId: 907, name: "James Maddison", number: 10, position: "CAM", rating: 7.9, goals: 1 },
      { playerId: 908, name: "Yves Bissouma", number: 29, position: "CDM", rating: 6.5 },
      { playerId: 909, name: "Brennan Johnson", number: 22, position: "RW", rating: 6.8 },
      { playerId: 910, name: "Son Heung-min", number: 7, position: "LW", rating: 8.0, goals: 1 },
      { playerId: 911, name: "Richarlison", number: 9, position: "ST", rating: 6.4 },
    ],
    homeSubs: [{ playerId: 115, name: "Kobbie Mainoo", number: 37, position: "CM", rating: 7.2, subOn: 65 }],
    awaySubs: [{ playerId: 912, name: "Dejan Kulusevski", number: 21, position: "RW", rating: 6.6, subOn: 63 }],
  },
];
