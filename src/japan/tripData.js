import { KLOOK_ITEMS, KLOOK_IOF, KLOOK_USD_BRL, klookPaidUSD } from "./klookData.js";
import { TRAIN_PLAN } from "./trainsData.js";

/*
 * ============================================================
 * SOURCE OF TRUTH — Roteiro Japão, dezembro 2026 (Pedro & Gio)
 * ============================================================
 * Seções 1-5 do documento: dados fixos (voos, hospedagens
 * confirmadas, perfis, conflitos resolvidos, logística).
 * Seções 6-8: roteiro proposto + catálogo de passeios selecionáveis.
 * Seções 9-12: pendências, itens práticos, orçamento, checklist.
 */

// Câmbio de referência do documento: 1 BRL ≈ ¥30,7
export const JPY_PER_BRL = 30.7;
export const brl = (yenValue) => Math.round(yenValue / JPY_PER_BRL);

// ===== 1. VISÃO GERAL =====
export const TRIP = {
  arriveISO: "2026-12-09",
  departISO: "2026-12-22",
  arriveLabel: "Qua 09/12/2026, 11:45 — Narita (NRT)",
  departLabel: "Ter 22/12/2026, 13:35 — Narita (NRT)",
  days: 14,
  nights: 13,
  people: 2,
  travelers: ["Pedro", "Gio"],
  airportWarning:
    "O aeroporto de saída é NARITA, não Haneda. O voo de volta e a cápsula do dia 21 estão os dois em Narita — qualquer rota que termine em Haneda quebra as duas reservas.",
};

// Voos KLM (horários locais de cada aeroporto; utc = horário em UTC para o calendário).
export const FLIGHTS = [
  { n: "AF563 (KL2331)", from: "Salvador (SSA)", to: "Paris (CDG)", local: "Seg 07/12 20:55 → Ter 08/12 10:35", utc: ["2026-12-07T23:55Z", "2026-12-08T09:35Z"], note: "⚠️ HORÁRIO ALTERADO pela companhia em 07/12 (era 18:35 → 08:15). Operado pela Air France · Boeing 787-9" },
  { n: "KL2008", from: "Paris (CDG)", to: "Amsterdã (AMS)", local: "Ter 08/12 11:40 → 13:10", utc: ["2026-12-08T10:40Z", "2026-12-08T12:10Z"], note: "Operado pela Air France · ⚠️ conexão agora de só 1h05 em Paris (era 3h25): no desembarque sigam as placas Correspondances/Connecting flights, passem a imigração da Europa ali e não parem. Se perderem, a KLM remarca sem custo (mesma reserva)" },
  { n: "KL0861", from: "Amsterdã (AMS)", to: "Tóquio Narita (NRT)", local: "Ter 08/12 14:15 → Qua 09/12 11:45 (Japão)", utc: ["2026-12-08T13:15Z", "2026-12-09T02:45Z"], note: "KLM · Boeing 777-200 · conexão de 1h05 em Amsterdã" },
  { n: "KL0862", from: "Tóquio Narita (NRT)", to: "Amsterdã (AMS)", local: "Ter 22/12 13:35 (Japão) → 19:40", utc: ["2026-12-22T04:35Z", "2026-12-22T18:40Z"], note: "KLM · Boeing 777-200 · sai do TERMINAL 1 (a cápsula fica no Terminal 2: ônibus grátis entre terminais, ~10 min)" },
  { n: "KL1403", from: "Amsterdã (AMS)", to: "Paris (CDG)", local: "Qua 23/12 07:25 → 08:50", utc: ["2026-12-23T06:25Z", "2026-12-23T07:50Z"], note: "KLM · conexão de 11h45 em Amsterdã" },
  { n: "KL2374", from: "Paris (CDG)", to: "Salvador (SSA)", local: "Qua 23/12 10:15 → 16:30", utc: ["2026-12-23T09:15Z", "2026-12-23T19:30Z"], note: "Operado pela Air France · Boeing 777-200" },
];

export const CITY_BLOCKS = [
  { id: "toquio", label: "Tóquio", emoji: "🗼", nights: 5, range: "09 → 14/12", lat: 35.6812, lng: 139.7671 },
  { id: "kyoto", label: "Kyoto", emoji: "🎎", nights: 3, range: "14 → 17/12", lat: 35.0116, lng: 135.7681 },
  { id: "osaka", label: "Osaka", emoji: "🐙", nights: 4, range: "17 → 21/12", lat: 34.6937, lng: 135.5023 },
  { id: "narita", label: "Narita (cápsula)", emoji: "🛏️", nights: 1, range: "21 → 22/12", lat: 35.7719, lng: 140.3929 },
];

