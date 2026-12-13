// Trip itinerary for 13–17 Jan 2027 (imported from korea-2027-itinerary.json;
// walking rides, Korean names and addresses left out; Day 1 airport ride changed to Limousine Bus 6701).
// Used when the shared trip is first set up, and once to replace the old itinerary.
// Change ITINERARY_VERSION only if this list should replace the trip's itinerary again.
export const ITINERARY_VERSION = 'korea-2027-itinerary-v4'

const KRW = (amount) => ({ amount, currency: 'KRW', category: 'Transport' })

export const ITINERARY = [
  {
    day: 1,
    title: "Arrival, Namdaemun & Cheonggyecheon",
    items: [
      {
        id: "d1-01",
        name: "Incheon International Airport",
        time: "06:20",
        endTime: "08:30",
        notes: "Imigresen + ambil bagasi. Beli/top-up T-money di convenience store.",
        visited: false,
      },
      {
        id: "d1-02",
        type: 'transport',
        legs: [
          { id: "d1-02-1", mode: "Bus", from: "Incheon Airport (Airport Limousine Bus 6701)", to: "Myeongdong" },
        ],
        fee: null,
      },
      {
        id: "d1-03",
        name: "Dadu House Myeongdong",
        time: "10:30",
        endTime: "11:45",
        notes: "Simpan beg dan rehat sekejap.",
        visited: false,
      },
      {
        id: "d1-04",
        name: "BSJ Chicken Myeongdong",
        time: "12:00",
        endTime: "13:15",
        notes: "Lunch ayam goreng halal. Semak lokasi tepat dan waktu buka di Naver Map.",
        visited: false,
      },
      {
        id: "d1-05",
        name: "Namdaemun Market",
        time: "13:30",
        endTime: "14:45",
        notes: "Souvenir dan barang murah. Kebanyakan kedai tutup sekitar 5 PM.",
        visited: false,
      },
      {
        id: "d1-06",
        name: "Deoksugung + Stone Wall Road",
        time: "15:00",
        endTime: "16:15",
        notes: "Istana kecil dekat City Hall, jalan kaki di Stone Wall Road.",
        visited: false,
      },
      {
        id: "d1-07",
        name: "Cheonggyecheon Stream",
        time: "16:30",
        endTime: "17:30",
        notes: "Mula dari Cheonggye Plaza, jalan ke timur. Sunset ~5:35 PM. Seoul Lantern Festival menyala 6–11 PM.",
        visited: false,
      },
      {
        id: "d1-08",
        name: "Jayeondo Salt Bread (Ikseon-dong)",
        time: "17:45",
        endTime: "18:15",
        notes: "Singgah 10–20 min. Roti panas keluar pukul 5:00 & 6:30 PM.",
        visited: false,
      },
      {
        id: "d1-09",
        type: 'transport',
        legs: [
          { id: "d1-09-1", mode: "Subway", from: "Jongno 3-ga (Line 3, masuk Exit 4 / 6)", to: "Chungmuro (tukar ke Line 4)" },
          { id: "d1-09-2", mode: "Subway", from: "Chungmuro (Line 4)", to: "Myeongdong (keluar Exit terdekat hotel)" },
        ],
        fee: null,
      },
    ],
  },
  {
    day: 2,
    title: "Nami Island Day",
    items: [
      {
        id: "d2-01",
        name: "Sarapan dekat hotel",
        time: "07:45",
        endTime: "08:15",
        notes: "",
        visited: false,
      },
      {
        id: "d2-02",
        type: 'transport',
        legs: [
          { id: "d2-02-1", mode: "Subway", from: "Myeongdong (Line 4, masuk Exit terdekat hotel)", to: "Dongdaemun (tukar ke Line 1)" },
          { id: "d2-02-2", mode: "Subway", from: "Dongdaemun (Line 1)", to: "Cheongnyangni (tak keluar, ikut papan tanda ITX)" },
        ],
        fee: null,
      },
      {
        id: "d2-03",
        type: 'transport',
        legs: [
          { id: "d2-03-1", mode: "Train", from: "Cheongnyangni (ITX-Cheongchun 9:10 AM)", to: "Gapyeong Station (9:49 AM)" },
        ],
        fee: KRW(5700),
      },
      {
        id: "d2-04",
        type: 'transport',
        legs: [
          { id: "d2-04-1", mode: "Taxi", from: "Gapyeong Station", to: "Nami Island Wharf" },
        ],
        fee: KRW(6000),
      },
      {
        id: "d2-05",
        name: "Nami Island",
        time: "10:20",
        endTime: "12:30",
        notes: "Tiket masuk termasuk feri (5 min). Metasequoia Lane, salji.",
        visited: false,
      },
      {
        id: "d2-06",
        name: "Asian Family Restaurant Dongmoon",
        time: "12:30",
        endTime: "13:30",
        notes: "Lunch halal (KMF). Solat di surau belakang restoran.",
        visited: false,
      },
      {
        id: "d2-07",
        name: "Nami Island (sambung)",
        time: "13:30",
        endTime: "16:15",
        notes: "Jalan-jalan pusingan terakhir. Mula ke jeti 4:15 PM.",
        visited: false,
      },
      {
        id: "d2-08",
        type: 'transport',
        legs: [
          { id: "d2-08-1", mode: "Ferry", from: "Nami Island", to: "Gapyeong Wharf" },
          { id: "d2-08-2", mode: "Taxi", from: "Gapyeong Wharf", to: "Gapyeong Station" },
        ],
        fee: KRW(6000),
      },
      {
        id: "d2-09",
        type: 'transport',
        legs: [
          { id: "d2-09-1", mode: "Train", from: "Gapyeong Station (ITX 5:15 PM)", to: "Cheongnyangni" },
        ],
        fee: KRW(5700),
      },
      {
        id: "d2-10",
        type: 'transport',
        legs: [
          { id: "d2-10-1", mode: "Subway", from: "Cheongnyangni (Line 1)", to: "Dongdaemun (tukar ke Line 4)" },
          { id: "d2-10-2", mode: "Subway", from: "Dongdaemun (Line 4)", to: "Dongdaemun History & Culture Park (keluar Exit ?, semak)" },
        ],
        fee: null,
      },
      {
        id: "d2-11",
        name: "Nyunyu Dongdaemun",
        time: "18:30",
        endTime: "19:45",
        notes: "Aksesori harga borong. Buka 11 AM – 5 AM.",
        visited: false,
      },
      {
        id: "d2-12",
        type: 'transport',
        legs: [
          { id: "d2-12-1", mode: "Subway", from: "Dongdaemun History & Culture Park (Line 4, masuk Exit ?, semak)", to: "Myeongdong (keluar Exit terdekat hotel)" },
        ],
        fee: null,
      },
      {
        id: "d2-13",
        name: "Busan Jib Myeongdong",
        time: "20:15",
        endTime: "21:30",
        notes: "Dinner halal (KMF-certified).",
        visited: false,
      },
    ],
  },
  {
    day: 3,
    title: "Ski Day & Jjimjilbang Night",
    items: [
      {
        id: "d3-01",
        name: "Beli bekal di convenience store",
        time: "06:45",
        endTime: "07:00",
        notes: "Resort tak ada pilihan halal yang disahkan. Semak label.",
        visited: false,
      },
      {
        id: "d3-02",
        name: "Klook meeting point (Myeongdong)",
        time: "07:00",
        endTime: "07:15",
        notes: "Ikut lokasi dan masa pickup dalam baucar.",
        visited: false,
      },
      {
        id: "d3-03",
        type: 'transport',
        legs: [
          { id: "d3-03-1", mode: "Bus", from: "Myeongdong (Klook tour bus)", to: "Elysian Gangchon" },
        ],
        fee: null,
      },
      {
        id: "d3-04",
        name: "Elysian Gangchon Ski Resort",
        time: "09:30",
        endTime: "16:30",
        notes: "Ski / snowboard dan lesson.",
        visited: false,
      },
      {
        id: "d3-05",
        type: 'transport',
        legs: [
          { id: "d3-05-1", mode: "Bus", from: "Elysian Gangchon (Klook tour bus)", to: "Myeongdong" },
        ],
        fee: null,
      },
      {
        id: "d3-06",
        type: 'transport',
        legs: [
          { id: "d3-06-1", mode: "Subway", from: "Myeongdong (Line 4, masuk Exit terdekat hotel)", to: "Chungmuro (tukar ke Line 3)" },
          { id: "d3-06-2", mode: "Subway", from: "Chungmuro (Line 3)", to: "Gyodae (tukar ke Line 2)" },
          { id: "d3-06-3", mode: "Subway", from: "Gyodae (Line 2)", to: "Yeoksam (keluar Exit 6)" },
        ],
        fee: null,
      },
      {
        id: "d3-07",
        name: "Yang Good BBQ",
        time: "19:15",
        endTime: "20:30",
        notes: "BBQ halal. Walk in (tak terima tempahan pelancong). Buka sampai 10 PM. Semak alamat terkini di Naver Map.",
        visited: false,
      },
      {
        id: "d3-08",
        type: 'transport',
        legs: [
          { id: "d3-08-1", mode: "Subway", from: "Yeoksam (Line 2, masuk Exit 6)", to: "Dongdaemun History & Culture Park (keluar Exit 14)" },
        ],
        fee: null,
      },
      {
        id: "d3-09",
        name: "SPAREX Jjimjilbang Goodmorning City",
        time: "21:30",
        endTime: "23:00",
        notes: "Buka 24 jam. Beli tiket night time (20:00–05:00). Bawa pakaian yang menutup aurat.",
        visited: false,
      },
      {
        id: "d3-10",
        type: 'transport',
        legs: [
          { id: "d3-10-1", mode: "Subway", from: "Dongdaemun History & Culture Park (Line 4, masuk Exit 14)", to: "Myeongdong (keluar Exit terdekat hotel)" },
        ],
        fee: null,
      },
    ],
  },
  {
    day: 4,
    title: "Palace, Hanok & Ice Skating",
    items: [
      {
        id: "d4-01",
        type: 'transport',
        legs: [
          { id: "d4-01-1", mode: "Subway", from: "Myeongdong (Line 4, masuk Exit terdekat hotel)", to: "Chungmuro (tukar ke Line 3)" },
          { id: "d4-01-2", mode: "Subway", from: "Chungmuro (Line 3)", to: "Gyeongbokgung (keluar Exit 5)" },
        ],
        fee: null,
      },
      {
        id: "d4-02",
        name: "Hanbok rental + Gyeongbokgung Palace",
        time: "08:30",
        endTime: "11:30",
        notes: "Masuk free kalau pakai hanbok. Royal guard ceremony 10 AM. Winter: 9 AM – 5 PM, tutup Selasa.",
        visited: false,
      },
      {
        id: "d4-03",
        name: "Iftar",
        time: "11:45",
        endTime: "12:45",
        notes: "Lunch halal (KMF) dalam hanok. Buka 11:30 AM – 7:30 PM.",
        visited: false,
      },
      {
        id: "d4-04",
        type: 'transport',
        legs: [
          { id: "d4-04-1", mode: "Subway", from: "Gyeongbokgung (Line 3, masuk Exit 2, semak)", to: "Anguk (keluar Exit 2)" },
        ],
        fee: null,
      },
      {
        id: "d4-05",
        name: "Bukchon Hanok Village",
        time: "13:00",
        endTime: "14:15",
        notes: "Pelancong dibenarkan 10 AM – 5 PM. Senyap, kawasan kediaman.",
        visited: false,
      },
      {
        id: "d4-06",
        type: 'transport',
        legs: [
          { id: "d4-06-1", mode: "Subway", from: "Anguk (Line 3, masuk Exit 2)", to: "Chungmuro (tukar ke Line 4)" },
          { id: "d4-06-2", mode: "Subway", from: "Chungmuro (Line 4)", to: "Hyehwa (keluar Exit 2)" },
        ],
        fee: null,
      },
      {
        id: "d4-07",
        name: "Ihwa Mural Village",
        time: "14:45",
        endTime: "15:45",
        notes: "Dari Hyehwa Exit 2, jalan mendaki 10–15 min.",
        visited: false,
      },
      {
        id: "d4-08",
        type: 'transport',
        legs: [
          { id: "d4-08-1", mode: "Subway", from: "Hyehwa (Line 4, masuk Exit 2)", to: "Dongdaemun History & Culture Park (tukar ke Line 2)" },
          { id: "d4-08-2", mode: "Subway", from: "Dongdaemun History & Culture Park (Line 2)", to: "Konkuk Univ. (tukar ke Line 7)" },
          { id: "d4-08-3", mode: "Subway", from: "Konkuk Univ. (Line 7)", to: "Jayang (keluar Exit 2)" },
        ],
        fee: null,
      },
      {
        id: "d4-09",
        name: "Ttukseom Hangang Park",
        time: "16:30",
        endTime: "17:50",
        notes: "Sunset tepi Sungai Han ~5:35 PM. Sebelah Jayang Station.",
        visited: false,
      },
      {
        id: "d4-10",
        type: 'transport',
        legs: [
          { id: "d4-10-1", mode: "Subway", from: "Jayang (Line 7, masuk Exit 2)", to: "Konkuk Univ. (tukar ke Line 2)" },
          { id: "d4-10-2", mode: "Subway", from: "Konkuk Univ. (Line 2)", to: "City Hall (keluar Exit 5)" },
        ],
        fee: null,
      },
      {
        id: "d4-11",
        name: "Seoul Plaza Ice Rink",
        time: "18:45",
        endTime: "20:15",
        notes: "₩1,000 sejam, termasuk skate & helmet. Bawa glove. Buka sampai 12:30 AM hari Sabtu. Tak ada dinner.",
        visited: false,
      },
    ],
  },
  {
    day: 5,
    title: "Shopping Day: Seongsu, COEX & Myeongdong",
    items: [
      {
        id: "d5-01",
        name: "Sarapan + kemas barang",
        time: "09:00",
        endTime: "09:45",
        notes: "Check-out kalau perlu, tinggalkan beg di hotel.",
        visited: false,
      },
      {
        id: "d5-02",
        type: 'transport',
        legs: [
          { id: "d5-02-1", mode: "Subway", from: "Euljiro 1-ga (Line 2, arah Wangsimni, masuk Exit 5 / 6)", to: "Seongsu (keluar Exit 4)" },
        ],
        fee: null,
      },
      {
        id: "d5-03",
        name: "Seongsu-dong",
        time: "10:30",
        endTime: "12:00",
        notes: "Café, Olive Young N, Nyunyu Seongsu, pop-up. Kedai buka ~11 AM.",
        visited: false,
      },
      {
        id: "d5-04",
        name: "Jayeondo Salt Bread (Seongsu)",
        time: "12:00",
        endTime: "12:20",
        notes: "Singgah 10–20 min. Boleh jadi snek pengganti lunch.",
        visited: false,
      },
      {
        id: "d5-05",
        type: 'transport',
        legs: [
          { id: "d5-05-1", mode: "Subway", from: "Seongsu (Line 2, arah Jamsil, masuk Exit 4)", to: "Samseong (keluar Exit 6, terus ke COEX)" },
        ],
        fee: null,
      },
      {
        id: "d5-06",
        name: "Starfield Library + COEX Mall",
        time: "12:45",
        endTime: "15:45",
        notes: "Free, 10:30 AM – 10 PM. Solat Zohor di musolla COEX. Tak ada lunch.",
        visited: false,
      },
      {
        id: "d5-07",
        type: 'transport',
        legs: [
          { id: "d5-07-1", mode: "Subway", from: "Samseong (Line 2, masuk Exit 6)", to: "Hapjeong (keluar Exit ?, semak)" },
        ],
        fee: null,
      },
      {
        id: "d5-08",
        name: "Gosame Hapjeong",
        time: "16:30",
        endTime: "17:45",
        notes: "Ikan mackerel bakar + sotong pedas. 11 AM – 9 PM, break 3:00–4:30 PM. Semak buka hari Ahad.",
        visited: false,
      },
      {
        id: "d5-09",
        type: 'transport',
        legs: [
          { id: "d5-09-1", mode: "Subway", from: "Hapjeong (Line 2, masuk Exit ?, semak)", to: "Euljiro 1-ga (keluar Exit 7 ke Lotte, semak)" },
        ],
        fee: null,
      },
      {
        id: "d5-10",
        name: "Myeongdong – Olive Young & Lotte",
        time: "18:30",
        endTime: "21:30",
        notes: "Last-minute shopping sampai malam.",
        visited: false,
      },
    ],
  },
]
