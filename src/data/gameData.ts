import type {
  BoardTile,
  CardSetId,
  ChallengeItem,
  EvangelismCard,
  PawnColor,
  RowNumber,
} from '../types/game.ts';

export const PAWN_COLORS: PawnColor[] = [
  { id: 'crimson', labelId: 'Merah Marun', labelEn: 'Crimson', hex: '#BE3A3A', ring: '#F6B8B8' },
  { id: 'sapphire', labelId: 'Biru Safir', labelEn: 'Sapphire', hex: '#2660A4', ring: '#B5D2F5' },
  { id: 'emerald', labelId: 'Hijau Zamrud', labelEn: 'Emerald', hex: '#237A4B', ring: '#B4E6C9' },
  { id: 'amber', labelId: 'Emas Amber', labelEn: 'Amber Gold', hex: '#C98A1C', ring: '#F5DFB0' },
];

export const SET_COLORS: Record<CardSetId, string> = {
  nubuatan: '#E8B931',
  janji_keturunan: '#D4712A',
  kelahiran: '#2F7EC0',
  tiga_majus: '#703C8C',
  lima_roti: '#1E737D',
  awal_pelayanan: '#2B7A4B',
  kemenangan: '#BE3A3A',
  perjamuan: '#9A3E57',
  gospel: '#C49A2C',
};

export interface SetMeta {
  id: CardSetId;
  rowNumber: RowNumber;
  labelId: string;
  labelEn: string;
  cardIds: string[];
  color: string;
}

export const STORY_SETS: SetMeta[] = [
  {
    id: 'nubuatan',
    rowNumber: 1,
    labelId: 'Nubuatan',
    labelEn: 'Prophecy',
    cardIds: ['mikha', 'yesaya'],
    color: SET_COLORS.nubuatan,
  },
  {
    id: 'janji_keturunan',
    rowNumber: 1,
    labelId: 'Janji Keturunan',
    labelEn: 'Promise of Offspring',
    cardIds: ['abraham', 'ishak', 'yakub'],
    color: SET_COLORS.janji_keturunan,
  },
  {
    id: 'kelahiran',
    rowNumber: 2,
    labelId: 'Kelahiran Tuhan',
    labelEn: 'Birth of Christ',
    cardIds: ['palungan', 'kain-lampin'],
    color: SET_COLORS.kelahiran,
  },
  {
    id: 'tiga_majus',
    rowNumber: 2,
    labelId: 'Tiga Orang Majus',
    labelEn: 'The Three Wise Men',
    cardIds: ['emas', 'kemenyan', 'mur'],
    color: SET_COLORS.tiga_majus,
  },
  {
    id: 'lima_roti',
    rowNumber: 3,
    labelId: 'Lima Roti & Dua Ikan',
    labelEn: 'Five Loaves & Two Fish',
    cardIds: ['lima-roti', 'dua-ikan'],
    color: SET_COLORS.lima_roti,
  },
  {
    id: 'awal_pelayanan',
    rowNumber: 3,
    labelId: 'Awal Pelayanan',
    labelEn: 'Early Ministry',
    cardIds: ['sungai-yordan', 'padang-gurun', 'galilea'],
    color: SET_COLORS.awal_pelayanan,
  },
  {
    id: 'kemenangan',
    rowNumber: 4,
    labelId: 'Kemenangan',
    labelEn: 'Victory',
    cardIds: ['disalibkan', 'kubur', 'bangkit'],
    color: SET_COLORS.kemenangan,
  },
  {
    id: 'perjamuan',
    rowNumber: 4,
    labelId: 'Perjamuan Kudus',
    labelEn: "The Lord's Supper",
    cardIds: ['roti', 'anggur'],
    color: SET_COLORS.perjamuan,
  },
];

export const GOSPEL_CARD_IDS = ['matius', 'markus', 'lukas', 'yohanes'];

export const ROW_CARD_IDS: Record<RowNumber, string[]> = {
  1: ['mikha', 'yesaya', 'abraham', 'ishak', 'yakub', 'matius'],
  2: ['palungan', 'kain-lampin', 'markus', 'emas', 'kemenyan', 'mur'],
  3: ['lima-roti', 'dua-ikan', 'sungai-yordan', 'padang-gurun', 'galilea', 'lukas'],
  4: ['disalibkan', 'kubur', 'bangkit', 'yohanes', 'roti', 'anggur'],
};