// ===== 2. HOSPEDAGENS =====
export const STAYS = [
  {
    id: "comfort-tokyo",
    address: "1-10-11 Nihombashi Bakurocho, Chuo-ku, Tokyo 103-0002",
    phone: "+81 3-5645-3311",
    checkInISO: "2026-12-09T15:00", checkOutISO: "2026-12-14T10:00",
    extra: "Café da manhã incluído. Quarto Duplo, não fumantes.",
    city: "toquio",
    status: "confirmada",
    name: "Comfort Hotel Tokyo Higashi Nihombashi",
    nameJp: "コンフォートホテル東京東日本橋",
    checkIn: "09/12",
    checkOut: "14/12",
    nights: 5,
    lat: 35.6925,
    lng: 139.7847,
    room: "2 adultos, 1 cama de casal",
    area: "Nihonbashi/Kanda — poucos minutos da Estação de Kanda e da Estação de Tóquio (embarque do shinkansen do dia 14)",
    totalBRL: 2579,
    perNightBRL: 516,
    cancel: "Tarifa de empresa parceira",
    notes: ["Fechou por R$ 2.579, abaixo dos R$ 2.824 orçados — R$ 245 a menos que o previsto."],
  },
  {
    id: "mystays-kyoto",
    address: "52 Kasaboko-cho, Shijo-dori Aburanokoji Higashiiru, Shimogyo-ku, Kyoto 600-8494",
    phone: "+81 75-283-3939",
    checkInISO: "2026-12-14T14:00", checkOutISO: "2026-12-17T11:00",
    extra: "Café da manhã à parte (~US$11 por pessoa). Quarto Duplo Standard.",
    city: "kyoto",
    status: "confirmada",
    name: "HOTEL MYSTAYS Kyoto Shijo",
    nameJp: "ホテルマイステイズ京都四条",
    checkIn: "14/12",
    checkOut: "17/12",
    nights: 3,
    lat: 34.9993,
    lng: 135.7508,
    room: "2 adultos",
    area: "Shijo/Omiya — a oeste do centro, na linha Hankyu. Uma parada de Karasuma, duas de Kawaramachi (Nishiki, Pontocho e Gion).",
    totalBRL: 653,
    perNightBRL: 218,
    cancel: "Tarifa de empresa parceira",
    notes: [
      "R$ 218 a diária para os dois. É a hospedagem mais barata das três por uma margem enorme.",
      "Fica na Hankyu, não na Karasuma do metrô: para Fushimi Inari e Arashiyama o trajeto é direto; da Estação de Kyoto (chegada do trem-bala no dia 14) até o hotel são ~20 min de ônibus ou táxi; para Osaka no dia 17, a Hankyu sai do lado.",
    ],
  },
  {
    id: "travelodge-osaka",
    address: "3-2-6 Azuchimachi, Chuo-ku, Osaka",
    phone: "+81 6-4963-2196",
    checkInISO: "2026-12-17T15:00", checkOutISO: "2026-12-21T10:00",
    extra: "Quarto Duplo Superior. Total ¥33.150, cobrado no cartão pela Booking (cancelamento grátis até 14/12). Taxa de hospedagem por pessoa paga no hotel.",
    city: "osaka",
    status: "confirmada",
    name: "Travelodge Honmachi Osaka",
    nameJp: "トラベロッジ本町大阪",
    checkIn: "17/12",
    checkOut: "21/12",
    nights: 4,
    lat: 34.6821,
    lng: 135.4997,
    room: "2 adultos",
    area: "Honmachi — entre Umeda e Namba, nas linhas Midosuji e Chuo. Shinsaibashi e Dotonbori ficam a uma ou duas paradas.",
    totalBRL: 1098,
    perNightBRL: 275,
    cancel: "Cancelamento grátis",
    notes: [
      "Honmachi é bairro de escritório: silencioso à noite e sem a bagunça de Namba, mas a dois minutos de metrô dela.",
      "É a única das quatro reservas com cancelamento grátis — se o roteiro de Osaka mudar, esta é a que dá para mexer.",
    ],
  },
  {
    id: "9h-narita",
    address: "Narita International Airport Terminal 2 (B1), 1-1 Furugome, Narita, Chiba 282-0004",
    phone: "050-1807-3506",
    checkInISO: "2026-12-21T14:00", checkOutISO: "2026-12-22T10:00",
    extra: "Check-in das 14:00 à meia-noite (se for chegar depois, avisar por e-mail nrt@ninehours.co.jp). Armário 36×57 cm: mala grande vai para o guarda-volumes do aeroporto.",
    city: "narita",
    status: "confirmada",
    name: "9h nine hours Narita Airport",
    nameJp: "ナインアワーズ成田空港",
    checkIn: "21/12",
    checkOut: "22/12 (10:00)",
    nights: 1,
    lat: 35.7719,
    lng: 140.3877,
    room: "2 cápsulas (reserva por pessoa — não existe 'quarto casal')",
    area: "Terminal 2, subsolo (B1), perto do estacionamento P2",
    totalBRL: 427,
    totalYen: 13110,
    plan: "Standard Plan (pernoite — não confundir com o 'Day Use Plan')",
    cancel: "Grátis até 20/12; 100% da tarifa a partir do dia 21",
    notes: [
      "Separação por andar: homens e mulheres ficam em pisos diferentes.",
      "Sinalização ruim no B1 — reservar tempo extra pra achar.",
      "Check-in das 14:00 até de madrugada — compatível com chegada tarde vinda de Osaka.",
    ],
  },
];

// ===== 3. PERFIS E PREFERÊNCIAS =====
export const PREFERENCES = [
  { cat: "Comida de rua e mercados", pedro: 2, gio: 1, convergence: "alta", note: "Prioridade nº1 combinada" },
  { cat: "Compras", pedro: 3, gio: 2, convergence: "alta", note: "Prioridade nº2 combinada" },
  { cat: "Templos, santuários e jardins", pedro: 4, gio: 3, convergence: "media", note: "" },
  { cat: "Museus e arquitetura", pedro: 7, gio: 4, convergence: "divergente", note: "Gio se importa mais" },
  { cat: "Parque temático", pedro: 4, gio: 7, convergence: "divergente", note: "Pedro se importa mais" },
  { cat: "Experiência cultural (quimono, chá)", pedro: 8, gio: 5, convergence: "baixa", note: "Baixa para ambos" },
  { cat: "Bares e vida noturna", pedro: 5, gio: 6, convergence: "media", note: "Média-baixa para ambos" },
  { cat: "Natureza, trilhas e caminhada", pedro: 1, gio: 8, convergence: "conflito", note: "Conflito direto — resolvido por split" },
];

export const PACE = [
  "Ambos toparam acordar 6h30 para pegar lugar vazio",
  "Ambos preferem 8–10h na rua, 2–3 lugares por dia, sem correria",
  "Pedro rende de manhã e à tarde; Gio rende à tarde",
  "Ambos aguentam mais de 15 mil passos/dia",
];

