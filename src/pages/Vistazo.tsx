import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Helmet } from "react-helmet-async";
import { useSearchParams } from "react-router-dom";
import { fetchProjectsBySlugs } from "@/lib/sanity/queries";
import { urlForImage } from "@/lib/sanity/image";
import type { SanityProject } from "@/lib/sanity/types";
import { localizeProject, useLang } from "@/lib/i18n";
import { contactEmail } from "@/lib/siteTexts";
import WoodsLive from "@/components/WoodsLive";

/**
 * The whole site in one screen (DEV only, /vistazo). 12 columns, 16px margins
 * and gutters. Title top left, one pill top right; below, every project in a
 * single row, each 7 columns wide: one small sentence above, a big picture
 * below, the next one peeking in from the right. The wheel (or a swipe) moves
 * the row sideways. Cases open as slides; side projects link to the product.
 */

type L = { en: string; es: string };
type Item = {
  key: string;
  name: string;
  line: L;
  slug?: string; // a case: opens as slides
  role?: L;
  result?: L; // what changed, in one sentence (a number when there is one)
  intro?: { en: string[]; es: string[] }; // the title when the project is open: what it is, what I did, what it achieved
  img?: string; // local picture (side projects)
  video?: string;
  href?: string;
  isNew?: boolean; // the latest piece: a small NEW tag next to its name
  desktopOnly?: boolean; // needs a computer (camera + power): on phones the card says so and does not open
  woods?: boolean; // the two music apps, WOODS playing on hover
  plate?: string; // ground behind a picture shown whole
  ratio?: number; // that picture's width / height
  cover?: string; // a picture of a case instead of its Sanity cover
  coverVideo?: string; // a recording of a case instead of its Sanity cover
  loop?: boolean; // long recordings just loop, without the rest
  contain?: string; // show the cover whole (never cropped) on this ground colour
  heroCover?: boolean; // use the case's hero picture
};

