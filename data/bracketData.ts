export interface BracketMatch {
  id: string;
  homeTeam: string;
  homeLogo?: string;
  homeScore?: number | string;
  awayTeam: string;
  awayLogo?: string;
  awayScore?: number | string;
  info?: string; // e.g. "Pen: 4-3" or "AET"
  winner?: 'home' | 'away';
  date?: string;
}

export interface BracketRound {
  title: string;
  matches: BracketMatch[];
}

const wc2022Matches: BracketRound[] = [
  {
    title: 'Vòng 1/8',
    matches: [
      { id: 'wc-r16-1', homeTeam: 'Hà Lan', homeScore: 3, awayTeam: 'Mỹ', awayScore: 1, winner: 'home', date: '03/12/2022' },
      { id: 'wc-r16-2', homeTeam: 'Argentina', homeScore: 2, awayTeam: 'Úc', awayScore: 1, winner: 'home', date: '04/12/2022' },
      { id: 'wc-r16-3', homeTeam: 'Nhật Bản', homeScore: 1, awayTeam: 'Croatia', awayScore: 1, winner: 'away', info: 'Pen: 1-3', date: '05/12/2022' },
      { id: 'wc-r16-4', homeTeam: 'Brazil', homeScore: 4, awayTeam: 'Hàn Quốc', awayScore: 1, winner: 'home', date: '06/12/2022' },
      { id: 'wc-r16-5', homeTeam: 'Anh', homeScore: 3, awayTeam: 'Senegal', awayScore: 0, winner: 'home', date: '05/12/2022' },
      { id: 'wc-r16-6', homeTeam: 'Pháp', homeScore: 3, awayTeam: 'Ba Lan', awayScore: 1, winner: 'home', date: '04/12/2022' },
      { id: 'wc-r16-7', homeTeam: 'Maroc', homeScore: 0, awayTeam: 'Tây Ban Nha', awayScore: 0, winner: 'home', info: 'Pen: 3-0', date: '06/12/2022' },
      { id: 'wc-r16-8', homeTeam: 'Bồ Đào Nha', homeScore: 6, awayTeam: 'Thụy Sĩ', awayScore: 1, winner: 'home', date: '07/12/2022' },
    ],
  },
  {
    title: 'Tứ kết',
    matches: [
      { id: 'wc-qf1', homeTeam: 'Hà Lan', homeScore: 2, awayTeam: 'Argentina', awayScore: 2, winner: 'away', info: 'Pen: 3-4', date: '10/12/2022' },
      { id: 'wc-qf2', homeTeam: 'Croatia', homeScore: 1, awayTeam: 'Brazil', awayScore: 1, winner: 'home', info: 'Pen: 4-2', date: '09/12/2022' },
      { id: 'wc-qf3', homeTeam: 'Anh', homeScore: 1, awayTeam: 'Pháp', awayScore: 2, winner: 'away', date: '11/12/2022' },
      { id: 'wc-qf4', homeTeam: 'Maroc', homeScore: 1, awayTeam: 'Bồ Đào Nha', awayScore: 0, winner: 'home', date: '10/12/2022' },
    ],
  },
  {
    title: 'Bán kết',
    matches: [
      { id: 'wc-sf1', homeTeam: 'Argentina', homeScore: 3, awayTeam: 'Croatia', awayScore: 0, winner: 'home', date: '14/12/2022' },
      { id: 'wc-sf2', homeTeam: 'Pháp', homeScore: 2, awayTeam: 'Maroc', awayScore: 0, winner: 'home', date: '15/12/2022' },
    ],
  },
  {
    title: 'Chung kết',
    matches: [
      { id: 'wc-f', homeTeam: 'Argentina', homeScore: 3, awayTeam: 'Pháp', awayScore: 3, winner: 'home', info: 'Pen: 4-2 (Chung kết)', date: '18/12/2022' },
      { id: 'wc-3rd', homeTeam: 'Croatia', homeScore: 2, awayTeam: 'Maroc', awayScore: 1, winner: 'home', info: 'Tranh hạng ba', date: '17/12/2022' },
    ],
  },
];