export const PERSON_PROFILES = [
  {
    id: "pedro",
    name: "Pedro",
    emoji: "🧑",
    color: "#6366f1",
    wants: [
      "Kobe",
      "Cerimônia do chá / Uji",
      "Subir o Fushimi Inari inteiro",
      "Noite de bar em Dotonbori",
      "Iluminações de Natal",
      "Parque temático (virou o Universal Studios Japan)",
      "Onsen (tem tatuagem)",
    ],
    cuts: ["Nara"],
    veto: '"Templos religiosos" — esclarecido depois: não é veto total, é veto a maratona de templo. Um ou dois entram.',
  },
  {
    id: "gio",
    name: "Gio",
    emoji: "👩",
    color: "#f43f5e",
    wants: [
      "Castelo de Himeji",
      "Aquário Kaiyukan",
      "Noite de bar em Dotonbori",
      "Iluminações de Natal (mas corta fácil)",
      "teamLab",
      "Restaurantes virais do TikTok",
      "Templos de Kyoto (desejo mais forte do questionário)",
    ],
    cuts: ["Iluminações de Natal"],
    veto: 'Trilha — "vai tá muito frio"',
  },
];

export const CONFLICTS = [
  {
    conflict: "Pedro quer subir o Fushimi Inari inteiro; Gio recusa trilha",
    resolution:
      "Split: Pedro sobe sozinho (2–3h), Gio vê só os portais de baixo (15–20 min) e segue para outro programa; reencontro no almoço",
    status: "resolvido",
  },
  {
    conflict: "Pedro vetou templo; Gio quer templos de Kyoto",
    resolution: "Resolvido pelo próprio Pedro: 1–2 templos entram, sem virar o foco da viagem",
    status: "resolvido",
  },
  {
    conflict:
      "Pedro quer onsen; tem tatuagem (barrada na maioria dos banhos públicos); além disso são irmãos, e num onsen comum ficariam em alas separadas de qualquer forma",
    resolution: "Cortado: os dois têm tatuagem e a maioria dos banhos barra. A excursão Himeji + Arima saiu do carrinho junto",
    status: "resolvido",
  },
  {
    conflict: "Pedro queria um parque temático (DisneySea); consumiria um dia inteiro de Tóquio",
    resolution: "Não vão ao DisneySea; o parque temático virou o Universal Studios Japan + Super Nintendo World, no sábado 19/12 em Osaka",
    status: "resolvido",
  },
  {
    conflict: "Nenhum dos dois marcou Nara nem Universal Studios",
    resolution: "Universal entrou depois, a pedido do Pedro (19/12). Nara entrou com Uji no bate-volta de 15/12",
    status: "resolvido",
  },
];

// ===== 4. DECISÕES JÁ TOMADAS =====
export const SETTLED = [
  "Ordem no Kansai: Kyoto primeiro, Osaka depois",
  "Divisão de noites: Kyoto 3 / Osaka 4",
  "Não comprar JR Pass — o trajeto sai mais barato em passagens avulsas",
  "Usar Suica/ICOCA (mesmo cartão funciona nas duas regiões)",
  "teamLab: visitar a unidade de Kyoto (Biovortex), não a de Tóquio, para não duplicar",
  "Onsen: banho privativo, não banho público",
  "As 4 hospedagens estão reservadas: Comfort Tóquio, MYSTAYS Kyoto, Travelodge Osaka e a cápsula de Narita",
  "Passagens aéreas compradas: R$ 19.358 pelos dois",
];

// ===== 5. LOGÍSTICA ENTRE CIDADES =====
export const LOGISTICS = [
  { from: "Narita (Terminal 1)", to: "Higashi-Nihombashi (hotel)", mode: "Keisei Access Express, sem baldeação — no Suica", time: "~60 min", yen: "¥1.370", yenMid: 1370 },
  { from: "Tóquio", to: "Kyoto", mode: "✅ PAGO · NOZOMI 23 · seg 14/12, 10:12 → 12:23 · carro 14, 10D/10E", time: "2h11", yen: "¥13.770", yenMid: 13770 },
  { from: "Kyoto (Omiya → Karasuma)", to: "Osaka-Umeda", mode: "Hankyu Expresso Limitado · qui 17/12 ~12:12 · Suica + PRiVACE opcional (reserva abre 03/12)", time: "~40 min", yen: "¥410 + ¥500", yenMid: 910 },
  { from: "Osaka", to: "Kobe", mode: "JR Special Rapid · sex 18/12 — no Suica", time: "~22 min", yen: "¥420", yenMid: 420 },
  { from: "Shin-Osaka", to: "Tóquio", mode: "✅ PAGO · NOZOMI 256 · seg 21/12, 14:15 → 16:45 · carro 13, 8D/8E", time: "2h30", yen: "¥14.320", yenMid: 14320 },
  { from: "Estação de Tóquio (Yaesu)", to: "Narita Terminal 2 (cápsula)", mode: "Ônibus TYO-NRT · seg 21/12 ~17:00 — paga no guichê", time: "~1h10", yen: "¥1.500", yenMid: 1500 },
  { from: "Narita Terminal 2", to: "Terminal 1 (voo KLM)", mode: "Ônibus grátis entre terminais · ter 22/12 ~10:00", time: "~10 min", yen: "grátis", yenMid: 0 },
];

