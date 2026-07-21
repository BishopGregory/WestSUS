// WestSUS data — ported from the iOS app (June 2026)

const WEBAPP_URL = "https://script.google.com/macros/s/AKfycbzUcdmeLT06dQBN-w8n_k1xtaL0H4ONotqzUWI7PR14oB9hhw3aZklyye8V6qGBoDkVhw/exec";

// ─── WestSUS priests now live in the Google Sheet "Priests" tab (including
// phone numbers) and are fetched at runtime — see fetchPriests() in index.html.
// This keeps personal contact info out of the public repo. PDF_RANK below is
// only seniority numbers (not sensitive) and stays here as a fallback.

// ─── Diocesan seniority rank (June 2026 PDF; lower = more senior) ────────────
const PDF_RANK = {
  "Mikhail Abdou":1,"Isaac Bassily":4,"Shenouda Kalleeny":6,"Moussa Saleh":10,
  "Ashaia Jacob":12,"Daoud Tawadrous":18,"Timotheus Soliman":19,"Raphael Kyrillos":22,
  "Ibrahim Girgis":23,"Joachim Boutros":27,"Ephraim Mikhail":30,"Reweis Salidis":31,
  "Aghathon Saleh":32,"Tadros Hirmina":34,"Matthew Morgan":37,"Meena Ghaly":40,
  "Philopateer Younan":42,"Philip Erian":45,"Seraphim Luiz":46,"Jerome Maximous":53,
  "Joshua Gerges":55,"Suriel Costandi":58,"Pisenti Rofail":59,"Maurice Ibrahim":60,
  "Ermia Bishara":66,"Silas Andrew":67,"Aaron Hanna":75,"Pigol Hanna":80,
  "Teji Eskander":82,"Wesa Awad":83,"Fam Nicoula":88,"Jonathan Habib":95,
  "John Ghali":96,"Maximus Wahba":99,
  "Philoxenos Abba Moses":26,"Youaness Seraphim":3,"Hedra Bisada":13,"Youstos Ghaly":14,
  "Eleia Eskander":17,"Boutros Boutros":8,"Serapion Ghobrial":28,"Youhanna Ghebranious":29,
  "Pavli Ebrahim":33,"Abahoor Saleh":35,"Angelos Faltas":36,"Cherubim Khalil":38,
  "Pistavros Sedky":43,"Steven Marzok":44,"Angelos El Komos Azer":49,"Pachom Ibrahim":51,
  "Theodore Ghaly":52,"Hedra Faltaous":56,"Daniel Ebrahim":57,"Nathanael Guirguis":61,
  "Karas Sorial":63,"Zakaria Bakheet":64,"Pemwah Honein":68,"Anastasi Ewida":78,
  "Apakir Ekladios":79,"Elisha Soliman":81,"Sarapamone Fouad":90,"Demetri Iskander":91,
  "Nopher Eliass":97,"Kyrillos Zaki":98,"Yousab William":100,"Domadius Aziz":101,
  "Cosman Iskander":102,
  "Antonios Girgis":2,"Bishoy George":5,"Marcus Mansour":7,"Boulos Mikhael":9,
  "Ghobrial Samaan":11,"Abraam Kamal":15,"Athanasius Kaldas":16,"Younan William":20,
  "Andrew Khalil":21,"Samuel Bakhoum":24,"Theophilus Mikhail":25,"Philemon Hanna":26,
  "Abraam Farah":41,"James Gendi":39,"Matthias Shehad":50,"Thomas Mansour":54,
  "Barnaba Melek":62,"Arseny Aziz":65,"Polycarpus Shoukry":69,"Misael Malak":70,
  "Akhnoukh Ghatas":71,"Titus Necola":72,"Abanoub Habeeb":47,"Michael Hanna":73,
  "Nicholas Wassef":74,"Victor Shahat":77,"Simon Dawood":76,"Pimen Ayad":86,
  "Jacob Gendy":84,"Tobia Manoli":85,"Barsoum Eskander":87,"Luke Beshay":89,
  "Noah Hanna":94,"George Salama":92,"Makary Boutros":93,"Benjamin Abouelkheir":48,
};