export const EVANGELISM_CARDS: EvangelismCard[] = [
  // Baris 1 — Nubuatan & Janji Keturunan
  {
    id: 'mikha',
    number: 1,
    setId: 'nubuatan',
    rowNumber: 1,
    isGospel: false,
    nameId: 'Mikha',
    nameEn: 'Micah',
    setLabelId: 'Nubuatan',
    setLabelEn: 'Prophecy',
    verseRefId: 'Mikha 7:18',
    verseRefEn: 'Micah 7:18',
    messageId:
      'Tuhan bukan sosok galak yang menunggu kita salah untuk menghukum. Hati-Nya justru selalu rindu memaafkan dan memeluk kita kembali.',
    messageEn:
      'God is not a harsh figure waiting for us to stumble so He can punish us. His heart always longs to forgive and welcome us back into His embrace.',
    imagePath: '/assets/cards/mikha.jpg',
    frontGradient: 'linear-gradient(135deg, #f9b54e 0%, #fde6c0 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.nubuatan,
  },
  {
    id: 'yesaya',
    number: 2,
    setId: 'nubuatan',
    rowNumber: 1,
    isGospel: false,
    nameId: 'Yesaya',
    nameEn: 'Isaiah',
    setLabelId: 'Nubuatan',
    setLabelEn: 'Prophecy',
    verseRefId: 'Yesaya 41:10',
    verseRefEn: 'Isaiah 41:10',
    messageId:
      'Waktu hidup terasa berat, kamu tidak harus memikulnya sendirian. Tuhan berjanji berjalan di sebelahmu dan memegangi tanganmu.',
    messageEn:
      'When life feels heavy, you never have to carry it alone. God promises to walk right beside you and hold firmly onto your hand.',
    imagePath: '/assets/cards/yesaya.jpg',
    frontGradient: 'linear-gradient(135deg, #4b61c9 0%, #c8c0da 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.nubuatan,
  },
  {
    id: 'abraham',
    number: 3,
    setId: 'janji_keturunan',
    rowNumber: 1,
    isGospel: false,
    nameId: 'Abraham',
    nameEn: 'Abraham',
    setLabelId: 'Janji Keturunan',
    setLabelEn: 'Promise of Offspring',
    verseRefId: 'Kejadian 18:14',
    verseRefEn: 'Genesis 18:14',
    messageId:
      'Jika menurut hitungan manusia sudah buntu, di tangan Tuhan masih selalu ada jalan. Tidak ada masalah yang terlalu besar bagi mukjizat-Nya.',
    messageEn:
      'When every human calculation reaches a dead end, God still holds a way forward. No problem is ever too big for His miracle.',
    imagePath: '/assets/cards/abraham.jpg',
    frontGradient: 'linear-gradient(180deg, #161d66 0%, #6673b0 100%)',
    frontTextDark: false,
    bandColor: SET_COLORS.janji_keturunan,
  },
  {
    id: 'ishak',
    number: 4,
    setId: 'janji_keturunan',
    rowNumber: 1,
    isGospel: false,
    nameId: 'Ishak',
    nameEn: 'Isaac',
    setLabelId: 'Janji Keturunan',
    setLabelEn: 'Promise of Offspring',
    verseRefId: 'Kejadian 22:14',
    verseRefEn: 'Genesis 22:14',
    messageId:
      'Tuhan tahu kebutuhanmu bahkan sebelum kamu tahu cara menyelesaikannya. Di saat yang tepat, Ia pasti menyediakan jalan keluar.',
    messageEn:
      'God knows what you need even before you figure out how to solve it. At just the right time, He will faithfully provide a way out.',
    imagePath: '/assets/cards/ishak.jpg',
    frontGradient: 'linear-gradient(135deg, #5cc2f2 0%, #f4f19a 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.janji_keturunan,
  },
  {
    id: 'yakub',
    number: 5,
    setId: 'janji_keturunan',
    rowNumber: 1,
    isGospel: false,
    nameId: 'Yakub',
    nameEn: 'Jacob',
    setLabelId: 'Janji Keturunan',
    setLabelEn: 'Promise of Offspring',
    verseRefId: 'Kejadian 28:15',
    verseRefEn: 'Genesis 28:15',
    messageId:
      'Sejauh apa pun kamu pernah melangkah pergi atau merasa sepi, Tuhan tidak pernah benar-benar pergi. Kesetiaan-Nya tidak bergantung pada kesempurnaanmu.',
    messageEn:
      'No matter how far you have wandered or how lonely you feel, God has never truly left you. His faithfulness never depends on your perfection.',
    imagePath: '/assets/cards/yakub.jpg',
    frontGradient: 'linear-gradient(180deg, #1b2266 0%, #6873b0 100%)',
    frontTextDark: false,
    bandColor: SET_COLORS.janji_keturunan,
  },

  // Baris 2 — Kelahiran Tuhan & Tiga Orang Majus
  {
    id: 'palungan',
    number: 6,
    setId: 'kelahiran',
    rowNumber: 2,
    isGospel: false,
    nameId: 'Palungan',
    nameEn: 'Manger',
    setLabelId: 'Kelahiran Tuhan',
    setLabelEn: 'Birth of Christ',
    verseRefId: 'Matius 1:23',
    verseRefEn: 'Matthew 1:23',
    messageId:
      'Natal adalah mukjizat kedekatan: Tuhan memilih turun langsung ke dunia supaya kita bisa mengenal-Nya secara pribadi, bukan sekadar membayangkan-Nya dari jauh.',
    messageEn:
      'Christmas is the miracle of closeness: God chose to step directly into our world so we can know Him personally, not merely imagine Him from afar.',
    imagePath: '/assets/cards/palungan.jpg',
    frontGradient: 'linear-gradient(180deg, #161f66 0%, #6572b0 100%)',
    frontTextDark: false,
    bandColor: SET_COLORS.kelahiran,
  },
  {
    id: 'kain-lampin',
    number: 7,
    setId: 'kelahiran',
    rowNumber: 2,
    isGospel: false,
    nameId: 'Kain Lampin',
    nameEn: 'Swaddling Cloth',
    setLabelId: 'Kelahiran Tuhan',
    setLabelEn: 'Birth of Christ',
    verseRefId: 'Lukas 2:10-11',
    verseRefEn: 'Luke 2:10-11',
    messageId:
      'Kabar baik bukan hanya untuk orang hebat atau suci, melainkan juga untuk orang biasa seperti kita. Tuhan datang membawa sukacita yang tidak mudah hilang.',
    messageEn:
      'The good news is not only for the impressive or spotless, but for ordinary people like us. God came bringing a joy that cannot easily fade.',
    imagePath: '/assets/cards/kain-lampin.jpg',
    frontGradient: 'radial-gradient(circle at 50% 45%, #f5f5f7 0%, #3d4899 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.kelahiran,
  },
  {
    id: 'emas',
    number: 8,
    setId: 'tiga_majus',
    rowNumber: 2,
    isGospel: false,
    nameId: 'Emas',
    nameEn: 'Gold',
    setLabelId: 'Tiga Orang Majus',
    setLabelEn: 'The Three Wise Men',
    verseRefId: 'Matius 2:9-10',
    verseRefEn: 'Matthew 2:9-10',
    messageId:
      'Jika hatimu sungguh-sungguh mencari kebenaran, Tuhan sendiri yang akan menuntun langkahmu menuju-Nya.',
    messageEn:
      'If your heart sincerely searches for truth, God Himself will guide your steps straight toward Him.',
    imagePath: '/assets/cards/emas.jpg',
    frontGradient: 'linear-gradient(180deg, #18135b 0%, #522e73 100%)',
    frontTextDark: false,
    bandColor: SET_COLORS.tiga_majus,
  },
  {
    id: 'kemenyan',
    number: 9,
    setId: 'tiga_majus',
    rowNumber: 2,
    isGospel: false,
    nameId: 'Kemenyan',
    nameEn: 'Frankincense',
    setLabelId: 'Tiga Orang Majus',
    setLabelEn: 'The Three Wise Men',
    verseRefId: 'Mazmur 145:18',
    verseRefEn: 'Psalm 145:18',
    messageId:
      'Kamu tidak butuh kalimat doa yang puitis atau rumit untuk bicara dengan Tuhan. Saat kamu jujur memanggil-Nya, Ia hadir dan mendengar.',
    messageEn:
      'You do not need poetic or complicated words to speak with God. The moment you call on Him honestly, He is near and listening.',
    imagePath: '/assets/cards/kemenyan.jpg',
    frontGradient: 'linear-gradient(180deg, #191a59 0%, #5c3a7a 55%, #b898a8 100%)',
    frontTextDark: false,
    bandColor: SET_COLORS.tiga_majus,
  },
  {
    id: 'mur',
    number: 10,
    setId: 'tiga_majus',
    rowNumber: 2,
    isGospel: false,
    nameId: 'Mur',
    nameEn: 'Myrrh',
    setLabelId: 'Tiga Orang Majus',
    setLabelEn: 'The Three Wise Men',
    verseRefId: 'Mazmur 147:3',
    verseRefEn: 'Psalm 147:3',
    messageId:
      'Di balik senyuman, banyak orang menyimpan luka yang tidak diceritakan. Yesus peduli sampai ke detail rasa sakitmu dan sanggup memulihkannya.',
    messageEn:
      'Behind their smiles, many people carry unspoken wounds. Jesus cares down to the smallest detail of your pain and is able to heal it.',
    imagePath: '/assets/cards/mur.jpg',
    frontGradient: 'radial-gradient(circle at 50% 45%, #fff9db 0%, #f4c6cf 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.tiga_majus,
  },

  // Baris 3 — Lima Roti & Dua Ikan + Awal Pelayanan
  {
    id: 'lima-roti',
    number: 11,
    setId: 'lima_roti',
    rowNumber: 3,
    isGospel: false,
    nameId: 'Lima Roti',
    nameEn: 'Five Loaves',
    setLabelId: 'Lima Roti & Dua Ikan',
    setLabelEn: 'Five Loaves & Two Fish',
    verseRefId: 'Matius 14:19-20',
    verseRefEn: 'Matthew 14:19-20',
    messageId:
      'Tuhan sanggup mengubah hal paling sedikit di tangan kita menjadi berlimpah. Serahkan keterbatasanmu pada-Nya, lalu lihat cara-Nya bekerja.',
    messageEn:
      'God can turn the very little in our hands into more than enough. Place your limitations before Him and watch how He works.',
    imagePath: '/assets/cards/lima-roti.jpg',
    frontGradient: 'radial-gradient(circle at 50% 48%, #f8f7d9 0%, #6ed1f8 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.lima_roti,
  },
  {
    id: 'dua-ikan',
    number: 12,
    setId: 'lima_roti',
    rowNumber: 3,
    isGospel: false,
    nameId: 'Dua Ikan',
    nameEn: 'Two Fish',
    setLabelId: 'Lima Roti & Dua Ikan',
    setLabelEn: 'Five Loaves & Two Fish',
    verseRefId: 'Lukas 18:27',
    verseRefEn: 'Luke 18:27',
    messageId:
      'Terkadang kita berhenti berharap karena merasa jalan sudah tertutup. Selama Tuhan ada di pihakmu, cerita hidupmu belum selesai.',
    messageEn:
      'Sometimes we stop hoping because every road seems closed. As long as God is on your side, your story is far from over.',
    imagePath: '/assets/cards/dua-ikan.jpg',
    frontGradient: 'linear-gradient(135deg, #f9b04a 0%, #fae6c3 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.lima_roti,
  },
  {
    id: 'sungai-yordan',
    number: 13,
    setId: 'awal_pelayanan',
    rowNumber: 3,
    isGospel: false,
    nameId: 'Sungai Yordan',
    nameEn: 'Jordan River',
    setLabelId: 'Awal Pelayanan',
    setLabelEn: 'Early Ministry',
    verseRefId: 'Matius 3:16-17',
    verseRefEn: 'Matthew 3:16-17',
    messageId:
      'Di dalam Yesus, kita melihat betapa hangatnya hati Allah sebagai Bapa yang ingin mengenalmu sebagai anak yang dikasihi.',
    messageEn:
      'In Jesus, we see how warm the heart of God is — a loving Father who wants to know you as His cherished child.',
    imagePath: '/assets/cards/sungai-yordan.jpg',
    frontGradient: 'linear-gradient(135deg, #2d9bf0 0%, #a9d5f9 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.awal_pelayanan,
  },
  {
    id: 'padang-gurun',
    number: 14,
    setId: 'awal_pelayanan',
    rowNumber: 3,
    isGospel: false,
    nameId: 'Padang Gurun',
    nameEn: 'Wilderness',
    setLabelId: 'Awal Pelayanan',
    setLabelEn: 'Early Ministry',
    verseRefId: 'Ibrani 4:15-16',
    verseRefEn: 'Hebrews 4:15-16',
    messageId:
      'Jangan malu datang ke Tuhan saat kamu sedang jatuh atau lelah berjuang. Di titik terlemah itulah kasih karunia-Nya paling terasa dekat.',
    messageEn:
      'Never be ashamed to come to God when you have fallen or grown weary. It is right in your weakest moments that His grace feels closest.',
    imagePath: '/assets/cards/padang-gurun.jpg',
    frontGradient: 'linear-gradient(180deg, #f39543 0%, #f9cc7f 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.awal_pelayanan,
  },
  {
    id: 'galilea',
    number: 15,
    setId: 'awal_pelayanan',
    rowNumber: 3,
    isGospel: false,
    nameId: 'Galilea',
    nameEn: 'Galilee',
    setLabelId: 'Awal Pelayanan',
    setLabelEn: 'Early Ministry',
    verseRefId: 'Matius 4:23-24',
    verseRefEn: 'Matthew 4:23-24',
    messageId:
      'Ke mana pun Yesus datang, orang yang terluka dan tertekan dipulihkan. Kuasa-Nya tidak pernah berubah. Ia masih sanggup menjamah hidupmu hari ini.',
    messageEn:
      'Wherever Jesus went, the broken and burdened were restored. His power has never changed — He can still touch your life today.',
    imagePath: '/assets/cards/galilea.jpg',
    frontGradient: 'radial-gradient(circle at 50% 48%, #f8f7d8 0%, #7ad3fa 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.awal_pelayanan,
  },

  // Baris 4 — Perjamuan Kudus & Kemenangan
  {
    id: 'roti',
    number: 16,
    setId: 'perjamuan',
    rowNumber: 4,
    isGospel: false,
    nameId: 'Roti',
    nameEn: 'Bread',
    setLabelId: 'Perjamuan Kudus',
    setLabelEn: "The Lord's Supper",
    verseRefId: 'Yohanes 15:13',
    verseRefEn: 'John 15:13',
    messageId:
      'Yesus tidak mengasihimu sebatas ucapan. Ia memanggilmu sahabat dan membuktikannya lewat pengorbanan terbesar agar kamu dekat dengan Bapa.',
    messageEn:
      'Jesus does not love you with empty words. He calls you His friend and proved it through the greatest sacrifice to bring you close to the Father.',
    imagePath: '/assets/cards/roti.jpg',
    frontGradient: 'radial-gradient(circle at 50% 45%, #5561a6 0%, #86572e 100%)',
    frontTextDark: false,
    bandColor: SET_COLORS.perjamuan,
  },
  {
    id: 'anggur',
    number: 17,
    setId: 'perjamuan',
    rowNumber: 4,
    isGospel: false,
    nameId: 'Anggur',
    nameEn: 'Wine',
    setLabelId: 'Perjamuan Kudus',
    setLabelEn: "The Lord's Supper",
    verseRefId: '1 Yohanes 1:9',
    verseRefEn: '1 John 1:9',
    messageId:
      'Masa lalu yang kelam tidak harus menjadi tembok antara kamu dan Tuhan. Mukjizat pengampunan-Nya mampu memulihkan cerita hidup yang terasa rusak.',
    messageEn:
      'A dark past does not have to stand as a wall between you and God. The miracle of His forgiveness can restore a life that feels broken.',
    imagePath: '/assets/cards/anggur.jpg',
    frontGradient: 'radial-gradient(circle at 50% 48%, #f8e59b 0%, #a5649f 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.perjamuan,
  },
  {
    id: 'disalibkan',
    number: 18,
    setId: 'kemenangan',
    rowNumber: 4,
    isGospel: false,
    nameId: 'Disalibkan',
    nameEn: 'Crucified',
    setLabelId: 'Kemenangan',
    setLabelEn: 'Victory',
    verseRefId: 'Lukas 23:42-43',
    verseRefEn: 'Luke 23:42-43',
    messageId:
      'Kasih Tuhan tidak pernah berkata "sudah terlambat" atau "dosamu terlalu besar." Sekecil apa pun imanmu untuk datang hari ini, Yesus menyambutmu.',
    messageEn:
      'God’s love never says “it’s too late” or “your sin is too great.” However small your faith may feel today, Jesus welcomes you with open arms.',
    imagePath: '/assets/cards/disalibkan.jpg',
    frontGradient: 'linear-gradient(180deg, #523482 0%, #c6a5b5 58%, #f5c372 100%)',
    frontTextDark: false,
    bandColor: SET_COLORS.kemenangan,
  },
  {
    id: 'kubur',
    number: 19,
    setId: 'kemenangan',
    rowNumber: 4,
    isGospel: false,
    nameId: 'Kubur',
    nameEn: 'Tomb',
    setLabelId: 'Kemenangan',
    setLabelEn: 'Victory',
    verseRefId: 'Matius 28:2',
    verseRefEn: 'Matthew 28:2',
    messageId:
      'Batu paling berat dan kegelapan kubur tidak sanggup menghentikan rencana Tuhan. Kuasa yang sama sanggup menggeser hambatan besar dalam hidupmu.',
    messageEn:
      'The heaviest stone and the darkest tomb could not stop God’s plan. That very same power can roll away the greatest obstacles in your life.',
    imagePath: '/assets/cards/kubur.jpg',
    frontGradient: 'linear-gradient(180deg, #3c4d8c 0%, #d2c1c7 58%, #f3c891 100%)',
    frontTextDark: false,
    bandColor: SET_COLORS.kemenangan,
  },
  {
    id: 'bangkit',
    number: 20,
    setId: 'kemenangan',
    rowNumber: 4,
    isGospel: false,
    nameId: 'Bangkit',
    nameEn: 'Resurrected',
    setLabelId: 'Kemenangan',
    setLabelEn: 'Victory',
    verseRefId: 'Yohanes 11:25',
    verseRefEn: 'John 11:25',
    messageId:
      'Karena Yesus menang atas maut, hubungan kita dengan-Nya melampaui batas dunia ini. Bersama-Nya, bahkan kematian bukan lagi akhir dari harapan.',
    messageEn:
      'Because Jesus conquered death, our relationship with Him stretches beyond this world. With Him, even death is no longer the end of hope.',
    imagePath: '/assets/cards/bangkit.jpg',
    frontGradient: 'linear-gradient(180deg, #7492dc 0%, #f7cb88 72%, #86a076 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.kemenangan,
  },

  // 4 Injil (Spesial)
  {
    id: 'matius',
    number: 21,
    setId: 'gospel',
    rowNumber: 1,
    isGospel: true,
    nameId: 'Matius',
    nameEn: 'Matthew',
    setLabelId: '4 Injil',
    setLabelEn: '4 Gospels',
    verseRefId: 'Matius 11:28',
    verseRefEn: 'Matthew 11:28',
    messageId:
      'Jika pikiranmu sedang ramai dan hatimu lelah berpura-pura kuat, datanglah kepada Yesus apa adanya, Ia siap menenangkanmu.',
    messageEn:
      'If your mind feels crowded and your heart is tired of pretending to be strong, come to Jesus just as you are — He is ready to give you rest.',
    imagePath: '/assets/cards/matius.jpg',
    frontGradient: 'linear-gradient(135deg, #439ec7 0%, #e4f09f 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.gospel,
  },
  {
    id: 'markus',
    number: 22,
    setId: 'gospel',
    rowNumber: 2,
    isGospel: true,
    nameId: 'Markus',
    nameEn: 'Mark',
    setLabelId: '4 Injil',
    setLabelEn: '4 Gospels',
    verseRefId: 'Markus 4:39-41',
    verseRefEn: 'Mark 4:39-41',
    messageId:
      'Kekacauan sebesar apa pun tetap berada di bawah kendali Tuhan. Saat Yesus ada bersamamu, damai-Nya sanggup meredakan badai terberat.',
    messageEn:
      'No matter how fierce the chaos around you, God remains in control. With Jesus in your boat, His peace can calm even the fiercest storm.',
    imagePath: '/assets/cards/markus.jpg',
    frontGradient: 'linear-gradient(180deg, #6b76ab 0%, #fbf7c8 50%, #589999 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.gospel,
  },
  {
    id: 'lukas',
    number: 23,
    setId: 'gospel',
    rowNumber: 3,
    isGospel: true,
    nameId: 'Lukas',
    nameEn: 'Luke',
    setLabelId: '4 Injil',
    setLabelEn: '4 Gospels',
    verseRefId: 'Lukas 15:20',
    verseRefEn: 'Luke 15:20',
    messageId:
      'Gambaran paling nyata tentang Allah: baru kamu melangkah pulang sedikit saja, Ia sudah berlari menyambut dan memelukmu.',
    messageEn:
      'The clearest picture of God: take even the smallest step toward home, and He is already running to welcome and embrace you.',
    imagePath: '/assets/cards/lukas.jpg',
    frontGradient: 'linear-gradient(180deg, #f38f3d 0%, #f7e67b 100%)',
    frontTextDark: true,
    bandColor: SET_COLORS.gospel,
  },
  {
    id: 'yohanes',
    number: 24,
    setId: 'gospel',
    rowNumber: 4,
    isGospel: true,
    nameId: 'Yohanes',
    nameEn: 'John',
    setLabelId: '4 Injil',
    setLabelEn: '4 Gospels',
    verseRefId: 'Yohanes 20:30-31',
    verseRefEn: 'John 20:30-31',
    messageId:
      'Semua mukjizat Tuhan di Alkitab adalah undangan bagi kamu hari ini: kenalilah Yesus secara langsung sebagai Tuhan dan Juruselamat, dan rasakan hidup yang baru.',
    messageEn:
      'Every miracle in Scripture is an invitation to you today: come to know Jesus personally as Lord and Savior, and experience new life.',
    imagePath: '/assets/cards/yohanes.jpg',
    frontGradient: 'radial-gradient(circle at 50% 48%, #f8f5c4 0%, #58579d 100%)',
    frontTextDark: false,
    bandColor: SET_COLORS.gospel,
  },
];