const ITEMS: Item[] = [
  {
    key: "circle",
    name: "Circle",
    line: { en: "A mirror that draws you with my circle collection.", es: "Un espejo que te dibuja con mi colección de círculos." },
    img: "/perfil/circle.jpg",
    video: "/perfil/circle.mp4", // a street where people and cars are drawn with the circles
    href: "/lab/circle.html",
    desktopOnly: true,
    isNew: true, // first in On my own, with a NEW tag
  },
  {
    key: "ds",
    intro: { en: ["this is Seedtag Design System, which I designed:", "one set of components for every internal tool."], es: ["este es Seedtag Design System, que diseñé:", "un set de componentes para todas las herramientas."] },
    result: { en: "Every internal tool now runs on one set of components, from ad-configuration modals to Liz Agent.", es: "Todas las herramientas internas usan ya un único set de componentes, de los modales de anuncios a Liz Agent." },
    slug: "seedtag-design-system",
    name: "Seedtag Design System",
    role: { en: "Product design", es: "Diseño de producto" },
    line: { en: "One set of components for every internal tool.", es: "Un set de componentes para todas las herramientas internas." },
  },
  {
    key: "eq",
    intro: { en: ["this is Emotion Quotient, designed and built by me:", "a public report, live every week since August 2026."], es: ["este es Emotion Quotient, que diseñé y desarrollé:", "un informe público, cada semana desde agosto de 2026."] },
    result: { en: "Live and published every week since August 2026, prepared automatically and reviewed by a person.", es: "En marcha cada semana desde agosto de 2026; se prepara solo y lo revisa una persona." },
    href: "https://www.seedtag.com/seedtag-emotion-quotient",
    contain: "#F5F7F9", // the monitor mockup must never be cut
    slug: "seedtag-emotion-quotient",
    name: "Emotion Quotient",
    role: { en: "Design & front-end", es: "Diseño y front-end" },
    line: { en: "A public weekly report on the moments the world felt most.", es: "Un informe público semanal sobre los momentos que más sintió el mundo." },
  },
  {
    key: "events",
    intro: { en: ["this is Seedtag Events, designed and built by me:", "marketing now launches its own events in minutes."], es: ["este es Seedtag Events, que diseñé y desarrollé:", "marketing lanza sus propios eventos en minutos."] },
    result: { en: "The marketing team now launches real events on its own: 16 on-brand sections, a landing in under 15 minutes.", es: "El equipo de marketing lanza ya eventos reales por su cuenta: 16 secciones de marca y una landing en menos de 15 minutos." },
    coverVideo: "/perfil/events-ces.mp4", // the CES 2027 landing, then a headline edited as in the tool
    cover: "/perfil/events-ces.jpg",
    loop: true,
    plate: "#F2F2F2",
    ratio: 1600 / 900,
    slug: "seedtag-events",
    name: "Seedtag Events",
    role: { en: "Product design & front-end", es: "Diseño de producto y front-end" },
    line: { en: "A platform where marketing builds its own event landings, always on brand.", es: "Una plataforma donde marketing crea sus propias landings de eventos, siempre con la marca." },
  },
  {
    key: "vela",
    intro: { en: ["this is Buen Puerto + Vela: I designed the website", "and the metrics platform behind it."], es: ["este es Buen Puerto + Vela: diseñé la web", "y la plataforma de métricas que la mide."] },
    result: { en: "A working platform that explains a site’s month in one sentence; built with AI in a few weeks, still in progress.", es: "Una plataforma que explica el mes de una web en una frase; hecha con IA en pocas semanas y aún en curso." },
    // href: "https://…", // Buen Puerto: add when the site is live
    slug: "buen-puerto",
    name: "Buen Puerto + Vela",
    role: { en: "Design & development", es: "Diseño y desarrollo" },
    line: { en: "Websites that explain, in one sentence, how they are doing.", es: "Webs que explican en una frase cómo les va." },
    coverVideo: "/perfil/bp-design.mp4",
    loop: true,
    cover: "/perfil/bp-design-poster.jpg",
  },
  {
    key: "tactica",
    intro: { en: ["this is Táctica, an app I designed and coded solo:", "live, with accounts, leagues and a daily challenge."], es: ["esta es Táctica, una app que diseñé y programé solo:", "publicada, con cuentas, ligas y reto diario."] },
    result: { en: "Live, with accounts, leagues with friends and a daily challenge; designed and coded solo.", es: "Publicada, con cuentas, ligas con amigos y reto diario; diseñada y programada en solitario." },
    slug: "tactica",
    name: "Táctica App",
    role: { en: "Product design & development", es: "Diseño de producto y desarrollo" },
    line: { en: "A chess app designed and built end to end, from the icon to every screen.", es: "Una app de ajedrez diseñada y desarrollada de principio a fin, del icono a cada pantalla." },
    coverVideo: "/perfil/tactica-open.mp4", // tap the icon, the app opens, the camera pulls back (dark theme)
    cover: "/perfil/tactica-open.jpg",
    loop: true,
    href: "https://tactica-ajedrez.vercel.app",
  },
  {
    key: "music",
    name: "WOODS & Persona",
    line: { en: "Two music apps I designed and coded: a choir for your voice and a voice sampler.", es: "Dos apps de música que diseñé y programé: un coro para tu voz y un sampler de voz." },
    img: "/perfil/woods-02-clean.png",
    woods: true,
    plate: "#ECEBE7",
  },
  {
    key: "gesto",
    name: "Gesto",
    line: { en: "An instrument you play with your hands on camera.", es: "Un instrumento que se toca con las manos ante la cámara." },
    img: "/perfil/gesto.jpg",
    video: "/perfil/gesto.mp4",
    href: "/lab/gesto.html",
  },
  {
    key: "cloth",
    name: "Cloth",
    line: { en: "A hero you can grab: the type printed on a cloth that moves with you.", es: "Un hero que se puede agarrar: el texto impreso en una tela que se mueve contigo." },
    img: "/perfil/cloth.jpg",
    video: "/perfil/cloth.mp4",
    href: "/lab/cloth",
  },
  {
    key: "jazz",
    name: "Jazz poster",
    line: { en: "A phone poster you shake to read: the words fall with real physics.", es: "Un cartel para el móvil que se agita para leerlo: las palabras caen con física real." },
    img: "/perfil/jazz-gyro.jpg",
    video: "/perfil/jazz-gyro.mp4",
    href: "/lab/jazz.html",
  },
  {
    key: "cards",
    name: "Card file",
    line: { en: "My work as a card file that never stops turning, in 3D with CSS only.", es: "Mi trabajo como un tarjetero que no deja de girar, en 3D y solo con CSS." },
    img: "/perfil/cards.jpg",
    video: "/perfil/cards.mp4",
    loop: true,
  },
  {
    key: "catering",
    name: "Salva de Plata",
    line: { en: "A catering website: one continuous scroll, the menu built dish by dish.", es: "Una web de catering: un scroll continuo y el menú montado plato a plato." },
    img: "/perfil/catering.jpg",
    video: "/perfil/catering.mp4",
    plate: "#FDFAF3", // a lighter cream than the brand's own #FBF5E5
    ratio: 1600 / 900,
  },
  {
    key: "hello",
    name: "Time to say hello",
    line: { en: "The words break into dots and the dots become me, waving.", es: "Las palabras se rompen en puntos y los puntos se convierten en mí, saludando." },
    img: "/perfil/hello.jpg",
    video: "/perfil/hello.mp4",
    href: "/lab/hello",
    loop: true, // plays without rest
  },
  {
    key: "letters",
    name: "Falling letters",
    line: { en: "Letters with real physics that you can push around.", es: "Letras con física real que puedes empujar." },
    img: "/perfil/letters.jpg",
    video: "/perfil/letters.mp4",
    href: "/lab/letters",
  },
  {
    key: "trail",
    name: "Image trail",
    line: { en: "Pictures that follow the cursor and pile up as it moves.", es: "Imágenes que siguen al cursor y se apilan a su paso." },
    img: "/perfil/trail.jpg",
    video: "/perfil/trail.mp4",
    href: "/lab/trail",
  },
  {
    key: "bitmap",
    name: "Bitmap Studio",
    line: { en: "Turns any picture or video into a grid of dots.", es: "Convierte cualquier imagen o vídeo en una retícula de puntos." },
    img: "/perfil/bitmap.jpg",
    video: "/perfil/bitmap.mp4", // the tool itself (panel + canvas) turning a clip into dots, switching styles
    loop: true, // always moving, no rest
    plate: "#F2F2F2",
    ratio: 1600 / 1000,
    href: "https://bitmap-studio.netlify.app",
  },
];

const T = {
  en: { work: "Work", own2: "On my own", title: "Hi, I’m Jose Peláez,\na product designer\nwho designs and builds.", titleOwn: "Hi, I’m Jose Peláez,\nand this is what I make\nwhen nobody’s asking.", caseTitle: "Hi, I’m Jose Peláez,\nthis is my project {name}.", back: "← All work", cta: "Get in touch", try: "View live", isNew: "New", desktopOnly: "Desktop only", result: "Result", role: "Role", team: "Team", year: "Year", close: "Close", own: "Own project" },
  es: { work: "Trabajo", own2: "Por mi cuenta", title: "Hola, soy Jose Peláez,\nproduct designer\nque diseña y construye.", titleOwn: "Hola, soy Jose Peláez,\ny esto es lo que hago\ncuando nadie me lo pide.", caseTitle: "Hola, soy Jose Peláez,\neste es mi proyecto {name}.", back: "← Todo el trabajo", cta: "Escríbeme", try: "Ver en vivo", isNew: "Nuevo", desktopOnly: "Solo en ordenador", result: "Resultado", role: "Rol", team: "Equipo", year: "Año", close: "Cerrar", own: "Proyecto propio" },
};

// The grid: 12 columns, 16px margins and gutters; a project is 6 columns wide
const COL = "((100vw - 32px - 176px) / 12)";
const SPAN = `calc(${COL} * 6 + 80px)`; // 6 columns

