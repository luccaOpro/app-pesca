/**
 * Catálogo de especies pescables de la zona: Río de la Plata, Delta y
 * Paraná inferior/medio, lagunas pampeanas y costa atlántica bonaerense.
 *
 * Los datos (tamaños, temporada, carnadas) son orientativos para pesca
 * deportiva; las reglamentaciones (tallas mínimas, vedas, cupos) dependen de
 * cada provincia y cambian: siempre consultá la normativa vigente.
 */

export type Ambiente = 'rio' | 'laguna' | 'mar'

/** Silueta usada en la ilustración de respaldo (sin conexión). */
export type Silueta = 'fusiforme' | 'alto' | 'bagre' | 'plano' | 'tiburon' | 'alargado'

export interface Especie {
  id:          string
  nombre:      string
  cientifico:  string
  /** Nombres alternativos de búsqueda en iNaturalist (sinónimos taxonómicos). */
  cientificoAlt?: string[]
  /** Otros nombres con los que se la conoce / se guardó en capturas viejas. */
  alias?:      string[]
  ambientes:   Ambiente[]
  zona:        string
  /** Meses de mejor pique (1 = enero … 12 = diciembre). */
  meses:       number[]
  temporada:   string
  tamano:      string
  carnadas:    string[]
  tecnica:     string
  descripcion: string
  /** Nota de conservación / manipulación. */
  nota?:       string
  silueta:     Silueta
  /** Color de acento para la ilustración y las tarjetas. */
  color:       string
  /** Rareza dentro del fichero de especies (afecta XP y logros). */
  rareza:      'comun' | 'buscada' | 'trofeo'
}

const PRIM = [9, 10, 11]
const VER  = [12, 1, 2]
const OTO  = [3, 4, 5]
const INV  = [6, 7, 8]