// ─── Visiting clergy (Florida & Central, June 2026) ──────────────────────────
const FLORIDA_CLERGY = [
  ["Mikhail Abdou","St. Mary, Delray Beach"],["Isaac Bassily","St. George, Ormond Beach"],
  ["Shenouda Kalleeny","St. Mary & AA Michael, Oviedo"],["Moussa Saleh","St. George, Lutz"],
  ["Ashaia Jacob","Diocese, Apopka"],["Daoud Tawadrous","St. Anthony, Apopka"],
  ["Timotheus Soliman","St. John the Baptist, Pembroke Pines"],["Raphael Kyrillos","Archangel Michael, Melbourne"],
  ["Ibrahim Girgis","St. Mary & St. George, Tallahassee"],["Joachim Boutros","St. Mark, Ft. Myers"],
  ["Ephraim Mikhail","St. Rebekah, Windermere"],["Reweis Salidis","St. Rebekah, Orlando"],
  ["Aghathon Saleh","St. Verena, Tarpon Springs"],["Tadros Hirmina","St. Peter Seal of Martyrs, Wellington"],
  ["Matthew Morgan","St. Reweis, Tampa"],["Meena Ghaly","St. Mary & St. Mina, Palm Harbor"],
  ["Philopateer Younan","St. Demiana, Jacksonville"],["Philip Erian","St. Athanasius, Shalimar"],
  ["Seraphim Luiz","St. Simon the Tanner, Sarasota"],["Jerome Maximous","St. Mary & St. George, Tallahassee"],
  ["Joshua Gerges","St. George, Lutz"],["Suriel Costandi","St. Luke, Boynton Beach"],
  ["Pisenti Rofail","St. Peter, Oviedo"],["Maurice Ibrahim","St. Athanasius, Lake Mary"],
  ["Ermia Bishara","St. Mary & St. Mina, Oldsmar"],["Silas Andrew","St. Shenouda the Archmandrite, Trinity"],
  ["Aaron Hanna","St. Mary & AA Michael, Oviedo"],["Pigol Hanna","St. Verena, Tarpon Springs"],
  ["Teji Eskander","St. Reweis, Wesley Chapel"],["Wesa Awad","St. Mary, Boynton Beach"],
  ["Fam Nicoula","St. Philopateer, Safety Harbor"],["Jonathan Habib","St. Anthony, Longwood"],
  ["John Ghali","St. Demiana, Ponte Vedra Beach"],["Maximus Wahba","St. Rebekah, Orlando"],
];
const CENTRAL_CLERGY = [
  ["Philoxenos Abba Moses","Diocese, Nashville TN"],["Youaness Seraphim","Diocese, Smyrna TN"],
  ["Hedra Bisada","Diocese, TN"],["Boutros Boutros","St. Mina, Brentwood TN"],
  ["Serapion Ghobrial","St. George, Nashville TN"],["Youhanna Ghebranious","St. Mary, Nolensville TN"],
  ["Pavli Ebrahim","St. Pishoy, Nolensville TN"],["Angelos Faltas","St. John the Beloved, Nolensville TN"],
  ["Cherubim Khalil","Archangel Michael, Nolensville TN"],["Pistavros Sedky","St. Mark, Nashville TN"],
  ["Pachom Ibrahim","St. Kyrillos the Sixth, Franklin TN"],["Theodore Ghaly","St. Verena, Franklin TN"],
  ["Hedra Faltaous","St. Mary, Knoxville TN"],["Daniel Ebrahim","St. Barbara, Nolensville TN"],
  ["Angelos El Komos Azer","Diocese, Clarksville TN"],["Karas Sorial","St. Philopateer, Mt. Juliet TN"],
  ["Anastasi Ewida","St. Karas, Antioch TN"],["Pemwah Honein","St. Macarius the Great, Nolensville TN"],
  ["Abahoor Saleh","St. Paul the Hermit, Brentwood TN"],["Sarapamone Fouad","St. Abba Sarapamone, Clarksville TN"],
  ["Demetri Iskander","St. Mary & St. Rueis, Collierville TN"],["Nopher Eliass","Archangel Michael, La Vergne TN"],
  ["Kyrillos Zaki","St. Mina, Nashville TN"],["Yousab William","St. Joseph, Nashville TN"],
  ["Eleia Eskander","St. Mary, Marietta GA"],["Nathanael Guirguis","St. Mark, Chamblee GA"],
  ["Steven Marzok","St. Paul, Buford GA"],["Zakaria Bakheet","St. Mary & St. Demiana Convent, Dawsonville GA"],
  ["Apakir Ekladios","St. Augustine, Martinez GA"],["Elisha Soliman","St. Mary, Marietta GA"],
  ["Domadius Aziz","St. Mary, Roswell GA"],["Youstos Ghaly","St. Mark, Metairie LA"],
];