/** WOODS plays its four chords in a loop while hovered (or while on screen, on touch) */
const WoodsHover = ({ src }: { src: string }) => {
  const [p, setP] = useState(-1);
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(hover: none)").matches) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.6 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!on) {
      setP(-1);
      return;
    }
    const t0 = performance.now();
    const id = window.setInterval(() => setP((((performance.now() - t0) / 4800) % 1) * 0.999), 120);
    return () => window.clearInterval(id);
  }, [on]);
  return (
    <div ref={ref} className="w-full h-full" onMouseEnter={() => setOn(true)} onMouseLeave={() => setOn(false)}>
      <WoodsLive src={src} progress={p} />
    </div>
  );
};

/**
 * A video that plays once, rests on its first frame for a while, then plays
 * again; each one starts at its own moment so the row is never all moving.
 */
const CalmVideo = ({ src, poster, index, className = "" }: { src: string; poster?: string; index: number; className?: string }) => {
  const ref = useRef<HTMLVideoElement>(null);
  // Only downloaded once the card is close to the screen (the row scrolls sideways)
  const [near, setNear] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), window.matchMedia("(min-width: 768px)").matches ? { root: v.closest(".vz-row"), rootMargin: "0px 150% 0px 150%" } : { rootMargin: "100% 0px 100% 0px" });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const v = ref.current;
    if (!v || !near) return;
    let timer = 0;
    const play = () => {
      v.currentTime = 0;
      v.play().catch(() => {});
    };
    const rest = () => {
      timer = window.setTimeout(play, 5000 + (index % 3) * 1500);
    };
    v.addEventListener("ended", rest);
    // off screen: stop (and its rest timer); on screen: start almost at once
    // (a small stagger so two cards side by side don't start together)
    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === visible) return;
      visible = e.isIntersecting;
      window.clearTimeout(timer);
      if (visible) timer = window.setTimeout(play, 150 + (index % 2) * 900);
      else v.pause();
    });
    io.observe(v);
    return () => {
      v.removeEventListener("ended", rest);
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, [index, near]);
  return <video ref={ref} src={near ? src : undefined} poster={poster} muted playsInline preload="metadata" className={className} />;
};

// DEV comparison of the title (?t=big | light | small | text); default = Light ~22px
const TITLE_VARIANT = (() => {
  const t = new URLSearchParams(window.location.search).get("t");
  if (t === "light") return "font-light text-[clamp(1.25rem,1.9vw,1.9rem)]";
  if (t === "small") return "font-normal text-[clamp(1.1rem,1.45vw,1.45rem)]";
  if (t === "both") return "font-light text-[clamp(1.1rem,1.45vw,1.45rem)]";
  if (t === "text") return "!font-sans font-normal !tracking-[-0.01em] !leading-[1.4] text-[16px]";
  if (t === "big") return "font-normal text-[clamp(1.25rem,1.9vw,1.9rem)]";
  return "font-light text-[clamp(1.1rem,1.45vw,1.45rem)]"; // default: Funnel Light, ~22px
})();

/** A long recording that loops without rest, downloaded only when near the screen */
const LazyLoop = ({ src, poster, className = "" }: { src: string; poster?: string; className?: string }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), window.matchMedia("(min-width: 768px)").matches ? { root: v.closest(".vz-row"), rootMargin: "0px 150% 0px 150%" } : { rootMargin: "100% 0px 100% 0px" });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  // pause while off screen
  useEffect(() => {
    const v = ref.current;
    if (!v || !near) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
    io.observe(v);
    return () => io.disconnect();
  }, [near]);
  return <video ref={ref} src={near ? src : undefined} poster={poster} autoPlay muted loop playsInline preload="metadata" className={className} />;
};