export const CARD_BY_ID: Record<string, EvangelismCard> = Object.fromEntries(
  EVANGELISM_CARDS.map((c) => [c.id, c])
);

// 36 Tiles Clockwise on a 10x10 perimeter (4 sides × 9 tiles incl. corners)
export const BOARD_TILES: BoardTile[] = [
  // BARIS 1 (Left, bottom -> top, col = 0)
  { id: 'tile-1', index: 0, rowNumber: 1, gridRow: 9, gridCol: 0, kind: 'start', nameId: 'START', nameEn: 'START' },
  { id: 'tile-2', index: 1, rowNumber: 1, gridRow: 8, gridCol: 0, kind: 'story', nameId: 'Mikha', nameEn: 'Micah', setId: 'nubuatan', cardId: 'mikha', bandColor: SET_COLORS.nubuatan },
  { id: 'tile-3', index: 2, rowNumber: 1, gridRow: 7, gridCol: 0, kind: 'story', nameId: 'Yesaya', nameEn: 'Isaiah', setId: 'nubuatan', cardId: 'yesaya', bandColor: SET_COLORS.nubuatan },
  { id: 'tile-4', index: 3, rowNumber: 1, gridRow: 6, gridCol: 0, kind: 'activity', nameId: 'AKTIVITAS', nameEn: 'ACTIVITY' },
  { id: 'tile-5', index: 4, rowNumber: 1, gridRow: 5, gridCol: 0, kind: 'story', nameId: 'Abraham', nameEn: 'Abraham', setId: 'janji_keturunan', cardId: 'abraham', bandColor: SET_COLORS.janji_keturunan },
  { id: 'tile-6', index: 5, rowNumber: 1, gridRow: 4, gridCol: 0, kind: 'story', nameId: 'Ishak', nameEn: 'Isaac', setId: 'janji_keturunan', cardId: 'ishak', bandColor: SET_COLORS.janji_keturunan },
  { id: 'tile-7', index: 6, rowNumber: 1, gridRow: 3, gridCol: 0, kind: 'trade', nameId: 'BERTUKAR', nameEn: 'TRADE' },
  { id: 'tile-8', index: 7, rowNumber: 1, gridRow: 2, gridCol: 0, kind: 'story', nameId: 'Yakub', nameEn: 'Jacob', setId: 'janji_keturunan', cardId: 'yakub', bandColor: SET_COLORS.janji_keturunan },
  { id: 'tile-9', index: 8, rowNumber: 1, gridRow: 1, gridCol: 0, kind: 'gospel', nameId: 'MATIUS', nameEn: 'MATTHEW', setId: 'gospel', cardId: 'matius', bandColor: SET_COLORS.gospel },

  // BARIS 2 (Top, left -> right, row = 0)
  { id: 'tile-10', index: 9, rowNumber: 2, gridRow: 0, gridCol: 0, kind: 'church', nameId: 'GEREJA', nameEn: 'CHURCH' },
  { id: 'tile-11', index: 10, rowNumber: 2, gridRow: 0, gridCol: 1, kind: 'story', nameId: 'Palungan', nameEn: 'Manger', setId: 'kelahiran', cardId: 'palungan', bandColor: SET_COLORS.kelahiran },
  { id: 'tile-12', index: 11, rowNumber: 2, gridRow: 0, gridCol: 2, kind: 'story', nameId: 'Kain Lampin', nameEn: 'Swaddling', setId: 'kelahiran', cardId: 'kain-lampin', bandColor: SET_COLORS.kelahiran },
  { id: 'tile-13', index: 12, rowNumber: 2, gridRow: 0, gridCol: 3, kind: 'trade', nameId: 'BERTUKAR', nameEn: 'TRADE' },
  { id: 'tile-14', index: 13, rowNumber: 2, gridRow: 0, gridCol: 4, kind: 'gospel', nameId: 'MARKUS', nameEn: 'MARK', setId: 'gospel', cardId: 'markus', bandColor: SET_COLORS.gospel },
  { id: 'tile-15', index: 14, rowNumber: 2, gridRow: 0, gridCol: 5, kind: 'story', nameId: 'Emas', nameEn: 'Gold', setId: 'tiga_majus', cardId: 'emas', bandColor: SET_COLORS.tiga_majus },
  { id: 'tile-16', index: 15, rowNumber: 2, gridRow: 0, gridCol: 6, kind: 'story', nameId: 'Kemenyan', nameEn: 'Incense', setId: 'tiga_majus', cardId: 'kemenyan', bandColor: SET_COLORS.tiga_majus },
  { id: 'tile-17', index: 16, rowNumber: 2, gridRow: 0, gridCol: 7, kind: 'story', nameId: 'Mur', nameEn: 'Myrrh', setId: 'tiga_majus', cardId: 'mur', bandColor: SET_COLORS.tiga_majus },
  { id: 'tile-18', index: 17, rowNumber: 2, gridRow: 0, gridCol: 8, kind: 'witness', nameId: 'BERSAKSI', nameEn: 'WITNESS' },

  // BARIS 3 (Right, top -> bottom, col = 9)
  { id: 'tile-19', index: 18, rowNumber: 3, gridRow: 0, gridCol: 9, kind: 'valley', nameId: 'LEMBAH', nameEn: 'VALLEY' },
  { id: 'tile-20', index: 19, rowNumber: 3, gridRow: 1, gridCol: 9, kind: 'story', nameId: 'Lima Roti', nameEn: '5 Loaves', setId: 'lima_roti', cardId: 'lima-roti', bandColor: SET_COLORS.lima_roti },
  { id: 'tile-21', index: 20, rowNumber: 3, gridRow: 2, gridCol: 9, kind: 'story', nameId: 'Dua Ikan', nameEn: '2 Fish', setId: 'lima_roti', cardId: 'dua-ikan', bandColor: SET_COLORS.lima_roti },
  { id: 'tile-22', index: 21, rowNumber: 3, gridRow: 3, gridCol: 9, kind: 'activity', nameId: 'AKTIVITAS', nameEn: 'ACTIVITY' },
  { id: 'tile-23', index: 22, rowNumber: 3, gridRow: 4, gridCol: 9, kind: 'story', nameId: 'Sungai Yordan', nameEn: 'Jordan', setId: 'awal_pelayanan', cardId: 'sungai-yordan', bandColor: SET_COLORS.awal_pelayanan },
  { id: 'tile-24', index: 23, rowNumber: 3, gridRow: 5, gridCol: 9, kind: 'story', nameId: 'Padang Gurun', nameEn: 'Wilderness', setId: 'awal_pelayanan', cardId: 'padang-gurun', bandColor: SET_COLORS.awal_pelayanan },
  { id: 'tile-25', index: 24, rowNumber: 3, gridRow: 6, gridCol: 9, kind: 'trade', nameId: 'BERTUKAR', nameEn: 'TRADE' },
  { id: 'tile-26', index: 25, rowNumber: 3, gridRow: 7, gridCol: 9, kind: 'story', nameId: 'Galilea', nameEn: 'Galilee', setId: 'awal_pelayanan', cardId: 'galilea', bandColor: SET_COLORS.awal_pelayanan },
  { id: 'tile-27', index: 26, rowNumber: 3, gridRow: 8, gridCol: 9, kind: 'gospel', nameId: 'LUKAS', nameEn: 'LUKE', setId: 'gospel', cardId: 'lukas', bandColor: SET_COLORS.gospel },

  // BARIS 4 (Bottom, right -> left, row = 9)
  { id: 'tile-28', index: 27, rowNumber: 4, gridRow: 9, gridCol: 9, kind: 'church', nameId: 'GEREJA', nameEn: 'CHURCH' },
  { id: 'tile-29', index: 28, rowNumber: 4, gridRow: 9, gridCol: 8, kind: 'story', nameId: 'Disalibkan', nameEn: 'Crucified', setId: 'kemenangan', cardId: 'disalibkan', bandColor: SET_COLORS.kemenangan },
  { id: 'tile-30', index: 29, rowNumber: 4, gridRow: 9, gridCol: 7, kind: 'story', nameId: 'Kubur', nameEn: 'Tomb', setId: 'kemenangan', cardId: 'kubur', bandColor: SET_COLORS.kemenangan },
  { id: 'tile-31', index: 30, rowNumber: 4, gridRow: 9, gridCol: 6, kind: 'story', nameId: 'Bangkit', nameEn: 'Risen', setId: 'kemenangan', cardId: 'bangkit', bandColor: SET_COLORS.kemenangan },
  { id: 'tile-32', index: 31, rowNumber: 4, gridRow: 9, gridCol: 5, kind: 'trade', nameId: 'BERTUKAR', nameEn: 'TRADE' },
  { id: 'tile-33', index: 32, rowNumber: 4, gridRow: 9, gridCol: 4, kind: 'gospel', nameId: 'YOHANES', nameEn: 'JOHN', setId: 'gospel', cardId: 'yohanes', bandColor: SET_COLORS.gospel },
  { id: 'tile-34', index: 33, rowNumber: 4, gridRow: 9, gridCol: 3, kind: 'story', nameId: 'Roti', nameEn: 'Bread', setId: 'perjamuan', cardId: 'roti', bandColor: SET_COLORS.perjamuan },
  { id: 'tile-35', index: 34, rowNumber: 4, gridRow: 9, gridCol: 2, kind: 'witness', nameId: 'BERSAKSI', nameEn: 'WITNESS' },
  { id: 'tile-36', index: 35, rowNumber: 4, gridRow: 9, gridCol: 1, kind: 'story', nameId: 'Anggur', nameEn: 'Wine', setId: 'perjamuan', cardId: 'anggur', bandColor: SET_COLORS.perjamuan },
];