export const ESPECIES: Especie[] = [
  // ── Río / Delta / Paraná ────────────────────────────────────────────────
  {
    id: 'dorado', nombre: 'Dorado', cientifico: 'Salminus brasiliensis',
    alias: ['Pirayú'],
    ambientes: ['rio'], zona: 'Paraná, Uruguay y Delta',
    meses: [...PRIM, ...VER, 3], temporada: 'Primavera y verano',
    tamano: '2 – 8 kg (trofeos de más de 15 kg)',
    carnadas: ['Morena', 'Bagrecito', 'Señuelo', 'Mosca'],
    tecnica: 'Spinning o baitcasting con señuelos de media agua; trolling en canales y correderas.',
    descripcion: 'El "tigre del río": saltos, cabezazos y una pelea inolvidable. Caza en correderas, bocas de arroyos y bancos de arena.',
    nota: 'Pez deportivo emblemático: se recomienda pesca con devolución.',
    silueta: 'fusiforme', color: '#F5B82E', rareza: 'trofeo',
  },
  {
    id: 'surubi', nombre: 'Surubí pintado', cientifico: 'Pseudoplatystoma corruscans',
    alias: ['Surubí'],
    ambientes: ['rio'], zona: 'Paraná medio e inferior',
    meses: [...OTO, ...INV], temporada: 'Otoño e invierno (bajante)',
    tamano: '5 – 25 kg (puede superar los 50 kg)',
    carnadas: ['Morena', 'Anguila', 'Cascarudo', 'Bagre vivo'],
    tecnica: 'Pesca de fondo pesada, de noche o al amanecer, en pozones y barrancas.',
    descripcion: 'El gigante pintado del Paraná. Se mueve en pozones profundos y caza sobre todo de noche.',
    nota: 'Respetá la talla mínima de tu provincia y devolvé los ejemplares chicos.',
    silueta: 'bagre', color: '#C9A877', rareza: 'trofeo',
  },
  {
    id: 'pejerrey', nombre: 'Pejerrey', cientifico: 'Odontesthes bonariensis',
    alias: ['Pejerrey bonaerense', 'Matungo'],
    ambientes: ['rio', 'laguna'], zona: 'Río de la Plata, Delta y lagunas pampeanas',
    meses: [5, 6, 7, 8, 9], temporada: 'Otoño e invierno',
    tamano: '25 – 45 cm',
    carnadas: ['Filet de mojarra', 'Filet de pejerrey', 'Lombriz', 'Cascarudo'],
    tecnica: 'Línea de flote con boyas (pescador o bombilla), embarcado o de costa.',
    descripcion: 'El clásico de invierno del Río de la Plata y las lagunas. Pique fino: hay que estar atento a la boya.',
    silueta: 'fusiforme', color: '#B8D4E8', rareza: 'comun',
  },
  {
    id: 'boga', nombre: 'Boga', cientifico: 'Megaleporinus obtusidens',
    cientificoAlt: ['Leporinus obtusidens'],
    ambientes: ['rio'], zona: 'Río de la Plata, Delta y Paraná',
    meses: [...PRIM, ...VER, ...OTO], temporada: 'Primavera a otoño',
    tamano: '1 – 4 kg',
    carnadas: ['Masa', 'Choclo', 'Maíz', 'Lombriz'],
    tecnica: 'Fondo con plomada corrediza y cebado previo con masa.',
    descripcion: 'Fuerte, desconfiada y muy peleadora. Se arrima a las barrancas y zonas cebadas.',
    silueta: 'fusiforme', color: '#D7C48A', rareza: 'buscada',
  },
  {
    id: 'sabalo', nombre: 'Sábalo', cientifico: 'Prochilodus lineatus',
    ambientes: ['rio'], zona: 'Río de la Plata, Delta y Paraná',
    meses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], temporada: 'Todo el año',
    tamano: '1 – 3 kg',
    carnadas: ['Masa', 'Lombriz'],
    tecnica: 'Fondo o boya con masa; responde muy bien al cebado.',
    descripcion: 'Base de la cadena del río: donde hay sábalo, hay dorado y surubí cerca.',
    silueta: 'alto', color: '#C9D3DB', rareza: 'comun',
  },
  {
    id: 'tararira', nombre: 'Tararira', cientifico: 'Hoplias malabaricus',
    cientificoAlt: ['Hoplias argentinensis'],
    alias: ['Taruchá'],
    ambientes: ['laguna', 'rio'], zona: 'Lagunas, bañados, arroyos y Delta',
    meses: [...PRIM, ...VER, 3], temporada: 'Primavera y verano',
    tamano: '1 – 4 kg',
    carnadas: ['Señuelo de superficie', 'Rana artificial', 'Mojarra viva'],
    tecnica: 'Spinning o baitcasting con señuelos de superficie entre la vegetación.',
    descripcion: 'Predadora de emboscada con ataques explosivos en superficie. Dientes filosos: usá pinza.',
    silueta: 'alargado', color: '#8FA36B', rareza: 'buscada',
  },
  {
    id: 'bagre-amarillo', nombre: 'Bagre amarillo', cientifico: 'Pimelodus maculatus',
    ambientes: ['rio'], zona: 'Río de la Plata, Delta y Paraná',
    meses: [...PRIM, ...VER, ...OTO], temporada: 'Primavera a otoño',
    tamano: '300 g – 1 kg',
    carnadas: ['Lombriz', 'Tripa de pollo', 'Filet'],
    tecnica: 'Fondo con línea de 2 o 3 anzuelos chicos.',
    descripcion: 'Infaltable en cualquier jornada de río. Cuidado con las espinas de las aletas.',
    silueta: 'bagre', color: '#E2C15A', rareza: 'comun',
  },
  {
    id: 'bagre-blanco', nombre: 'Bagre blanco', cientifico: 'Pimelodus albicans',
    ambientes: ['rio'], zona: 'Río de la Plata y Delta',
    meses: [...OTO, ...INV], temporada: 'Otoño e invierno',
    tamano: '500 g – 2 kg',
    carnadas: ['Lombriz', 'Filet de sábalo', 'Tripa de pollo'],
    tecnica: 'Fondo en canales y pozones, mejor con agua fría.',
    descripcion: 'El bagre de agua fría: sostiene las jornadas de invierno en el Río de la Plata.',
    silueta: 'bagre', color: '#D5DDE3', rareza: 'comun',
  },
  {
    id: 'bagre-negro', nombre: 'Bagre negro', cientifico: 'Rhamdia quelen',
    alias: ['Bagre sapo', 'Bagre'],
    ambientes: ['rio', 'laguna'], zona: 'Arroyos, lagunas y Delta',
    meses: [1, 2, 3, 4, 10, 11, 12], temporada: 'Primavera a otoño, de noche',
    tamano: '300 g – 1,5 kg',
    carnadas: ['Lombriz', 'Filet', 'Hígado'],
    tecnica: 'Fondo liviano en arroyos y lagunas, mejor al caer el sol.',
    descripcion: 'Activo de noche, se refugia en fondos barrosos y entre raíces.',
    silueta: 'bagre', color: '#8C8A85', rareza: 'comun',
  },
  {
    id: 'pati', nombre: 'Patí', cientifico: 'Luciopimelodus pati',
    ambientes: ['rio'], zona: 'Paraná y Río de la Plata superior',
    meses: [...OTO, ...INV], temporada: 'Otoño e invierno',
    tamano: '2 – 10 kg',
    carnadas: ['Filet de sábalo', 'Morena', 'Cabeza de sábalo'],
    tecnica: 'Fondo pesado en canales profundos y pozones.',
    descripcion: 'Bagre grande y plateado, muy buscado en la temporada fría.',
    silueta: 'bagre', color: '#B9C4CC', rareza: 'buscada',
  },
  {
    id: 'armado', nombre: 'Armado', cientifico: 'Pterodoras granulosus',
    alias: ['Armado común'],
    ambientes: ['rio'], zona: 'Río de la Plata, Delta y Paraná',
    meses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], temporada: 'Todo el año',
    tamano: '1 – 4 kg',
    carnadas: ['Lombriz', 'Tripa de pollo', 'Fruta', 'Filet'],
    tecnica: 'Fondo con plomada pesada; tira fuerte y se entierra.',
    descripcion: 'Acorazado y con espinas laterales: manipulalo con guante o trapo.',
    silueta: 'bagre', color: '#7E8A7A', rareza: 'comun',
  },
  {
    id: 'palometa', nombre: 'Palometa', cientifico: 'Pygocentrus nattereri',
    cientificoAlt: ['Serrasalmus marginatus'],
    alias: ['Piraña'],
    ambientes: ['rio'], zona: 'Paraná medio y Delta',
    meses: [...VER, 3, 11], temporada: 'Verano',
    tamano: '300 g – 1,5 kg',
    carnadas: ['Filet', 'Carne', 'Mojarra'],
    tecnica: 'Anzuelo con línea de acero; corta tanzas comunes.',
    descripcion: 'Dientes como navajas y pique voraz. Manipular con extremo cuidado.',
    silueta: 'alto', color: '#E07A4F', rareza: 'comun',
  },
  {
    id: 'pira-pita', nombre: 'Pirá pitá', cientifico: 'Brycon orbignyanus',
    alias: ['Salmón de río'],
    ambientes: ['rio'], zona: 'Paraná y Uruguay',
    meses: [...VER, 3, 11], temporada: 'Verano',
    tamano: '1 – 5 kg',
    carnadas: ['Fruta', 'Mosca', 'Señuelo chico'],
    tecnica: 'Mosca o spinning liviano bajo la vegetación costera.',
    descripcion: 'Elegante y saltador, de cola roja. Muy buscado por los moscas.',
    nota: 'Especie vulnerable: devolvela siempre.',
    silueta: 'fusiforme', color: '#E8875B', rareza: 'trofeo',
  },
  {
    id: 'pacu', nombre: 'Pacú', cientifico: 'Piaractus mesopotamicus',
    ambientes: ['rio'], zona: 'Paraná medio',
    meses: [...VER, 3], temporada: 'Verano',
    tamano: '2 – 10 kg',
    carnadas: ['Fruta', 'Masa', 'Cangrejo'],
    tecnica: 'Fondo liviano o a flote bajo árboles frutales en la costa.',
    descripcion: 'Pez de cuerpo alto y fuerza bruta; se alimenta de frutos que caen al agua.',
    silueta: 'alto', color: '#9FA8A3', rareza: 'buscada',
  },
  {
    id: 'chafalote', nombre: 'Chafalote', cientifico: 'Rhaphiodon vulpinus',
    alias: ['Machete'],
    ambientes: ['rio'], zona: 'Paraná y Delta',
    meses: [...VER, 3, 4, 11], temporada: 'Verano y otoño',
    tamano: '500 g – 2 kg',
    carnadas: ['Señuelo', 'Filet', 'Mojarra'],
    tecnica: 'Spinning con señuelos chicos y cucharas.',
    descripcion: 'Plateado y con colmillos largos, ataca en correderas junto al dorado.',
    silueta: 'alargado', color: '#C3CFD8', rareza: 'comun',
  },
  {
    id: 'carpa', nombre: 'Carpa', cientifico: 'Cyprinus carpio',
    ambientes: ['rio', 'laguna'], zona: 'Río de la Plata, Delta y lagunas',
    meses: [1, 2, 3, 4, 5, 9, 10, 11, 12], temporada: 'Casi todo el año',
    tamano: '1 – 8 kg',
    carnadas: ['Masa', 'Maíz', 'Boilies'],
    tecnica: 'Fondo con cebado y montaje de pelo.',
    descripcion: 'Especie introducida, muy abundante y potente en la pelea.',
    silueta: 'alto', color: '#C4A15E', rareza: 'comun',
  },

  // ── Costa / estuario ────────────────────────────────────────────────────
  {
    id: 'corvina-rubia', nombre: 'Corvina rubia', cientifico: 'Micropogonias furnieri',
    alias: ['Corvina'],
    ambientes: ['mar', 'rio'], zona: 'Río de la Plata exterior y costa bonaerense',
    meses: [...VER, 3, 10, 11], temporada: 'Primavera y verano',
    tamano: '500 g – 3 kg',
    carnadas: ['Almeja', 'Cangrejo', 'Filet de lisa', 'Lombriz'],
    tecnica: 'Fondo desde costa, muelle o embarcado, con dos anzuelos.',
    descripcion: 'La reina de la costa bonaerense en verano. Pica en cardúmenes.',
    silueta: 'fusiforme', color: '#D8B46A', rareza: 'comun',
  },
  {
    id: 'corvina-negra', nombre: 'Corvina negra', cientifico: 'Pogonias courbina',
    cientificoAlt: ['Pogonias cromis'],
    ambientes: ['mar'], zona: 'Bahía Samborombón, San Clemente y Punta Rasa',
    meses: [10, 11, 12, 1], temporada: 'Primavera',
    tamano: '5 – 25 kg (trofeos de más de 30 kg)',
    carnadas: ['Cangrejo', 'Almeja', 'Mejillón'],
    tecnica: 'Fondo pesado en canales de la bahía y desembocaduras.',
    descripcion: 'Trofeo mayor de la costa: corpulenta, de barbillas y pelea larga.',
    nota: 'Se recomienda la devolución de los ejemplares grandes (reproductores).',
    silueta: 'alto', color: '#7F8791', rareza: 'trofeo',
  },
  {
    id: 'pescadilla', nombre: 'Pescadilla', cientifico: 'Cynoscion guatucupa',
    alias: ['Pescadilla de red'],
    ambientes: ['mar'], zona: 'Costa atlántica bonaerense',
    meses: [...PRIM, ...VER, ...OTO], temporada: 'Primavera a otoño',
    tamano: '300 g – 1,5 kg',
    carnadas: ['Filet de anchoíta', 'Calamar', 'Filet de lisa'],
    tecnica: 'Fondo desde muelles y escolleras, o embarcado.',
    descripcion: 'Plateada y voraz, llega en cardúmenes a muelles y escolleras.',
    silueta: 'fusiforme', color: '#C9CED6', rareza: 'comun',
  },
  {
    id: 'lenguado', nombre: 'Lenguado', cientifico: 'Paralichthys orbignyanus',
    ambientes: ['mar'], zona: 'Desembocaduras, canales y costa bonaerense',
    meses: [...VER, 3, 11], temporada: 'Verano',
    tamano: '1 – 5 kg',
    carnadas: ['Mojarra viva', 'Filet', 'Señuelo de fondo'],
    tecnica: 'Fondo con carnada viva o señuelos arrastrados lentamente.',
    descripcion: 'Maestro del camuflaje: espera enterrado en la arena con los dos ojos para arriba.',
    silueta: 'plano', color: '#A89274', rareza: 'buscada',
  },
  {
    id: 'brotola', nombre: 'Brótola', cientifico: 'Urophycis brasiliensis',
    ambientes: ['mar'], zona: 'Escolleras y fondos rocosos de la costa',
    meses: [...INV, 5, 9], temporada: 'Invierno',
    tamano: '500 g – 3 kg',
    carnadas: ['Calamar', 'Filet', 'Mejillón'],
    tecnica: 'Fondo en escolleras y piedras, mejor de noche.',
    descripcion: 'Pez de agua fría y fondos rocosos; sostiene la pesca de costa en invierno.',
    silueta: 'alargado', color: '#A07D63', rareza: 'comun',
  },
  {
    id: 'burriqueta', nombre: 'Burriqueta', cientifico: 'Menticirrhus americanus',
    ambientes: ['mar'], zona: 'Rompiente de la costa bonaerense',
    meses: [...VER, 3, 11], temporada: 'Verano',
    tamano: '300 g – 1 kg',
    carnadas: ['Almeja', 'Gusano de mar', 'Filet'],
    tecnica: 'Fondo liviano en la rompiente con anzuelos chicos.',
    descripcion: 'Habitante de la rompiente: pique nervioso y carne excelente.',
    silueta: 'fusiforme', color: '#BDB2A0', rareza: 'comun',
  },
  {
    id: 'lisa', nombre: 'Lisa', cientifico: 'Mugil liza',
    alias: ['Lisa'],
    ambientes: ['mar', 'rio'], zona: 'Desembocaduras, canales y Bahía Samborombón',
    meses: [1, 2, 3, 4, 5, 9, 10, 11, 12], temporada: 'Casi todo el año',
    tamano: '500 g – 3 kg',
    carnadas: ['Masa', 'Pan', 'Filet'],
    tecnica: 'Boya o fondo liviano en canales y desembocaduras.',
    descripcion: 'Saltadora y desconfiada, recorre canales y bocas de ríos en cardúmenes.',
    silueta: 'fusiforme', color: '#9EAFBF', rareza: 'comun',
  },
  {
    id: 'anchoa', nombre: 'Anchoa de banco', cientifico: 'Pomatomus saltatrix',
    alias: ['Anchoa', 'Anchova'],
    ambientes: ['mar'], zona: 'Costa atlántica bonaerense',
    meses: [1, 2, 3, 4], temporada: 'Fines de verano y otoño',
    tamano: '500 g – 3 kg',
    carnadas: ['Cuchara', 'Filet de anchoíta', 'Pescado entero'],
    tecnica: 'Lanzamiento con cucharas o fondo con filet; línea con acero.',
    descripcion: 'Cazadora en jaurías, rápida y con dientes filosos. Pique furioso al atardecer.',
    silueta: 'fusiforme', color: '#7FA3B8', rareza: 'buscada',
  },
  {
    id: 'gatuzo', nombre: 'Gatuzo', cientifico: 'Mustelus schmitti',
    ambientes: ['mar'], zona: 'Costa bonaerense',
    meses: [...PRIM, 12], temporada: 'Primavera',
    tamano: '1 – 5 kg',
    carnadas: ['Calamar', 'Filet', 'Cangrejo'],
    tecnica: 'Fondo desde costa o embarcado.',
    descripcion: 'Pequeño tiburón costero, frecuente en primavera.',
    nota: 'Población en retroceso: se recomienda devolverlo.',
    silueta: 'tiburon', color: '#8E9AA6', rareza: 'buscada',
  },
]