export const LOGISTICS_NOTES = [
  {
    title: "Por que não comprar o JR Pass",
    body:
      "O passe de 14 dias custa ¥80.000 (¥84.000 a partir de 01/10/2026). O trajeto Tóquio↔Kyoto↔Osaka↔Tóquio em passagens avulsas sai por volta de ¥30.000–35.000 por pessoa. Só compensaria com muito mais trechos de trem-bala do que este roteiro tem.",
  },
  {
    title: "🧳 Malas: 2 de bordo + 1 grande",
    body:
      "As de bordo (até 12 kg somadas com a bolsa) vão sempre com vocês. A grande é enviada em 13/12 do Comfort Hotel direto para o Travelodge Honmachi (entrega 17/12; se não aceitarem essa data, 16/12), sem passar por Kyoto: ~¥4.480 se tiver mais de 160 cm, ~¥3.160 até 160 cm/25 kg. Na volta, acima de 160 cm ela vai por takkyubin para Narita Terminal 1, com coleta até 20/12 (+ ¥660); até 160 cm vai no trem de 21/12 sem reserva. Seus assentos NÃO são de bagagem: acima de 160 cm no trem-bala a taxa é ¥1.000. KLM: limite de 158 cm e 23 kg por mala; acima disso paga taxa. Nada de passaporte, dinheiro ou eletrônicos na mala enviada. Na recepção: 'Takkyubin, please. Send this suitcase to Travelodge Honmachi Osaka, delivery on December 17.'",
  },
];

// ===== 6-8. ROTEIRO BASE =====
export const KYOTO_DAYS = [
  {
    date: "Seg 14/12",
    title: "Chegada",
    slots: [
      { time: "12:30", what: "Chegada via shinkansen, check-in no hotel" },
      { time: "14:30", what: "Nishiki Market (mercado coberto, bom para tarde de chegada)" },
      { time: "18:30", what: "Jantar em Pontocho, caminhada por Gion/Hanamikoji" },
    ],
  },
  {
    date: "Ter 15/12",
    title: "Fushimi + Higashiyama",
    slots: [
      { time: "6:30", what: "Fushimi Inari dividido: Pedro sobe a montanha inteira (2–3h); Gio vê os portais de baixo (15–20 min) e segue para o centro", split: true },
      { time: "11:00", what: "Reencontro e almoço" },
      { time: "13:00", what: "Kiyomizu-dera e Higashiyama (Sannenzaka/Ninenzaka) — templo nº1 do roteiro" },
      { time: "18:30", what: "Jantar em Gion (opcional, dependendo da energia)" },
    ],
  },
  {
    date: "Qua 16/12",
    title: "Kinkaku-ji + teamLab + compras",
    slots: [
      { time: "9:00", what: "Kinkaku-ji, visita rápida (45min–1h) — templo nº2 e último do roteiro" },
      { time: "11:00", what: "teamLab Biovortex Kyoto (reservar com 2–3 semanas de antecedência)", booking: true },
      { time: "15:00", what: "Compras no centro (Shijo-Kawaramachi, galeria Teramachi)" },
      { time: "19:00", what: "Arrumação para Osaka" },
    ],
  },
];

export const OSAKA_DAYS = [
  {
    date: "Qui 17/12",
    title: "Chegada + Kaiyukan",
    slots: [
      { time: "10:00", what: "Viagem Kyoto → Osaka (30 min), check-in no hotel" },
      { time: "14:00", what: "Aquário Kaiyukan (~3h, um dos maiores do mundo)" },
      { time: "18:00", what: "Dotonbori e Kuromon Market — jantar de rua + primeira noite de bar" },
    ],
  },
  {
    date: "Sex 18/12",
    title: "Himeji + Kobe",
    slots: [
      { time: "8:00", what: "Castelo de Himeji (único castelo original e intacto do país)" },
      { time: "14:00", what: "Kobe — bairro de Kitano, jantar de carne de Kobe no caminho de volta" },
    ],
  },
  {
    date: "Sáb 19/12",
    title: "Arima Onsen",
    slots: [
      { time: "9:00", what: "Arima Onsen, banho privativo reservado (kashikiri)", booking: true },
      { time: "17:00", what: "Retorno, noite livre em Namba ou Dotonbori" },
    ],
  },
  {
    date: "Dom 20/12",
    title: "Último dia cheio",
    slots: [
      { time: "9:00", what: "Castelo de Osaka" },
      { time: "15:30", what: "Umeda Sky Building, pôr do sol no observatório suspenso" },
      { time: "18:00", what: "Shinsaibashi e Amerikamura, última noite de compras" },
      { time: "20:30", what: "Dotonbori, jantar de despedida do Kansai" },
    ],
  },
  {
    date: "Seg 21/12",
    title: "Transição para Narita",
    slots: [
      { time: "Manhã", what: "Livre em Osaka (sem hora de fechamento de templo pressionando — a vantagem de terminar aqui)" },
      { time: "Tarde", what: "Shinkansen Osaka → Tóquio (~2h30) → trem até Narita (~1h)" },
      { time: "Noite", what: "Check-in no 9h (já reservado, flexível)" },
    ],
  },
];