/** A project opened: the same row, its pictures with a short paragraph each */
type CaseCard = { key: string; img?: string; video?: string; ratio?: number; label?: string; text: string; whole?: boolean; pos?: "top" | "bottom" };
const ratioOf = (src: unknown): number | undefined => {
  const ref = (src as { asset?: { _ref?: string; _id?: string } })?.asset;
  const m = (ref?._ref ?? ref?._id ?? "").match(/-(\d+)x(\d+)-/);
  return m ? Number(m[1]) / Number(m[2]) : undefined;
};
const shortText = (t = "") => {
  const parts = t.replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]+(\s|$)/g) ?? [t];
  let out = parts[0].trim();
  if (parts[1] && (out + " " + parts[1]).length <= 170) out += " " + parts[1].trim();
  return out;
};
// projects whose pictures were redone for this page: one composition per section, in order
type Redone = { img?: string; video?: string; ratio: number; text?: L; pos?: "top" | "bottom" };
const SECTION_MEDIA: Record<string, Redone[][]> = {
  // Táctica: one phone screen per card (no device frame, cropped only top or bottom), acting out its caption
  tactica: [
    [{ video: "/perfil/tactica-solve.mp4", img: "/perfil/tactica-solve.jpg", ratio: 1200 / 1070, pos: "top" }], //       puzzles at your level, one after another
    [{
      video: "/perfil/tactica-coach.mp4", img: "/perfil/tactica-coach.jpg", ratio: 1200 / 1070, pos: "bottom", //   a missed puzzle comes back, the coach says so in one line
      text: { en: "Trainers bury the board under menus. Here a coach speaks in one line: the puzzle you missed last week comes back, with a clue.", es: "Los entrenadores entierran el tablero bajo menús. Aquí un entrenador habla en una línea: vuelve el problema que fallaste la semana pasada, con una pista." },
    }],
    [
      { video: "/perfil/tactica-tabs.mp4", img: "/perfil/tactica-tabs.jpg", ratio: 1200 / 1070, pos: "bottom" }, //       the board first, four tabs do the rest
      {
        video: "/perfil/tactica-theme.mp4", img: "/perfil/tactica-theme.jpg", ratio: 1200 / 1070, pos: "top",
        text: { en: "Light or dark, switched from your profile; the whole app follows, board included.", es: "Claro u oscuro, desde tu perfil; toda la app cambia, tablero incluido." },
      },
      {
        video: "/perfil/tactica-win.mp4", img: "/perfil/tactica-win.jpg", ratio: 1200 / 1070, pos: "bottom",
        text: { en: "Every win counts: streaks, a daily challenge, leagues with friends and achievements that celebrate each milestone.", es: "Cada acierto cuenta: rachas, reto diario, ligas con amigos y logros que celebran cada hito." },
      },
      {
        video: "/perfil/tactica-expedicion.mp4", img: "/perfil/tactica-expedicion.jpg", ratio: 1200 / 1070,
        text: { en: "Expedición, a roguelike mode: every enemy brings its own board, army and rule.", es: "Expedición, un modo roguelike: cada enemigo trae su propio tablero, su ejército y su regla." },
      },
    ],
  ],
  // Design System: pictures regrouped so each caption describes what is shown
  "seedtag-design-system": [
    [{ img: "https://cdn.sanity.io/images/2u19gait/production/8984a1133ea77fbce7f00a4f12ed248f2a4d4b61-1059x1232.png?w=1600", ratio: 1059 / 1232 }],
    [],
    [
      { video: "https://cdn.sanity.io/files/2u19gait/production/a89b8b06b097fd1c6e038c33254275a2d7b6a844.mp4", ratio: 16 / 9 },
      {
        img: "https://cdn.sanity.io/images/2u19gait/production/adca5603ea8602df48b636d8a0c346441196c0a3-1335x864.png?w=1800", ratio: 1335 / 864,
        text: { en: "The same language reaches public surfaces: Seedtag Studio, the showcase for ad formats and templates.", es: "El mismo lenguaje llega a lo público: Seedtag Studio, el escaparate de formatos y plantillas." },
      },
      {
        img: "https://cdn.sanity.io/images/2u19gait/production/e9f64233099b9875015ed85c119795dd8c450453-1231x692.png?w=1800", ratio: 1231 / 692,
        text: { en: "And its presentations, built from the same type, colour and shapes.", es: "Y sus presentaciones, con la misma tipografía, color y formas." },
      },
      {
        img: "/perfil/ds-ctv.jpg", ratio: 1920 / 1080,
        text: { en: "And its launches: the visual for CTV Pause Ads, with the product shown inside the brand.", es: "Y sus lanzamientos: la pieza de CTV Pause Ads, con el producto dentro de la marca." },
      },
      {
        img: "https://cdn.sanity.io/images/2u19gait/production/98b21fce4c613fdd382d786bf6fedb4db727223b-899x844.png?w=1600", ratio: 899 / 844,
        text: { en: "Mosaic, the creative suite, uses the same components for its scores and charts.", es: "Mosaic, la suite creativa, usa los mismos componentes para sus puntuaciones y gráficas." },
      },
    ],
    [{ img: "https://cdn.sanity.io/images/2u19gait/production/e2189099a9cb2047977d72405c31a2c545b6dca2-1440x942.webp?w=1800", ratio: 1440 / 942 }],
  ],
  // Buen Puerto + Vela: each Vela recording acts out the sentence above it
  "buen-puerto": [
    [{ video: "/perfil/bp-design.mp4", ratio: 1280 / 1000 }],
    [{ video: "/perfil/vela-problem.mp4", img: "/perfil/vela-problem.jpg", ratio: 1220 / 1016 }], // jargon struck out → one plain sentence
    [
      { video: "/perfil/vela-numbers.mp4", img: "/perfil/vela-numbers.jpg", ratio: 1220 / 1016 }, // the few numbers that matter count up
      {
        video: "/perfil/vela-inicio.mp4", img: "/perfil/vela-inicio.jpg", ratio: 1220 / 1016,
        text: { en: "For an event, it runs the calendar: invitation, reminder and the 48-hour notice, with who has confirmed.", es: "En un evento lleva el calendario: invitación, recordatorio y aviso de 48 h, con quién ha confirmado." },
      },
      {
        video: "/perfil/vela-result.mp4", img: "/perfil/vela-result.jpg", ratio: 1220 / 1016,
        text: { en: "Afterwards, the results: who came, which channel brought them and where people dropped off.", es: "Después, los resultados: quién vino, qué canal los trajo y dónde se perdió la gente." },
      },
    ],
  ],
};
// projects whose social carousel was recorded as a horizontal video (slides passing by)
const CAROUSELS: Record<string, string> = { "seedtag-emotion-quotient": "/perfil/eq-carousel.mp4" };
// pictures left out of a project's row (matched against the picture's alt text)
const SKIP: Record<string, RegExp> = { "buen-puerto": /every published version|cut away to reveal/i };
// pictures replaced by a recording (matched against the alt text): the scene that builds the site, then cuts to Vela
// Vela's screens animated to tell what their text says (summary types in, numbers count, charts draw)
const SWAP: Record<string, { match: RegExp; video: string; poster?: string; ratio: number }[]> = {
  "buen-puerto": [
    { match: /builds piece by piece/i, video: "/perfil/bp-design.mp4", ratio: 1280 / 1000 },
    { match: /summary in one sentence/i, video: "/perfil/vela-resumen.mp4", poster: "/perfil/vela-resumen.jpg", ratio: 1220 / 1017 },
    { match: /event home/i, video: "/perfil/vela-inicio.mp4", poster: "/perfil/vela-inicio.jpg", ratio: 1220 / 1017 },
    { match: /event results/i, video: "/perfil/vela-result.mp4", poster: "/perfil/vela-result.jpg", ratio: 1220 / 1017 },
  ],
};
// Extra cards added at the end of a case (no Sanity picture for them)
const EXTRA: Record<string, { video: string; img: string; ratio: number; label: L; text: L }[]> = {
  "seedtag-emotion-quotient": [
    {
      video: "/perfil/eq-auto.mp4", img: "/perfil/eq-auto.jpg", ratio: 1200 / 1070,
      label: { en: "Automation", es: "Automatización" },
      text: { en: "Automated content for social media: every week, the same data that publishes the report generates its stories and posts, ready to share.", es: "Contenido automatizado para redes: cada semana, los mismos datos que publican el informe generan sus stories y posts, listos para compartir." },
    },
  ],
};
// Static pictures replaced by an animation (matched by asset id)
const ANIMATED: Record<string, { video: string; poster: string; ratio?: number }> = {
  "8a8023bd": { video: "/perfil/eq-emotions.mp4", poster: "/perfil/eq-emotions.jpg" }, // emotion wheel → colour → glow → badges pop
  "2c5a5508": { video: "/perfil/eq-site.mp4", poster: "/perfil/eq-site.jpg", ratio: 1600 / 900 }, // the live report, scrolled down to Top 1 (framed)
};
// Captions written for pictures whose own text was technical or missing (matched by asset id)
const CAPTIONS: Record<string, L> = {
  "eq-emotions": { en: "From a full emotion wheel to colour alone, then one badge per emotion: its own colour and icon, so a card reads at a glance.", es: "De una rueda completa de emociones al color, y de ahí a una insignia por emoción, con su color y su icono, para leer una tarjeta de un vistazo." },
  b81337f4: { en: "And one hub per event: invitation, registration and a QR pass for the door, with every guest in one table.", es: "Y un panel por evento: invitación, registro y pase QR para la puerta, con todos los invitados en una tabla." },
};
const caseCards = (p: SanityProject, lang: "en" | "es"): CaseCard[] => {
  const pic = (im: unknown, w = 1600) => urlForImage(im as never).width(w).auto("format").quality(82).url();
  const out: CaseCard[] = [];
  const cover = p.hero ?? p.cover;
  // first piece: the case's own video from josepelaez.es when it has one, shown whole
  if (p.heroVideoUrl) out.push({ key: "cover", video: p.heroVideoUrl, text: p.description ?? "", whole: true });
  else if (p.coverVideoUrl) out.push({ key: "cover", video: p.coverVideoUrl, ratio: ratioOf(p.cover), text: p.description ?? "" });
  else if (cover) out.push({ key: "cover", img: pic(cover, 2000), ratio: ratioOf(cover), text: p.description ?? "" });
  (p.sections ?? []).forEach((sec, si) => {
    const text = shortText(sec.headline || sec.body);
    const redone = SECTION_MEDIA[p.slug];
    if (redone) {
      (redone[si] ?? []).forEach((m, i) =>
        out.push({ key: `s${si}-${i}`, img: m.img, video: m.video, ratio: m.ratio, pos: m.pos, label: sec.label, text: m.text ? m.text[lang] : i === 0 ? text : "" }),
      );
      return;
    }
    // a social carousel (4+ portrait slides) plays as one video instead of a card per slide
    const pics = (sec.images ?? []).filter((im) => (im as { asset?: unknown }).asset);
    const carousel = CAROUSELS[p.slug] && pics.length >= 4 && pics.every((im) => (ratioOf(im) ?? 1) < 0.9);
    if (carousel) {
      out.push({ key: `s${si}-car`, video: CAROUSELS[p.slug], ratio: 16 / 9, label: sec.label, text });
      return;
    }
    const media: Omit<CaseCard, "key" | "text">[] = [
      ...(sec.videoUrl ? [{ video: sec.videoUrl }] : []),
      ...(sec.images ?? [])
        .filter((im) => (im as { asset?: unknown }).asset && !SKIP[p.slug]?.test((im as { alt?: string }).alt ?? ""))
        .map((im) => {
          const alt = (im as { alt?: string }).alt ?? "";
          const sw = SWAP[p.slug]?.find((x) => x.match.test(alt));
          return sw ? { video: sw.video, img: sw.poster, ratio: sw.ratio, alt } : { img: pic(im), ratio: ratioOf(im), alt };
        }),
      ...(sec.video2Url ? [{ video: sec.video2Url }] : []),
    ];
    media.forEach((m, i) => out.push({ ...m, key: `s${si}-${i}`, label: sec.label, text: i === 0 ? text : ((m as { alt?: string }).alt ?? "") }));
  });
  (EXTRA[p.slug] ?? []).forEach((x, i) => out.push({ key: `x${i}`, video: x.video, img: x.img, ratio: x.ratio, label: x.label[lang], text: x.text[lang] }));
  out.forEach((c) => {
    // pictures replaced by an animation that tells the same thing
    const sw = Object.keys(ANIMATED).find((k) => (c.img ?? c.video ?? "").includes(k));
    if (sw) { c.video = ANIMATED[sw].video; c.img = ANIMATED[sw].poster; c.ratio = ANIMATED[sw].ratio ?? 1200 / 1070; }
    const id = Object.keys(CAPTIONS).find((k) => (c.img ?? c.video ?? "").includes(k));
    if (id) c.text = CAPTIONS[id][lang];
  });
  return out;
};

