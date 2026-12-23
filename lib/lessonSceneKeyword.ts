/**
 * Builds a deterministic English Pexels search query from lesson theme / title.
 * No Gemini — keeps scene/cover image fetches token-free.
 *
 * The curriculum theme decides the scene (curated map below); the title and
 * PT phrase matching are only for themes outside the map.
 */

/** Ordered longest-first PT phrase → English scene keyword. */
const PT_SCENE_PHRASES: Array<[RegExp, string]> = [
  [/risad|rindo|rir\b|riso|engra[cç]|humor|piada/i, 'friends laughing together'],
  [/final de semana|fim de semana|weekend/i, 'weekend friends hanging out'],
  [/a bordo do avi[aã]o|bordo do avi[aã]o/i, 'airplane cabin travel'],
  [/aeroporto|despachando|bagagem|placa.?s? de voo|chegando no aeroporto/i, 'airport terminal'],
  [/hotel|check.?in|quarto de hotel|recep[cç][aã]o/i, 'hotel lobby'],
  [/caf[eé]|padaria|boulangerie|espresso/i, 'cafe coffee shop'],
  [/restaurante|jantar|almo[cç]o|card[aá]pio|gar[cç]om/i, 'restaurant dining'],
  [/mercado|supermercado|feira/i, 'grocery market'],
  [/farm[aá]cia|m[eé]dico|hospital|consulta/i, 'pharmacy clinic'],
  [/esta[cç][aã]o|metr[oô]|trem|transporte/i, 'train metro station'],
  [/praia|mar|ver[aã]o|f[eé]rias/i, 'beach vacation'],
  [/parque|jardim|natureza/i, 'city park nature'],
  [/museu|arte|exposi[cç][aã]o|galeria/i, 'museum art gallery'],
  [/cinema|teatro|espet[aá]culo/i, 'cinema theater'],
  [/escola|universidade|aula|sala de aula/i, 'classroom school'],
  [/trabalho|escrit[oó]rio|reuni[aã]o/i, 'office workplace'],
  [/fam[ií]lia|casa|apartamento|cozinha/i, 'home living room'],
  [/festa|anivers[aá]rio|celebra[cç][aã]o/i, 'party celebration'],
  [/esporte|futebol|academia|corrida/i, 'sports gym'],
  [/compras|loja|shopping|roupa/i, 'shopping store'],
  [/banco|dinheiro|pagamento/i, 'bank finance'],
  [/correio|correios|encomenda/i, 'post office package'],
  [/biblioteca|livro|leitura/i, 'library books'],
  [/amigo|amizade|conversa|bate.?papo|contando/i, 'friends talking outdoors'],
  [/rua|cidade|passeio|caminhada|bairro/i, 'city street walk'],
  [/Paris|Fran[cç]a/i, 'Paris France street'],
  [/Nova York|Nova Iorque|New York|Estados Unidos|EUA/i, 'New York city street'],
];

/** Single PT tokens → English for fallback keyword assembly. */
const PT_WORD_EN: Record<string, string> = {
  risadas: 'laughing',
  risada: 'laughing',
  mutuas: 'together',
  mútuas: 'together',
  amigos: 'friends',
  amigo: 'friends',
  amizade: 'friendship',
  conversa: 'conversation',
  contando: 'storytelling',
  final: 'weekend',
  semana: 'weekend',
  ferias: 'vacation',
  férias: 'vacation',
  praia: 'beach',
  cafe: 'cafe',
  café: 'cafe',
  aeroporto: 'airport',
  hotel: 'hotel',
  restaurante: 'restaurant',
  cidade: 'city',
  parque: 'park',
  familia: 'family',
  família: 'family',
  festa: 'party',
  trabalho: 'office',
  escola: 'school',
  mercado: 'market',
  compras: 'shopping',
};

function stripThemePrefix(theme: string): string {
  return theme.replace(/^Tema\s*\d+\s*:\s*/i, '').trim();
}

function matchScenePhrase(text: string): string | null {
  for (const [pattern, keyword] of PT_SCENE_PHRASES) {
    if (pattern.test(text)) return keyword;
  }
  return null;
}

function translateTitleFallback(title: string): string | null {
  const rawTokens = title
    .toLowerCase()
    .replace(/[^\p{L}\s]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2);

  const words = [
    ...new Set(
      rawTokens
        .flatMap((token) => {
          const stripped = token.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          return [PT_WORD_EN[token], PT_WORD_EN[stripped]].filter(Boolean) as string[];
        }),
    ),
  ];

  if (words.length === 0) return null;
  return `${words.join(' ')} people lifestyle`;
}

