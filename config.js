// ================= NASTAVENÍ APLIKACE =================
window.VEGAS_CONFIG = {
  SUPABASE_URL: 'https://bmrklgtrloqdwdzsfbyg.supabase.co',
  SUPABASE_KEY: 'sb_publishable__Vp34lku9JmFp73LVJW4AQ_8S_TAJ11',
  VAPID_PUBLIC_KEY: 'BOBqgiyP85ogmyMRE2j7elBYf7cUivp6F7kEOYjwrhwgcizetd7gfE_12DAxqyByFs8-i81kK606rPICQIXEDM4',

  // Obrázky symbolů (leží vedle index.html). Prázdné = kreslený symbol.
  SYMBOL_IMAGES: {
    SCATTER: 'scatter.jpg',     // Depardieu
    WILD: 'wild.jpg',           // Decastelo
    DIAMOND: 'kostyuk.jpg',     // Kostyuk
    KNIGHT: 'sabalenka.jpg',    // Sabalenka
    COLA: '',
    CHERRY: '', ORANGE: '', LEMON: ''
  },
  SYMBOL_NAMES: {
    SCATTER: 'Depardieu (SCATTER)', WILD: 'Decastelo (WILD)', DIAMOND: 'Kostyuk',
    KNIGHT: 'Sabalenka', COLA: 'Pepsi cola', CHERRY: 'Třešně', ORANGE: 'Pomeranč', LEMON: 'Citron'
  }
};
