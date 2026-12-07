// A small BUILT-IN list of popular places, used for search suggestions.
// This is NOT live Naver data. Anything not in this list can still be
// searched on Naver Map and added manually.
export const POPULAR_PLACES = [
  { name: 'Gyeongbokgung Palace', koreanName: '경복궁', address: '서울 종로구 사직로 161' },
  { name: 'Changdeokgung Palace', koreanName: '창덕궁', address: '서울 종로구 율곡로 99' },
  { name: 'Changgyeonggung Palace', koreanName: '창경궁', address: '서울 종로구 창경궁로 185' },
  { name: 'Deoksugung Palace', koreanName: '덕수궁', address: '서울 중구 세종대로 99' },
  { name: 'Gwanghwamun Square', koreanName: '광화문광장', address: '서울 종로구 세종대로 172' },
  { name: 'Bukchon Hanok Village', koreanName: '북촌한옥마을', address: '서울 종로구 계동길 37' },
  { name: 'Insadong', koreanName: '인사동', address: '서울 종로구 인사동길' },
  { name: 'Ikseon-dong Hanok Street', koreanName: '익선동 한옥거리', address: '서울 종로구 익선동' },
  { name: 'Jogyesa Temple', koreanName: '조계사', address: '서울 종로구 우정국로 55' },
  { name: 'Cheonggyecheon Stream', koreanName: '청계천', address: '서울 종로구 청계천로' },
  { name: 'Tongin Market', koreanName: '통인시장', address: '서울 종로구 자하문로15길 18' },
  { name: 'Gwangjang Market', koreanName: '광장시장', address: '서울 종로구 창경궁로 88' },
  { name: 'Namdaemun Market', koreanName: '남대문시장', address: '서울 중구 남대문시장4길 21' },
  { name: 'Myeongdong', koreanName: '명동', address: '서울 중구 명동' },
  { name: 'Myeongdong Cathedral', koreanName: '명동성당', address: '서울 중구 명동길 74' },
  { name: 'Dongdaemun Design Plaza (DDP)', koreanName: '동대문디자인플라자', address: '서울 중구 을지로 281', aliases: ['ddp', 'dongdaemun'] },
  { name: 'N Seoul Tower', koreanName: '남산서울타워', address: '서울 용산구 남산공원길 105', aliases: ['namsan tower', 'seoul tower'] },
  { name: 'National Museum of Korea', koreanName: '국립중앙박물관', address: '서울 용산구 서빙고로 137' },
  { name: 'Itaewon', koreanName: '이태원', address: '서울 용산구 이태원동' },
  { name: 'Seoul Central Mosque', koreanName: '서울중앙성원', address: '서울 용산구 우사단로10길 39', aliases: ['mosque', 'masjid', 'itaewon mosque'] },
  { name: 'Seoul Station', koreanName: '서울역', address: '서울 용산구 한강대로 405' },
  { name: 'Lotte Mart Seoul Station', koreanName: '롯데마트 서울역점', address: '서울 중구 청파로 426' },
  { name: 'Hongdae', koreanName: '홍대', address: '서울 마포구 서교동', aliases: ['hongik'] },
  { name: 'Mangwon Market', koreanName: '망원시장', address: '서울 마포구 포은로8길 14' },
  { name: 'Yeouido Hangang Park', koreanName: '여의도한강공원', address: '서울 영등포구 여의동로 330' },
  { name: 'The Hyundai Seoul', koreanName: '더현대 서울', address: '서울 영등포구 여의대로 108' },
  { name: 'Noryangjin Fish Market', koreanName: '노량진수산시장', address: '서울 동작구 노들로 674' },
  { name: 'Banpo Hangang Park', koreanName: '반포한강공원', address: '서울 서초구 신반포로11길 40' },
  { name: 'Seongsu-dong', koreanName: '성수동', address: '서울 성동구 성수동' },
  { name: 'Seoul Forest', koreanName: '서울숲', address: '서울 성동구 뚝섬로 273' },
  { name: 'Starfield COEX Mall', koreanName: '스타필드 코엑스몰', address: '서울 강남구 영동대로 513', aliases: ['coex', 'starfield library', '별마당도서관'] },
  { name: 'Bongeunsa Temple', koreanName: '봉은사', address: '서울 강남구 봉은사로 531' },
  { name: 'Gangnam Station', koreanName: '강남역', address: '서울 강남구 강남대로' },
  { name: 'Lotte World Tower (Seoul Sky)', koreanName: '롯데월드타워', address: '서울 송파구 올림픽로 300', aliases: ['seoul sky'] },
  { name: 'Lotte World', koreanName: '롯데월드', address: '서울 송파구 올림픽로 240' },
  { name: 'Incheon International Airport', koreanName: '인천국제공항', address: '인천 중구 공항로 272', aliases: ['icn', 'airport'] },
  { name: 'Gimpo International Airport', koreanName: '김포국제공항', address: '서울 강서구 하늘길 112', aliases: ['gmp', 'airport'] },
  { name: 'Nami Island', koreanName: '남이섬', address: '강원 춘천시 남산면 남이섬길 1' },
  { name: 'The Garden of Morning Calm', koreanName: '아침고요수목원', address: '경기 가평군 상면 수목원로 432' },
  { name: 'Everland', koreanName: '에버랜드', address: '경기 용인시 처인구 포곡읍 에버랜드로 199' },
  { name: 'Suwon Hwaseong Fortress', koreanName: '수원화성', address: '경기 수원시 팔달구' },
]

const normalize = (s) => (s || '').toLowerCase().replace(/[\s\-()]/g, '')

// Simple text match on English name, Korean name and aliases.
export function searchPlaces(query, limit = 6) {
  const q = normalize(query)
  if (!q) return []
  const scored = []
  for (const place of POPULAR_PLACES) {
    const fields = [place.name, place.koreanName, ...(place.aliases || [])].map(normalize)
    let score = -1
    if (fields.some((f) => f.startsWith(q))) score = 2
    else if (fields.some((f) => f.includes(q))) score = 1
    if (score >= 0) scored.push({ place, score })
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.place)
}
