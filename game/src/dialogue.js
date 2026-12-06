// Warung Senja — dialogue: every line the keeper, the traveler and the world say.
export const DIALOGUE = {
  intro: [
    { speaker: 'Pengembara', text: 'Malam ini dingin. Aku cari kopi yang bisa menghangatkan malam.' },
    { speaker: 'Penjaga Warung', text: 'Kopi Senja. Tapi bijinya habis — tunggu sebentar. Aku carikan dulu.' },
    { speaker: 'Pengembara', text: 'Aku sudah berjalan tiga hari. Aku bisa menunggu.' },
  ],
  afterServe: [
    { speaker: 'Pengembara', text: 'Hmm… kayu manis, gula aren, dan… sesuatu yang seperti senja. Ini dia.' },
    { speaker: 'Penjaga Warung', text: 'Kopi Senja memang begitu. Sekarang, taman di belakang gelap gulita.' },
    { speaker: 'Pengembara', text: 'Nyalakan tiga lampionnya. Cerita lebih enak didengar dalam cahaya.' },
  ],
  storyStart: [
    { speaker: 'Pengembara', text: 'Dulu aku juga punya warung seperti ini. Di ujung jalan yang sama.' },
    { speaker: 'Pengembara', text: 'Suatu malam, seorang pengembara datang dan meminta kopi yang menghangatkan malam. Aku tidak punya. Ia pergi begitu saja.' },
    { speaker: 'Penjaga Warung', text: 'Lalu?' },
  ],
  storyChoice: {
    prompt: 'Apa yang kau lakukan?',
    choices: [
      { label: 'Tanyakan ke mana ia pergi', lines: [
        { speaker: 'Pengembara', text: 'Ia berjalan ke arah fajar dan tidak pernah kembali. Sejak itu aku berjalan dari warung ke warung, mencari kopi itu.' },
        { speaker: 'Pengembara', text: 'Tiga hari aku berjalan. Dan malam ini… aku menemukannya. Terima kasih.' },
      ]},
      { label: 'Dengarkan dalam diam', lines: [
        { speaker: 'Pengembara', text: 'Kadang cerita tidak butuh jawaban. Cukup didengar, seperti kopi yang cukup diseduh.' },
        { speaker: 'Pengembara', text: 'Tiga hari aku berjalan. Dan malam ini… aku menemukannya. Terima kasih.' },
      ]},
    ],
  },
  storyEnd: [
    { speaker: 'Penjaga Warung', text: 'Kalau begitu, warung ini akan selalu menyala untukmu. Untuk siapa pun yang datang di senja hari.' },
    { speaker: 'Pengembara', text: 'Kalau begitu aku bisa pulang. Fajar sudah dekat…' },
  ],
  noKeyYet: { speaker: 'Penjaga Warung', text: 'Laci gudang itu terkunci. Kuncinya pasti ada di sekitar warung.' },
  drawerLocked: { speaker: 'Penjaga Warung', text: 'Terkunci rapat. Gembok tua ini butuh kunci tua juga.' },
  drawerOpened: { speaker: 'Penjaga Warung', text: 'Krek… terbuka! Ada korek api di dalam. Dan toples Kopi Senja di rak.' },
};

// Examine lines: what the keeper says when a hotspot is clicked with nothing in hand.
export const EXAMINE = {
  kettle: 'Kendi kuningan. Kalau airnya mendidih, siulannya terdengar sampai ke taman.',
  jars: 'Toples-toples warna-warni: cabai, kayu manis, jahe, dan biji kopi dari mana-mana.',
  cat: 'Kucing oren itu tidur di atas karung sejak senja. Ia menjaga sesuatu di bawahnya, sepertinya.',
  radio: 'Radio tua. Kadang menangkap lagu keroncong dari entah stasiun mana.',
  grinder: 'Penggiling kopi tua. Putar gagangnya, dan biji berubah jadi bubuk harum.',
  brewpot: 'Panci seduh dan cangkir-cangkir bersih. Kopi Senja diseduh di sini.',
  counterDrawer: 'Laci kecil di bawah meja. Isinya hanya recehan dan selembar surat lama.',
  traveler: 'Pengembara itu menatap cangkir kosongnya. Ia menunggu Kopi Senja.',
  sacks: 'Karung-karung biji kopi: arabika, robusta, liberika. Harumnya seperti hutan hujan.',
  drawer: 'Laci tua di gudang. Gemboknya berkarat — kunci kecil pasti bisa membukanya.',
  keyhook: 'Gantungan kunci kosong. Siapa pun yang terakhir memakai kunci, lupa mengembalikannya.',
  blend: 'Toples Kopi Senja! Campuran rahasia warung ini. Sayang sekali hanya tinggal sedikit.',
  lantern: 'Lampion taman. Masih padam. Butuh korek api untuk menyalakannya.',
  well: 'Sumur batu tua. Airnya dingin dan jernih — bagus untuk menyeduh, kata orang dulu.',
  fireflies: 'Kunang-kunang menari di antara bunga. Malam di taman ini tidak pernah benar-benar gelap.',
  shelf: 'Rak-rak gudang penuh toples. Debu di mana-mana, tapi semuanya tertata rapi.',
};