const wc2026Matches: BracketRound[] = [
  {
    title: 'Vòng 1/8',
    matches: [
      { id: 'wc26-r16-1', homeTeam: 'Argentina', homeScore: 3, awayTeam: 'Úc', awayScore: 1, winner: 'home', date: '04/07/2026' },
      { id: 'wc26-r16-2', homeTeam: 'Bồ Đào Nha', homeScore: 2, awayTeam: 'Thụy Sĩ', awayScore: 1, winner: 'home', date: '04/07/2026' },
      { id: 'wc26-r16-3', homeTeam: 'Pháp', homeScore: 3, awayTeam: 'Mỹ', awayScore: 0, winner: 'home', date: '05/07/2026' },
      { id: 'wc26-r16-4', homeTeam: 'Brazil', homeScore: 2, awayTeam: 'Nhật Bản', awayScore: 0, winner: 'home', date: '05/07/2026' },
      { id: 'wc26-r16-5', homeTeam: 'Tây Ban Nha', homeScore: 2, awayTeam: 'Maroc', awayScore: 1, winner: 'home', info: 'Hiệp phụ', date: '06/07/2026' },
      { id: 'wc26-r16-6', homeTeam: 'Đức', homeScore: 3, awayTeam: 'Canada', awayScore: 2, winner: 'home', date: '06/07/2026' },
      { id: 'wc26-r16-7', homeTeam: 'Anh', homeScore: 2, awayTeam: 'Senegal', awayScore: 0, winner: 'home', date: '07/07/2026' },
      { id: 'wc26-r16-8', homeTeam: 'Ý', homeScore: 1, awayTeam: 'Bỉ', awayScore: 0, winner: 'home', date: '07/07/2026' },
    ],
  },
  {
    title: 'Tứ kết',
    matches: [
      { id: 'wc26-qf1', homeTeam: 'Argentina', homeScore: 3, awayTeam: 'Bồ Đào Nha', awayScore: 2, winner: 'home', info: 'Hiệp phụ', date: '10/07/2026' },
      { id: 'wc26-qf2', homeTeam: 'Pháp', homeScore: 1, awayTeam: 'Brazil', awayScore: 2, winner: 'away', date: '10/07/2026' },
      { id: 'wc26-qf3', homeTeam: 'Tây Ban Nha', homeScore: 2, awayTeam: 'Đức', awayScore: 1, winner: 'home', date: '11/07/2026' },
      { id: 'wc26-qf4', homeTeam: 'Anh', homeScore: 1, awayTeam: 'Ý', awayScore: 0, winner: 'home', date: '11/07/2026' },
    ],
  },
  {
    title: 'Bán kết',
    matches: [
      { id: 'wc26-sf1', homeTeam: 'Argentina', homeScore: 2, awayTeam: 'Brazil', awayScore: 1, winner: 'home', date: '14/07/2026' },
      { id: 'wc26-sf2', homeTeam: 'Tây Ban Nha', homeScore: 1, awayTeam: 'Anh', awayScore: 0, winner: 'home', date: '15/07/2026' },
    ],
  },
  {
    title: 'Chung kết',
    matches: [
      { id: 'wc26-f', homeTeam: 'Argentina', homeScore: 3, awayTeam: 'Tây Ban Nha', awayScore: 2, winner: 'home', info: 'Pen: 4-2 (Chung kết)', date: '19/07/2026' },
      { id: 'wc26-3rd', homeTeam: 'Brazil', homeScore: 2, awayTeam: 'Anh', awayScore: 1, winner: 'home', info: 'Tranh hạng ba', date: '18/07/2026' },
    ],
  },
];

const uclMatches: BracketRound[] = [
  {
    title: 'Tứ kết',
    matches: [
      { id: 'ucl-qf1', homeTeam: 'Arsenal', homeScore: 2, awayTeam: 'Bayern Munich', awayScore: 3, winner: 'away', info: 'Lượt đi: 2-2, Lượt về: 0-1' },
      { id: 'ucl-qf2', homeTeam: 'Real Madrid', homeScore: 4, awayTeam: 'Man City', awayScore: 4, winner: 'home', info: 'Pen: 4-3 (Lượt đi: 3-3, Lượt về: 1-1)' },
      { id: 'ucl-qf3', homeTeam: 'Atletico Madrid', homeScore: 4, awayTeam: 'Dortmund', awayScore: 5, winner: 'away', info: 'Lượt đi: 2-1, Lượt về: 2-4' },
      { id: 'ucl-qf4', homeTeam: 'PSG', homeScore: 6, awayTeam: 'Barcelona', awayScore: 4, winner: 'home', info: 'Lượt đi: 2-3, Lượt về: 4-1' },
    ],
  },
  {
    title: 'Bán kết',
    matches: [
      { id: 'ucl-sf1', homeTeam: 'Bayern Munich', homeScore: 3, awayTeam: 'Real Madrid', awayScore: 4, winner: 'away', info: 'Lượt đi: 2-2, Lượt về: 1-2' },
      { id: 'ucl-sf2', homeTeam: 'Dortmund', homeScore: 2, awayTeam: 'PSG', awayScore: 0, winner: 'home', info: 'Lượt đi: 1-0, Lượt về: 1-0' },
    ],
  },
  {
    title: 'Chung kết',
    matches: [
      { id: 'ucl-f', homeTeam: 'Real Madrid', homeScore: 2, awayTeam: 'Dortmund', awayScore: 0, winner: 'home', info: 'Sân Wembley (London)' },
    ],
  },
];