// ─── Locations by region (from ScheduleEditViews.swift) ──────────────────────
const LOCATIONS_BY_REGION = [
  {label:"DFW", area:"DFW", locations:["St. George · Arlington","Archangel Michael · Bedford","St. Mary · Colleyville","Pope Kyrillos · Dallas","St. Marina · Dallas","St. Philopateer · Dallas","St. Abanoub · Euless","St. Meena · Fort Worth","St. Mark · Prosper"]},
  {label:"HOU", area:"HOU", locations:["Archangel Raphael · Houston","St. Mark · Houston","St. Mary & Archangel Michael · Houston","St. Paul · Houston","St. Stephen · Cypress","St. George · Katy","St. Julitta · Pearland"]},
  {label:"SA", area:"SA", locations:["St. Antony · San Antonio","St. Demiana · San Antonio"]},
  {label:"AZ", area:"AZ", locations:["St. Joseph the Carpenter · Mesa","Archangel Michael · Phoenix","St. Mary · Peoria","St. Mark · Scottsdale","St. John the Beloved · Tucson"]},
  {label:"OK", area:"OK", locations:["Sts. Peter & Paul · Tulsa","St. Demiana · Oklahoma City"]},
  {label:"NM", area:"NM", locations:["St. Pishoy · Albuquerque"]},
  {label:"TX Communities", area:"OTHER", locations:["Holy Cross · Austin","St. Timothy · Amarillo","St. Meena · College Station","St. Pachom · Corpus Christi","St. Photini · El Paso","St. George · Lubbock","Archangel Suriel · Midland","Three Holy Youth · Rockwall","Children of Bethlehem · Tyler","St. Youstina · Waco"]},
  {label:"AZ Communities", area:"AZ", locations:["St. Makarious · Northern AZ"]},
  {label:"OK Communities", area:"OK", locations:["St. Samuel the Confessor · Lawton"]},
];

// ─── Liturgy prayer parts (from LiturgyModels/LiturgyStore) ──────────────────
const FIXED_PARTS_PRE = [
  ["praxis_circuit","Praxis Circuit"],
  ["litany_gospel_1","Litany of the Gospel — Part 1"],
  ["litany_gospel_2","Litany of the Gospel — Part 2"],
  ["synaxarium","Synaxarium"],
  ["gospel_reading","Gospel Reading"],
  ["reconciliation_1","Reconciliation — Part 1"],
  ["reconciliation_2","Reconciliation — Part 2"],
  ["anaphora_1","Anaphora — Part 1"],
  ["anaphora_2","Anaphora — Part 2"],
  ["anaphora_3","Anaphora — Part 3"],
  ["agios_1","Agios — Part 1"],
  ["agios_2","Agios — Part 2"],
  ["agios_3","Agios — Part 3"],
  ["litany_fathers","Litany of the Fathers"],
  ["litany_clergy","Litany of the Clergy"],
  ["litany_mercy","Litany of Mercy"],
  ["litany_place","Litany of the Place"],
];

function waterLitanyLabel(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  const m = d.getMonth() + 1, day = d.getDate();
  if ((m === 6 && day >= 19) || (m >= 7 && m <= 9) || (m === 10 && day <= 19)) return "Litany of the Waters";
  if ((m === 10 && day >= 20) || m === 11 || m === 12 || (m === 1 && day <= 18)) return "Litany of the Plants (Seeds/Herbs)";
  return "Litany of the Fruits (Trees/Vines)";
}

function buildParts(commemorationParts, waterParts, dateStr) {
  const parts = FIXED_PARTS_PRE.map(p => ({id:p[0], label:p[1]}));
  const wl = waterLitanyLabel(dateStr);
  for (let i = 0; i < Math.max(1, Math.min(4, waterParts)); i++) {
    parts.push({id:"litany_waters_" + (i+1), label: i === 0 ? wl : wl + " — Part " + (i+1)});
  }
  for (let i = 0; i < commemorationParts; i++) {
    parts.push({id:"commemoration_" + (i+1), label:"Commemoration — Part " + (i+1)});
  }
  parts.push({id:"those_o_lord", label:"Those O Lord"});
  parts.push({id:"lead_them", label:"Lead Them"});
  return parts;
}