export const ACTIVITY_CHALLENGES: ChallengeItem[] = [
  { die: 1, id: 'Mengucap syukur bersama atas pertolongan Tuhan.', en: 'Give thanks together for God’s help and faithfulness.' },
  { die: 2, id: 'Mengapresiasi atau memberi pujian tulus kepada teman bermain.', en: 'Share a sincere compliment or word of appreciation to a fellow player.' },
  { die: 3, id: 'Bermain sambil berdiri selama 2 giliran.', en: 'Play while standing up for the next 2 turns.' },
  { die: 4, id: 'Doakan teman sebelah kananmu.', en: 'Say a short prayer for the player on your right.' },
  { die: 5, id: 'Tunjuk satu benda di sekitar lalu kaitkan dengan kebaikan Tuhan.', en: 'Point to one object nearby and connect it to God’s goodness.' },
  { die: 6, id: 'Sebutkan satu kata yang menggambarkan Kasih Tuhan di hidupmu.', en: 'Share one word that describes God’s love in your life.' },
];

export const WITNESS_CHALLENGES: ChallengeItem[] = [
  { die: 1, id: 'Menceritakan satu kebaikan Tuhan yang dirasakan hari ini.', en: 'Share one way you experienced God’s goodness today.' },
  { die: 2, id: 'Melakukan pengakuan dosa secara pribadi.', en: 'Take a quiet moment for personal confession and reflection.' },
  { die: 3, id: 'Membagikan ayat renungan hari ini.', en: 'Share a Bible verse that spoke to you recently.' },
  { die: 4, id: 'Menceritakan satu hal yang paling disyukuri minggu ini.', en: 'Share one thing you are most grateful for this week.' },
  { die: 5, id: 'Menceritakan satu jawaban doa yang pernah dialami.', en: 'Share a story of an answered prayer in your life.' },
  { die: 6, id: 'Menceritakan satu tokoh favorit dan pelajaran yang dapat diambil.', en: 'Share a favorite Bible character and one lesson from their life.' },
];