export const tournamentBrackets: Record<string, BracketRound[]> = {
  '3': uclMatches,
  'CL': uclMatches,
  'WC_2022': wc2022Matches,
  'WC_2026': wc2026Matches,
  'WC': wc2026Matches, // default points to 2026
  'EC': [
    {
      title: 'Vòng 1/8',
      matches: [
        { id: 'euro-r16-1', homeTeam: 'Tây Ban Nha', homeScore: 4, awayTeam: 'Georgia', awayScore: 1, winner: 'home', date: '01/07/2024' },
        { id: 'euro-r16-2', homeTeam: 'Đức', homeScore: 2, awayTeam: 'Đan Mạch', awayScore: 0, winner: 'home', date: '30/06/2024' },
        { id: 'euro-r16-3', homeTeam: 'Bồ Đào Nha', homeScore: 0, awayTeam: 'Slovenia', awayScore: 0, winner: 'home', info: 'Pen: 3-0', date: '02/07/2024' },
        { id: 'euro-r16-4', homeTeam: 'Pháp', homeScore: 1, awayTeam: 'Bỉ', awayScore: 0, winner: 'home', date: '01/07/2024' },
        { id: 'euro-r16-5', homeTeam: 'Romania', homeScore: 0, awayTeam: 'Hà Lan', awayScore: 3, winner: 'away', date: '02/07/2024' },
        { id: 'euro-r16-6', homeTeam: 'Áo', homeScore: 1, awayTeam: 'Thổ Nhĩ Kỳ', awayScore: 2, winner: 'away', date: '03/07/2024' },
        { id: 'euro-r16-7', homeTeam: 'Anh', homeScore: 2, awayTeam: 'Slovakia', awayScore: 1, winner: 'home', info: 'Hiệp phụ', date: '30/06/2024' },
        { id: 'euro-r16-8', homeTeam: 'Thụy Sĩ', homeScore: 2, awayTeam: 'Ý', awayScore: 0, winner: 'home', date: '29/06/2024' },
      ],
    },
    {
      title: 'Tứ kết',
      matches: [
        { id: 'euro-qf1', homeTeam: 'Tây Ban Nha', homeScore: 2, awayTeam: 'Đức', awayScore: 1, winner: 'home', info: 'Hiệp phụ', date: '05/07/2024' },
        { id: 'euro-qf2', homeTeam: 'Bồ Đào Nha', homeScore: 0, awayTeam: 'Pháp', awayScore: 0, winner: 'away', info: 'Pen: 3-5', date: '06/07/2024' },
        { id: 'euro-qf3', homeTeam: 'Hà Lan', homeScore: 2, awayTeam: 'Thổ Nhĩ Kỳ', awayScore: 1, winner: 'home', date: '07/07/2024' },
        { id: 'euro-qf4', homeTeam: 'Anh', homeScore: 1, awayTeam: 'Thụy Sĩ', awayScore: 1, winner: 'home', info: 'Pen: 5-3', date: '06/07/2024' },
      ],
    },
    {
      title: 'Bán kết',
      matches: [
        { id: 'euro-sf1', homeTeam: 'Tây Ban Nha', homeScore: 2, awayTeam: 'Pháp', awayScore: 1, winner: 'home', date: '10/07/2024' },
        { id: 'euro-sf2', homeTeam: 'Hà Lan', homeScore: 1, awayTeam: 'Anh', awayScore: 2, winner: 'away', date: '11/07/2024' },
      ],
    },
    {
      title: 'Chung kết',
      matches: [
        { id: 'euro-f', homeTeam: 'Tây Ban Nha', homeScore: 2, awayTeam: 'Anh', awayScore: 1, winner: 'home', date: '15/07/2024' },
      ],
    },
  ],
};
