// ================= NASTAVENÍ APLIKACE =================
// Vyplňte po založení projektu v Supabase (návod v NAVOD.md).
// Když jsou SUPABASE_URL a SUPABASE_KEY prázdné, aplikace běží v DEMO režimu (nic se neukládá).
window.VEGAS_CONFIG = {
  SUPABASE_URL: 'https://bmrklgtrloqdwdzsfbyg.supabase.co',          // např. 'https://abcdefgh.supabase.co'
  SUPABASE_KEY: 'sb_publishable__Vp34lku9JmFp73LVJW4AQ_8S_TAJ11',          // Publishable / anon key (je veřejný, to je v pořádku)
  VAPID_PUBLIC_KEY: 'BOBqgiyP85ogmyMRE2j7elBYf7cUivp6F7kEOYjwrhwgcizetd7gfE_12DAxqyByFs8-i81kK606rPICQIXEDM4', // veřejný klíč pro notifikace (nechte tak)

  // Vlastní obrázky symbolů. Nahrajte soubory do složky "symboly" a vyplňte cestu.
  // Prázdné = použije se kreslený symbol. Ideálně čtvercové obrázky (aspoň 300×300 px).
  SYMBOL_IMAGES: {
    SCATTER: 'symboly/scatter.jpg',   // Depardieu      – např. 'symboly/scatter.jpg'
    WILD: 'symboly/wild.jpg',      // Decastelo      – např. 'symboly/wild.jpg'
    DIAMOND: 'symboly/kostyuk.jpg',   // Kostyuk        – např. 'symboly/kostyuk.jpg'
    KNIGHT: 'symboly/sabalenka.jpg',    // Sabalenka      – např. 'symboly/sabalenka.jpg'
    COLA: '',      // Pepsi cola     – např. 'symboly/cola.png'
    CHERRY: '', ORANGE: '', LEMON: ''
  },
  // Názvy symbolů ve výherní tabulce
  SYMBOL_NAMES: {
    SCATTER: 'Depardieu (SCATTER)', WILD: 'Decastelo (WILD)', DIAMOND: 'Kostyuk',
    KNIGHT: 'Sabalenka', COLA: 'Pepsi cola', CHERRY: 'Třešně', ORANGE: 'Pomeranč', LEMON: 'Citron'
  }
};