export const PRAYER_CONTENT = {
  titleId: 'Refleksi & Doa Penutup',
  titleEn: 'Closing Reflection & Prayer',
  inviteId:
    'Lewat perjalanan di papan ini, kita melihat satu benang merah: Allah selalu berinisiatif mendekat, mengampuni, dan menuntun kita pulang kepada-Nya melalui Yesus Kristus. Jika hari ini hatimu tergerak untuk mengenal Kristus secara pribadi, kamu bisa berdoa dengan kalimat sederhana dan jujur ini:',
  inviteEn:
    'Through this journey on the board, one thread shines through everything: God always takes the first step to draw near, forgive, and lead us home through Jesus Christ. If your heart is moved to know Him personally today, you can pray this simple, honest prayer:',
  prayerId:
    'Tuhan Yesus, terima kasih karena sudah mengasihiku dan rela berkorban di kayu salib untuk menebus dosaku. Hari ini aku mau membuka hati, mengakui kesalahanku, dan menerima Engkau sebagai Tuhan dan Juruselamat dalam hidupku. Tolong pimpin langkahku ke depan supaya hidupku bisa memuliakan nama-Mu. Amin.',
  prayerEn:
    'Lord Jesus, thank You for loving me and giving Yourself on the cross to redeem me from my sins. Today I open my heart, confess my mistakes, and receive You as Lord and Savior of my life. Please guide my steps forward so that my life may honor Your name. Amen.',
};

