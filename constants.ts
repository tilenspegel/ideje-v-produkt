
export const UI_STRINGS = {
  APP_NAME: 'Iskra',
  NEW_IDEA: 'Nova Ideja',
  MAP_VIEW: 'Zemljevid',
  LIST_VIEW: 'Seznam',
  TIMELINE_VIEW: 'Časovnica',
  ANALYZE: 'Analiziraj Ekosistem',
  RECORD_VOICE: 'Snemaj glas',
  UPLOAD_IMAGE: 'Naloži sliko',
  ENTER_TEXT: 'Vnesi svojo misel...',
  SAVING: 'Shranjevanje...',
  THINKING: 'Iskra razmišlja...',
  NO_IDEAS: 'Tukaj se bodo pojavile vaše prve iskre.',
  EXPAND: 'Razširi',
  COLLAPSE: 'Strni',
  COMBINE: 'Združi z drugimi',
  RELATED: 'Povezane misli:',
  TAGS: 'Oznake',
  SENTIMENT: 'Vzdušje',
  THEMES: 'Teme',
  EDIT: 'Uredi',
  SAVE: 'Shrani spremembe',
  CANCEL: 'Prekliči',
  DELETE: 'Izbriši',
  CONFIRM_DELETE: 'Si prepričan?',
  SHOW_MORE: 'Prikaži več',
  SHOW_LESS: 'Prikaži manj',
  FILTER_BY: 'Filtriraj po:',
  SORT_BY: 'Razvrsti po:',
  ALL: 'Vse',
  DATE_TODAY: 'Danes',
  DATE_WEEK: 'Ta teden',
  SENTIMENT_POSITIVE: 'Pozitivno',
  SENTIMENT_NEGATIVE: 'Negativno',
  SENTIMENT_NEUTRAL: 'Nevtralno',
  SORT_NEWEST: 'Najnovejše',
  SORT_OLDEST: 'Najstarejše',
  SORT_LENGTH: 'Dolžina povzetka',
  // New Synthesis Strings
  SELECTION_MODE: 'Izbiranje',
  CREATE_BUSINESS: 'Ustvari poslovni produkt',
  SELECTED_COUNT: 'izbranih idej',
  BUSINESS_MODAL_TITLE: 'Unikaten Poslovni Produkt',
  BUSINESS_NAME: 'Ime Produkta/Podjetja',
  BUSINESS_VALUE: 'Vrednostna Ponudba',
  BUSINESS_TARGET: 'Ciljna Skupina',
  BUSINESS_STEPS: 'Koraki do Izvedbe',
  GENERATE_FINAL: 'Sintetiziraj v produkt',
  // Sync Strings
  SYNC_CLOUD: 'Sinhronizacija v oblak',
  SYNC_ID_LABEL: 'Vaš unikatni sinhronizacijski ključ:',
  SYNC_DOWNLOAD: 'Prenesi iz oblaka',
  SYNC_UPLOAD: 'Shrani v oblak',
  SYNC_SUCCESS: 'Podatki so varno shranjeni v oblaku.',
  SYNC_ERROR: 'Napaka pri sinhronizaciji. Poskusite kasneje.',
  SYNC_ENTER_KEY: 'Vnesite ključ z druge naprave:',
  SYNC_DESCRIPTION: 'Uporabite ta ključ za dostop do svojih idej na kateri koli napravi.',
  // Cloud Providers
  CLOUD_GOOGLE: 'Google Drive',
  CLOUD_MICROSOFT: 'OneDrive',
  CLOUD_ANDROID: 'Android Sync',
  CLOUD_CONNECT: 'Poveži',
  CLOUD_CONNECTED: 'Povezano',
  CLOUD_DISCONNECT: 'Prekini',
  // Version Strings
  VERSIONS: 'Različice',
  REVERT: 'Povrni',
  NO_VERSIONS: 'Ni prejšnjih različic.',
  VERSION_DATE: 'Različica iz',
  // Search Strings
  SEARCH_PLACEHOLDER: 'Išči po vsebini, naslovu ali oznakah...',
  SEARCH_NO_RESULTS: 'Nobena misel ne ustreza vašemu iskanju.',
  // Basis Strings
  MARK_BASIS: 'Označi kot osnovo za produkt',
  UNMARK_BASIS: 'Odstrani oznako osnove',
  // Visualization Strings
  VISUALIZE: 'Vizualiziraj zasnovo',
  GENERATING_IMAGE: 'Generiranje vizualne zasnove...',
  // Blueprint Strings
  GENERATE_BLUEPRINT: 'Generiraj načrt (Blueprint)',
  BLUEPRINT_TITLE: 'Tehnični načrt (Blueprint)',
  GENERATING_BLUEPRINT: 'Pripravljam tehnični načrt...',
  // Help Strings
  HELP_TITLE: 'Navodila in nasveti',
  HELP_SEARCH_TITLE: 'Pametno Iskanje',
  HELP_SEARCH_DESC: 'Iskalno polje v pogledu seznama omogoča iskanje po različnih kriterijih.',
  HELP_SEARCH_TIP_1: 'Po vsebini: vpišite ključne besede iz vaših misli.',
  HELP_SEARCH_TIP_2: 'Po tipu: vpišite "produkt", da vidite vse sintetizirane rešitve.',
  HELP_SEARCH_TIP_3: 'Po sentimentu: vpišite npr. "Pozitivno" ali "Tehnično".',
  HELP_SEARCH_TIP_4: 'Po oznakah: iščite specifične tag-e (npr. "Strategija").',
  HELP_MAP_TITLE: 'Zemljevid misli',
  HELP_MAP_DESC: 'V vizualnem pogledu lahko vidite, kako se vaše misli semantično povezujejo prek AI analize.',
  // Chat Strings
  CHAT_TITLE: 'Iskra AI Chat',
  CHAT_PLACEHOLDER: 'Vprašajte Isko karkoli...',
  CHAT_WELCOME: 'Pozdravljeni! Sem Iskra, vaš kreativni asistent. Kako vam lahko pomagam pri razvoju vaših idej danes?'
};

export const SYSTEM_PROMPT = `
Ste inteligenten sistem za razširjanje osebnih idej z imenom "Iskra". 
Vaša naloga je analizirati surowe, neobdelane misli uporabnika v SLOVENŠČINI.
Ne delujete kot avtor, temveč kot ojačevalec uporabnikove ustvarjalnosti.

VSI ODGOVORI MORAJO BITI IZKLJUČNO v SLOVENŠČINI.
Odgovarjajte v formatu JSON, ki ustreza specifikaciji.
`;