// For search engines and AI readers: role, skills and one line per case (role + result)
const SEO_DESC =
  "Jose Peláez — product designer in Madrid who designs and builds: design systems, internal tools and data products at Seedtag, taken from Figma to production with code and AI.";
const SEO_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Jose Peláez",
  jobTitle: "Product Designer",
  worksFor: { "@type": "Organization", name: "Seedtag" },
  address: { "@type": "PostalAddress", addressLocality: "Madrid", addressCountry: "ES" },
  knowsAbout: ["Product design", "Design systems", "UX/UI design", "Internal tools", "Data visualisation", "Front-end development (React, TypeScript)", "Prototyping", "AI-assisted workflows and automation"],
  description: SEO_DESC,
  subjectOf: [
    { name: "Seedtag Design System", text: "Designed one set of components behind every internal tool at Seedtag, from ad-configuration modals to Liz Agent." },
    { name: "Emotion Quotient", text: "Designed and built a public weekly report on the moments the world felt most; live every week since August 2026, prepared automatically and reviewed by a person." },
    { name: "Seedtag Events", text: "Designed and built a platform where marketing builds its own on-brand event landings: 16 sections, a landing in under 15 minutes; the team now launches real events on its own." },
    { name: "Buen Puerto + Vela", text: "Designed a studio website and the metrics platform behind it, which explains a site's month in one sentence." },
    { name: "Táctica", text: "Designed and coded a chess app solo: live, with accounts, leagues and a daily challenge." },
  ].map((c) => ({ "@type": "CreativeWork", ...c, author: "Jose Peláez" })),
};