export const AMBIENTE_LABEL: Record<Ambiente, string> = {
  rio:    'Río y Delta',
  laguna: 'Lagunas',
  mar:    'Costa y mar',
}

export const RAREZA_COLOR: Record<Especie['rareza'], string> = {
  comun:   '#94A3B8',
  buscada: '#00D1BD',
  trofeo:  '#F5B82E',
}

export const RAREZA_LABEL: Record<Especie['rareza'], string> = {
  comun:   'Común',
  buscada: 'Buscada',
  trofeo:  'Trofeo',
}

function normalizar(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

const INDICE = new Map<string, Especie>()
for (const e of ESPECIES) {
  INDICE.set(normalizar(e.nombre), e)
  INDICE.set(normalizar(e.cientifico), e)
  e.alias?.forEach(a => { if (!INDICE.has(normalizar(a))) INDICE.set(normalizar(a), e) })
}

/** Busca una especie del catálogo por nombre común, alias o nombre científico. */
export function especiePorNombre(nombre: string | undefined | null): Especie | undefined {
  if (!nombre) return undefined
  return INDICE.get(normalizar(nombre))
}

export function especiePorId(id: string | undefined | null): Especie | undefined {
  if (!id) return undefined
  return ESPECIES.find(e => e.id === id)
}

/** Búsqueda difusa para el formulario de capturas. */
export function buscarEspecies(q: string, limite = 6): Especie[] {
  const n = normalizar(q)
  if (!n) return []
  return ESPECIES
    .filter(e =>
      normalizar(e.nombre).includes(n) ||
      normalizar(e.cientifico).includes(n) ||
      e.alias?.some(a => normalizar(a).includes(n)))
    .slice(0, limite)
}

/** Especies con mejor pique en el mes dado (1–12). */
export function especiesEnTemporada(mes: number): Especie[] {
  return ESPECIES.filter(e => e.meses.includes(mes))
}
