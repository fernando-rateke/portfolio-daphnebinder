// Todo o conteúdo do site vem do portfólio original da Daphne (PDF 2024).
// Para atualizar textos, links ou trabalhos, edite apenas este arquivo.

export const contact = {
  email: 'daphne.binder@live.com',
  behance: 'https://www.behance.net/daphnebinder',
  linkedin: 'https://www.linkedin.com/in/daphnebinder/',
}

export const about = {
  lead: 'Designer desde 2015.',
  text:
    'Aqui apresento alguns dos principais trabalhos realizados desde o início da minha jornada profissional como designer — de overlays para streamers a identidades visuais, mídia kits, social media e interfaces digitais.',
  note:
    'Alguns trabalhos não podem ser apresentados publicamente devido a acordos de confidencialidade assinados mediante contrato, podendo ser brevemente apresentados e discutidos em entrevistas profissionais.',
  stats: [
    { value: 2015, label: 'início da jornada', plain: true },
    { value: 50, suffix: '+', label: 'clientes de Twitch graphics' },
    { value: 6, label: 'áreas de atuação' },
  ],
  skills: [
    'Twitch Graphics',
    'Identidade Visual',
    'Mídia Kits',
    'Social Media',
    'UI/UX Design',
    'Edição de vídeo',
    'Fotografia',
    'Materiais impressos',
  ],
}

const w = (name) => `/work/${name}.webp`

export const twitch = {
  title: 'Twitch Graphics',
  years: '2015 — Atual',
  text: 'Overlays, telas de “offline” e “começando”, painéis, emotes e alertas para streamers. Mais de 50 clientes desde 2015.',
  items: [
    { src: w('twitch-01'), title: 'Aranho' },
    { src: w('twitch-02'), title: 'BelaBM' },
    { src: w('twitch-03'), title: 'Bellpastel' },
    { src: w('twitch-04'), title: 'CaioSyn' },
    { src: w('twitch-05'), title: 'Icy_Candy' },
    { src: w('twitch-06'), title: 'Lupagee' },
    { src: w('twitch-07'), title: 'Bananatrama' },
  ],
}

export const identity = {
  title: 'Identidade Visual',
  items: [
    {
      name: 'iHeal',
      year: '2023',
      logo: w('iheal-logo'),
      accent: '#1fb89a',
      text: [
        'É um aplicativo mobile desenvolvido para auxiliar no controle e aplicação de medicações.',
        'O desenvolvimento da marca envolveu logo, brandbook e diferentes aplicações para plataformas Android, iOS e Web.',
      ],
      tags: ['Logo', 'Brandbook', 'Android · iOS · Web'],
    },
    {
      name: 'Artificers',
      year: '2021',
      logo: w('artificers-logo'),
      accent: '#c9c9c9',
      text: [
        'Empresa nacional focada no desenvolvimento de arquivos para impressão 3D de modelos para campanhas de RPG.',
        'O desenvolvimento da marca envolveu logo, brandbook, documentação timbrada, cartões de visita e assinatura de e-mail.',
      ],
      tags: ['Logo', 'Brandbook', 'Papelaria', 'Assinatura de e-mail'],
    },
  ],
}

export const mediaKits = {
  title: 'Mídia Kits',
  text: 'Mídia kits para criadores de conteúdo e marcas: números, audiência e personalidade, organizados para fechar parcerias.',
  items: [
    { name: 'Boi Selvagem', images: [w('midia-01')] },
    { name: 'Hunt3ss', images: [w('midia-02'), w('midia-03'), w('midia-04')] },
    { name: 'Itoka', images: [w('midia-05')] },
    { name: 'Nordlys', images: [w('midia-06')] },
    { name: 'Orochinho', images: [w('midia-07')] },
    { name: 'Tom Toledo', images: [w('midia-08'), w('midia-09'), w('midia-10')] },
  ],
}

export const manu = {
  title: 'Manu Vieira',
  years: '2021 — 2023',
  role: 'Social media & assessoria',
  cover: w('manu-cover'),
  logos: w('manu-logos'),
  intro: 'Além da produção de posts diária, dentre minhas responsabilidades como assessora também estavam:',
  list: [
    'Edição de vídeos',
    'Fotografia e gravação',
    'Produção de materiais impressos',
    'Elaboração de IDVs para diferentes projetos',
    'SEO',
    'Reformulação do site para identidade pós-campanha',
  ],
}

export const uiux = {
  title: 'UI/UX Design',
  years: '2023',
  intro:
    'Durante o ano de 2023 iniciei formalmente minha jornada como designer de interfaces digitais.',
  projects: [
    {
      id: 'rastro',
      name: 'Rastro',
      kind: 'App mobile',
      text: 'Outra oportunidade foi o desenvolvimento do app Rastro, que tem como proposta o auxílio na busca por animais abandonados ou perdidos e seu resgate.',
      screens: [w('rastro-01'), w('rastro-02'), w('rastro-03'), w('rastro-04')],
    },
    {
      id: 'sigo',
      name: 'Si.Go',
      kind: 'Redesign · TCC',
      text: 'Para a conclusão do curso, o estudo foi direcionado ao redesign de um aplicativo existente, o Si.Go, utilizado em Florianópolis por usuários do transporte público. O objetivo principal era melhorar a estética e a navegação, tornando a jornada do usuário mais fácil e amigável.',
      screens: [w('sigo-01'), w('sigo-02'), w('sigo-03'), w('sigo-04')],
    },
    {
      id: 'lockon',
      name: 'LockOn',
      kind: 'App + Web dashboard',
      text: 'Começando como estagiária na disciplina de prática profissional supervisionada, desenvolvi como objeto de estudo o aplicativo LockOn, para gerenciamento de senhas: novos cadastros, monitoramento do nível de segurança das contas e administração de todas as senhas cadastradas.',
      image: w('uiux-lockon'),
    },
  ],
}