const AREA_COLORS = {
  DFW:  {bg:"#DDEEFF", fg:"#0C447C"},
  HOU:  {bg:"#DDF0DD", fg:"#27500A"},
  AZ:   {bg:"#FFF0D0", fg:"#633806"},
  OK:   {bg:"#F5E0E8", fg:"#72243E"},
  SA:   {bg:"#F1EFE8", fg:"#2C2C2A"},
  OTHER:{bg:"#F1EFE8", fg:"#2C2C2A"},
  NM:   {bg:"#F1EFE8", fg:"#2C2C2A"},
  FIXED:{bg:"#E8E6FF", fg:"#26215C"},
  FEAST:{bg:"#D0EDD8", fg:"#085041"},
  DONE: {bg:"#EDEDED", fg:"#999999"},
};

// ─── Full church/community directory (from iOS ChurchStore) ──────────────────
const LOCATIONS_FULL = [
  {name:"St. George", city:"Arlington", state:"TX", isCommunity:false},
  {name:"Holy Cross", city:"Austin", state:"TX", isCommunity:false},
  {name:"Archangel Michael", city:"Bedford", state:"TX", isCommunity:false},
  {name:"St. Mary", city:"Colleyville", state:"TX", isCommunity:false},
  {name:"St. Stephen", city:"Cypress", state:"TX", isCommunity:false},
  {name:"Pope Kyrillos", city:"Dallas", state:"TX", isCommunity:false},
  {name:"St. Marina", city:"Dallas", state:"TX", isCommunity:false},
  {name:"St. Philopateer", city:"Dallas", state:"TX", isCommunity:false},
  {name:"St. Abanoub", city:"Euless", state:"TX", isCommunity:false},
  {name:"St. Meena", city:"Fort Worth", state:"TX", isCommunity:false},
  {name:"Archangel Raphael", city:"Houston", state:"TX", isCommunity:false},
  {name:"St. Mark", city:"Houston", state:"TX", isCommunity:false},
  {name:"St. Mary & Archangel Michael", city:"Houston", state:"TX", isCommunity:false},
  {name:"St. Paul", city:"Houston", state:"TX", isCommunity:false},
  {name:"St. George", city:"Katy", state:"TX", isCommunity:false},
  {name:"St. George", city:"Lubbock", state:"TX", isCommunity:false},
  {name:"St. Julitta", city:"Pearland", state:"TX", isCommunity:false},
  {name:"St. Mark", city:"Prosper", state:"TX", isCommunity:false},
  {name:"St. Antony", city:"San Antonio", state:"TX", isCommunity:false},
  {name:"St. Demiana", city:"San Antonio", state:"TX", isCommunity:false},
  {name:"St. Timothy", city:"Amarillo", state:"TX", isCommunity:true},
  {name:"St. Meena", city:"College Station", state:"TX", isCommunity:true},
  {name:"St. Pachom", city:"Corpus Christi", state:"TX", isCommunity:true},
  {name:"St. Photini", city:"El Paso", state:"TX", isCommunity:true},
  {name:"Archangel Suriel", city:"Midland", state:"TX", isCommunity:true},
  {name:"Three Holy Youth", city:"Rockwall", state:"TX", isCommunity:true},
  {name:"Children of Bethlehem", city:"Tyler", state:"TX", isCommunity:true},
  {name:"St. Youstina", city:"Waco", state:"TX", isCommunity:true},
  {name:"St. Joseph the Carpenter", city:"Mesa", state:"AZ", isCommunity:false},
  {name:"Archangel Michael", city:"Phoenix", state:"AZ", isCommunity:false},
  {name:"St. Mary", city:"Peoria", state:"AZ", isCommunity:false},
  {name:"St. Mark", city:"Scottsdale", state:"AZ", isCommunity:false},
  {name:"St. John the Beloved", city:"Tucson", state:"AZ", isCommunity:false},
  {name:"St. Makarious", city:"Northern AZ", state:"AZ", isCommunity:true},
  {name:"Sts. Peter & Paul", city:"Tulsa", state:"OK", isCommunity:false},
  {name:"St. Samuel the Confessor", city:"Lawton", state:"OK", isCommunity:true},
  {name:"St. Demiana", city:"Oklahoma City", state:"OK", isCommunity:true},
  {name:"St. Pishoy", city:"Albuquerque", state:"NM", isCommunity:true},
];