// ===== CATÁLOGO DE PASSEIOS SELECIONÁVEIS =====
// match: "pedro" | "gio" | "ambos"
// level: "alto" | "medio" | "baixo"
export const EXTRAS = [
  // ---------- TÓQUIO ----------
  {
    id: "x-teamlab-tokyo", city: "toquio", name: "teamLab Planets (Toyosu) ou Borderless (Azabudai)",
    category: "Cultura/arte", duration: "2–4h", match: "ambos", level: "medio",
    note: "Redundante com o teamLab de Kyoto já no plano — só incluir se sobrar tempo.",
    lat: 35.6491, lng: 139.7897,
  },
  {
    id: "x-shibuya-sky", city: "toquio", name: "Shibuya Sky (observatório)",
    category: "Vista", duration: "1–1,5h", match: "ambos", level: "alto",
    note: "Saiu do roteiro em 30/11: caro e com o pôr do sol esgotado. No lugar, mirante grátis de Ebisu (11/12).",
    lat: 35.6580, lng: 139.7016,
  },
  {
    id: "x-tokyo-tower", city: "toquio", name: "Tokyo Tower ou Mori Tower (Roppongi)",
    category: "Vista", duration: "1–1,5h", match: "ambos", level: "alto",
    note: "Saiu do roteiro em 30/11: no lugar, mirante grátis de Shiodome (12/12) e foto da torre no Zojo-ji.",
    lat: 35.6586, lng: 139.7454,
  },
  {
    id: "x-golden-gai", city: "toquio", name: "Golden Gai (Shinjuku)",
    category: "Vida noturna", duration: "1–2h", match: "ambos", level: "medio",
    note: "Combina com a noite em Shinjuku já prevista.",
    lat: 35.6938, lng: 139.7048,
  },
  {
    id: "x-yanaka", city: "toquio", name: "Yanaka Ginza",
    category: "Bairro/comida", duration: "2–3h", match: "ambos", level: "medio",
    note: "Bairro antigo, menos turístico, boa opção de manhã tranquila.",
    lat: 35.7276, lng: 139.7668,
  },
  {
    id: "x-odaiba", city: "toquio", name: "Odaiba",
    category: "Vista/compras", duration: "Meio dia", match: "ambos", level: "baixo",
    note: "Vale conferir atrações em cartaz perto da data.",
    lat: 35.6252, lng: 139.7756,
  },
  {
    id: "x-kamakura", city: "toquio", name: "Kamakura (bate-volta)",
    category: "Templo/natureza", duration: "Dia inteiro", match: "pedro", level: "baixo",
    note: "Fora do centro (~1h); não recomendado dado o veto de maratona de templo e o tempo já apertado.",
    lat: 35.3167, lng: 139.5361,
  },
  {
    id: "x-ueno-zoo", city: "toquio", name: "Ueno Zoo (pandas)",
    category: "Família/lazer", duration: "2h", match: "ambos", level: "baixo",
    note: "Alternativa leve se quiserem variar o ritmo.",
    lat: 35.7166, lng: 139.7712,
  },

  // ---------- KYOTO ----------
  {
    id: "x-cha-uji", city: "kyoto", name: "Cerimônia do chá ou Uji (matcha)",
    category: "Cultura", duration: "Meia manhã (Uji: dia inteiro com deslocamento)",
    match: "pedro", level: "alto", priority: true,
    note: "Marcado por Pedro no questionário e ficou de fora do roteiro proposto por falta de tempo. Se quiserem incluir, tirar de outro bloco — Uji fica a 30 min, dá pra fazer no lugar da tarde de compras do dia 16.",
    lat: 34.8914, lng: 135.8073,
  },
  {
    id: "x-arashiyama", city: "kyoto", name: "Arashiyama (bambuzal + macacos)",
    category: "Natureza", duration: "Meia manhã", match: "pedro", level: "alto",
    note: "Alto para Pedro (natureza=1), baixo para Gio (natureza=8). Bom candidato a 'programa individual' do Pedro, como o Fushimi.",
    solo: "pedro",
    lat: 35.0170, lng: 135.6710,
  },
  {
    id: "x-nijo", city: "kyoto", name: "Castelo Nijo",
    category: "Cultura/história", duration: "1,5h", match: "ambos", level: "medio",
    note: "Alternativa leve de 'templo' que na verdade é castelo — pode substituir um dos dois já escolhidos.",
    lat: 35.0142, lng: 135.7481,
  },
  {
    id: "x-philosopher", city: "kyoto", name: "Passeio do Filósofo (Philosopher's Path)",
    category: "Natureza/caminhada", duration: "1–2h", match: "pedro", level: "alto",
    note: "Liga vários templos menores por um canal arborizado.",
    lat: 35.0270, lng: 135.7940,
  },
  {
    id: "x-quimono", city: "kyoto", name: "Aluguel de quimono",
    category: "Experiência cultural", duration: "Dia inteiro", match: "ambos", level: "baixo",
    note: "Baixo para os dois (ambos pontuaram baixo). Incluído só por ser clássico de Kyoto — não é prioridade de nenhum dos dois.",
    lat: 35.0037, lng: 135.7780,
  },
  {
    id: "x-nara", city: "kyoto", name: "Nara (bate-volta: cervos + Buda gigante)",
    category: "Natureza/cultura", duration: "Meio dia", match: "ambos", level: "baixo",
    cutByBoth: true,
    note: "Cortado por ambos, mas é o bate-volta mais recomendado do Kansai — mantido caso mudem de ideia. Precisa tirar meio dia de outro bloco.",
    lat: 34.6851, lng: 135.8048,
  },
  {
    id: "x-uji-simples", city: "kyoto", name: "Uji isolado (sem cerimônia formal)",
    category: "Comida/passeio", duration: "Meio dia", match: "ambos", level: "alto",
    note: "Versão mais simples do item do chá — só passear e comer matcha, sem cerimônia marcada. Alto porque comida é prioridade 1 e 2 dos dois.",
    lat: 34.8914, lng: 135.8073,
  },

  // ---------- OSAKA ----------
  {
    id: "x-museu-habitacao", city: "osaka", name: "Museu da Habitação e Vida de Osaka",
    category: "Museu", duration: "1,5–2h", match: "gio", level: "medio", priority: true,
    solo: "gio",
    note: "Não entrou no roteiro proposto — é a categoria em que a preferência dos dois mais diverge (Gio 4, Pedro 7), então serve bem como 'programa individual' dela, no mesmo espírito da divisão do Fushimi Inari.",
    lat: 34.7033, lng: 135.5188,
  },
  {
    id: "x-hozenji", city: "osaka", name: "Hozenji Yokocho",
    category: "Templo pequeno/bairro", duration: "20–30 min", match: "ambos", level: "alto",
    note: "Dá o gostinho de templo sem custar tempo. Fica dentro da própria zona de Dotonbori, ótimo encaixe numa noite de bar.",
    lat: 34.6685, lng: 135.5030,
  },
  {
    id: "x-hep-five", city: "osaka", name: "HEP FIVE (roda-gigante no shopping)",
    category: "Vista/lazer", duration: "30–45 min", match: "ambos", level: "medio",
    note: "Alternativa mais barata e rápida ao Umeda Sky.",
    lat: 34.7038, lng: 135.4988,
  },
  {
    id: "x-usj", city: "osaka", name: "Universal Studios Japan (Super Nintendo World)",
    category: "Parque temático", duration: "Dia inteiro", match: "pedro", level: "baixo",
    cutByBoth: true,
    note: "Cortado por ambos, não marcado — mas é a maior atração de Osaka. Ingresso precisa ser comprado com meses de antecedência; se entrar, provavelmente substitui o dia de Himeji+Kobe ou de Arima inteiro.",
    lat: 34.6654, lng: 135.4323,
  },
  {
    id: "x-nara-osaka", city: "osaka", name: "Nara (bate-volta a partir de Osaka)",
    category: "Natureza/cultura", duration: "Meio dia", match: "ambos", level: "baixo",
    cutByBoth: true,
    note: "Também acessível a 40 min de Osaka, caso prefiram fazer daqui em vez de Kyoto.",
    lat: 34.6851, lng: 135.8048,
  },
  {
    id: "x-koyasan", city: "osaka", name: "Koyasan (mosteiro na montanha)",
    category: "Cultura/natureza", duration: "Exige pernoite", match: "pedro", level: "baixo",
    note: "Baixa prioridade dada a agenda fechada. Só entra se abrirem mão de uma noite de Osaka ou Kyoto.",
    lat: 34.2131, lng: 135.5850,
  },
  {
    id: "x-shitennoji", city: "osaka", name: "Shitenno-ji",
    category: "Templo", duration: "1h", match: "ambos", level: "medio",
    note: "Templo budista mais antigo do Japão, dentro da própria Osaka — opção rápida se quiserem um terceiro templo sem sair da cidade.",
    lat: 34.6532, lng: 135.5162,
  },
  {
    id: "x-iluminacoes-osaka", city: "osaka", name: "Iluminações de Nakanoshima / avenida principal",
    category: "Luzes de Natal", duration: "1h", match: "pedro", level: "medio",
    note: "Gio marcou como fácil de cortar — manter como 'se sobrar tempo', não como prioridade.",
    lat: 34.6937, lng: 135.4990,
  },
];

