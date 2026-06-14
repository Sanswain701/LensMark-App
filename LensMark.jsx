import { useState, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────────
   LENSMARK — Visual Refinement Pass
   Architecture: identical to v1  |  Aesthetics: luxury elevation
   ───────────────────────────────────────────────────────────────────────────── */

// ── DESIGN TOKENS ─────────────────────────────────────────────────────────────
const T = {
  // Backgrounds — layered depth
  void:        "#09090B",   // deepest bg
  charcoal:    "#111214",   // primary bg
  graphite:    "#18191E",   // surface
  graphiteMid: "#1E1F25",   // raised surface
  graphiteHigh:"#242529",   // elevated surface
  rim:         "#2A2B31",   // borders, dividers

  // Text
  ivory:       "#F5F1EA",   // primary text
  stone:       "#C8C2B8",   // secondary text
  flint:       "#8C857C",   // tertiary / captions
  ember:       "#504A44",   // disabled / faint

  // Accent — champagne gold family, used with restraint
  champagne:   "#B89A5D",   // primary accent
  brass:       "#8D734A",   // accent dim
  gilt:        "#CDA96B",   // accent highlight (hover)
  goldFaint:   "#B89A5D14", // gold wash bg

  // Semantic
  emerald:     "#2E7D5E",
  emeraldFaint:"#2E7D5E15",
  crimson:     "#8B2E2E",
};

// ── GLOBAL STYLES ─────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  html { -webkit-text-size-adjust: 100%; }

  body {
    font-family: 'Inter', system-ui, sans-serif;
    background: ${T.charcoal};
    color: ${T.ivory};
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    overflow-x: hidden;
  }

  input, textarea, select, button {
    font-family: 'Inter', system-ui, sans-serif;
    outline: none;
    -webkit-appearance: none;
  }

  button { cursor: pointer; }

  ::-webkit-scrollbar { width: 2px; height: 2px; }
  ::-webkit-scrollbar-track { background: ${T.charcoal}; }
  ::-webkit-scrollbar-thumb { background: ${T.rim}; border-radius: 2px; }

  ::selection { background: ${T.brass}; color: ${T.ivory}; }

  .serif  { font-family: 'Playfair Display', Georgia, serif; }
  .mono   { font-family: 'JetBrains Mono', monospace; }
  .sans   { font-family: 'Inter', system-ui, sans-serif; }

  /* ── Keyframes ── */
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes toastRise {
    from { opacity: 0; transform: translateX(-50%) translateY(12px); }
    to   { opacity: 1; transform: translateX(-50%) translateY(0); }
  }
  @keyframes shimmerGold {
    0%   { background-position: -200% center; }
    100% { background-position:  200% center; }
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.5; }
  }

  .anim-fadeUp  { animation: fadeUp  0.5s cubic-bezier(0.16,1,0.3,1) both; }
  .anim-fadeIn  { animation: fadeIn  0.4s ease both; }
  .anim-slideUp { animation: slideUp 0.45s cubic-bezier(0.16,1,0.3,1) both; }

  /* Gold shimmer — wordmark only */
  .gold-shimmer {
    background: linear-gradient(
      90deg,
      ${T.brass}     0%,
      ${T.champagne} 30%,
      ${T.gilt}      50%,
      ${T.champagne} 70%,
      ${T.brass}     100%
    );
    background-size: 200% auto;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    animation: shimmerGold 6s linear infinite;
  }

  /* Premium surface mixin */
  .surface {
    background: ${T.graphite};
    border: 1px solid ${T.rim};
  }
  .surface-raised {
    background: ${T.graphiteMid};
    border: 1px solid ${T.rim};
  }
  .surface-high {
    background: ${T.graphiteHigh};
    border: 1px solid rgba(255,255,255,0.06);
  }

  /* Focus ring */
  input:focus-visible, button:focus-visible {
    outline: 1px solid ${T.champagne}60;
    outline-offset: 2px;
  }

  /* Thin scrollbar for filter rows */
  .scroll-row::-webkit-scrollbar { display: none; }
  .scroll-row { scrollbar-width: none; }

  /* Mobile bottom nav blur */
  .nav-bar {
    position: fixed;
    bottom: 0; left: 0; right: 0;
    z-index: 100;
    background: rgba(13,14,16,0.95);
    backdrop-filter: blur(32px) saturate(1.8);
    -webkit-backdrop-filter: blur(32px) saturate(1.8);
    border-top: 1px solid rgba(255,255,255,0.055);
    padding: 7px 0 max(7px, env(safe-area-inset-bottom));
    box-shadow: 0 -1px 0 rgba(0,0,0,0.5), 0 -20px 50px rgba(0,0,0,0.3);
  }

  /* Top bar blur */
  .top-bar {
    position: sticky;
    top: 0;
    z-index: 50;
    background: rgba(14,15,17,0.92);
    backdrop-filter: blur(32px) saturate(1.8);
    -webkit-backdrop-filter: blur(32px) saturate(1.8);
    border-bottom: 1px solid rgba(255,255,255,0.05);
    box-shadow: 0 1px 0 rgba(0,0,0,0.4);
  }