export const SHORT_RULES = {
  id: [
    'Papan terdiri dari 36 kotak searah jarum jam dengan 4 baris tema dan 24 kartu penginjilan.',
    'Dadu Kembar: boleh melempar dan jalan sekali lagi. Kembar 3× berturut-turut: langsung masuk Lembah & lewatkan 1 giliran.',
    'Kotak Kisah / Injil: jika kartunya belum dimiliki, pemain berhak mengambil kartu 2 sisi tersebut.',
    'Kotak Bertukar: tukar 1 kartu milikmu (bebas) dengan 1 kartu milik pemain lain yang berasal dari baris tempat kamu berhenti.',
    'Kotak Gereja: bebas pindah ke kotak mana saja yang letaknya segaris/tegak lurus dari Gereja tersebut.',
    'Kotak Aktivitas & Bersaksi: kocok 1 dadu (1–6) lalu lakukan tantangan bersama.',
    '3 Syarat Menang: (1) 3 Set Lengkap, (2) 1 Baris Penuh (6 kartu), atau (3) Keempat Injil (Matius, Markus, Lukas, Yohanes).',
  ],
  en: [
    'The board has 36 clockwise spaces across 4 themed rows and 24 evangelism cards.',
    'Doubles: roll and move again. Three doubles in a row: go straight to the Valley and skip 1 turn.',
    'Story / Gospel space: if unclaimed, you may collect that two-sided card.',
    'Trade space: swap 1 of your cards (any) for 1 card from another player that belongs to the row you landed on.',
    'Church space: move freely to any space aligned perpendicularly from that Church.',
    'Activity & Witness spaces: roll 1 die (1–6) and complete the prompt together.',
    '3 Ways to Win: (1) 3 Complete Sets, (2) 1 Complete Row (6 cards), or (3) All 4 Gospels (Matthew, Mark, Luke, John).',
  ],
};