// ===== 9. PENDÊNCIAS =====
export const OPEN_DECISIONS = [
  { id: "d-himeji", label: "Himeji (desejo da Gio)", detail: "O dia 15/12 ficou com Uji + Nara. Himeji só cabe na manhã de 18/12, antes das luzes de Kobe, tirando o teleférico e Kitano.", severity: "alta" },
  { id: "d-tiktok", label: "Restaurantes virais do TikTok (pedido da Gio)", detail: "Não travar agora: pesquisar perto da data, porque esse tipo de lista muda mês a mês.", severity: "baixa" },
];

// ===== 10. ITENS PRÁTICOS =====
export const PRACTICAL = [
  { id: "p-esim", emoji: "📶", title: "Conectividade", body: "Decidir entre eSIM (Ubigi, Airalo, Sakura Mobile) ou aluguel de Wi-Fi portátil no aeroporto. Sem isso, Google Maps e tradução ficam limitados." },
  { id: "p-seguro", emoji: "🛡️", title: "Seguro viagem", body: "✅ Contratado. Atendimento médico no Japão não é gratuito para turista: levem a apólice e o telefone da seguradora no celular." },
  { id: "p-dinheiro", emoji: "💴", title: "Dinheiro em espécie", body: "O Japão ainda é mais dependente de dinheiro do que parece — templos, lojas pequenas e alguns restaurantes não aceitam cartão. Caixas de 7-Eleven e dos Correios (Japan Post) aceitam cartão internacional de forma confiável." },
  { id: "p-ic", emoji: "📱", title: "Cartão IC no celular", body: "Dá para colocar Suica ou ICOCA na carteira digital (Apple Pay ou app no Android), evitando fila de recarga. O mesmo cartão funciona em Tóquio e no Kansai." },
  { id: "p-clima", emoji: "🧥", title: "Clima e mala", body: "Dezembro em Tóquio e no Kansai costuma ter máximas de 8–13°C e mínimas de 0–5°C. Arima, por estar mais alto, é mais frio. Roupa em camadas, casaco bom, e conferir previsão perto da data." },
  { id: "p-restaurante", emoji: "🍽️", title: "Reserva de restaurante", body: "Lugares concorridos (omakase, teppanyaki, ramen famoso) fecham agenda com dias ou semanas de antecedência, ainda mais em dezembro. Usar Tabelog ou pedir para a concierge do hotel." },
  { id: "p-etiqueta", emoji: "🙇", title: "Etiqueta básica", body: "Não se dá gorjeta (pode ser recebido como ofensa); evitar falar alto ou comer andando fora de zonas de comida de rua; em alguns lugares (provador de quimono, certos restaurantes) é preciso tirar o sapato." },
  { id: "p-plugue", emoji: "🔌", title: "Plugue e voltagem", body: "Japão usa tomada tipo A (2 pinos, igual à americana) e 100V. A maioria dos carregadores modernos aceita 100–240V, mas vale conferir os seus." },
  { id: "p-epoca", emoji: "🎄", title: "Época do ano", body: "A viagem termina dia 22/12, então vocês escapam da lotação de Ano Novo, que começa a pesar a partir de 29/12. As iluminações de Natal estarão no auge em Tóquio, Kobe e Osaka — pode gerar aglomeração pontual à noite (Marunouchi, Roppongi, avenida principal de Osaka), mesmo sendo baixa temporada no geral." },
];

// ===== 11. ORÇAMENTO =====
// Teto combinado da viagem, definido pelo Pedro: R$ 42.000 para os dois, tudo incluso.
export const BUDGET_CAP = 42000;

