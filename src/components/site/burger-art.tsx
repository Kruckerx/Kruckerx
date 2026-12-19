import { useId, type CSSProperties, type ReactNode } from "react";

// Ilustração vetorial em camadas. Cada ingrediente é uma camada independente,
// o que permite as animações de "explosão" no hero e o montador ao vivo.
// É uma ilustração provisória — o site sinaliza isso — até as fotos oficiais.

export type LayerKey =
  | "bunTop" | "bunBottom" | "patty" | "smash" | "cheese" | "melt" | "lettuce" | "tomato"
  | "onion" | "redOnion" | "pickles" | "bacon" | "egg" | "caramelOnion" | "crispyOnion"
  | "doritos" | "sauceOriginal" | "sauceSmoke" | "sauceGarlic" | "sauceHouse" | "sauceSecret" | "ketchup";

const W = 440;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// under = quanto a camada seguinte "entra" por baixo desta (ex.: queijo que escorre sobre a carne)
type Def = { h: number; under: number; render: (id: string) => ReactNode };

const SAUCE_COLORS: Record<string, [string, string]> = {
  sauceOriginal: ["#F7E0B0", "#E9C27E"],
  sauceSmoke: ["#D8894A", "#A9541F"],
  sauceGarlic: ["#F1EAD0", "#D9CFA8"],
  sauceHouse: ["#F6D79A", "#E4B060"],
  sauceSecret: ["#F28A52", "#D45A26"],
  ketchup: ["#D8301E", "#A81B10"],
};

function sauce(key: string): Def {
  const [a, b] = SAUCE_COLORS[key];
  return {
    h: 36,
    under: 22,
    render: (id) => (
      <>
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        </defs>
        <path
          fill={`url(#${id}s)`}
          d="M30,8 C120,1 320,1 410,8 C416,13 408,18 398,18 C394,28 384,32 380,19 C330,21 300,21 272,21 C268,33 256,34 254,21 C200,23 160,23 132,21 C128,30 116,31 114,20 C80,19 50,18 38,17 C26,15 24,11 30,8Z"
        />
        {key === "sauceGarlic" &&
          [60, 110, 170, 230, 290, 350].map((x, i) => <circle key={i} cx={x} cy={10 + (i % 2) * 4} r={1.8} fill="#5F8A2E" />)}
        <path d="M60,7 C140,3 300,3 380,7" stroke="#fff" strokeOpacity=".35" strokeWidth="2" fill="none" strokeLinecap="round" />
      </>
    ),
  };
}

function seeds(id: string) {
  const r = rng(7);
  const out: ReactNode[] = [];
  for (let i = 0; i < 26; i++) {
    const t = r();
    const x = 60 + t * 320;
    // seguir a curva da cúpula
    const dome = 20 + Math.pow((x - 220) / 200, 2) * 110;
    const y = dome + 14 + r() * 70;
    if (y > 160) continue;
    out.push(
      <ellipse key={i} cx={x} cy={y} rx={6} ry={3} transform={`rotate(${(r() - 0.5) * 70} ${x} ${y})`}
        fill={`url(#${id}seed)`} stroke="#C79C62" strokeWidth=".5" />
    );
  }
  return out;
}

function specks(id: string, seed: number, n: number, y0: number, y1: number, color: string, op: number) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const x = 30 + r() * 380;
    const y = y0 + r() * (y1 - y0);
    return <ellipse key={`${id}${i}`} cx={x} cy={y} rx={1 + r() * 3} ry={0.8 + r() * 1.6} fill={color} opacity={op * (0.5 + r() * 0.5)} />;
  });
}