/** Curated English Pexels query for every curriculum theme (FR and EN share most of them). */
const THEME_SCENE_KEYWORDS: Record<string, string> = {
  "Chegada ao aeroporto": "airport arrival terminal travelers",
  "Documentos e identidade": "passport documents travel",
  "Do aeroporto ao centro": "taxi city center travel",
  "Check-in no hotel": "hotel reception check in",
  "Conhecendo os vizinhos": "neighbors talking apartment building",
  "Fome, sede e frio": "person cold blanket hot drink",
  "A casa por dentro": "cozy home interior living room",
  "Família": "family together at home",
  "Rotina diária": "morning daily routine",
  "Café da manhã": "breakfast table croissant coffee",
  "Cozinhar em casa": "couple cooking kitchen",
  "Visitar um amigo": "dinner guests home friends",
  "Feira e supermercado": "farmers market vegetables",
  "Roupas e compras": "clothing store shopping",
  "Aparência e personalidade": "group of friends portrait",
  "Passeio no mercado de pulgas": "flea market antiques",
  "Calendário e datas": "calendar planner",
  "Clima e estações": "weather seasons autumn",
  "Cidade e direções": "city street map directions",
  "Trabalho e profissões": "people at work professions",
  "Tempo livre e gostos": "leisure hobbies",
  "Planos do fim de semana": "friends weekend plans",
  "Telefone e mensagens": "person texting smartphone",
  "Corpo e saúde básica": "healthy body exercise",
  "Aula de francês": "adult language class students",
  "Fazer amigos": "new friends meeting cafe",
  "No restaurante": "restaurant waiter dining",
  "Fechamento A1: minha vida nova": "new life moving city",
  "Meu fim de semana": "weekend relaxing friends",
  "Uma viagem passada": "travel memories",
  "Achados e perdidos": "lost backpack subway",
  "Histórias de família": "old family photos grandparents",
  "Contar o que aconteceu": "friends talking storytelling",
  "Infância e lembranças": "childhood memories old photos",
  "Uma história completa": "storytelling book",
  "Comparar e escolher": "choosing products store",
  "Mudança de casa": "moving boxes new home",
  "Na estação de trem": "train station platform",
  "Presentes e favores": "gift box present",
  "Médico e farmácia": "doctor pharmacy",
  "Banco e correios": "post office bank",
  "Experiências de vida": "life experience adventure",
  "Notícias da semana": "reading newspaper news",
  "O escritório": "office workplace desk",
  "Tecnologia e celular": "smartphone technology",
  "Natureza e animais": "nature animals forest",
  "Festa e convite": "party celebration friends",
  "Fechamento A2: já me viro na cidade": "city life street cafe",
  "Entrevista de emprego": "job interview office",
  "Aluguel e moradia": "apartment for rent keys",
  "Metas e planos": "goals planning notebook",
  "E se…?": "daydreaming thinking person",
  "O que me disseram": "people gossip conversation",
  "Meio ambiente": "environment recycling nature",
  "Redes sociais": "social media phone",
  "Sentimentos e relações": "couple emotions relationship",
  "Cinema e séries": "cinema movie theater",
  "Imprevistos de viagem": "travel delay airport waiting",
  "Consumo e reclamações": "customer service complaint",
  "Educação": "classroom students",
  "Vida em condomínio": "noisy neighbors apartment building",
  "Alugar um carro": "car rental keys road trip",
  "Saúde e bem-estar": "wellness yoga",
  "Fechamento B1: me explico com nuance": "conversation cafe friends",
  "Debates na sociedade": "debate discussion group",
  "Ciência e tecnologia": "science laboratory",
  "Arrependimentos": "thoughtful person window",
  "Mercado de trabalho": "business people office",
  "Negociação": "business negotiation handshake",
  "Mídia e manchetes": "newspaper headlines",
  "Viagens e culturas": "travel culture landmarks",
  "Arte e criatividade": "art painting studio",
  "Política e cidadania": "voting citizens",
  "Psicologia e comportamento": "psychology therapy session",
  "Humor e expressões idiomáticas": "friends laughing together",
  "Fechamento B2: registro sob controle": "professional meeting presentation",
  "Economia e finanças": "finance money charts",
  "Ciência e ética": "science research ethics",
  "Comunicação profissional": "business meeting presentation",
  "Imprensa e direito": "courthouse law justice",
  "Literatura e cinema": "books and film",
  "Fechamento C1: argumentação e registro": "public speaking conference",
  "Filosofia": "philosophy books thinking",
  "Retórica e argumentação": "public speaking podium",
  "Literatura clássica": "classic books library",
  "Variações da língua": "people talking different cultures",
  "Avaliação final C2": "graduation celebration",
};
/**
 * Returns an English scene query for Pexels, or null when nothing ties the
 * photo to the lesson (better no photo than a random one).
 *
 * The curated theme map comes first: every lesson belongs to one of the
 * curriculum themes, and titles are often grammar names ("Usos do
 * conditionnel") that say nothing about the scene.
 */
export function buildLessonSceneKeyword(theme: string, uiTitle?: string): string | null {
  const cleanedTheme = stripThemePrefix(theme);
  const curated = THEME_SCENE_KEYWORDS[cleanedTheme];
  if (curated) return curated;

  const title = uiTitle?.trim() ?? '';
  if (title) {
    const fromTitle = matchScenePhrase(title);
    if (fromTitle) return `${fromTitle} lifestyle`;
  }

  const fromTheme = matchScenePhrase(cleanedTheme);
  if (fromTheme) return `${fromTheme} lifestyle`;

  if (title) {
    const titleFallback = translateTitleFallback(title);
    if (titleFallback) return titleFallback;
  }

  return null;
}

export function lessonSceneCacheKey(lessonId: string): string {
  return `scene_${lessonId}`;
}