`;

/* ─────────────────────────────────────────────────────────────────────────────
   PHOTO FIELD — Premium simulated photograph
   Higher contrast tonal compositions, film-like grain
   ───────────────────────────────────────────────────────────────────────────── */
const palettes = [
  { base:"#141210", mid:"#241E18", hi:"#3C3024", accent:"#5C4A30" },
  { base:"#10141C", mid:"#181E2E", hi:"#222B44", accent:"#2E3D60" },
  { base:"#131210", mid:"#211E16", hi:"#332E22", accent:"#4A4230" },
  { base:"#16121A", mid:"#221A28", hi:"#32243A", accent:"#48324E" },
  { base:"#101410", mid:"#182018", hi:"#243020", accent:"#344430" },
  { base:"#181410", mid:"#28201A", hi:"#3C3024", accent:"#54402A" },
];

const PhotoField = ({ seed = 0, aspect = "4/3", children, dim = false, overlay = false }) => {
  const p = palettes[seed % palettes.length];
  return (
    <div style={{ position:"relative", aspectRatio: aspect, background: p.base, overflow:"hidden", width:"100%" }}>
      {/* Primary tonal wash */}
      <div style={{ position:"absolute", inset:0, background:`radial-gradient(ellipse 70% 60% at 38% 45%, ${p.hi} 0%, ${p.mid} 45%, transparent 100%)`, opacity:0.9 }} />
      {/* Secondary accent */}
      <div style={{ position:"absolute", inset:0, background:`radial-gradient(ellipse 50% 55% at 72% 62%, ${p.accent} 0%, transparent 70%)`, opacity:0.45 }} />
      {/* Vignette */}
      <div style={{ position:"absolute", inset:0, background:"radial-gradient(ellipse 85% 85% at 50% 50%, transparent 35%, rgba(0,0,0,0.65) 100%)" }} />
      {/* Film grain */}
      <div style={{ position:"absolute", inset:0, opacity:0.08, mixBlendMode:"overlay",
        backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23g)' opacity='1'/%3E%3C/svg%3E")`,
        backgroundSize:"300px" }} />
      {/* Subtle top bar */}
      <div style={{ position:"absolute", top:0, left:0, right:0, height:1, background:`linear-gradient(90deg, transparent, ${p.accent}40, transparent)` }} />
      {dim   && <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.3)" }} />}
      {overlay && <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.1) 55%, transparent 100%)" }} />}
      {children && <div style={{ position:"absolute", inset:0 }}>{children}</div>}
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   LUMINANCE RING — Premium SVG trust ring
   ───────────────────────────────────────────────────────────────────────────── */