// ─── Feasts (from iOS FeastStore) ────────────────────────────────────────────
const MAJOR_FEASTS = [
  {key:"nativity", name:"Nativity", icon:"✨"},
  {key:"theophany", name:"Theophany", icon:"💧"},
  {key:"palmSunday", name:"Palm Sunday", icon:"🌿"},
  {key:"resurrection", name:"Resurrection", icon:"✝️"},
  {key:"pentecost", name:"Pentecost", icon:"🔥"},
];
const DEFAULT_FEAST_VISITS = [
  {year:2017, feast:"nativity", location:"St. Mark, Prosper", isMonkPriest:true},
  {year:2017, feast:"theophany", location:"St. George, Arlington", isMonkPriest:true},
  {year:2017, feast:"palmSunday", location:"St. Athanasius, Orlando", isMonkPriest:true},
  {year:2017, feast:"resurrection", location:"St. Athanasius, Orlando", isMonkPriest:true},
  {year:2017, feast:"pentecost", location:"St. Mark, Scottsdale", isMonkPriest:true},
  {year:2018, feast:"nativity", location:"Archangel Michael, Phoenix", isMonkPriest:true},
  {year:2018, feast:"theophany", location:"Archangel Michael, Phoenix", isMonkPriest:true},
  {year:2018, feast:"palmSunday", location:"Archangel Michael, Phoenix", isMonkPriest:true},
  {year:2018, feast:"resurrection", location:"Archangel Michael, Phoenix", isMonkPriest:true},
  {year:2018, feast:"pentecost", location:"St. Abanoub, Euless", isMonkPriest:true},
  {year:2019, feast:"nativity", location:"St. Marina, Dallas"},
  {year:2019, feast:"theophany", location:"St. Marina, Dallas"},
  {year:2019, feast:"palmSunday", location:"St. Abanoub, Euless"},
  {year:2019, feast:"resurrection", location:"Sts. Peter & Paul, Tulsa"},
  {year:2019, feast:"pentecost", location:"St. George, Arlington"},
  {year:2020, feast:"nativity", location:"St. Mary, Colleyville"},
  {year:2020, feast:"theophany", location:"St. Mark, Scottsdale"},
  {year:2020, feast:"palmSunday", location:"COVID"},
  {year:2020, feast:"resurrection", location:"Abbey"},
  {year:2020, feast:"pentecost", location:"Abbey"},
  {year:2021, feast:"nativity", location:"St. Mark, New Orleans"},
  {year:2021, feast:"theophany", location:"St. Meena, Fort Worth"},
  {year:2021, feast:"palmSunday", location:"St. Joseph, Mesa"},
  {year:2021, feast:"resurrection", location:"St. Paul, Houston"},
  {year:2021, feast:"pentecost", location:"St. Antony, San Antonio"},
  {year:2022, feast:"nativity", location:"St. Mark, Houston"},
  {year:2022, feast:"theophany", location:"Archangel Raphael, Houston"},
  {year:2022, feast:"palmSunday", location:"Abbey"},
  {year:2022, feast:"resurrection", location:"St. Mark, Scottsdale"},
  {year:2022, feast:"pentecost", location:"St. Mary, Colleyville"},
  {year:2023, feast:"nativity", location:"St. Antony, San Antonio"},
  {year:2023, feast:"theophany", location:"St. Abanoub, Euless"},
  {year:2023, feast:"palmSunday", location:"Archangel Michael, Phoenix"},
  {year:2023, feast:"resurrection", location:"St. Stephen, Cypress"},
  {year:2023, feast:"pentecost", location:"Archangel Raphael, Houston"},
  {year:2024, feast:"nativity", location:"Holy Cross, Austin"},
  {year:2024, feast:"theophany", location:"St. George, Lubbock"},
  {year:2024, feast:"palmSunday", location:"St. Antony, San Antonio"},
  {year:2024, feast:"resurrection", location:"St. Philopateer, Dallas"},
  {year:2024, feast:"pentecost", location:"St. Meena, Fort Worth"},
  {year:2025, feast:"nativity", location:"St. Mary & AA Michael, Houston"},
  {year:2025, feast:"theophany", location:"St. Stephen, Cypress"},
  {year:2025, feast:"palmSunday", location:"Pope Kyrillos, Dallas"},
  {year:2025, feast:"resurrection", location:"St. George, Katy"},
  {year:2025, feast:"pentecost", location:"St. Mark, Prosper"},
  {year:2026, feast:"nativity", location:"St. Meena, Fort Worth"},
  {year:2026, feast:"theophany", location:"Abbey"},
  {year:2026, feast:"palmSunday", location:"St. George, Lubbock"},
  {year:2026, feast:"resurrection", location:"St. Demiana, San Antonio"},
  {year:2026, feast:"pentecost", location:"St. Stephen, Cypress"},
];