const TICKETS_PAID_USD = klookPaidUSD(KLOOK_ITEMS);
const TICKETS_PAID_BRL = Math.round(TICKETS_PAID_USD * KLOOK_USD_BRL * (1 + KLOOK_IOF));
const TICKETS_OPEN = KLOOK_ITEMS.filter((i) => i.status !== "pago");
const TICKETS_PAID_N = KLOOK_ITEMS.filter((i) => i.status === "pago" && i.paidUSD > 0).length;
const TICKETS_OPEN_BRL = TICKETS_OPEN.reduce((s, i) => s + (i.priceBRL || 0), 0);
const usd = (v) => v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// Trens/metrô/ônibus pagos com Suica (do plano dia a dia), sem o ônibus de Narita, que tem linha própria. +20% de folga.
const LOCAL_YEN = TRAIN_PLAN.flatMap((d) => d.rides).filter((r) => r.pay === "suica" && !/TYO-NRT/.test(r.line)).reduce((s, r) => s + r.yen, 0);
const LOCAL_BRL = Math.round((LOCAL_YEN * 1.2) / JPY_PER_BRL);

export const BUDGET_LINES = [
  { id: "b-voos", label: "Passagens aéreas (2 pessoas, ida e volta)", brl: 19358, group: "aereo", status: "pago" },
  { id: "b-tokyo", label: "Comfort Hotel Tóquio (5 noites, 2 pessoas)", brl: 2579, group: "hospedagem", status: "pago" },
  { id: "b-kyoto", label: "MYSTAYS Kyoto Shijo (3 noites, 2 pessoas)", brl: 653, group: "hospedagem", status: "pago" },
  { id: "b-osaka", label: "Travelodge Honmachi Osaka (4 noites, 2 pessoas)", brl: 1118, sub: "¥33.150 — reservado; a Booking cobra no cartão automaticamente antes da estadia (cancelamento grátis até 14/12). Taxa de hospedagem de Osaka: provavelmente isenta (diária por pessoa abaixo de ¥5.000)", group: "hospedagem", status: "estimado" },
  { id: "b-narita", label: "Cápsula 9h Narita (1 noite, 2 pessoas)", brl: 427, sub: "¥12.728, pré-pago", group: "hospedagem", status: "pago" },
  { id: "b-ingressos-pagos", label: `Ingressos pagos na Klook (${TICKETS_PAID_N} passeios, 2 pessoas)`, brl: TICKETS_PAID_BRL, sub: `US$ ${usd(TICKETS_PAID_USD)} · cotação ~R$ ${KLOOK_USD_BRL.toLocaleString("pt-BR")} + IOF 3,5% — o valor exato vem na fatura do cartão`, group: "passeios", status: "pago" },
  { id: "b-ingressos-faltam", label: `Ingressos opcionais, na bilheteria (${TICKETS_OPEN.length}: ${TICKETS_OPEN.map((i) => i.name.split(" — ")[0]).join(", ")})`, brl: TICKETS_OPEN_BRL, sub: "Museu Samurai (~¥3.000 por pessoa, se forem) e teleférico de Kobe — os dois pagos na hora", group: "passeios", status: "aberto" },
  { id: "b-trens", label: "Trens-bala Tóquio → Kyoto e Shin-Osaka → Tóquio (smartEX)", brl: 1894, sub: "Pago em 16/11: ¥27.540 + ¥28.640 = ¥56.180 os dois (com IOF de 3,5%)", group: "transporte", status: "pago" },
  { id: "b-aoniyoshi", label: "Aoniyoshi Nara → Kyoto, 2 assentos (Kintetsu)", brl: 51, sub: "Pago em 30/11: ¥1.460 os dois — em reais é estimado; o valor exato vem na fatura", group: "transporte", status: "pago" },
  { id: "b-trens-resto", label: "Tarifa do Aoniyoshi Nara → Kyoto, ônibus Tóquio → Narita e PRiVACE (se reservado)", brl: 90, sub: "¥760 + ¥1.500 + ¥500 = ¥2.760 por pessoa", perPerson: true, group: "transporte", status: "estimado" },
  { id: "b-taxi-kobe", label: "Táxis da iluminação de Kobe (18/12, ida e volta, dividido)", brl: 195, sub: "~¥3.000 cada trecho entre a estação Sanda e o parque, ~¥6.000 no total (estimado)", group: "transporte", status: "estimado" },
  { id: "b-entradas", label: "Entradas pagas na hora (templos e museus)", brl: 81, sub: "Kinkaku-ji ¥500 + Byodo-in ¥700 + Todai-ji ¥800 + Adashino ¥500 = ¥2.500 por pessoa", perPerson: true, group: "passeios", status: "estimado" },
  { id: "b-local", label: "Metrô, trens locais e ônibus no Suica (14 dias)", brl: LOCAL_BRL, sub: `≈ ¥${LOCAL_YEN.toLocaleString("pt-BR")} por pessoa pelo plano de trens, dia a dia, + 20% de folga (inclui Narita → hotel, Kobe, Universal e o bate-volta)`, perPerson: true, group: "transporte", status: "estimado" },
  { id: "b-malas", label: "Envio da mala grande (takkyubin): Tóquio → Osaka e Osaka → Narita", brl: 313, sub: "~¥4.480 + ~¥4.480 + ¥660 do aeroporto = ~¥9.620 (o 2º trecho é estimado; se a mala tiver até 160 cm e for no trem, cai para ~R$ 146)", group: "transporte", status: "estimado" },
  { id: "b-esim", label: "eSIM de internet (2 pessoas)", brl: 120, sub: "Estimativa: ~R$ 60 por pessoa para 14 dias. Trocar pelo valor real da compra", group: "diario", status: "estimado" },
  { id: "b-diario", label: "Alimentação e gastos diários", brl: 3900, sub: "R$ 300 por pessoa por dia × 13 dias", perPerson: true, group: "diario", status: "estimado" },
];