// Imagens usadas no filme de introdução (ordem do “túnel”).
export const filmImages = [
  w('twitch-02'), w('midia-05'), w('rastro-01'), w('twitch-06'), w('midia-08'),
  w('sigo-02'), w('twitch-07'), w('midia-06'), w('iheal-logo'), w('twitch-01'),
  w('midia-02'), w('rastro-04'), w('twitch-03'), w('artificers-logo'), w('midia-07'),
  w('twitch-05'), w('sigo-01'), w('midia-09'), w('twitch-04'), w('rastro-03'),
]

// ---------------------------------------------------------------------------
// Páginas de projeto (/projeto/<slug>). Montadas a partir do conteúdo acima,
// sem inventar nada: para enriquecer um estudo de caso, acrescente parágrafos
// em `text`, itens em `scope` ou imagens em `gallery`.
// `cover` é a imagem principal; `coverFit: 'logo'` mostra um logo sobre a cor `accent`.
// ---------------------------------------------------------------------------
const uiuxById = Object.fromEntries(uiux.projects.map((p) => [p.id, p]))

export const projects = [
  {
    slug: 'twitch-graphics',
    title: 'Twitch Graphics',
    category: 'Twitch Graphics',
    year: twitch.years,
    cover: w('twitch-02'),
    aspect: 751 / 790,
    accent: '#9b6bff',
    lead: twitch.text,
    text: [],
    scope: ['Overlays', 'Telas de offline e começando', 'Painéis', 'Emotes', 'Alertas'],
    galleryKind: 'boards',
    gallery: twitch.items.map((i) => ({ src: i.src, caption: i.title })),
  },
  ...identity.items.map((p) => ({
    slug: p.name.toLowerCase(),
    title: p.name,
    category: 'Identidade Visual',
    year: p.year,
    cover: p.logo,
    coverFit: 'logo',
    accent: p.accent,
    lead: p.text[0],
    text: p.text.slice(1),
    scope: p.tags,
    gallery: [],
  })),
  {
    slug: 'midia-kits',
    title: 'Mídia Kits',
    category: 'Mídia Kits',
    year: 'Vários anos',
    cover: w('midia-06'),
    aspect: 552 / 772,
    accent: '#f39be9',
    lead: mediaKits.text,
    text: [],
    scope: mediaKits.items.map((k) => k.name),
    galleryKind: 'masonry',
    gallery: mediaKits.items.flatMap((k) => k.images.map((src, i) => ({ src, caption: k.images.length > 1 ? `${k.name} · ${i + 1}/${k.images.length}` : k.name }))),
  },
  {
    slug: 'manu-vieira',
    title: 'Manu Vieira',
    category: 'Social media & assessoria',
    year: manu.years,
    cover: manu.cover,
    aspect: 16 / 9,
    accent: '#ff8a1f',
    lead: manu.intro,
    list: manu.list,
    text: [],
    scope: ['Social media', 'Assessoria', 'Vídeo', 'Fotografia', 'Impressos', 'SEO'],
    gallery: [{ src: manu.logos, caption: 'Projetos e identidades' }],
  },
  ...['rastro', 'sigo', 'lockon'].map((id) => {
    const p = uiuxById[id]
    const screens = p.screens ?? [p.image]
    return {
      slug: id,
      title: p.name,
      category: 'UI/UX Design',
      kind: p.kind,
      year: uiux.years,
      cover: screens[0],
      aspect: p.screens ? 400 / 856 : 758 / 935,
      accent: id === 'rastro' ? '#22b8f0' : id === 'sigo' ? '#3c6df0' : '#6a5cff',
      lead: p.text,
      text: [],
      scope: [p.kind],
      phones: !!p.screens,
      galleryKind: 'screens',
      gallery: p.screens ? screens.map((src, i) => ({ src, caption: `Tela ${i + 1}` })) : [],
    }
  }),
]

export const projectBySlug = Object.fromEntries(projects.map((p) => [p.slug, p]))

// Falas do Totoro guia (balão que aparece quando ele chega numa seção).
export const guideLines = {
  hero: 'Oi! Eu te mostro tudo por aqui ✦',
  index: 'Passe o mouse nos projetos!',
  twitch: 'Pode arrastar os boards!',
  identity: 'Clique para ver o projeto',
  kits: 'Continue rolando, eles passam →',
  manu: 'Clique na imagem!',
  uiux: 'Troque de projeto nas abas',
  contact: 'Manda um oi! ✉',
  about: 'Tem muita coisa aqui embaixo ↓',
  project: 'Role para ver tudo',
  next: 'Bora pro próximo?',
  poke: ['Hihi!', 'Ei! ✦', 'Faz cócegas!', 'Oba!', '♥'],
}