const LuminanceRing = ({ score, size = 48, children }) => {
  const r  = size / 2 - 2.5;
  const c  = size / 2;
  const circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;
  const color = score >= 85 ? T.gilt : score >= 68 ? T.champagne : score >= 50 ? T.flint : T.ember;
  return (
    <div style={{ position:"relative", width:size, height:size, flexShrink:0 }}>
      <svg width={size} height={size} style={{ position:"absolute", inset:0, transform:"rotate(-90deg)" }}>
        <circle cx={c} cy={c} r={r} fill="none" stroke={`${color}18`} strokeWidth={1.5} />
        <circle cx={c} cy={c} r={r} fill="none" stroke={color} strokeWidth={1.5}
          strokeDasharray={`${fill} ${circ}`} strokeLinecap="round"
          style={{ filter:`drop-shadow(0 0 4px ${color}50)` }} />
      </svg>
      <div style={{ position:"absolute", inset:2.5, borderRadius:"50%", overflow:"hidden", background:T.graphite }}>
        {children}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   CREATOR AVATAR
   ───────────────────────────────────────────────────────────────────────────── */
const CreatorAvatar = ({ name="?", username="", size=48, luminance=60 }) => {
  const initials = name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
  const hue = username.split("").reduce((a,c)=>a+c.charCodeAt(0),0) % 360;
  return (
    <LuminanceRing score={luminance} size={size}>
      <div style={{
        width:"100%", height:"100%", borderRadius:"50%",
        background:`linear-gradient(135deg, hsl(${hue},28%,16%) 0%, hsl(${hue},20%,22%) 100%)`,
        display:"flex", alignItems:"center", justifyContent:"center",
        fontSize: size * 0.3, fontWeight:500, letterSpacing:"-0.02em",
        color:`hsl(${hue},45%,68%)`, fontFamily:"'Inter',sans-serif",
      }}>{initials}</div>
    </LuminanceRing>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   MOCK DATA
   ───────────────────────────────────────────────────────────────────────────── */
const FRAMES = [
  { id:1, title:"Morning Fog Over the Valley", creator:"Elara Voss",     username:"elaravoss",   date:"12 Jun", time:"06:14", year:"2025", vault:"Golden Hour",    luminance:87, seed:0, aspect:"4/3",  tags:["landscape","fog"],        views:1240, appreciations:89  },
  { id:2, title:"Steel & Glass at Dusk",        creator:"Remi Nakashima", username:"remi_n",       date:"11 Jun", time:"19:47", year:"2025", vault:"Urban Geometry", luminance:72, seed:1, aspect:"2/3",  tags:["architecture","urban"],   views:856,  appreciations:63  },
  { id:3, title:"The Solitary Pine",            creator:"Cass Deloria",   username:"cassdeloria", date:"10 Jun", time:"14:22", year:"2025", vault:"Into the Wild",  luminance:64, seed:2, aspect:"1/1",  tags:["nature","minimal"],       views:430,  appreciations:41  },
  { id:4, title:"Neon Rain",                   creator:"Yuki Strand",    username:"yukistrand",  date:"09 Jun", time:"22:08", year:"2025", vault:"After Dark",     luminance:91, seed:3, aspect:"4/3",  tags:["night","rain"],           views:2180, appreciations:178 },
  { id:5, title:"Salt Flats Horizon",          creator:"Omar Jerez",     username:"omarjerez",   date:"08 Jun", time:"11:03", year:"2025", vault:"Vast Spaces",    luminance:55, seed:4, aspect:"4/3",  tags:["desert","minimal"],       views:612,  appreciations:52  },
  { id:6, title:"Portrait in Blue Light",      creator:"Elara Voss",     username:"elaravoss",   date:"07 Jun", time:"16:35", year:"2025", vault:"Faces",          luminance:87, seed:5, aspect:"2/3",  tags:["portrait","studio"],      views:1890, appreciations:143 },
  { id:7, title:"Cobblestone Alley, Lisbon",   creator:"Remi Nakashima", username:"remi_n",       date:"06 Jun", time:"09:15", year:"2025", vault:"Old World",      luminance:72, seed:2, aspect:"1/1",  tags:["travel","street"],        views:774,  appreciations:69  },
  { id:8, title:"The Weight of Water",         creator:"Cass Deloria",   username:"cassdeloria", date:"05 Jun", time:"07:50", year:"2025", vault:"Into the Wild",  luminance:64, seed:0, aspect:"4/3",  tags:["water","abstract"],       views:310,  appreciations:28  },
];

const VAULTS = [
  { id:1, title:"Golden Hour",    creator:"Elara Voss",     username:"elaravoss",   count:24, seed:0, description:"When the world turns amber and time slows." },
  { id:2, title:"Urban Geometry", creator:"Remi Nakashima", username:"remi_n",       count:18, seed:1, description:"Cities understood as abstract sculpture."    },
  { id:3, title:"After Dark",     creator:"Yuki Strand",    username:"yukistrand",  count:41, seed:3, description:"Neon, rain, solitude, and borrowed light."    },
  { id:4, title:"Vast Spaces",    creator:"Omar Jerez",     username:"omarjerez",   count:9,  seed:4, description:"The silence of empty horizons."              },
];

const CREATORS = [
  { id:1, name:"Elara Voss",     username:"elaravoss",   luminance:87, frames:124, vaults:8,  debut:false, rising:false, bio:"Light is the only truth. Landscape & portrait photographer, Swiss Alps." },
  { id:2, name:"Remi Nakashima", username:"remi_n",       luminance:72, frames:67,  vaults:5,  debut:false, rising:true,  bio:"Urban geometry and the poetry of forgotten spaces. Tokyo → everywhere." },
  { id:3, name:"Cass Deloria",   username:"cassdeloria", luminance:64, frames:31,  vaults:3,  debut:true,  rising:false, bio:"New here. Still learning the language of the forest."                  },
  { id:4, name:"Yuki Strand",    username:"yukistrand",  luminance:91, frames:289, vaults:12, debut:false, rising:false, bio:"Night is where colour breathes. Long-exposure & street photography."   },
  { id:5, name:"Omar Jerez",     username:"omarjerez",   luminance:55, frames:18,  vaults:2,  debut:true,  rising:true,  bio:"Chasing silence in wide-open places. Desert minimalism."               },
];

/* ─────────────────────────────────────────────────────────────────────────────
   UTILITIES
   ───────────────────────────────────────────────────────────────────────────── */
const lumColor = s => s>=85 ? T.gilt : s>=68 ? T.champagne : s>=50 ? T.flint : T.ember;
const lumLabel = s => s>=90?"Radiant":s>=75?"Illuminated":s>=60?"Emerging":s>=40?"Kindling":"Spark";

/* ─────────────────────────────────────────────────────────────────────────────
   PRIMITIVE COMPONENTS
   ───────────────────────────────────────────────────────────────────────────── */

// ── Toast ──
const Toast = ({ message, type="info", onDone }) => {
  useEffect(() => { const t = setTimeout(onDone, 3400); return ()=>clearTimeout(t); }, []);
  const accent = type==="success"?T.emerald:type==="error"?T.crimson:T.champagne;
  return (
    <div style={{
      position:"fixed", bottom:80, left:"50%",
      zIndex:9000,
      background:T.graphiteHigh,
      border:`1px solid ${accent}25`,
      borderRadius:11, padding:"12px 18px",
      display:"flex", alignItems:"center", gap:10,
      boxShadow:`0 12px 40px rgba(0,0,0,0.7), 0 0 0 1px ${accent}10, inset 0 1px 0 rgba(255,255,255,0.05)`,
      animation:"toastRise 0.38s cubic-bezier(0.16,1,0.3,1) both",
      whiteSpace:"nowrap", maxWidth:"calc(100vw - 32px)",
    }}>
      <div style={{ width:6, height:6, borderRadius:"50%", background:accent, boxShadow:`0 0 6px ${accent}` }} />
      <span style={{ fontSize:12.5, color:T.ivory, fontWeight:400, letterSpacing:"0.01em" }}>{message}</span>
    </div>
  );
};

// ── Button ──
const Btn = ({ children, onClick, variant="primary", size="md", disabled=false, full=false, style={} }) => {
  const [hov, setHov] = useState(false);
  const [prs, setPrs] = useState(false);

  const base = {
    display:"inline-flex", alignItems:"center", justifyContent:"center", gap:7,
    border:"none", cursor:disabled?"not-allowed":"pointer",
    fontFamily:"'Inter',sans-serif", fontWeight:500,
    transition:"all 0.18s cubic-bezier(0.16,1,0.3,1)",
    userSelect:"none", letterSpacing:"0.025em",
    borderRadius: size==="sm"?7:size==="lg"?11:9,
    fontSize: size==="sm"?11.5:size==="lg"?14:12.5,
    padding: size==="sm"?"7px 15px":size==="lg"?"14px 30px":"10px 20px",
    opacity: disabled?0.42:1,
    transform: prs?"scale(0.96)":hov?"scale(1.015)":"scale(1)",
    width: full?"100%":"auto",
  };

  const variants = {
    primary: {
      background: hov
        ? `linear-gradient(135deg, ${T.gilt} 0%, ${T.champagne} 100%)`
        : `linear-gradient(135deg, ${T.champagne} 0%, ${T.brass} 100%)`,
      color: "#09090B",
      boxShadow: hov
        ? `0 4px 20px ${T.champagne}35, inset 0 1px 0 rgba(255,255,255,0.2)`
        : `0 2px 8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.12)`,
    },
    ghost: {
      background: hov ? "rgba(255,255,255,0.04)" : "transparent",
      color: hov ? T.ivory : T.stone,
      boxShadow: `inset 0 0 0 1px ${hov?T.flint+"80":T.rim}`,
    },
    subtle: {
      background: hov ? T.graphiteHigh : T.graphiteMid,
      color: hov ? T.stone : T.flint,
      boxShadow: hov ? `0 2px 12px rgba(0,0,0,0.4)` : `inset 0 1px 0 rgba(255,255,255,0.03)`,
    },
    danger: {
      background: hov ? "#A33535" : T.crimson,
      color: T.ivory,
      boxShadow: `0 2px 8px rgba(0,0,0,0.4)`,
    },
  };

  return (
    <button
      onClick={disabled?undefined:onClick}
      onMouseEnter={()=>setHov(true)}
      onMouseLeave={()=>{setHov(false);setPrs(false);}}
      onMouseDown={()=>setPrs(true)}
      onMouseUp={()=>setPrs(false)}
      onTouchStart={()=>setPrs(true)}
      onTouchEnd={()=>setPrs(false)}
      style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  );
};

// ── Text Input ──
const Input = ({ label, type="text", value, onChange, placeholder, mono=false, hint, autoFocus=false }) => {
  const [foc, setFoc] = useState(false);
  return (
    <div style={{ marginBottom:20 }}>
      {label && (
        <label style={{
          display:"block",
          fontFamily:"'JetBrains Mono',monospace",
          fontSize:9.5, letterSpacing:"0.14em", textTransform:"uppercase",
          color: foc?T.champagne:T.flint, marginBottom:7,
          transition:"color 0.2s",
        }}>{label}</label>
      )}
      <input
        type={type} value={value}
        onChange={e=>onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        onFocus={()=>setFoc(true)}
        onBlur={()=>setFoc(false)}
        style={{
          width:"100%", padding:"12px 14px",
          background: foc ? T.graphiteMid : T.graphite,
          border:`1px solid ${foc?T.champagne+"45":T.rim}`,
          borderRadius:9,
          fontSize: mono?13:14,
          fontFamily: mono?"'JetBrains Mono',monospace":"'Inter',sans-serif",
          fontWeight:300,
          color:T.ivory,
          transition:"all 0.2s",
          boxShadow: foc?`0 0 0 3px ${T.champagne}0C, inset 0 1px 0 rgba(255,255,255,0.04), 0 4px 12px rgba(0,0,0,0.3)`
                        :`inset 0 1px 0 rgba(255,255,255,0.03), 0 1px 3px rgba(0,0,0,0.2)`,
        }}
      />
      {hint && <p style={{ marginTop:5, fontSize:11, color:T.ember, fontWeight:300 }}>{hint}</p>}
    </div>
  );
};

// ── OTP Input ──
const OTPInput = ({ value, onChange }) => {
  const refs = [useRef(),useRef(),useRef(),useRef(),useRef(),useRef()];
  const digits = (value+"      ").slice(0,6).split("");
  const set = (i,v) => {
    const d = v.replace(/\D/g,"");
    if(!d) return;
    const arr=[...digits]; arr[i]=d[0];
    onChange(arr.join("").trim());
    if(i<5) refs[i+1].current?.focus();
  };
  return (
    <div style={{ display:"flex", gap:9 }}>
      {[0,1,2,3,4,5].map(i=>(
        <div key={i} style={{ flex:1 }}>
          <input ref={refs[i]} maxLength={1} value={digits[i]?.trim()||""}
            onChange={e=>set(i,e.target.value)}
            onKeyDown={e=>e.key==="Backspace"&&!digits[i]?.trim()&&i>0&&refs[i-1].current?.focus()}
    