// ===== EMERGÊNCIA (aparece no início, nas dicas e no PDF offline) =====
export const EMERGENCY = [
  { label: "Polícia", value: "110", tel: "110" },
  { label: "Ambulância e bombeiros", value: "119", tel: "119" },
  { label: "Japan Visitor Hotline (24h, inglês)", value: "050-3816-2787", tel: "+815038162787" },
  { label: "Plantão consular do Brasil em Tóquio (ligação ou WhatsApp)", value: "+81 90-6949-5328", tel: "+819069495328" },
  { label: "Consulado-Geral do Brasil em Tóquio (seg–sex 9:00–16:30)", value: "+81 3-5488-5665", tel: "+81354885665" },
  { label: "Plantão do Itamaraty no Brasil", value: "+55 61 98260-0610", tel: "+5561982600610" },
  { label: "Comfort Hotel Tóquio", value: "+81 3-5645-3311", tel: "+81356453311" },
  { label: "MYSTAYS Kyoto Shijo", value: "+81 75-283-3939", tel: "+81752833939" },
  { label: "Travelodge Honmachi Osaka", value: "+81 6-4963-2196", tel: "+81649632196" },
  { label: "9h nine hours Narita", value: "050-1807-3506", tel: "+815018073506" },
];

// Regras rápidas da viagem (início e PDF offline)
export const TRIP_RULES = [
  "Passaporte sempre com vocês: tax-free, Yomiuriland e hotel pedem.",
  "Suica: recarreguem em qualquer máquina de estação, em dinheiro. Deixem ¥2.000+ de saldo.",
  "Dinheiro: caixas 7-Eleven (Seven Bank) aceitam cartão estrangeiro. Yoshino, Udon Shin e barracas só aceitam dinheiro.",
  "Trens-bala: QR no app smartEX (My Trips). Aoniyoshi: bilhete no site da Kintetsu, com internet.",
  "Universal (19/12): Studio Pass IMPRESSO. Demais ingressos: arquivo Ingressos-Japao.pdf.",
  "Tax-free: compras à mão no quiosque da alfândega em Narita, ANTES do check-in (22/12).",
  "Lixo: quase não há lixeiras na rua; levem um saquinho.",
];

// ===== 12. CHECKLIST =====
export const CHECKLIST = [
  { id: "c-voo-atraso", label: "VOO DE IDA ATRASOU (07/12): sai de Salvador às 20:55 e chega em Paris 10:35 — a conexão para Amsterdã (11:40) ficou com 1h05. Conferir no app KLM se os voos seguintes continuam confirmados; em Paris, seguir direto as placas Correspondances" },
  { id: "c-vjw", label: "HOJE: preencher o Visit Japan Web (imigração e alfândega) e salvar o QR de cada um no celular — agiliza a chegada em Narita" },
  { id: "c-usj-imprimir", label: "Imprimir os 2 ingressos de entrada da Universal (Studio Pass) antes da viagem: o ingresso pede impressão e não aceita foto nem print" },
  { id: "c-bic", label: "Pegar um cupom novo da Bic Camera na Klook (grátis): o guardado venceu em 31/10" },
  { id: "c-yomiuri-tatuagem", label: "Confirmar com o Yomiuriland a regra de tatuagem (13/12): o ingresso diz que não entra; a regra conhecida é a da piscina" },
  { id: "c-tirar-tower", label: "Tirar a Tokyo Tower do carrinho da Klook (trocada por mirantes grátis: Ebisu em 11/12 e Shiodome em 12/12)" },
  { id: "c-kobe-ropeway", label: "Comprar teleférico de Kobe para 18/12 (a venda de dezembro abre no fim de novembro)" },
  { id: "c-qr", label: "Antes de cada trem-bala: entrar no smartEX pelo celular (My Trips) e deixar os 2 QR Tickets abertos. Leve o celular carregado — o QR é o bilhete" },
  { id: "c-privace", label: "Reservar o assento PRiVACE da Hankyu Kyoto → Osaka (17/12) — abre 14 dias antes, em 03/12" },
  { id: "c-aoniyoshi-celular", label: "Antes de 15/12: testar no celular a abertura do bilhete do Aoniyoshi (site da Kintetsu → Review, com data, número da reserva e e-mail). Print não vale" },
  { id: "c-esim", label: "Configurar eSIM ou reservar Wi-Fi portátil" },
  { id: "c-mala-medir", label: "Medir a mala grande com rodinhas e alça (KLM: 158 cm; trem-bala: 160 cm) e ver a taxa da KLM em My Trip se passar" },
  { id: "c-mala-travelodge", label: "Perguntar ao Travelodge Honmachi se recebe a mala enviada antes do check-in de 17/12" },
  { id: "c-suica", label: "Suica: o Pedro já tem; a Gio precisa do dela (no iPhone, na Carteira, ou Welcome Suica no aeroporto). Deixar ~¥3.000 de saldo em cada" },
  { id: "c-banco", label: "Avisar o banco/cartão sobre a viagem, para evitar bloqueio" },
  { id: "c-yoshino-dinheiro", label: "Yoshino Sushi (sáb 12/12): sem reserva, estar na fila às 10:40 e levar dinheiro (~¥3.850 por pessoa). Opcional: tentar reservar por telefone, +81 3-3274-3001" },
  { id: "c-taxfree", label: "Tax-free (reembolso, desde 01/11/2026): pagar cheio com o passaporte, cadastrar o reembolso no app/site da loja escolhendo cartão de crédito, e em 22/12 passar no quiosque da alfândega de Narita T1 ANTES do check-in, com as compras à mão. Passo a passo em Organizar → Tax-free. Cota do Brasil na volta: US$ 1.000 por pessoa" },
  { id: "c-restaurante", label: "Reservar restaurantes mais concorridos, se houver algum específico em mente" },
  { id: "c-cancelar", label: "Cancelar reservas alternativas de hotel não usadas (Villa Fontaine, APA, etc.)" },
];