const DEFS: Record<LayerKey, Def> = {
  bunTop: {
    h: 196,
    under: 18,
    render: (id) => (
      <>
        <defs>
          <radialGradient id={`${id}b`} cx="34%" cy="22%" r="85%">
            <stop offset="0" stopColor="#F9C07A" />
            <stop offset=".35" stopColor="#E08A3C" />
            <stop offset=".75" stopColor="#A94C18" />
            <stop offset="1" stopColor="#6E2C0B" />
          </radialGradient>
          <linearGradient id={`${id}rim`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5A230A" stopOpacity="0" />
            <stop offset="1" stopColor="#4A1C07" stopOpacity=".7" />
          </linearGradient>
          <linearGradient id={`${id}seed`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFF6E2" />
            <stop offset="1" stopColor="#E9CFA0" />
          </linearGradient>
          <filter id={`${id}blur`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        <path fill={`url(#${id}b)`} d="M14,172 C14,72 100,14 220,14 C340,14 426,72 426,172 C426,188 412,194 396,194 L44,194 C28,194 14,188 14,172Z" />
        <path fill={`url(#${id}rim)`} d="M16,150 L424,150 L426,172 C426,188 412,194 396,194 L44,194 C28,194 14,188 14,172Z" />
        <ellipse cx="160" cy="62" rx="96" ry="26" fill="#fff" opacity=".22" filter={`url(#${id}blur)`} />
        <ellipse cx="130" cy="50" rx="34" ry="8" fill="#fff" opacity=".28" filter={`url(#${id}blur)`} />
        {seeds(id)}
      </>
    ),
  },
  bunBottom: {
    h: 82,
    under: 0,
    render: (id) => (
      <>
        <defs>
          <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E7A158" />
            <stop offset=".6" stopColor="#B65E22" />
            <stop offset="1" stopColor="#7A3510" />
          </linearGradient>
        </defs>
        <path fill={`url(#${id}h)`} d="M20,12 Q20,6 30,6 L410,6 Q420,6 420,12 L416,46 C412,70 388,78 360,78 L80,78 C52,78 28,70 24,46Z" />
        <path fill="#E2A15A" d="M22,8 L418,8 L417,20 L23,20Z" opacity=".9" />
        <path fill="#C77A34" d="M23,18 L417,18 L417,22 L23,22Z" opacity=".55" />
        {specks(id, 11, 40, 9, 19, "#8C4416", 0.5)}
      </>
    ),
  },
  patty: {
    h: 82,
    under: 12,
    render: (id) => (
      <>
        <defs>
          <linearGradient id={`${id}p`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7A4227" />
            <stop offset=".3" stopColor="#4E2614" />
            <stop offset="1" stopColor="#24100A" />
          </linearGradient>
        </defs>
        <path fill={`url(#${id}p)`} d="M16,34 C14,14 70,6 220,6 C372,6 428,14 425,34 L428,50 C428,70 382,78 220,78 C58,78 12,70 13,50Z" />
        <path d="M40,22 C120,12 320,12 400,22" stroke="#A9653C" strokeOpacity=".5" strokeWidth="3" fill="none" strokeLinecap="round" />
        {specks(id, 3, 90, 10, 74, "#120804", 0.8)}
        {specks(id + "l", 5, 40, 14, 60, "#B77446", 0.6)}
      </>
    ),
  },
  smash: {
    h: 62,
    under: 10,
    render: (id) => {
      const r = rng(19);
      const half = (x: number) => Math.sqrt(Math.max(0, 1 - Math.pow((x - 220) / 214, 2)));
      let edge = "";
      for (let x = 6; x <= 434; x += 8) {
        const y = 31 - Math.pow(half(x), 0.25) * (17 + r() * 5);
        edge += `${edge ? " L" : "M"}${x},${y.toFixed(1)}`;
      }
      for (let x = 434; x >= 6; x -= 8) {
        const y = 31 + Math.pow(half(x), 0.25) * (16 + r() * 8);
        edge += ` L${x},${y.toFixed(1)}`;
      }
      edge += "Z";
      return (
        <>
          <defs>
            <linearGradient id={`${id}p`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8A4B28" />
              <stop offset=".4" stopColor="#4C2412" />
              <stop offset="1" stopColor="#25110A" />
            </linearGradient>
          </defs>
          <path fill={`url(#${id}p)`} d={edge} />
          {specks(id, 23, 70, 12, 52, "#120804", 0.8)}
          {specks(id + "l", 29, 30, 12, 30, "#C98250", 0.7)}
        </>
      );
    },
  },
  cheese: {
    h: 74,
    under: 50,
    render: (id) => (
      <>
        <defs>
          <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFC94A" />
            <stop offset="1" stopColor="#F08A0C" />
          </linearGradient>
        </defs>
        <path
          fill={`url(#${id}c)`}
          d="M8,12 L432,12 L432,24 C432,28 428,28 424,28 L404,28 C398,40 396,58 390,62 C384,66 380,60 378,48 C376,38 372,30 366,28 L254,28 C246,34 244,46 238,48 C232,50 228,40 224,32 L210,28 L124,28 C112,36 110,64 100,68 C92,70 88,62 86,48 C84,36 80,30 72,28 L16,28 C10,28 8,24 8,20Z"
        />
        <path d="M30,15 L410,15" stroke="#FFE29A" strokeWidth="2.5" strokeLinecap="round" opacity=".8" />
      </>
    ),
  },
  melt: {
    h: 64,
    under: 40,
    render: (id) => (
      <>
        <defs>
          <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFD766" />
            <stop offset="1" stopColor="#F4A51C" />
          </linearGradient>
        </defs>
        <path
          fill={`url(#${id}c)`}
          d="M14,14 C120,6 320,6 426,14 C432,20 424,26 414,26 C400,28 396,48 386,50 C376,52 374,32 362,28 C300,30 280,30 260,30 C252,44 246,56 238,54 C230,52 232,36 222,30 C180,30 150,30 136,30 C126,40 128,58 116,58 C104,58 106,36 94,30 C60,28 32,28 22,24 C10,22 8,18 14,14Z"
        />
        <path d="M60,13 C160,8 300,8 380,13" stroke="#FFF0B8" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
      </>
    ),
  },
  lettuce: {
    h: 62,
    under: 30,
    render: (id) => {
      let d = "M8,22 C120,8 320,8 432,22";
      const pts: string[] = [];
      for (let x = 432; x >= 8; x -= 24) {
        const mid = x - 12;
        pts.push(`Q${mid},${58} ${x - 24},${40}`);
      }
      d += " L432,40 " + pts.join(" ") + " Z";
      return (
        <>
          <defs>
            <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#B7DD63" />
              <stop offset=".5" stopColor="#77B23A" />
              <stop offset="1" stopColor="#3E7A21" />
            </linearGradient>
          </defs>
          <path fill={`url(#${id}l)`} d={d} />
          {[70, 150, 230, 310, 380].map((x, i) => (
            <path key={i} d={`M${x},18 Q${x + 6},32 ${x - 4},46`} stroke="#D8F09A" strokeOpacity=".55" strokeWidth="2" fill="none" />
          ))}
        </>
      );
    },
  },
  tomato: {
    h: 42,
    under: 16,
    render: () => (
      <>
        {[128, 312].map((cx, i) => (
          <g key={i}>
            <ellipse cx={cx} cy="22" rx="116" ry="18" fill="#B8261A" />
            <ellipse cx={cx} cy="20" rx="110" ry="15" fill="#E0412C" />
            <ellipse cx={cx} cy="19" rx="84" ry="10" fill="#F2644A" />
            {[-50, -20, 20, 50].map((dx, j) => (
              <ellipse key={j} cx={cx + dx} cy={19 + (j % 2 ? 2 : -2)} rx="6" ry="3" fill="#FBD3A8" />
            ))}
          </g>
        ))}
      </>
    ),
  },
  onion: {
    h: 28,
    under: 14,
    render: () => (
      <>
        {[90, 190, 280, 360].map((cx, i) => (
          <g key={i} fill="none">
            <ellipse cx={cx} cy="14" rx="48" ry="9" stroke="#EADFC2" strokeWidth="5" />
            <ellipse cx={cx} cy="14" rx="32" ry="6" stroke="#F6F0DE" strokeWidth="3" />
          </g>
        ))}
      </>
    ),
  },
  redOnion: {
    h: 28,
    under: 14,
    render: () => (
      <>
        {[90, 190, 280, 360].map((cx, i) => (
          <g key={i} fill="none">
            <ellipse cx={cx} cy="14" rx="48" ry="9" stroke="#9C3D7E" strokeWidth="5" />
            <ellipse cx={cx} cy="14" rx="48" ry="9" stroke="#F1D2E4" strokeWidth="1.5" />
            <ellipse cx={cx} cy="14" rx="30" ry="6" stroke="#B9579A" strokeWidth="3" />
          </g>
        ))}
      </>
    ),
  },
  pickles: {
    h: 28,
    under: 14,
    render: () => (
      <>
        {[70, 150, 228, 306, 378].map((cx, i) => (
          <g key={i}>
            <ellipse cx={cx} cy="14" rx="38" ry="10" fill="#5E7A1F" />
            <ellipse cx={cx} cy="13" rx="33" ry="8" fill="#9DBB45" />
            {[-14, 0, 14].map((dx, j) => (
              <circle key={j} cx={cx + dx} cy={13 + (j - 1)} r="2" fill="#E6EFB8" />
            ))}
          </g>
        ))}
      </>
    ),
  },
  bacon: {
    h: 46,
    under: 22,
    render: () => {
      const wave = (y: number) => `M22,${y} Q62,${y - 14} 102,${y} T182,${y} T262,${y} T342,${y} T420,${y}`;
      return (
        <g fill="none" strokeLinecap="round">
          {[18, 30].map((y, i) => (
            <g key={i}>
              <path d={wave(y)} stroke="#6E1F12" strokeWidth="17" />
              <path d={wave(y)} stroke="#B2402A" strokeWidth="13" />
              <path d={wave(y - 2)} stroke="#F3C6A0" strokeWidth="3" opacity=".85" />
            </g>
          ))}
        </g>
      );
    },
  },
  egg: {
    h: 70,
    under: 26,
    render: (id) => (
      <>
        <defs>
          <radialGradient id={`${id}y`} cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#FFD35A" />
            <stop offset=".7" stopColor="#F79A0E" />
            <stop offset="1" stopColor="#D97400" />
          </radialGradient>
        </defs>
        <path fill="#FBF5E8" d="M24,36 C10,18 70,6 150,10 C210,2 300,4 360,12 C420,14 438,34 418,46 C440,62 380,68 300,62 C240,70 160,70 110,62 C50,66 0,56 24,36Z" />
        <path fill="#E9DFC9" d="M40,50 C120,62 320,62 410,48 C380,64 320,66 240,64 C150,68 80,64 40,50Z" opacity=".8" />
        <ellipse cx="224" cy="32" rx="62" ry="22" fill={`url(#${id}y)`} />
        <ellipse cx="206" cy="24" rx="18" ry="6" fill="#fff" opacity=".45" />
      </>
    ),
  },
  caramelOnion: {
    h: 32,
    under: 16,
    render: () => {
      const r = rng(41);
      return (
        <g fill="none" strokeLinecap="round">
          {Array.from({ length: 22 }, (_, i) => {
            const x = 30 + r() * 360;
            const y = 8 + r() * 16;
            const c = r() > 0.5 ? "#8E4518" : "#C2702E";
            return <path key={i} d={`M${x},${y} q${18 + r() * 20},${-8 + r() * 16} ${36 + r() * 30},${-4 + r() * 8}`} stroke={c} strokeWidth={4 + r() * 2} />;
          })}
        </g>
      );
    },
  },
  crispyOnion: {
    h: 32,
    under: 16,
    render: () => {
      const r = rng(53);
      return (
        <g fill="none" strokeLinecap="round">
          {Array.from({ length: 46 }, (_, i) => {
            const x = 30 + r() * 380;
            const y = 6 + r() * 20;
            const c = r() > 0.4 ? "#D8A043" : "#A9681C";
            return <path key={i} d={`M${x},${y} q${5 + r() * 8},${-6 + r() * 12} ${12 + r() * 10},${-3 + r() * 6}`} stroke={c} strokeWidth={2.4 + r() * 1.5} />;
          })}
        </g>
      );
    },
  },
  doritos: {
    h: 40,
    under: 18,
    render: () => {
      const r = rng(61);
      return (
        <g>
          {Array.from({ length: 11 }, (_, i) => {
            const x = 40 + i * 34 + r() * 10;
            const y = 8 + r() * 10;
            const rot = (r() - 0.5) * 60;
            return (
              <g key={i} transform={`rotate(${rot} ${x} ${y + 10})`}>
                <path d={`M${x - 18},${y + 20} L${x},${y - 6} L${x + 18},${y + 20}Z`} fill="#F29B26" stroke="#C8650F" strokeWidth="1.5" strokeLinejoin="round" />
                <circle cx={x - 4} cy={y + 10} r="1.6" fill="#B54A0C" />
                <circle cx={x + 5} cy={y + 14} r="1.4" fill="#B54A0C" />
              </g>
            );
          })}
        </g>
      );
    },
  },
  sauceOriginal: sauce("sauceOriginal"),
  sauceSmoke: sauce("sauceSmoke"),
  sauceGarlic: sauce("sauceGarlic"),
  sauceHouse: sauce("sauceHouse"),
  sauceSecret: sauce("sauceSecret"),
  ketchup: sauce("ketchup"),
};

export const LAYER_LABEL: Record<LayerKey, string> = {
  bunTop: "Brioche", bunBottom: "Brioche", patty: "Burger artesanal", smash: "Smash", cheese: "Cheddar",
  melt: "Queijo derretido", lettuce: "Alface", tomato: "Tomate", onion: "Cebola", redOnion: "Cebola roxa",
  pickles: "Picles", bacon: "Bacon", egg: "Ovo", caramelOnion: "Cebola caramelizada", crispyOnion: "Cebola crispy",
  doritos: "Doritos", sauceOriginal: "ifomenese Original", sauceSmoke: "ifomenese Smoke",
  sauceGarlic: "ifomenese de alho com ervas", sauceHouse: "ifomenese caseira", sauceSecret: "Molho Secret", ketchup: "Ketchup",
};

/** Converte uma lista de ingredientes (texto do cardápio) em camadas de ilustração, de cima para baixo. */
export function layersFromIngredients(ingredients: string[], name = ""): LayerKey[] {
  const text = ingredients.map((i) => i.toLowerCase());
  const has = (s: string) => text.some((t) => t.includes(s));
  const n = name.toLowerCase();
  const fillings: LayerKey[] = [];

  if (has("alho")) fillings.push("sauceGarlic");
  else if (has("smoke")) fillings.push("sauceSmoke");
  else if (has("ifomenese caseira")) fillings.push("sauceHouse");
  else if (has("original")) fillings.push("sauceOriginal");
  if (has("secret")) fillings.push("sauceSecret");
  if (has("alface")) fillings.push("lettuce");
  if (has("tomate")) fillings.push("tomato");
  if (has("cebola roxa")) fillings.push("redOnion");
  else if (has("cebola crispy")) fillings.push("crispyOnion");
  else if (has("cebola caramelizada")) fillings.push("caramelOnion");
  else if (text.some((t) => t === "cebola")) fillings.push("onion");
  if (has("picles")) fillings.push("pickles");
  if (has("doritos") || n.includes("doritos")) fillings.push("doritos");
  if (has("ovo") || n.includes("egg")) fillings.push("egg");
  if (has("bacon")) fillings.push("bacon");

  const isSmash = n.includes("smash");
  const pattyCount = n.includes("triplo") ? 3 : n.includes("duplo") ? 2 : 1;
  const cheese: LayerKey | null = has("queijo derretido") ? "melt" : has("cheddar") || has("queijo") || n.includes("chees") ? "cheese" : null;
  for (let i = 0; i < pattyCount; i++) {
    if (cheese) fillings.push(cheese);
    fillings.push(isSmash ? "smash" : "patty");
  }
  if (has("ketchup")) fillings.push("ketchup");
  return ["bunTop", ...fillings, "bunBottom"];
}

export function BurgerStack({
  layers,
  className,
  style,
  shadow = true,
  label,
  annotate,
}: {
  layers: LayerKey[];
  annotate?: string[];
  className?: string;
  style?: CSSProperties;
  shadow?: boolean;
  label?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <figure className={`burger-stack ${className ?? ""}`} style={style} role="img" aria-label={label ?? "Ilustração do burger"}>
      {layers.map((key, i) => {
        const def = DEFS[key];
        const prev = i > 0 ? DEFS[layers[i - 1]] : null;
        return (
          <div
            key={`${key}-${i}`}
            className="burger-layer"
            data-layer={key}
            style={{ marginTop: prev ? `${(-prev.under / W) * 100}%` : 0, zIndex: layers.length - i }}
          >
            <svg viewBox={`0 0 ${W} ${def.h}`} width="100%" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
              {def.render(`${uid}${i}`)}
            </svg>
            {annotate?.[i] && (
              <span className={`layer-label ${i % 2 ? "layer-label--left" : "layer-label--right"}`} aria-hidden="true">
                <span className="layer-label-line" />
                {annotate[i]}
              </span>
            )}
          </div>
        );
      })}
      {shadow && <div className="burger-shadow" aria-hidden="true" />}
    </figure>
  );
}

/** Rótulo de cada camada usando o texto do próprio cardápio quando possível. */
export function labelsFor(layers: LayerKey[], ingredients: string[]): string[] {
  const used = new Set<string>();
  return layers.map((key, i) => {
    if (key === "bunBottom" && layers[0] === "bunTop") return "";
    const base = LAYER_LABEL[key].toLowerCase();
    const word = base.split(" ")[0];
    const match = ingredients.find((ing) => !used.has(ing) && (ing.toLowerCase().includes(base) || ing.toLowerCase().startsWith(word)));
    if (match) {
      used.add(match);
      return match;
    }
    // camadas repetidas (duplo/triplo) não repetem o rótulo
    if (layers.indexOf(key) !== i) return "";
    return LAYER_LABEL[key];
  });
}