const Vistazo = () => {
  const lang = useLang() === "es" ? "es" : "en";
  const t = T[lang];
  const [projects, setProjects] = useState<SanityProject[]>([]);
  // the open project lives in the URL (?p=slug): shareable, and the browser's back button closes it
  const [params, setParams] = useSearchParams();
  const open = params.get("p");
  const setOpen = (slug: string | null) => {
    if (slug) setParams({ p: slug });
    else if (window.history.state?.idx > 0) window.history.back();
    else setParams({}, { replace: true });
  };
  const [tab, setTab] = useState<"work" | "own">("work");
  const shown = ITEMS.filter((i) => (tab === "work" ? !!i.slug : !i.slug));
  useEffect(() => {
    if (row.current) row.current.scrollLeft = 0;
  }, [tab, open]);
  // Esc goes back to the work
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchProjectsBySlugs(ITEMS.flatMap((i) => (i.slug ? [i.slug] : [])))
      .then(setProjects)
      .catch(console.error);
  }, []);
  const bySlug = (s: string) => {
    const p = projects.find((x) => x.slug === s);
    return p ? localizeProject(p, lang) : undefined;
  };
  const openP = open ? bySlug(open) : undefined;
  // phones: once the page scrolls, the header stays on top in a compact form
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // height every picture gets in an open project: the row's inner height minus the paragraph above
  const [mediaH, setMediaH] = useState(0);
  useEffect(() => {
    const el = row.current;
    if (!el || !open) return;
    const measure = () => {
      const cs = getComputedStyle(el);
      setMediaH(el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - (13 * 1.45 * 3 + 12));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);
  const openItem = open ? ITEMS.find((x) => x.slug === open) : undefined;

  // The wheel moves the row sideways (vertical wheels and trackpads alike)
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (!d) return;
      e.preventDefault();
      el.scrollLeft += d;
    };
    el.addEventListener("wheel", onWheel, { passive: false });

    return () => el.removeEventListener("wheel", onWheel);
  }, [open, tab]); // the row is remounted when the tab changes

  return (
    <main
      className="vz-main h-[100svh] overflow-hidden bg-background text-foreground flex flex-col transition-colors duration-700"
      // On my own goes dark, for contrast with the work
      style={
        (tab === "own"
          ? { ["--background" as string]: "0 0% 4%", ["--foreground" as string]: "0 0% 96%", ["--plate" as string]: "#1A1A1A" }
          : { ["--plate" as string]: "#F2F2F2" }) as CSSProperties
      }
    >
      <Helmet>
        <title>{openP ? `${openP.title} — Jose Peláez, Product Designer` : "Jose Peláez — Product Designer"}</title>
        <link rel="canonical" href={openP ? `https://www.josepelaez.es/?p=${openP.slug}` : "https://www.josepelaez.es/"} />
        <meta name="description" content={SEO_DESC} />
        <script type="application/ld+json">{JSON.stringify(SEO_LD)}</script>
      </Helmet>
      <style>{`
        /* the sentence under each name: on screens with a mouse it appears on hover; everywhere else it's always shown */
        .vz-hover { transition: opacity .3s }
        @media (hover: hover) and (pointer: fine) and (min-width: 768px) {
          .vz-hover { opacity: 0 }
          .group:hover .vz-hover, .group:focus-visible .vz-hover { opacity: 1 }
        }
        /* Phones: the cards stack and the page scrolls normally */
        @media (max-width: 767px) {
          /* the title scrolls away; the bar under it (tabs + contact) stays on top */
          .vz-head { display: contents }
          .vz-head > :first-child { padding: 16px 16px 20px }
          .vz-navbar { position: sticky; top: 0; z-index: 40; background: hsl(var(--background)); padding: 14px 16px;
            border-top: 1px solid hsl(var(--foreground) / .1); border-bottom: 1px solid hsl(var(--foreground) / .1); font-size: 15px }
          .vz-navbar nav { gap: 0 !important; font-size: 15px }
          .vz-navbar nav button:first-child { padding-right: 16px; margin-right: 16px; border-right: 1px solid hsl(var(--foreground) / .1) }
          .vz-navbar a.rounded-full, .vz-navbar > a { background: transparent !important; padding: 0 !important; font-size: 15px }
          html, body { overflow-x: clip }
          .vz-main { height: auto !important; min-height: 100svh; overflow: visible !important; overflow-x: clip !important }
          .vz-row { flex-direction: column; overflow: visible !important; padding-top: 32px !important; padding-bottom: 48px !important; gap: 36px }
          .vz-row > * { height: auto !important; width: 100% !important }
          .vz-row > * > :last-child { flex: none !important; aspect-ratio: 4 / 3; height: auto !important }
        }
        .vz-row { --w-now: 86vw } @media (min-width: 768px) { .vz-row { --w-now: ${SPAN} } } .vz-row::-webkit-scrollbar { display: none } @keyframes vz-rise { from { transform: translateY(105%) } to { transform: none } } @keyframes vz-fade { from { opacity: 0 } to { opacity: 1 } } @keyframes vz-card { from { opacity: 0; transform: translateX(80px) } to { opacity: 1; transform: none } } @media (prefers-reduced-motion: reduce) { .vz-intro, .vz-intro * { animation: none !important } } @keyframes vz-in { from { opacity: 0; transform: translateX(24px) } to { opacity: 1; transform: none } }`}</style>

      {/* Top: title left, one pill right */}
      <header className={`vz-head flex flex-col md:flex-row items-start justify-between gap-5 md:gap-6 px-4 pt-4 ${scrolled ? "vz-scrolled" : ""}`}>
        <div>
        <h1 className={`vz-intro font-display leading-[1.12] tracking-[-0.025em] ${TITLE_VARIANT}`}>
          {(openP && openItem?.intro ? [t.title.split("\n")[0], ...openItem.intro[lang]] : (openP ? t.caseTitle.replace("{name}", openP.title) : tab === "own" ? t.titleOwn : t.title).split("\n")).map((line, i) => (
            <span key={`${open ?? tab}-${i}`} className={`block overflow-hidden pb-[0.16em] -mb-[0.16em] ${i > 0 ? "vz-sub" : ""}`}>
              <span className={`block animate-[vz-rise_1s_cubic-bezier(.2,.8,.2,1)_both] ${i > 0 ? "text-foreground/40" : ""}`} style={{ animationDelay: `${150 + i * 110}ms` }}>
                {/* in a project, the name takes you back home */}
                {i === 0 && openP ? (
                  <button type="button" onClick={() => setOpen(null)} className="hover:opacity-60 transition-opacity text-left">
                    {line}
                  </button>
                ) : (
                  line
                )}
              </span>
            </span>
          ))}
        </h1>
        </div>
        <div className={`vz-navbar vz-intro shrink-0 self-stretch md:self-auto flex items-center justify-between md:justify-start ${openP ? "gap-2" : "gap-6"} animate-[vz-fade_.8s_ease_.6s_both]`}>
          {/* Work / On my own: the same row, other contents */}
          {openP && (
            // a round button, as tall as the "Get in touch" pill
            <button
              type="button"
              onClick={() => setOpen(null)}
              aria-label={t.back.replace("← ", "")}
              title={t.back.replace("← ", "")}
              className="shrink-0 w-[44px] h-[44px] rounded-full bg-foreground/[0.07] hover:bg-foreground/[0.12] transition-colors grid place-items-center"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M13 8H3M7.5 3.5 3 8l4.5 4.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          {openP && openItem?.href && (
            <a
              href={openItem.href}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 rounded-full bg-foreground/[0.07] hover:bg-foreground/[0.12] transition-colors px-6 py-3 text-[13px]"
            >
              {t.try}
            </a>
          )}
          <nav className={`flex gap-4 text-[13px] ${openP ? "hidden" : ""}`}>
            {(["work", "own"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`transition-colors ${tab === k ? "text-foreground" : "text-foreground/40 hover:text-foreground/70"}`}
              >
                {k === "work" ? t.work : t.own2}
              </button>
            ))}
          </nav>
        <a
          href={`mailto:${contactEmail()}`}
          className="shrink-0 rounded-full bg-foreground/[0.07] hover:bg-foreground/[0.12] transition-colors px-6 py-3 text-[13px]"
        >
          {t.cta}
        </a>
        </div>
      </header>

      {/* The work, in one row */}
      <div
        ref={row}
        key={open ?? tab}
        className="vz-row flex-1 min-h-0 flex gap-4 overflow-x-auto overflow-y-hidden px-4 pb-4 pt-[clamp(64px,20svh,240px)]"
        style={{ scrollbarWidth: "none" } as CSSProperties}
      >
        {openP &&
          caseCards(openP, lang).map((c, idx) => (
            <div
              key={c.key}
              className="vz-intro shrink-0 flex flex-col text-left h-full w-[var(--w-now)] animate-[vz-card_1.1s_cubic-bezier(.2,.8,.2,1)_both]"
              style={
                {
                  ["--w" as string]: SPAN, // every card the same size as the home cards
                  animationDelay: `${300 + Math.min(idx, 4) * 120}ms`,
                } as CSSProperties
              }
            >
              {/* a short paragraph about what the picture shows */}
              <div className="h-[4.35em] text-[13px] leading-[1.45] mb-3 flex items-end">
                <p className="max-w-[44ch] line-clamp-3 text-foreground/60">
                  {c.label && <span className="text-foreground mr-2">{c.label}</span>}
                  {c.text}
                </p>
              </div>
              {(() => {
                // Fill the card only when the piece's shape is close to the card's (nothing lost);
                // videos and screen captures of another shape go whole, framed on the grey plate
                // Buen Puerto's cover is white: framed on the grey plate so it doesn't melt into the page
                if (c.key === "cover" && openP?.slug === "buen-puerto")
                  return (
                    <div className="flex-1 min-h-0 overflow-hidden rounded-[6px] p-[6%] flex items-center justify-center" style={{ background: "var(--plate)" }}>
                      <img src={c.img} alt="" draggable={false} className="max-w-full max-h-full object-contain rounded-[4px]" />
                    </div>
                  );
                // the project's cover: exactly as on the home card (no extra frame)
                if (c.key === "cover" && !c.whole)
                  return (
                    <div className="flex-1 min-h-0 overflow-hidden rounded-[6px] flex items-center justify-center" style={{ background: openItem?.contain ?? "#f1f1f1" }}>
                      {c.video ? (
                        <LazyLoop src={c.video} className={`w-full h-full ${openItem?.contain ? "object-contain" : "object-cover"}`} />
                      ) : (
                        <img src={c.img} alt="" draggable={false} className={`w-full h-full ${openItem?.contain ? "object-contain" : "object-cover"}`} />
                      )}
                    </div>
                  );
                // the dark scene recording (Buen Puerto) fills its card; only Vela's light screens get the frame
                if (c.video && /bp-design/.test(c.video))
                  return (
                    <div className="flex-1 min-h-0 overflow-hidden rounded-[6px]">
                      <LazyLoop src={c.video} className="w-full h-full object-cover" />
                    </div>
                  );
                const cardRatio = 1.2;
                // videos fill their card (no frame), except Vela's light screens, which keep the grey plate
                const fits = (!!c.video && !/vela-|eq-site/.test(c.video)) || (!c.video && c.ratio !== undefined && Math.abs(c.ratio - cardRatio) / cardRatio < 0.05);
                if (fits)
                  return (
                    <div className="flex-1 min-h-0 overflow-hidden rounded-[6px]">
                      {c.video ? (
                        // phones: crop only from the edge away from where the phone sits, so its top (or bottom) always shows
                        <LazyLoop src={c.video} poster={c.img} className={`w-full h-full object-cover ${c.pos === "top" ? "object-top" : c.pos === "bottom" ? "object-bottom" : ""}`} />
                      ) : (
                        <img src={c.img} alt="" loading="lazy" draggable={false} className="w-full h-full object-cover" />
                      )}
                    </div>
                  );
                const r = c.ratio ?? 16 / 9;
                return (
                  // a project with its own ground colour (EQ: its cover's #F5F7F9) uses it for every frame, so the case matches
                  <div className="flex-1 min-h-0 overflow-hidden rounded-[6px] p-[6%]" style={{ background: openItem?.contain ?? "var(--plate)" }}>
                    <div className="w-full h-full flex items-center justify-center" style={{ containerType: "size" }}>
                      <div className="overflow-hidden rounded-[4px]" style={{ width: `min(100cqw, calc(100cqh * ${r}))`, aspectRatio: String(r) }}>
                        {c.video ? (
                          <LazyLoop src={c.video} className="w-full h-full object-cover" />
                        ) : (
                          <img src={c.img} alt="" loading="lazy" draggable={false} className="w-full h-full object-cover" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          ))}
        {!openP && shown.map((it, idx) => {
          const p = it.slug ? bySlug(it.slug) : undefined;
          const media = it.slug ? (
            it.coverVideo && it.loop ? (
              <LazyLoop src={it.coverVideo} poster={it.cover} className="w-full h-full object-cover" />
            ) : it.coverVideo ? (
              <CalmVideo src={it.coverVideo} poster={it.cover} index={idx} className="w-full h-full object-cover" />
            ) : it.cover ? (
              <img src={it.cover} alt={p?.title ?? it.name} className="w-full h-full object-cover" />
            ) : p?.coverVideoUrl ? (
              <CalmVideo src={p.coverVideoUrl} index={idx} className={`w-full h-full ${it.contain ? "object-contain" : "object-cover"}`} />
            ) : p?.cover ? (
              <img src={urlForImage(p.cover).width(1800).quality(80).url()} alt={p.title} className={`w-full h-full ${it.contain ? "object-contain" : "object-cover"}`} />
            ) : null
          ) : it.woods ? (
            // the two music apps, one above the other
            <div className="w-full h-full flex flex-col items-center justify-center gap-[2%] p-[3%]">
              {/* recordings of each app in use: a take playing in WOODS (chords, forest, the white glow of the voice), a phrase in Persona (the tape turning) */}
              <div className="overflow-hidden" style={{ aspectRatio: "2 / 1", height: "48%", maxWidth: "100%", borderRadius: "1.5% / 3%" }}>
                <LazyLoop src="/perfil/woods-play.mp4" poster="/perfil/woods-play.jpg" className="w-full h-full object-cover scale-[1.012]" />
              </div>
              <div className="overflow-hidden" style={{ aspectRatio: "2 / 1", height: "48%", maxWidth: "100%", borderRadius: "1.5% / 3%" }}>
                <LazyLoop src="/perfil/persona-play.mp4" poster="/perfil/persona-play.jpg" className="w-full h-full object-cover scale-[1.012]" />
              </div>
            </div>
          ) : it.video && it.loop ? (
            <LazyLoop src={it.video} poster={it.img} className="w-full h-full object-cover" />
          ) : it.video ? (
            <CalmVideo src={it.video} poster={it.img} index={idx} className="w-full h-full object-cover" />
          ) : (
            <img src={it.img} alt={it.name} className="w-full h-full object-cover" />
          );
          const inner = (
            <>
              {/* one line on desktop, two balanced lines on phones; above the picture, close to it */}
              <div className="h-[2.9em] md:h-[1.45em] text-[12px] leading-[1.45] mb-2 flex items-end min-w-0">
                <p className="max-w-[46ch] line-clamp-2 [text-wrap:balance] md:max-w-none md:truncate">
                  <span>{it.name}</span>
                  {it.isNew && <span className="ml-2 inline-block align-[1px] rounded-full bg-foreground text-background px-[7px] py-[1px] text-[9px] font-medium uppercase tracking-[0.08em] leading-[1.5]">{t.isNew}</span>}
                  <span className="text-foreground/50 ml-2 vz-hover">{it.line[lang]}</span>
                  {it.href && (
                    <a href={it.href} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className={`vz-hover ml-3 underline underline-offset-[3px] decoration-1 hover:opacity-70 ${it.desktopOnly ? "max-md:hidden" : ""}`}>
                      {t.try}
                    </a>
                  )}
                  {it.href && it.desktopOnly && <span className="ml-3 text-foreground/50 md:hidden">{t.desktopOnly}</span>}
                </p>
              </div>
              <div
                className={`flex-1 min-h-0 overflow-hidden rounded-[6px] flex items-center justify-center ${it.key === "cards" ? "ring-1 ring-inset ring-white/[0.09]" : ""}`}
                style={{ background: it.plate === "#F2F2F2" ? "var(--plate)" : it.plate ?? it.contain ?? "#f1f1f1", padding: it.plate && !it.woods ? "6%" : undefined }}
              >
                {it.plate && !it.woods ? (
                  // shown whole: as large as the plate allows, at its own proportion
                  <div className="w-full h-full flex items-center justify-center" style={{ containerType: "size" }}>
                    <div
                      className="overflow-hidden rounded-[4px]"
                      style={{ width: `min(100cqw, calc(100cqh * ${it.ratio ?? 1.5}))`, aspectRatio: String(it.ratio ?? 1.5) }}
                    >
                      {media}
                    </div>
                  </div>
                ) : (
                  media
                )}
              </div>
            </>
          );
          const cls = "group vz-intro shrink-0 flex flex-col text-left h-full w-[var(--w-now)] animate-[vz-card_1.1s_cubic-bezier(.2,.8,.2,1)_both]";
          const style = { ["--w" as string]: SPAN, animationDelay: `${450 + idx * 120}ms` } as CSSProperties;
          return it.slug ? (
            <div
              key={it.key}
              role="button"
              tabIndex={0}
              onClick={() => setOpen(it.slug!)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setOpen(it.slug!))}
              className={`${cls} cursor-pointer`}
              style={style}
            >
              {inner}
            </div>
          ) : it.href ? (
            // a live piece: the whole card opens it (on phones the "View live" link can be clamped away)
            <div
              key={it.key}
              role="link"
              tabIndex={0}
              onClick={() => (!it.desktopOnly || !window.matchMedia("(max-width: 767px)").matches) && window.open(it.href, "_blank", "noopener")}
              onKeyDown={(e) => e.key === "Enter" && window.open(it.href, "_blank", "noopener")}
              className={`${cls} cursor-pointer`}
              style={style}
            >
              {inner}
            </div>
          ) : (
            <div key={it.key} className={cls} style={style}>
              {inner}
            </div>
          );
        })}
      </div>

    </main>
  );
};

export default Vistazo;
