# Daphne Binder — Portfólio 3D

Site-portfólio da designer **Daphne Binder** (desde 2015), feito a partir do portfólio original em PDF.
A identidade foi mantida: rosa `#F3CEF0` + grafite `#1A1A1A`, fonte arredondada (Baloo 2), os cartões de título
rosa entre as seções e o selo **“GRAPHICS BY DAPHNE BINDER • SINCE 2015”** com o Totoro da capa.

> O Totoro vem da arte do portfólio original (`public/brand/`, extraída da capa do PDF). O personagem é
> propriedade do Studio Ghibli; o uso aqui segue a escolha da própria Daphne na identidade dela.

## O que tem

- **Palco WebGL único** (`src/gl/`): um canvas fixo sobre a página, desenhado no mesmo quadro da rolagem
  (ticker do GSAP, logo depois do Lenis), com câmera em que 1 unidade = 1 pixel. As imagens do DOM marcadas com
  `<GLImage>` são espelhadas nele com shader: dobram com a velocidade da rolagem, entram com uma revelação de borda
  ondulada e reagem ao mouse (zoom, "bolha", separação de cor). O `<img>` continua no DOM (layout, acessibilidade e
  reserva sem WebGL).
- **O Totoro como guia** (`src/gl/Guide.jsx`): no hero ele fica na frente do selo da Daphne, cercado de adesivos 3D
  "fofinhos" (estrela, coração, brilho — `src/three/Puffy.jsx`). Ao rolar, ele pula de seção em seção: espia do canto,
  senta ao lado do carrossel, acena dentro do selo do contato e fala num balão. Clique nele para ele pular.
  Cada seção diz como ele age com `data-guide="nome"`; um `[data-guide-spot]` dentro dela é onde ele senta.
- **Tela de carregamento ao vivo** (no lugar do vídeo de 2–6 MB): selo girando, Totoro quicando e contador; sobe como
  cortina e o Totoro 3D cai no selo do hero. O vídeo da intro continua no botão ▶ da navegação (e em `/?intro`).
- **Índice de trabalhos** com prévia em WebGL que segue o mouse (miniaturas no celular).
- **Páginas de estudo de caso** (`/projeto/<slug>`): capa, ficha técnica, texto, galeria e "próximo projeto".
  Ao clicar num card, a imagem dele "voa" até a capa da página nova; sem imagem, uma cortina rosa com o Totoro cobre a troca.
- **Divisores em três variações** (`TitleCard`): título correndo na horizontal, número gigante vazado e pílula que se abre.
- **Elementos gráficos** (`src/components/Deco.jsx`): brilhos, estrelas, corações, flores, rabiscos, setas desenhadas à mão
  e adesivos em pílula, com parallax (`data-speed`) e giro (`deco--spin`). Granulação de filme por cima de tudo.
- **Twitch Graphics**: carrossel 3D arrastável; os boards ondulam e separam as cores ao girar.
- **Mídia Kits**: coverflow fixado durante a rolagem, agora girando no WebGL. **UI/UX**: celulares 3D.
- Respeita "reduzir movimento" (sem carga animada, sem curvas nem pulos) e funciona sem WebGL (versões vetoriais/CSS).

## Rodar localmente

```bash
npm install
npm run dev
```

- `/?nointro` abre o site sem a tela de carregamento; `/?intro` toca o vídeo da intro.
- `/film.html` (só em dev) mostra a cena do filme de introdução tocando ao vivo.

## Deploy na Vercel

1. Na Vercel: **Add New → Project** e importe este repositório do GitHub.
2. O preset **Vite** é detectado sozinho (build `npm run build`, saída `dist`). Não precisa de variáveis de ambiente.
3. Clique em **Deploy**. Cada push na branch principal publica de novo.

## Editar conteúdo

- **Textos, links e trabalhos**: `src/data.js` (tudo em um arquivo só). As páginas de projeto (`projects`) são
  montadas desse conteúdo; para enriquecer um estudo de caso, acrescente parágrafos em `text`, itens em `scope`
  ou imagens em `gallery`. As falas do Totoro ficam em `guideLines`.
- **Imagens dos trabalhos**: `public/work/` (WebP recortados do PDF; para trocar, mantenha o mesmo nome ou
  atualize o caminho em `src/data.js`).
- **Cores e tipografia**: variáveis no topo de `src/styles.css`.
- **Totoro**: `public/brand/totoro-shape.png` (silhueta preenchida) e `totoro-detail.png` (corpo/olhos/marcas).
  São máscaras brancas com transparência, recoloridas via CSS (`src/components/Totoro.jsx`) e no 3D
  (`src/three/TotoroBadge.jsx`). As cores do Totoro 3D ficam no topo de `src/three/Totoro3D.jsx`.

## Regerar o vídeo de introdução

A cena fica em `src/film/Film.jsx` (roteiro de tempo comentado no topo). Depois de editar:

```bash
npm i -D playwright && npx playwright install chromium   # uma vez
npm run render:intro                                     # precisa de ffmpeg instalado
```

Gera em `src/assets/intro/` (o Vite publica com nome versionado, sem problema de cache): `intro-1080.mp4` / `intro-720.mp4` (16:9), `intro-vertical-1080.mp4` /
`intro-vertical-720.mp4` (9:16, bom para Instagram/TikTok), os posters e `public/og.jpg` (imagem de
compartilhamento). Use `-- --preview` para gerar só alguns quadros de conferência.

## Estrutura

```
src/
  App.jsx            scroll suave + animações de scroll
  data.js            todo o conteúdo
  router.js          rotas (/projeto/<slug>) e transições entre páginas
  gl/                palco WebGL único: imagens com shader, prévia do índice, Totoro guia
  components/        seções (Hero, About, WorkIndex, Twitch, Identity, MediaKits, Manu, UIUX, Contact,
                     ProjectPage, Loader, Deco…)
  three/             peças 3D (selo, Totoro, adesivos puffy, carrossel, celulares)
  film/              cena do vídeo de introdução
scripts/render-intro.mjs   renderiza o vídeo quadro a quadro
```
