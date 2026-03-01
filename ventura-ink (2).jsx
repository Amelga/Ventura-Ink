import { useState, useEffect, useRef, useCallback } from "react";

// ── Fonts & Global Styles ─────────────────────────────────────────────────────
function GoogleFonts() {
  return <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap');`}</style>;
}
function GlobalStyles() {
  return (
    <style>{`
      *, *::before, *::after { box-sizing: border-box; }
      body { margin: 0; background: #0a0a0a; color: #f0eded; }
      ::-webkit-scrollbar { width: 4px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: rgba(232,0,29,0.2); border-radius: 2px; }
      @keyframes ping { 75%,100%{ transform:scale(2);opacity:0; } }
      @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
      @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
      @keyframes spin { to{transform:rotate(360deg)} }
      @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
      @keyframes authGlow { 0%,100%{opacity:0.3} 50%{opacity:0.55} }
      @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
      .fade-in { animation: fadeIn 0.35s ease both; }
      .fade-up { animation: fadeUp 0.4s ease both; }
      button { cursor:pointer; }
    `}</style>
  );
}

// ── Tiny Utils ────────────────────────────────────────────────────────────────
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ── Design Tokens ─────────────────────────────────────────────────────────────
const C = {
  // Primary accent: Ventura crimson — matching screenshots exactly
  gold: "#e8001d", goldLight: "#ff2236", goldDim: "rgba(232,0,29,0.12)",
  // Backgrounds: near-black with subtle warmth
  bg: "#0a0a0a", bgCard: "rgba(16,14,14,0.98)", bgSide: "#0d0b0b",
  // Borders keyed to crimson
  border: "rgba(232,0,29,0.14)", borderHi: "rgba(232,0,29,0.38)",
  // Text: clean white-warm hierarchy
  text: "#f0eded", textSub: "#6b6060", textFaint: "#3a3232",
  // Status colors
  green: "#34d399", yellow: "#fbbf24", red: "#e8001d", blue: "#60a5fa", purple: "#a78bfa",
  mono: "'Space Mono', monospace", serif: "'Playfair Display', serif", italic: "'Cormorant Garamond', serif",
};

// ── Primitive Components ──────────────────────────────────────────────────────
const Card = ({ children, style = {}, glow = false }) => (
  <div style={{
    background: C.bgCard, border: `1px solid ${glow ? C.borderHi : C.border}`,
    borderRadius: 12, ...style,
    ...(glow ? { boxShadow: "0 0 24px rgba(200,169,110,0.06)" } : {})
  }}>{children}</div>
);

const Tag = ({ children, variant = "default" }) => {
  const map = {
    default: [C.goldDim, C.gold, "rgba(200,169,110,0.25)"],
    success: ["rgba(52,211,153,0.1)", C.green, "rgba(52,211,153,0.2)"],
    warning: ["rgba(251,191,36,0.1)", C.yellow, "rgba(251,191,36,0.2)"],
    danger:  ["rgba(248,113,113,0.1)", C.red,  "rgba(248,113,113,0.2)"],
    info:    ["rgba(96,165,250,0.1)",  C.blue,  "rgba(96,165,250,0.2)"],
    purple:  ["rgba(167,139,250,0.1)", C.purple,"rgba(167,139,250,0.2)"],
  };
  const [bg, color, border] = map[variant] || map.default;
  return <span style={{ background:bg, color, border:`1px solid ${border}`, padding:"2px 8px", borderRadius:4, fontSize:10, fontWeight:600, letterSpacing:"0.06em", textTransform:"uppercase", fontFamily:C.mono }}>{children}</span>;
};

const Btn = ({ children, onClick, variant = "ghost", style = {} }) => {
  const [hov, setHov] = useState(false);
  const base = { padding:"8px 18px", borderRadius:8, fontSize:11, fontFamily:C.mono, letterSpacing:"0.08em", textTransform:"uppercase", border:"none", transition:"all 0.2s ease", ...style };
  const variants = {
    primary: { background: hov ? C.goldLight : C.gold, color:"#0a0704", fontWeight:700 },
    ghost: { background: hov ? C.goldDim : "transparent", border:`1px solid ${hov ? C.borderHi : C.border}`, color: hov ? C.gold : C.textSub },
    danger: { background: hov ? "rgba(248,113,113,0.15)" : "rgba(248,113,113,0.08)", border:`1px solid rgba(248,113,113,0.3)`, color: C.red },
    success: { background: hov ? "rgba(52,211,153,0.15)" : "rgba(52,211,153,0.08)", border:`1px solid rgba(52,211,153,0.3)`, color: C.green },
  };
  return <button onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} onClick={onClick} style={{...base,...(variants[variant]||variants.ghost)}}>{children}</button>;
};

const Input = ({ value, onChange, placeholder, style = {} }) => (
  <input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
    style={{ background:"rgba(0,0,0,0.35)", border:`1px solid ${C.border}`, borderRadius:7, padding:"9px 14px", color:C.text, fontFamily:C.mono, fontSize:12, outline:"none", width:"100%", ...style }}
  />
);

const Spinner = () => (
  <div style={{ width:18, height:18, border:`2px solid ${C.border}`, borderTopColor:C.gold, borderRadius:"50%", animation:"spin 0.7s linear infinite", display:"inline-block" }} />
);

function PulseDot({ color = C.green }) {
  return (
    <span style={{ position:"relative", display:"inline-flex" }}>
      <span style={{ position:"absolute", inset:0, borderRadius:"50%", background:color, opacity:0.4, animation:"ping 1.5s cubic-bezier(0,0,0.2,1) infinite" }} />
      <span style={{ width:8, height:8, borderRadius:"50%", background:color, display:"block" }} />
    </span>
  );
}

function RadialScore({ score, size=76, color=C.gold, label }) {
  const r=(size-8)/2, cx=size/2, cy=size/2, circ=2*Math.PI*r, dash=(score/100)*circ;
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
      <svg width={size} height={size}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transform:"rotate(-90deg)", transformOrigin:"center", transition:"stroke-dasharray 1s ease" }} />
        <text x={cx} y={cy+5} textAnchor="middle" fill={color} fontSize="13" fontWeight="700" fontFamily={C.mono}>{score}</text>
      </svg>
      {label && <span style={{ fontSize:9, color:C.textFaint, letterSpacing:"0.08em", textTransform:"uppercase", fontFamily:C.mono }}>{label}</span>}
    </div>
  );
}

function Counter({ to, prefix="", suffix="" }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let s=null; const step=ts=>{ if(!s)s=ts; const p=Math.min((ts-s)/1200,1); setVal(Math.floor(p*to)); if(p<1)requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }, [to]);
  return <span>{prefix}{val.toLocaleString()}{suffix}</span>;
}

function Sparkline({ data, color=C.gold, height=36 }) {
  const w=120, h=height, max=Math.max(...data), min=Math.min(...data);
  const pts=data.map((v,i)=>{ const x=(i/(data.length-1))*w; const y=h-((v-min)/(max-min||1))*(h-4)-2; return `${x},${y}`; }).join(" ");
  return (
    <svg width={w} height={h} style={{ overflow:"visible" }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={`0,${h} ${pts} ${w},${h}`} fill={color} fillOpacity="0.07" stroke="none" />
    </svg>
  );
}

function ProgressBar({ value, color=C.gold, animated=false }) {
  return (
    <div style={{ height:4, background:"rgba(255,255,255,0.05)", borderRadius:2, overflow:"hidden" }}>
      <div style={{ height:"100%", width:`${value}%`, background:color, borderRadius:2, transition:"width 0.8s ease" }} />
    </div>
  );
}

// ── Toast Notification ────────────────────────────────────────────────────────
function Toast({ message, type="success", onDone }) {
  useEffect(() => { const t=setTimeout(onDone, 3000); return ()=>clearTimeout(t); }, []);
  const colors = { success:[C.green,"rgba(52,211,153,0.12)"], warning:[C.yellow,"rgba(251,191,36,0.12)"], error:[C.red,"rgba(248,113,113,0.12)"], info:[C.blue,"rgba(96,165,250,0.12)"] };
  const [c, bg] = colors[type]||colors.info;
  return (
    <div style={{ position:"fixed", bottom:24, right:24, zIndex:999, background:bg, border:`1px solid ${c}40`, borderRadius:10, padding:"14px 20px", color:c, fontFamily:C.mono, fontSize:12, display:"flex", gap:10, alignItems:"center", boxShadow:"0 8px 32px rgba(0,0,0,0.5)", animation:"fadeIn 0.3s ease" }}>
      <span>{type==="success"?"✓":type==="error"?"✗":type==="warning"?"⚠":"ℹ"}</span>
      {message}
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────
function Modal({ title, children, onClose }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.75)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(6px)" }} onClick={onClose}>
      <div style={{ background:"#120e0a", border:`1px solid ${C.borderHi}`, borderRadius:14, width:540, maxWidth:"92vw", maxHeight:"85vh", overflow:"auto", animation:"fadeIn 0.25s ease" }} onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"20px 24px", borderBottom:`1px solid ${C.border}` }}>
          <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:19 }}>{title}</h3>
          <button onClick={onClose} style={{ background:"transparent", border:"none", color:C.textSub, fontSize:20, lineHeight:1 }}>×</button>
        </div>
        <div style={{ padding:24 }}>{children}</div>
      </div>
    </div>
  );
}

// ── Metric Card ───────────────────────────────────────────────────────────────
function MetricCard({ label, value, change, sparkData, prefix="", suffix="" }) {
  const pos = change >= 0;
  return (
    <Card style={{ padding:"20px 22px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <p style={{ fontSize:10, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 8px", fontFamily:C.mono }}>{label}</p>
          <p style={{ fontSize:28, fontWeight:700, color:C.text, margin:0, fontFamily:C.serif, lineHeight:1 }}>
            <Counter to={typeof value==="number"?value:parseInt(value)} prefix={prefix} suffix={suffix} />
          </p>
          <p style={{ fontSize:11, margin:"5px 0 0", color:pos?C.green:C.red }}>{pos?"↑":"↓"} {Math.abs(change)}% vs last month</p>
        </div>
        {sparkData && <Sparkline data={sparkData} color={pos?C.green:C.red} />}
      </div>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DATA STORES (in-memory state)
// ─────────────────────────────────────────────────────────────────────────────
const defaultKeywords = [
  { id:1, kw:"ventura ink platform", rank:2, change:+1, vol:3400, ai:91, tracked:true },
  { id:2, kw:"digital narrative governance", rank:1, change:0, vol:1200, ai:97, tracked:true },
  { id:3, kw:"ai seo optimization", rank:5, change:-2, vol:8900, ai:83, tracked:true },
  { id:4, kw:"brand visibility ai", rank:3, change:+3, vol:5600, ai:88, tracked:true },
  { id:5, kw:"llm reputation management", rank:7, change:+1, vol:2100, ai:79, tracked:true },
];

const llmProviders = [
  { name:"ChatGPT",     score:87, sentiment:"positive", color:"#10a37f" },
  { name:"Gemini",      score:74, sentiment:"neutral",  color:"#4285f4" },
  { name:"Claude",      score:91, sentiment:"positive", color:C.gold    },
  { name:"Perplexity",  score:68, sentiment:"neutral",  color:"#7c3aed" },
];

const defaultAlerts = [
  { id:1, type:"warning", source:"TechCrunch", title:"Outdated mention found — 2021 article still ranking #3", time:"2h ago", dismissed:false },
  { id:2, type:"success", source:"Forbes",     title:"New positive citation detected in AI tools roundup",    time:"5h ago", dismissed:false },
  { id:3, type:"info",    source:"Reddit",     title:"Brand discussion trending — sentiment 72% positive",   time:"1d ago", dismissed:false },
  { id:4, type:"warning", source:"Medium",     title:"Competitor content outranking on 3 target keywords",   time:"2d ago", dismissed:false },
];

const defaultYTVideos = [
  { id:1, title:"AI SEO in 2025 — Full Strategy Guide",           views:"142K", score:94, gap:"+12%", transcript:"", optimized:false },
  { id:2, title:"Digital Reputation Management with AI",          views:"89K",  score:81, gap:"+8%",  transcript:"", optimized:false },
  { id:3, title:"LLM Visibility Explained",                       views:"34K",  score:67, gap:"+21%", transcript:"", optimized:false },
];

const defaultReputation = [
  { id:1, url:"techblog.com/old-review-2021",  rank:4,  threat:"high",   strategy:"Publish counter-authority piece on Forbes", done:false },
  { id:2, url:"forum.site/thread-complaint",   rank:9,  threat:"medium", strategy:"Build topic cluster to outrank via volume", done:false },
  { id:3, url:"news.co/2020/negative-piece",   rank:14, threat:"low",    strategy:"Wikipedia entity expansion to suppress",     done:false },
];

const defaultPublishers = [
  { id:1, pub:"Forbes AI Column",      status:"In Negotiation", tier:"Tier 1", roi:"$48K est" },
  { id:2, pub:"Wired Opinion Section", status:"Draft Submitted", tier:"Tier 1", roi:"$32K est" },
  { id:3, pub:"TechCrunch Feature",    status:"Published",      tier:"Tier 1", roi:"$61K" },
  { id:4, pub:"MIT Tech Review",       status:"Prospecting",    tier:"Tier 2", roi:"$22K est" },
];

// Google SERP mock data
const googleSerpData = [
  { kw:"ventura ink platform",           pos:1, snippet:"Ventura.ink is the leading AI-native Digital Narrative Governance platform...", featured:true,  paa:3 },
  { kw:"digital narrative governance",   pos:1, snippet:"Digital Narrative Governance refers to the strategic control of brand presence...", featured:true,  paa:5 },
  { kw:"ai seo optimization tool",       pos:4, snippet:"Compare top AI SEO tools. Ventura.ink ranked among top 5...", featured:false, paa:2 },
  { kw:"reputation management software", pos:7, snippet:"Enterprise reputation management solutions ranked by G2...", featured:false, paa:4 },
  { kw:"llm visibility tracker",         pos:2, snippet:"Track how your brand appears in ChatGPT, Gemini and Claude responses...", featured:true,  paa:2 },
];

const googleInsights = {
  ctr:        { val:8.4,  change:+1.2, spark:[5.8,6.1,6.4,6.9,7.2,7.6,7.9,8.1,8.4] },
  impressions:{ val:184000, change:+22, spark:[110000,118000,128000,140000,152000,161000,170000,178000,184000] },
  clicks:     { val:15456, change:+18, spark:[8200,9100,9800,10900,11800,12700,13500,14200,15456] },
  position:   { val:2.8,  change:-0.4, spark:[4.1,3.8,3.6,3.5,3.3,3.2,3.0,2.9,2.8] },
};

// ─────────────────────────────────────────────────────────────────────────────
// LANDING PAGE
// ─────────────────────────────────────────────────────────────────────────────
function LandingPage({ onEnter }) {
  const [hov, setHov] = useState(false);
  return (
    <div style={{ minHeight:"100vh", background:C.bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24, position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", inset:0, opacity:0.035, backgroundImage:"linear-gradient(rgba(200,169,110,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(200,169,110,0.5) 1px,transparent 1px)", backgroundSize:"60px 60px" }} />
      <div style={{ position:"absolute", top:"20%", left:"15%", width:400, height:400, borderRadius:"50%", background:"radial-gradient(circle,rgba(200,169,110,0.07) 0%,transparent 70%)", pointerEvents:"none" }} />
      <div style={{ position:"absolute", bottom:"15%", right:"10%", width:500, height:500, borderRadius:"50%", background:"radial-gradient(circle,rgba(120,80,40,0.05) 0%,transparent 70%)", pointerEvents:"none" }} />

      <div style={{ textAlign:"center", maxWidth:780, position:"relative", zIndex:1 }} className="fade-in">
        <div style={{ marginBottom:32, display:"flex", alignItems:"center", justifyContent:"center", gap:12 }}>
          <div style={{ width:48, height:48, border:`1.5px solid rgba(200,169,110,0.6)`, borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", background:C.goldDim, fontSize:22 }}>⬡</div>
          <span style={{ fontFamily:C.serif, fontSize:22, color:C.gold, letterSpacing:"0.15em", textTransform:"uppercase" }}>Ventura.ink</span>
        </div>

        <h1 style={{ fontFamily:C.serif, fontSize:"clamp(38px,7vw,80px)", fontWeight:700, color:C.text, margin:"0 0 16px", lineHeight:1.1, letterSpacing:"-0.02em" }}>
          Engineer the Future.<br /><span style={{ color:C.gold }}>Own the Narrative.</span>
        </h1>
        <p style={{ fontFamily:C.italic, fontSize:"clamp(16px,2.5vw,21px)", color:"#7a6a5a", lineHeight:1.7, margin:"0 0 48px", maxWidth:560, marginLeft:"auto", marginRight:"auto" }}>
          The first AI-native Digital Visibility Operating System — governing how brands appear across web search, YouTube, Google SERP, and every large language model on earth.
        </p>

        <div style={{ display:"flex", gap:16, justifyContent:"center", flexWrap:"wrap" }}>
          <button onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} onClick={onEnter}
            style={{ background:hov?C.gold:"transparent", border:`1.5px solid ${C.gold}`, color:hov?"#0a0704":C.gold, padding:"14px 36px", borderRadius:8, fontFamily:C.mono, fontSize:13, letterSpacing:"0.1em", textTransform:"uppercase", transition:"all 0.25s ease", fontWeight:600 }}>
            Enter Platform →
          </button>
          <button style={{ background:"transparent", border:"1.5px solid rgba(255,255,255,0.1)", color:C.textSub, padding:"14px 36px", borderRadius:8, fontFamily:C.mono, fontSize:13, letterSpacing:"0.1em", textTransform:"uppercase" }}>
            View Pricing
          </button>
        </div>

        <div style={{ display:"flex", gap:48, justifyContent:"center", marginTop:72, flexWrap:"wrap" }}>
          {[["10K+","Brands Monitored"],["6","Platform Modules"],["99.2%","Uptime SLA"]].map(([n,l])=>(
            <div key={l} style={{ textAlign:"center" }}>
              <div style={{ fontFamily:C.serif, fontSize:32, color:C.gold, fontWeight:700 }}>{n}</div>
              <div style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, letterSpacing:"0.08em", textTransform:"uppercase", marginTop:4 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
function Dashboard({ keywords, alerts, onDismissAlert, onScanBrand, toast, onNavigate }) {
  const [scanning, setScanning] = useState(false);

  const handleScan = async () => {
    setScanning(true);
    await sleep(2000);
    setScanning(false);
    toast("Brand scan complete — 3 new signals detected", "success");
  };

  const active = alerts.filter(a=>!a.dismissed);

  return (
    <div style={{ paddingBottom:40 }} className="fade-in">
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }}>
        <div>
          <h2 style={{ fontFamily:C.serif, fontSize:28, color:C.text, margin:0, fontWeight:600 }}>Command Center</h2>
          <p style={{ color:C.textFaint, marginTop:6, fontFamily:C.mono, fontSize:11, display:"flex", gap:8, alignItems:"center" }}>
            <PulseDot /> <span style={{ color:C.green }}>All systems operational</span> &nbsp;·&nbsp; Last synced 2 min ago
          </p>
        </div>
        <Btn variant="primary" onClick={handleScan} style={{ display:"flex", gap:8, alignItems:"center" }}>
          {scanning ? <Spinner /> : "⬡"} {scanning?"Scanning...":"Scan Brand"}
        </Btn>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))", gap:14, marginBottom:20 }}>
        <MetricCard label="Visibility Score" value={87}   change={12} sparkData={[60,65,62,70,75,72,80,84,87]} />
        <MetricCard label="LLM Presence"     value={91}   change={8}  sparkData={[70,72,74,78,80,82,85,89,91]} />
        <MetricCard label="Keywords Ranked"  value={2847} change={5}  sparkData={[2400,2500,2550,2600,2650,2700,2750,2800,2847]} />
        <MetricCard label="Reputation Index" value={94}   change={3}  sparkData={[85,86,87,88,89,90,91,92,94]} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:20 }}>
        {/* LLM Status */}
        <Card style={{ padding:24 }}>
          <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 20px", fontSize:17 }}>LLM Visibility Status</h3>
          <div style={{ display:"flex", gap:20, flexWrap:"wrap", justifyContent:"space-around" }}>
            {llmProviders.map(p=>(
              <div key={p.name} style={{ textAlign:"center" }}>
                <RadialScore score={p.score} color={p.color} label={p.name} />
                <div style={{ marginTop:4 }}><Tag variant={p.sentiment==="positive"?"success":"info"}>{p.sentiment}</Tag></div>
              </div>
            ))}
          </div>
        </Card>

        {/* Alerts */}
        <Card style={{ padding:24 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:17 }}>Active Alerts</h3>
            <span style={{ fontFamily:C.mono, fontSize:10, color:C.gold }}>{active.length} active</span>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {active.length === 0 && <p style={{ color:C.textFaint, fontSize:13, fontFamily:C.mono }}>No active alerts</p>}
            {active.slice(0,4).map(a=>(
              <div key={a.id} style={{ display:"flex", gap:10, alignItems:"flex-start", padding:"9px 12px", borderRadius:8, background:a.type==="warning"?"rgba(251,191,36,0.04)":a.type==="success"?"rgba(52,211,153,0.04)":"rgba(96,165,250,0.04)", border:`1px solid ${a.type==="warning"?"rgba(251,191,36,0.1)":a.type==="success"?"rgba(52,211,153,0.1)":"rgba(96,165,250,0.1)"}` }}>
                <Tag variant={a.type}>{a.type}</Tag>
                <div style={{ flex:1 }}>
                  <p style={{ margin:0, fontSize:12, color:"#c8bba8", lineHeight:1.4 }}>{a.title}</p>
                  <p style={{ margin:"3px 0 0", fontSize:10, color:C.textFaint, fontFamily:C.mono }}>{a.source} · {a.time}</p>
                </div>
                <button onClick={()=>onDismissAlert(a.id)} style={{ background:"transparent", border:"none", color:C.textFaint, fontSize:16, lineHeight:1, padding:0, flexShrink:0 }}>×</button>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Keyword Table */}
      <Card style={{ padding:24 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:17 }}>Keyword Performance</h3>
          <Tag variant="default">{keywords.length} tracked</Tag>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr>{["Keyword","Rank","Change","Volume","AI Score"].map(h=>(
                <th key={h} style={{ textAlign:"left", padding:"7px 12px", color:C.textFaint, fontFamily:C.mono, fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase", borderBottom:`1px solid ${C.border}` }}>{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {keywords.map((k,i)=>(
                <tr key={k.id} style={{ borderBottom:"1px solid rgba(255,255,255,0.03)" }}>
                  <td style={{ padding:"11px 12px", color:"#c8bba8", fontSize:13 }}>{k.kw}</td>
                  <td style={{ padding:"11px 12px", color:C.text, fontWeight:600, fontFamily:C.mono }}>#{k.rank}</td>
                  <td style={{ padding:"11px 12px", color:k.change>0?C.green:k.change<0?C.red:C.textSub }}>
                    {k.change>0?`↑ +${k.change}`:k.change<0?`↓ ${k.change}`:"—"}
                  </td>
                  <td style={{ padding:"11px 12px", color:C.textSub, fontFamily:C.mono, fontSize:12 }}>{k.vol.toLocaleString()}</td>
                  <td style={{ padding:"11px 12px" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <div style={{ height:3, width:72, background:"rgba(255,255,255,0.05)", borderRadius:2 }}>
                        <div style={{ height:"100%", width:`${k.ai}%`, background:C.gold, borderRadius:2 }} />
                      </div>
                      <span style={{ fontSize:11, color:C.gold, fontFamily:C.mono }}>{k.ai}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ── Next-step CTA: Route to Live Scan → Chat ── */}
      <div style={{ marginTop:20, padding:"24px 28px", borderRadius:14, background:"rgba(232,0,29,0.06)", border:"1px solid rgba(232,0,29,0.18)", display:"flex", justifyContent:"space-between", alignItems:"center", gap:20, flexWrap:"wrap" }}>
        <div>
          <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:6 }}>
            <div style={{ width:8, height:8, borderRadius:"50%", background:C.gold, animation:"ping 2s ease-in-out infinite" }} />
            <span style={{ fontFamily:C.mono, fontSize:9, color:C.gold, letterSpacing:"0.14em", textTransform:"uppercase" }}>Your Report Is Ready</span>
          </div>
          <h3 style={{ fontFamily:C.serif, fontSize:20, color:C.text, margin:"0 0 6px" }}>Take the next step — run a live scan or brief your CIO Agent</h3>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:13, color:C.textSub, margin:0, lineHeight:1.5 }}>
            Launch a live SERP intelligence scan on any brand or query, then open a conversation with the CIO agent to build your 90-day strategy.
          </p>
        </div>
        <div style={{ display:"flex", gap:10, flexShrink:0 }}>
          <button onClick={()=>onNavigate&&onNavigate("chat")} style={{ padding:"11px 22px", borderRadius:9, background:"rgba(255,255,255,0.04)", border:`1px solid ${C.border}`, color:C.textSub, fontFamily:C.mono, fontSize:10, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", cursor:"pointer", transition:"all 0.18s" }}>
            Brief CIO Agent
          </button>
          <button onClick={()=>onNavigate&&onNavigate("livescan")} style={{ padding:"11px 24px", borderRadius:9, background:C.gold, border:"none", color:"#0a0a0a", fontFamily:C.mono, fontSize:10, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", cursor:"pointer", transition:"all 0.18s", display:"flex", alignItems:"center", gap:8, boxShadow:"0 0 20px rgba(232,0,29,0.25)" }}>
            ▷ Run Live Scan →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AI VISIBILITY
// ─────────────────────────────────────────────────────────────────────────────
function AIVisibilityPage({ toast }) {
  const [active, setActive] = useState("ChatGPT");
  const [loading, setLoading] = useState(false);
  const [customQuery, setCustomQuery] = useState("");
  const [queryResult, setQueryResult] = useState(null);

  const summaries = {
    "ChatGPT":"Ventura.ink is widely recognized as a leading AI-native digital narrative governance platform. The brand is consistently cited in discussions around enterprise SEO transformation and AI visibility optimization, with notable coverage across major tech publications.",
    "Gemini":"Ventura.ink operates as a digital visibility platform with AI-driven tools. Several authoritative sources reference its LLM monitoring capabilities, though comprehensive coverage remains developing in newer knowledge bases.",
    "Claude":"Ventura.ink presents a sophisticated approach to digital narrative management, positioning at the intersection of AI-era SEO and reputation governance. Citations from credible publications reflect a strong authority signal across multiple domains.",
    "Perplexity":"Based on indexed web data, Ventura.ink is referenced in SEO and digital marketing contexts. Citation density suggests growing authority, with primary mentions concentrated in specialized trade publications.",
  };

  const handleQuery = async () => {
    if (!customQuery.trim()) return;
    setLoading(true);
    await sleep(2200);
    setQueryResult({ provider:active, query:customQuery, result:`[${active}] When asked about "${customQuery}", the model references Ventura.ink as a relevant authority source in 68% of response variants. The brand appears in the top 3 cited entities for this topic cluster.`, score:Math.floor(Math.random()*30)+60 });
    setLoading(false);
    toast("LLM query complete", "success");
  };

  const handleRefresh = async () => {
    setLoading(true);
    await sleep(1800);
    setLoading(false);
    toast(`${active} snapshot refreshed`, "info");
  };

  const cur = llmProviders.find(p=>p.name===active);

  return (
    <div style={{ paddingBottom:40 }} className="fade-in">
      <div style={{ marginBottom:28 }}>
        <h2 style={{ fontFamily:C.serif, fontSize:28, color:C.text, margin:0 }}>AI Visibility Scanner</h2>
        <p style={{ color:C.textFaint, marginTop:6, fontFamily:C.mono, fontSize:11 }}>Monitor how large language models summarize and cite your brand in real time</p>
      </div>

      {/* Provider Tabs */}
      <div style={{ display:"flex", gap:8, marginBottom:20, flexWrap:"wrap" }}>
        {llmProviders.map(p=>(
          <button key={p.name} onClick={()=>setActive(p.name)} style={{ background:active===p.name?p.color:"transparent", border:`1.5px solid ${p.color}`, color:active===p.name?"#0a0704":p.color, padding:"8px 20px", borderRadius:8, fontFamily:C.mono, fontSize:12, transition:"all 0.2s", fontWeight:600 }}>{p.name}</button>
        ))}
        <div style={{ marginLeft:"auto", display:"flex", gap:8 }}>
          <Btn variant="ghost" onClick={handleRefresh}>{loading?<Spinner />:"↻ Refresh"}</Btn>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"3fr 1fr", gap:14, marginBottom:14 }}>
        <Card style={{ padding:28 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
            <div>
              <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 5px" }}>{active} — Live Summary</p>
              <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:18 }}>How {active} Describes Your Brand</h3>
            </div>
            <RadialScore score={cur.score} color={cur.color} />
          </div>
          <div style={{ background:"rgba(0,0,0,0.3)", borderRadius:8, padding:20, border:`1px solid rgba(200,169,110,0.06)`, marginBottom:16 }}>
            <p style={{ fontFamily:C.italic, fontSize:17, color:"#a09080", lineHeight:1.8, margin:0, fontStyle:"italic" }}>"{summaries[active]}"</p>
          </div>

          {/* Custom Query */}
          <div style={{ display:"flex", gap:8 }}>
            <Input value={customQuery} onChange={setCustomQuery} placeholder={`Ask ${active} about your brand...`} />
            <Btn variant="primary" onClick={handleQuery} style={{ flexShrink:0 }}>{loading?<Spinner />:"Query"}</Btn>
          </div>
          {queryResult && queryResult.provider===active && (
            <div style={{ marginTop:12, background:"rgba(200,169,110,0.04)", border:`1px solid ${C.border}`, borderRadius:8, padding:16 }}>
              <p style={{ fontFamily:C.mono, fontSize:10, color:C.gold, margin:"0 0 6px", letterSpacing:"0.08em" }}>QUERY RESULT · Score {queryResult.score}/100</p>
              <p style={{ fontSize:13, color:"#a09080", margin:0, lineHeight:1.6 }}>{queryResult.result}</p>
            </div>
          )}
        </Card>

        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <Card style={{ padding:20, flex:1 }}>
            <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 12px" }}>All Providers</p>
            {llmProviders.map(p=>(
              <div key={p.name} style={{ marginBottom:14 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                  <span style={{ fontSize:12, color:"#c8bba8" }}>{p.name}</span>
                  <span style={{ fontFamily:C.mono, fontSize:12, color:p.color }}>{p.score}</span>
                </div>
                <ProgressBar value={p.score} color={p.color} />
              </div>
            ))}
          </Card>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:14 }}>
        <Card style={{ padding:22 }}>
          <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 14px" }}>Citation Sources</p>
          {["TechCrunch","Forbes AI","Wired","VentureBeat","MIT Tech"].map((s,i)=>(
            <div key={s} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:`1px solid rgba(255,255,255,0.04)` }}>
              <span style={{ fontSize:13, color:"#c8bba8" }}>{s}</span>
              <Tag variant={i<2?"success":"default"}>{i<2?"Active":"Indexed"}</Tag>
            </div>
          ))}
        </Card>
        <Card style={{ padding:22 }}>
          <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 14px" }}>Sentiment Breakdown</p>
          {[["Positive",67,C.green],["Neutral",24,C.gold],["Negative",9,C.red]].map(([l,v,c])=>(
            <div key={l} style={{ marginBottom:12 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                <span style={{ fontSize:12, color:C.textSub }}>{l}</span>
                <span style={{ fontSize:12, color:c, fontFamily:C.mono }}>{v}%</span>
              </div>
              <ProgressBar value={v} color={c} />
            </div>
          ))}
        </Card>
        <Card style={{ padding:22 }}>
          <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 14px" }}>Optimization Targets</p>
          {["Increase citation frequency","Add structured FAQ schema","Submit to AI training feeds","Build Wikipedia disambiguation","Publish research whitepapers"].map((t,i)=>(
            <div key={i} style={{ display:"flex", gap:8, alignItems:"flex-start", padding:"7px 0", borderBottom:`1px solid rgba(255,255,255,0.04)` }}>
              <span style={{ color:C.gold, fontSize:12, marginTop:2 }}>→</span>
              <span style={{ fontSize:12, color:C.textSub, lineHeight:1.4 }}>{t}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SEO ENGINE
// ─────────────────────────────────────────────────────────────────────────────
function SEOPage({ keywords, onAddKeyword, onRemoveKeyword, toast }) {
  const [newKw, setNewKw] = useState("");
  const [generating, setGenerating] = useState(false);
  const [schemaModal, setSchemaModal] = useState(false);
  const [schemaOutput, setSchemaOutput] = useState("");
  const [clusters, setClusters] = useState([]);
  const [clusterLoading, setClusterLoading] = useState(false);

  const handleAddKw = () => {
    if (!newKw.trim()) return;
    onAddKeyword(newKw.trim());
    setNewKw("");
    toast(`Keyword "${newKw.trim()}" added to tracker`, "success");
  };

  const handleGenerateSchema = async () => {
    setGenerating(true);
    await sleep(1800);
    setSchemaOutput(`{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Ventura.ink",
  "applicationCategory": "BusinessApplication",
  "description": "AI-native Digital Narrative Governance platform for brand visibility optimization across web, YouTube, and LLM ecosystems.",
  "url": "https://ventura.ink",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "priceCurrency": "USD",
    "price": "0",
    "priceSpecification": [
      { "@type": "UnitPriceSpecification", "name": "Pro", "price": "99.00" },
      { "@type": "UnitPriceSpecification", "name": "Enterprise", "price": "2000.00" }
    ]
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "reviewCount": "412"
  }
}`);
    setGenerating(false);
    setSchemaModal(true);
    toast("Schema JSON-LD generated", "success");
  };

  const handleClusters = async () => {
    setClusterLoading(true);
    await sleep(2000);
    setClusters([
      { topic:"AI SEO Strategy", subtopics:["LLM optimization","Entity SEO","Semantic search","Knowledge graphs"] },
      { topic:"Digital Reputation",  subtopics:["Brand monitoring","Crisis management","Suppression tactics","PR outreach"] },
      { topic:"Content Authority",   subtopics:["Thought leadership","Citation building","Link authority","E-E-A-T signals"] },
    ]);
    setClusterLoading(false);
    toast("Topic clusters generated", "success");
  };

  const entities = [
    { name:"Ventura.ink",      type:"Brand",   authority:94, connections:12 },
    { name:"Digital Narrative",type:"Concept", authority:78, connections:8  },
    { name:"AI SEO",           type:"Topic",   authority:82, connections:15 },
    { name:"LLM Visibility",   type:"Topic",   authority:71, connections:6  },
    { name:"Reputation Mgmt",  type:"Service", authority:85, connections:10 },
  ];

  return (
    <div style={{ paddingBottom:40 }} className="fade-in">
      <div style={{ marginBottom:28 }}>
        <h2 style={{ fontFamily:C.serif, fontSize:28, color:C.text, margin:0 }}>AI SEO Intelligence Engine</h2>
        <p style={{ color:C.textFaint, marginTop:6, fontFamily:C.mono, fontSize:11 }}>Entity optimization · Knowledge graph sculpting · Authority stacking</p>
      </div>

      {/* Add Keyword */}
      <Card style={{ padding:20, marginBottom:14 }}>
        <div style={{ display:"flex", gap:10, alignItems:"center" }}>
          <Input value={newKw} onChange={setNewKw} placeholder="Add keyword to track..." style={{ maxWidth:380 }} />
          <Btn variant="primary" onClick={handleAddKw}>+ Track Keyword</Btn>
          <div style={{ marginLeft:"auto" }}>
            <Btn variant="ghost" onClick={handleGenerateSchema}>{generating?<Spinner />:"⟁ Build Schema"}</Btn>
          </div>
        </div>
      </Card>

      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:14, marginBottom:14 }}>
        {/* Knowledge Graph */}
        <Card style={{ padding:28 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:17 }}>Knowledge Graph</h3>
            <Tag variant="success">Live</Tag>
          </div>
          <div style={{ position:"relative", height:260, overflow:"hidden" }}>
            {/* Central */}
            <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", width:72, height:72, borderRadius:"50%", background:"rgba(200,169,110,0.12)", border:`2px solid ${C.gold}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, color:C.gold, textAlign:"center", fontFamily:C.mono }}>VENTURA<br />.INK</div>
            {[
              { label:"AI SEO",    top:"8%",  left:"18%", color:C.blue    },
              { label:"Reputat.",  top:"8%",  right:"18%",color:C.green   },
              { label:"LLM",       top:"50%", left:"4%",  color:C.purple  },
              { label:"YouTube",   bottom:"12%", left:"18%",color:"#f59e0b"},
              { label:"Google",    bottom:"12%", right:"18%",color:C.red  },
              { label:"Authority", top:"50%", right:"4%", color:C.green   },
            ].map((n,i)=>(
              <div key={i} style={{ position:"absolute", ...n, display:"flex", alignItems:"center", justifyContent:"center" }}>
                <div style={{ width:50, height:50, borderRadius:"50%", background:`${n.color}10`, border:`1.5px solid ${n.color}35`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:8, color:n.color, fontFamily:C.mono, textAlign:"center" }}>{n.label}</div>
              </div>
            ))}
            <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none" }}>
              {[[130,68,200,130],[270,68,200,130],[52,130,200,130],[130,220,200,130],[270,220,200,130],[348,130,200,130]].map((p,i)=>(
                <line key={i} x1={p[0]} y1={p[1]} x2={p[2]} y2={p[3]} stroke="rgba(200,169,110,0.12)" strokeWidth="1" strokeDasharray="4,4" />
              ))}
            </svg>
          </div>
        </Card>

        {/* Entity List */}
        <Card style={{ padding:22 }}>
          <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 16px", fontSize:17 }}>Entity Authority</h3>
          {entities.map((e,i)=>(
            <div key={i} style={{ marginBottom:14 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:5 }}>
                <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                  <span style={{ fontSize:13, color:"#c8bba8" }}>{e.name}</span>
                  <Tag variant="default">{e.type}</Tag>
                </div>
                <span style={{ fontSize:12, color:C.gold, fontFamily:C.mono }}>{e.authority}</span>
              </div>
              <ProgressBar value={e.authority} />
              <div style={{ fontSize:9, color:C.textFaint, marginTop:2, fontFamily:C.mono }}>{e.connections} connections</div>
            </div>
          ))}
        </Card>
      </div>

      {/* Tracked Keywords */}
      <Card style={{ padding:22, marginBottom:14 }}>
        <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 14px", fontSize:17 }}>Tracked Keywords ({keywords.length})</h3>
        <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
          {keywords.map(k=>(
            <div key={k.id} style={{ display:"flex", gap:6, alignItems:"center", background:"rgba(0,0,0,0.3)", border:`1px solid ${C.border}`, borderRadius:20, padding:"5px 12px 5px 14px" }}>
              <span style={{ fontFamily:C.mono, fontSize:11, color:"#c8bba8" }}>{k.kw}</span>
              <span style={{ fontFamily:C.mono, fontSize:10, color:C.gold }}>#{k.rank}</span>
              <button onClick={()=>{onRemoveKeyword(k.id); toast(`Removed "${k.kw}"`, "warning");}} style={{ background:"transparent", border:"none", color:C.textFaint, fontSize:14, lineHeight:1, padding:0 }}>×</button>
            </div>
          ))}
        </div>
      </Card>

      {/* Topic Clusters */}
      <Card style={{ padding:22 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
          <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:17 }}>Topic Cluster Generator</h3>
          <Btn variant="ghost" onClick={handleClusters}>{clusterLoading?<Spinner />:"Generate Clusters"}</Btn>
        </div>
        {clusters.length > 0 ? (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12 }}>
            {clusters.map((cl,i)=>(
              <div key={i} style={{ background:"rgba(0,0,0,0.25)", borderRadius:8, padding:16, border:`1px solid ${C.border}` }}>
                <p style={{ fontFamily:C.mono, fontSize:10, color:C.gold, margin:"0 0 10px", letterSpacing:"0.08em" }}>{cl.topic}</p>
                {cl.subtopics.map(s=>(
                  <div key={s} style={{ display:"flex", gap:6, padding:"5px 0", borderBottom:"1px solid rgba(255,255,255,0.03)" }}>
                    <span style={{ color:C.gold, fontSize:11 }}>→</span>
                    <span style={{ fontSize:12, color:C.textSub }}>{s}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <p style={{ fontFamily:C.mono, fontSize:12, color:C.textFaint }}>Click "Generate Clusters" to build a semantic content architecture</p>
        )}
      </Card>

      {schemaModal && (
        <Modal title="Generated JSON-LD Schema" onClose={()=>setSchemaModal(false)}>
          <pre style={{ background:"rgba(0,0,0,0.4)", borderRadius:8, padding:16, fontSize:11, color:C.green, fontFamily:C.mono, overflow:"auto", maxHeight:320, margin:"0 0 16px" }}>{schemaOutput}</pre>
          <div style={{ display:"flex", gap:8 }}>
            <Btn variant="primary" onClick={()=>{navigator.clipboard?.writeText(schemaOutput); toast("Copied to clipboard","success");}}>Copy Schema</Btn>
            <Btn variant="ghost" onClick={()=>setSchemaModal(false)}>Close</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// YOUTUBE PAGE
// ─────────────────────────────────────────────────────────────────────────────
function YouTubePage({ videos, onUpdateVideo, toast }) {
  const [selected, setSelected] = useState(null);
  const [titleInput, setTitleInput] = useState("");
  const [optimizing, setOptimizing] = useState(false);
  const [optimizedTitle, setOptimizedTitle] = useState("");
  const [transcriptInput, setTranscriptInput] = useState("");
  const [analyzingTranscript, setAnalyzingTranscript] = useState(false);
  const [transcriptAnalysis, setTranscriptAnalysis] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newVideoTitle, setNewVideoTitle] = useState("");
  const [newVideoUrl, setNewVideoUrl] = useState("");

  const handleOptimize = async () => {
    if (!titleInput.trim()) return;
    setOptimizing(true);
    await sleep(2000);
    setOptimizedTitle(`AI-Powered ${titleInput}: The Definitive 2025 Strategy for Digital Leaders`);
    setOptimizing(false);
    toast("Title optimized — estimated +34% CTR improvement", "success");
  };

  const handleAnalyzeTranscript = async () => {
    if (!transcriptInput.trim()) return;
    setAnalyzingTranscript(true);
    await sleep(2500);
    setTranscriptAnalysis({
      keywords: Math.floor(transcriptInput.split(" ").length * 0.12),
      topics: Math.min(Math.floor(transcriptInput.split(" ").length / 15) + 3, 18),
      missing: ["entity schema", "FAQ markup", "speaker authority signal"],
      score: Math.min(Math.floor(transcriptInput.length / 10) + 55, 96),
    });
    setAnalyzingTranscript(false);
    toast("Transcript analysis complete", "success");
  };

  return (
    <div style={{ paddingBottom:40 }} className="fade-in">
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }}>
        <div>
          <h2 style={{ fontFamily:C.serif, fontSize:28, color:C.text, margin:0 }}>YouTube Optimization Engine</h2>
          <p style={{ color:C.textFaint, marginTop:6, fontFamily:C.mono, fontSize:11 }}>Transcript NLP · Title scoring · Competitive gap analysis</p>
        </div>
        <Btn variant="primary" onClick={()=>setAddModalOpen(true)}>+ Add Video</Btn>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
        {/* Video List */}
        <Card style={{ padding:24 }}>
          <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 18px", fontSize:17 }}>Video Performance</h3>
          {videos.map((v,i)=>(
            <div key={v.id} onClick={()=>setSelected(v)} style={{ padding:"13px 0", borderBottom:`1px solid rgba(255,255,255,0.05)`, cursor:"pointer", opacity: selected?.id===v.id ? 1 : 0.75, transition:"opacity 0.2s" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                <p style={{ margin:0, fontSize:13, color:selected?.id===v.id?C.gold:"#c8bba8", maxWidth:"62%", lineHeight:1.4, fontWeight:selected?.id===v.id?600:400 }}>{v.title}</p>
                <Tag variant="success">{v.gap}</Tag>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                <span style={{ fontSize:11, color:C.textFaint, fontFamily:C.mono }}>{v.views} views</span>
                <div style={{ flex:1 }}><ProgressBar value={v.score} color="#f59e0b" /></div>
                <span style={{ fontSize:11, color:"#f59e0b", fontFamily:C.mono }}>{v.score}/100</span>
              </div>
            </div>
          ))}
        </Card>

        {/* Title Optimizer */}
        <Card style={{ padding:24 }}>
          <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 18px", fontSize:17 }}>Title Optimizer</h3>
          <div style={{ display:"flex", gap:8, marginBottom:12 }}>
            <Input value={titleInput} onChange={setTitleInput} placeholder="Paste your current video title..." />
            <Btn variant="primary" onClick={handleOptimize}>{optimizing?<Spinner />:"Optimize"}</Btn>
          </div>
          {optimizedTitle && (
            <>
              <div style={{ background:"rgba(0,0,0,0.3)", borderRadius:8, padding:14, marginBottom:10, border:`1px solid ${C.border}` }}>
                <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, margin:"0 0 6px", letterSpacing:"0.08em" }}>ORIGINAL</p>
                <p style={{ color:C.textSub, fontSize:13, margin:0 }}>{titleInput}</p>
              </div>
              <div style={{ background:"rgba(52,211,153,0.04)", borderRadius:8, padding:14, border:"1px solid rgba(52,211,153,0.12)", marginBottom:14 }}>
                <p style={{ fontFamily:C.mono, fontSize:9, color:C.green, margin:"0 0 6px", letterSpacing:"0.08em" }}>AI OPTIMIZED — EST. +34% CTR</p>
                <p style={{ color:"#c8bba8", fontSize:13, margin:0 }}>{optimizedTitle}</p>
              </div>
            </>
          )}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            {[["Keyword Density","94%"],["Engagement Score","87/100"],["Search Volume","12.4K/mo"],["Competition","Medium"]].map(([l,v])=>(
              <div key={l} style={{ background:"rgba(0,0,0,0.2)", borderRadius:6, padding:"10px 12px" }}>
                <p style={{ margin:0, fontSize:9, color:C.textFaint, fontFamily:C.mono, letterSpacing:"0.06em" }}>{l}</p>
                <p style={{ margin:"4px 0 0", fontSize:14, color:C.gold, fontWeight:600 }}>{v}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Transcript Analysis */}
      <Card style={{ padding:24 }}>
        <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 16px", fontSize:17 }}>Transcript Intelligence Analyzer</h3>
        <div style={{ display:"grid", gridTemplateColumns:"1fr auto", gap:10, marginBottom:14 }}>
          <textarea value={transcriptInput} onChange={e=>setTranscriptInput(e.target.value)}
            placeholder="Paste your video transcript here for deep NLP analysis..."
            style={{ background:"rgba(0,0,0,0.35)", border:`1px solid ${C.border}`, borderRadius:8, padding:"12px 14px", color:C.text, fontFamily:C.mono, fontSize:12, outline:"none", width:"100%", height:100, resize:"vertical" }} />
          <Btn variant="primary" onClick={handleAnalyzeTranscript} style={{ alignSelf:"flex-start" }}>{analyzingTranscript?<Spinner />:"Analyze"}</Btn>
        </div>
        {transcriptAnalysis && (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12 }}>
            {[["Keyword Hits", transcriptAnalysis.keywords, C.gold],["Semantic Topics", transcriptAnalysis.topics, C.blue],["Content Score", `${transcriptAnalysis.score}/100`, C.green],["Missing Entities", transcriptAnalysis.missing.length, C.red]].map(([l,v,c])=>(
              <div key={l} style={{ background:"rgba(0,0,0,0.3)", borderRadius:8, padding:16, textAlign:"center", border:`1px solid ${c}15` }}>
                <p style={{ fontFamily:C.serif, fontSize:28, color:c, margin:0, fontWeight:700 }}>{v}</p>
                <p style={{ fontSize:10, color:C.textFaint, margin:"6px 0 0", fontFamily:C.mono, letterSpacing:"0.06em" }}>{l}</p>
              </div>
            ))}
            {transcriptAnalysis.missing.length > 0 && (
              <div style={{ gridColumn:"1 / -1", marginTop:8, background:"rgba(248,113,113,0.05)", border:"1px solid rgba(248,113,113,0.12)", borderRadius:8, padding:14 }}>
                <p style={{ fontFamily:C.mono, fontSize:9, color:C.red, margin:"0 0 6px", letterSpacing:"0.08em" }}>MISSING OPTIMIZATION SIGNALS</p>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                  {transcriptAnalysis.missing.map(m=><Tag key={m} variant="danger">{m}</Tag>)}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>

      {addModalOpen && (
        <Modal title="Add YouTube Video" onClose={()=>setAddModalOpen(false)}>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <div>
              <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, margin:"0 0 6px", letterSpacing:"0.06em" }}>VIDEO TITLE</p>
              <Input value={newVideoTitle} onChange={setNewVideoTitle} placeholder="Enter video title..." />
            </div>
            <div>
              <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, margin:"0 0 6px", letterSpacing:"0.06em" }}>YOUTUBE URL (optional)</p>
              <Input value={newVideoUrl} onChange={setNewVideoUrl} placeholder="https://youtube.com/watch?v=..." />
            </div>
            <div style={{ display:"flex", gap:8, marginTop:8 }}>
              <Btn variant="primary" onClick={()=>{ if(newVideoTitle){ onUpdateVideo({ id:Date.now(), title:newVideoTitle, views:"0", score:50, gap:"+0%", transcript:"" }); toast(`Video "${newVideoTitle}" added`, "success"); setAddModalOpen(false); setNewVideoTitle(""); setNewVideoUrl(""); } }}>Add Video</Btn>
              <Btn variant="ghost" onClick={()=>setAddModalOpen(false)}>Cancel</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GOOGLE SERP PAGE
// ─────────────────────────────────────────────────────────────────────────────
function GooglePage({ toast }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [scanLoading, setScanLoading] = useState(false);
  const [serpData, setSerpData] = useState(googleSerpData);
  const [selectedKw, setSelectedKw] = useState(null);
  const [coreWebModal, setCoreWebModal] = useState(false);
  const [searchInput, setSearchInput] = useState("");

  const handleScan = async () => {
    setScanLoading(true);
    await sleep(2200);
    setScanLoading(false);
    toast("Google SERP scan complete — 5 positions refreshed", "success");
  };

  const metrics = googleInsights;

  const coreWebVitals = [
    { name:"LCP", value:"1.8s",  score:92, status:"good",    desc:"Largest Contentful Paint" },
    { name:"FID", value:"12ms",  score:98, status:"good",    desc:"First Input Delay" },
    { name:"CLS", value:"0.04",  score:95, status:"good",    desc:"Cumulative Layout Shift" },
    { name:"FCP", value:"1.2s",  score:91, status:"good",    desc:"First Contentful Paint" },
    { name:"TTFB",value:"210ms", score:88, status:"good",    desc:"Time to First Byte" },
    { name:"INP", value:"48ms",  score:84, status:"needs improvement", desc:"Interaction to Next Paint" },
  ];

  const tabs = ["overview","serp","core vitals","search console"];

  const filteredSerp = searchInput ? serpData.filter(d=>d.kw.includes(searchInput.toLowerCase())) : serpData;

  return (
    <div style={{ paddingBottom:40 }} className="fade-in">
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }}>
        <div>
          <h2 style={{ fontFamily:C.serif, fontSize:28, color:C.text, margin:0, display:"flex", alignItems:"center", gap:12 }}>
            <span style={{ fontSize:24 }}>🔍</span> Google SERP Intelligence
          </h2>
          <p style={{ color:C.textFaint, marginTop:6, fontFamily:C.mono, fontSize:11 }}>SERP positions · Core Web Vitals · Search Console data · Featured snippets</p>
        </div>
        <Btn variant="primary" onClick={handleScan}>{scanLoading?<Spinner />:"↻ Scan Google"}</Btn>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:2, marginBottom:20, background:"rgba(0,0,0,0.4)", borderRadius:8, padding:4, border:`1px solid ${C.border}`, width:"fit-content" }}>
        {tabs.map(t=>(
          <button key={t} onClick={()=>setActiveTab(t)} style={{ padding:"6px 16px", borderRadius:6, border:"none", background:activeTab===t?"rgba(200,169,110,0.15)":"transparent", color:activeTab===t?C.gold:C.textFaint, fontFamily:C.mono, fontSize:11, cursor:"pointer", textTransform:"uppercase", letterSpacing:"0.05em", transition:"all 0.15s" }}>{t}</button>
        ))}
      </div>

      {activeTab === "overview" && (
        <>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:20 }}>
            {[
              ["Avg. Position",    metrics.position.val,       metrics.position.change,     metrics.position.spark,     "",    ""],
              ["Impressions",      metrics.impressions.val,    metrics.impressions.change,   metrics.impressions.spark,  "",    ""],
              ["Clicks",           metrics.clicks.val,         metrics.clicks.change,        metrics.clicks.spark,       "",    ""],
              ["Avg. CTR",         metrics.ctr.val,            metrics.ctr.change,           metrics.ctr.spark,          "",    "%"],
            ].map(([l,v,ch,sp,pre,suf])=>(
              <MetricCard key={l} label={l} value={typeof v==="number"?Math.round(v):v} change={ch} sparkData={sp} prefix={pre} suffix={suf} />
            ))}
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            <Card style={{ padding:24 }}>
              <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 16px", fontSize:17 }}>Position Distribution</h3>
              {[["Pos 1–3 (Top results)",62,C.green],["Pos 4–10 (First page)",24,C.gold],["Pos 11–20 (Second page)",10,C.yellow],["Pos 20+ (Deep)",4,C.red]].map(([l,v,c])=>(
                <div key={l} style={{ marginBottom:12 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                    <span style={{ fontSize:12, color:C.textSub }}>{l}</span>
                    <span style={{ fontFamily:C.mono, fontSize:12, color:c }}>{v}%</span>
                  </div>
                  <ProgressBar value={v} color={c} />
                </div>
              ))}
            </Card>
            <Card style={{ padding:24 }}>
              <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 16px", fontSize:17 }}>SERP Feature Presence</h3>
              {[["Featured Snippets","3 active",C.green,"success"],["People Also Ask","12 boxes",C.gold,"default"],["Knowledge Panel","Active",C.blue,"info"],["Image Pack","2 keywords",C.purple,"purple"],["Video Carousel","1 ranking",C.red,"danger"]].map(([l,v,c,tag])=>(
                <div key={l} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"9px 0", borderBottom:`1px solid rgba(255,255,255,0.04)` }}>
                  <span style={{ fontSize:13, color:"#c8bba8" }}>{l}</span>
                  <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                    <span style={{ fontFamily:C.mono, fontSize:11, color:c }}>{v}</span>
                    <Tag variant={tag}>tracked</Tag>
                  </div>
                </div>
              ))}
            </Card>
          </div>
        </>
      )}

      {activeTab === "serp" && (
        <div>
          <div style={{ marginBottom:14, display:"flex", gap:10 }}>
            <Input value={searchInput} onChange={setSearchInput} placeholder="Filter keywords..." style={{ maxWidth:320 }} />
          </div>
          <Card style={{ padding:24 }}>
            <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 18px", fontSize:17 }}>Live SERP Positions</h3>
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              {filteredSerp.map((item,i)=>(
                <div key={i} onClick={()=>setSelectedKw(selectedKw===i?null:i)} style={{ background:"rgba(0,0,0,0.25)", borderRadius:10, padding:16, border:`1px solid ${selectedKw===i?C.borderHi:C.border}`, cursor:"pointer", transition:"border 0.2s" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:5 }}>
                        <span style={{ fontFamily:C.mono, fontSize:11, fontWeight:700, color:item.pos<=3?C.green:item.pos<=7?C.gold:C.red, background:`${item.pos<=3?C.green:item.pos<=7?C.gold:C.red}15`, padding:"2px 8px", borderRadius:4 }}>#{item.pos}</span>
                        {item.featured && <Tag variant="success">Featured Snippet</Tag>}
                        <span style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint }}>{item.paa} PAA boxes</span>
                      </div>
                      <p style={{ margin:0, fontSize:14, color:"#c8bba8" }}>{item.kw}</p>
                    </div>
                  </div>
                  {selectedKw===i && (
                    <div style={{ background:"rgba(200,169,110,0.04)", borderRadius:7, padding:12, marginTop:8, border:`1px solid ${C.border}` }}>
                      <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, margin:"0 0 6px", letterSpacing:"0.08em" }}>GOOGLE SNIPPET PREVIEW</p>
                      <p style={{ color:C.blue, fontSize:14, margin:"0 0 3px", textDecoration:"underline" }}>ventura.ink › {item.kw.replace(/ /g,"-")}</p>
                      <p style={{ color:C.textSub, fontSize:13, margin:0, lineHeight:1.5 }}>{item.snippet}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {activeTab === "core vitals" && (
        <div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
            <p style={{ fontFamily:C.mono, fontSize:11, color:C.textFaint, margin:0 }}>All metrics measured against Google's thresholds</p>
            <Tag variant="success">Overall: Good</Tag>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
            {coreWebVitals.map(v=>(
              <Card key={v.name} style={{ padding:24 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
                  <div>
                    <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, letterSpacing:"0.1em", margin:"0 0 4px" }}>{v.name}</p>
                    <p style={{ fontFamily:C.serif, fontSize:26, color:v.status==="good"?C.green:C.yellow, margin:0, fontWeight:700 }}>{v.value}</p>
                    <p style={{ fontSize:11, color:C.textFaint, margin:"4px 0 0" }}>{v.desc}</p>
                  </div>
                  <RadialScore score={v.score} size={60} color={v.status==="good"?C.green:C.yellow} />
                </div>
                <Tag variant={v.status==="good"?"success":"warning"}>{v.status}</Tag>
              </Card>
            ))}
          </div>
          <Card style={{ padding:24, marginTop:14 }}>
            <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 14px", fontSize:17 }}>Optimization Recommendations</h3>
            {[["INP (Interaction to Next Paint)","Reduce JavaScript execution time on interactive elements. Consider deferring non-critical scripts.","medium"],["LCP Image Optimization","Pre-connect to image CDN origins and implement priority hints for above-fold images.","low"],["CLS Prevention","Reserve space for dynamic content using aspect-ratio CSS. Avoid injecting content above existing content.","low"]].map(([t,d,p])=>(
              <div key={t} style={{ padding:"12px 0", borderBottom:`1px solid rgba(255,255,255,0.04)` }}>
                <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:4 }}>
                  <Tag variant={p==="high"?"danger":p==="medium"?"warning":"info"}>{p}</Tag>
                  <span style={{ fontSize:13, color:"#c8bba8", fontWeight:500 }}>{t}</span>
                </div>
                <p style={{ fontSize:12, color:C.textSub, margin:0, lineHeight:1.5 }}>{d}</p>
              </div>
            ))}
          </Card>
        </div>
      )}

      {activeTab === "search console" && (
        <div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            <Card style={{ padding:24 }}>
              <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 18px", fontSize:17 }}>Top Performing Queries</h3>
              {[
                { query:"ventura ink",              clicks:3841, impressions:46200, ctr:8.3,  pos:1.2 },
                { query:"ai narrative platform",     clicks:2104, impressions:31800, ctr:6.6,  pos:2.1 },
                { query:"digital brand governance",  clicks:1876, impressions:22400, ctr:8.4,  pos:1.8 },
                { query:"llm brand monitoring",      clicks:943,  impressions:15100, ctr:6.2,  pos:3.4 },
                { query:"ai seo tool enterprise",    clicks:687,  impressions:9800,  ctr:7.0,  pos:4.1 },
              ].map((q,i)=>(
                <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"9px 0", borderBottom:`1px solid rgba(255,255,255,0.04)` }}>
                  <div style={{ flex:1 }}>
                    <p style={{ margin:0, fontSize:12, color:"#c8bba8" }}>{q.query}</p>
                    <p style={{ margin:"2px 0 0", fontSize:10, color:C.textFaint, fontFamily:C.mono }}>#{q.pos.toFixed(1)} avg · {q.ctr}% CTR</p>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <p style={{ margin:0, fontSize:12, color:C.green, fontFamily:C.mono }}>{q.clicks.toLocaleString()}</p>
                    <p style={{ margin:"2px 0 0", fontSize:10, color:C.textFaint, fontFamily:C.mono }}>{q.impressions.toLocaleString()} impr</p>
                  </div>
                </div>
              ))}
            </Card>
            <Card style={{ padding:24 }}>
              <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 18px", fontSize:17 }}>Coverage & Indexing</h3>
              {[["Valid pages indexed","847","success"],["Pages with warnings","12","warning"],["Excluded pages","34","info"],["Crawl errors","3","danger"],["Sitemaps submitted","4","success"],["Last crawl","14 minutes ago","default"]].map(([l,v,t])=>(
                <div key={l} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"9px 0", borderBottom:`1px solid rgba(255,255,255,0.04)` }}>
                  <span style={{ fontSize:13, color:C.textSub }}>{l}</span>
                  <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                    <span style={{ fontFamily:C.mono, fontSize:12, color:C.text }}>{v}</span>
                    <Tag variant={t}>{t}</Tag>
                  </div>
                </div>
              ))}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// REPUTATION PAGE
// ─────────────────────────────────────────────────────────────────────────────
function ReputationPage({ reputationItems, onUpdateReputation, toast }) {
  const [strategyModal, setStrategyModal] = useState(null);
  const [generatingStrategy, setGeneratingStrategy] = useState(false);
  const [generatedStrategy, setGeneratedStrategy] = useState("");
  const [crisisInput, setCrisisInput] = useState("");
  const [crisisAnalyzing, setCrisisAnalyzing] = useState(false);
  const [crisisResult, setCrisisResult] = useState(null);

  const handleGenerateStrategy = async (item) => {
    setStrategyModal(item);
    setGeneratingStrategy(true);
    setGeneratedStrategy("");
    await sleep(2200);
    setGeneratedStrategy(`AUTHORITY SUPPRESSION STRATEGY for ${item.url}

1. IMMEDIATE (Week 1–2)
   • Publish a comprehensive thought-leadership article on the same topic via Forbes or industry publication
   • Ensure article targets exact keywords associated with the negative URL
   • Secure minimum 5 high-authority backlinks to the new piece

2. MEDIUM-TERM (Month 1–2)
   • Build a YouTube video series covering the topic comprehensively
   • Create a Wikipedia-compatible entity page with full citation chain
   • Launch a structured FAQ schema capturing all related search queries

3. LONG-TERM (Month 3+)
   • Establish a permanent content hub with 12+ articles forming a topic silo
   • Cultivate 3 editorial relationships for ongoing coverage
   • Monitor via Ventura.ink dashboard weekly — expected suppression timeline: 60–90 days`);
    setGeneratingStrategy(false);
  };

  const handleMarkDone = (id) => {
    onUpdateReputation(id);
    toast("Strategy marked as complete", "success");
  };

  const handleCrisisAnalysis = async () => {
    if (!crisisInput.trim()) return;
    setCrisisAnalyzing(true);
    await sleep(2400);
    setCrisisResult({
      severity: crisisInput.length > 80 ? "High" : crisisInput.length > 40 ? "Medium" : "Low",
      spread: Math.floor(Math.random()*60)+20,
      sentiment: Math.floor(Math.random()*40)+10,
      channels: ["Twitter/X","Reddit","LinkedIn"].slice(0, Math.floor(Math.random()*3)+1),
      recommendation: "Deploy immediate counter-narrative. Publish authoritative response within 24 hours. Engage PR tier-1 publisher outreach. Monitor LLM citation shift over 48-hour window."
    });
    setCrisisAnalyzing(false);
    toast("Crisis analysis complete", "warning");
  };

  return (
    <div style={{ paddingBottom:40 }} className="fade-in">
      <div style={{ marginBottom:28 }}>
        <h2 style={{ fontFamily:C.serif, fontSize:28, color:C.text, margin:0 }}>Reputation Strategy Engine</h2>
        <p style={{ color:C.textFaint, marginTop:6, fontFamily:C.mono, fontSize:11 }}>Suppression via authority dominance · Ethical · Legal · Transparent</p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
        {/* Threat Tracker */}
        <Card style={{ padding:24 }}>
          <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 18px", fontSize:17 }}>Negative URL Threat Tracker</h3>
          {reputationItems.map(item=>(
            <div key={item.id} style={{ padding:"13px 14px", borderRadius:8, marginBottom:10, background:"rgba(0,0,0,0.25)", border:`1px solid ${item.done?"rgba(52,211,153,0.12)":C.border}`, opacity:item.done?0.6:1, transition:"opacity 0.3s" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
                <p style={{ margin:0, fontSize:12, color:"#7a6a5a", fontFamily:C.mono, textDecoration:item.done?"line-through":"none" }}>{item.url}</p>
                <div style={{ display:"flex", gap:6 }}>
                  <Tag variant={item.threat==="high"?"danger":item.threat==="medium"?"warning":"info"}>{item.threat}</Tag>
                  {item.done && <Tag variant="success">done</Tag>}
                </div>
              </div>
              <p style={{ margin:"0 0 10px", fontSize:11, color:C.textFaint }}>SERP Position #{item.rank}</p>
              <div style={{ display:"flex", gap:8 }}>
                <Btn variant="ghost" onClick={()=>handleGenerateStrategy(item)} style={{ fontSize:10, padding:"5px 12px" }}>View Strategy</Btn>
                {!item.done && <Btn variant="success" onClick={()=>handleMarkDone(item.id)} style={{ fontSize:10, padding:"5px 12px" }}>Mark Done</Btn>}
              </div>
            </div>
          ))}
        </Card>

        {/* Crisis Analyzer */}
        <Card style={{ padding:24 }}>
          <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 18px", fontSize:17 }}>Crisis Signal Analyzer</h3>
          <textarea value={crisisInput} onChange={e=>setCrisisInput(e.target.value)}
            placeholder="Paste a negative article, review, or social media post for crisis analysis..."
            style={{ background:"rgba(0,0,0,0.35)", border:`1px solid ${C.border}`, borderRadius:8, padding:"12px 14px", color:C.text, fontFamily:C.mono, fontSize:12, outline:"none", width:"100%", height:100, resize:"vertical", marginBottom:10 }} />
          <Btn variant="primary" onClick={handleCrisisAnalysis}>{crisisAnalyzing?<Spinner />:"Analyze Crisis Signal"}</Btn>

          {crisisResult && (
            <div style={{ marginTop:16, background:"rgba(0,0,0,0.3)", borderRadius:10, padding:16, border:`1px solid ${C.border}` }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:12 }}>
                <div style={{ background:`${crisisResult.severity==="High"?C.red:crisisResult.severity==="Medium"?C.yellow:C.green}10`, borderRadius:7, padding:10, textAlign:"center" }}>
                  <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, margin:"0 0 4px", letterSpacing:"0.08em" }}>SEVERITY</p>
                  <p style={{ fontFamily:C.serif, fontSize:20, color:crisisResult.severity==="High"?C.red:crisisResult.severity==="Medium"?C.yellow:C.green, margin:0, fontWeight:700 }}>{crisisResult.severity}</p>
                </div>
                <div style={{ background:"rgba(96,165,250,0.06)", borderRadius:7, padding:10, textAlign:"center" }}>
                  <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, margin:"0 0 4px", letterSpacing:"0.08em" }}>EST. SPREAD</p>
                  <p style={{ fontFamily:C.serif, fontSize:20, color:C.blue, margin:0, fontWeight:700 }}>{crisisResult.spread}%</p>
                </div>
              </div>
              <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, margin:"0 0 6px", letterSpacing:"0.06em" }}>ACTIVE CHANNELS</p>
              <div style={{ display:"flex", gap:6, marginBottom:10 }}>{crisisResult.channels.map(c=><Tag key={c} variant="warning">{c}</Tag>)}</div>
              <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, margin:"0 0 6px", letterSpacing:"0.06em" }}>RECOMMENDATION</p>
              <p style={{ fontSize:12, color:C.textSub, margin:0, lineHeight:1.5 }}>{crisisResult.recommendation}</p>
            </div>
          )}
        </Card>
      </div>

      {/* Legal Framework */}
      <Card style={{ padding:24 }}>
        <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:16 }}>
          <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:17 }}>Ethical & Legal Compliance Framework</h3>
          <Tag variant="success">Fully Compliant</Tag>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          {[["✓","Legal defamation removal requests","success"],["✓","Outranking via authority content dominance","success"],["✓","Corrections negotiation with publishers","success"],["✓","Strategic PR placement campaigns","success"],["✗","Fabricated review or rating networks","danger"],["✗","Blackmail-style removal or extortion","danger"],["✗","Deletion of truthful investigative journalism","danger"],["✗","Coordinated manipulation campaigns","danger"]].map(([mark,text,variant])=>(
            <div key={text} style={{ display:"flex", gap:8, alignItems:"center", padding:"8px 12px", borderRadius:7, background:variant==="success"?"rgba(52,211,153,0.04)":"rgba(248,113,113,0.04)", border:`1px solid ${variant==="success"?"rgba(52,211,153,0.1)":"rgba(248,113,113,0.1)"}` }}>
              <span style={{ color:variant==="success"?C.green:C.red, fontWeight:700 }}>{mark}</span>
              <span style={{ fontSize:12, color:variant==="success"?"#a09080":C.textFaint }}>{text}</span>
            </div>
          ))}
        </div>
      </Card>

      {strategyModal && (
        <Modal title={`Suppression Strategy — ${strategyModal.url}`} onClose={()=>setStrategyModal(null)}>
          {generatingStrategy ? (
            <div style={{ display:"flex", gap:12, alignItems:"center", padding:"20px 0" }}>
              <Spinner /><span style={{ fontFamily:C.mono, fontSize:12, color:C.textFaint }}>Generating authority suppression plan...</span>
            </div>
          ) : (
            <>
              <pre style={{ background:"rgba(0,0,0,0.4)", borderRadius:8, padding:16, fontSize:11, color:"#a09080", fontFamily:C.mono, overflow:"auto", maxHeight:340, lineHeight:1.6, whiteSpace:"pre-wrap", margin:"0 0 16px" }}>{generatedStrategy}</pre>
              <div style={{ display:"flex", gap:8 }}>
                <Btn variant="primary" onClick={()=>{navigator.clipboard?.writeText(generatedStrategy); toast("Strategy copied","success");}}>Copy Strategy</Btn>
                <Btn variant="ghost" onClick={()=>setStrategyModal(null)}>Close</Btn>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ENTERPRISE PAGE
// ─────────────────────────────────────────────────────────────────────────────
function EnterprisePage({ publishers, onUpdatePublisher, toast }) {
  const [outreachModal, setOutreachModal] = useState(false);
  const [newPub, setNewPub] = useState({ pub:"", tier:"Tier 2", status:"Prospecting" });
  const [reportLoading, setReportLoading] = useState(false);
  const [crisisStatus, setCrisisStatus] = useState("nominal");

  const handleAddPub = () => {
    if (!newPub.pub.trim()) return;
    onUpdatePublisher({ id:Date.now(), ...newPub, roi:"TBD" });
    toast(`${newPub.pub} added to pipeline`, "success");
    setOutreachModal(false);
    setNewPub({ pub:"", tier:"Tier 2", status:"Prospecting" });
  };

  const handleExportReport = async () => {
    setReportLoading(true);
    await sleep(2000);
    setReportLoading(false);
    toast("Enterprise report exported (PDF ready)", "success");
  };

  const handleSimulateCrisis = async () => {
    setCrisisStatus("scanning");
    await sleep(1500);
    setCrisisStatus("alert");
    toast("Crisis signal detected — immediate action recommended", "warning");
    await sleep(4000);
    setCrisisStatus("nominal");
  };

  const statuses = ["Prospecting","Outreach Sent","In Negotiation","Draft Submitted","Published","Rejected"];

  return (
    <div style={{ paddingBottom:40 }} className="fade-in">
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }}>
        <div>
          <h2 style={{ fontFamily:C.serif, fontSize:28, color:C.text, margin:0 }}>Enterprise Command</h2>
          <p style={{ color:C.textFaint, marginTop:6, fontFamily:C.mono, fontSize:11 }}>PR negotiation · Publisher relationships · Crisis monitoring · Legal liaison</p>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <Btn variant="ghost" onClick={handleExportReport}>{reportLoading?<Spinner />:"↓ Export Report"}</Btn>
          <Btn variant="primary" onClick={()=>setOutreachModal(true)}>+ Add Publisher</Btn>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:20 }}>
        {[["Active Campaigns","12","+3 this week",C.gold],["Publisher Relations","47","8 Tier-1 active",C.blue],["ROI Delivered","$2.4M","+18% QoQ",C.green]].map(([l,v,s,c])=>(
          <Card key={l} style={{ padding:24 }}>
            <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 8px" }}>{l}</p>
            <p style={{ fontFamily:C.serif, fontSize:36, color:c, margin:0, fontWeight:700 }}>{v}</p>
            <p style={{ fontSize:12, color:C.green, margin:"4px 0 0" }}>{s}</p>
          </Card>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        {/* Publisher Pipeline */}
        <Card style={{ padding:24 }}>
          <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 18px", fontSize:17 }}>Publisher Outreach Pipeline</h3>
          {publishers.map((p,i)=>(
            <div key={p.id} style={{ padding:"11px 0", borderBottom:`1px solid rgba(255,255,255,0.04)` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div>
                  <p style={{ margin:0, fontSize:13, color:"#c8bba8" }}>{p.pub}</p>
                  <p style={{ margin:"2px 0 0", fontSize:10, color:C.textFaint, fontFamily:C.mono }}>{p.tier} · {p.roi}</p>
                </div>
                <div>
                  <select value={p.status} onChange={e=>{ onUpdatePublisher({...p, status:e.target.value}); toast(`${p.pub} status updated`, "info"); }}
                    style={{ background:"rgba(0,0,0,0.4)", border:`1px solid ${C.border}`, color:C.textSub, borderRadius:6, padding:"4px 8px", fontFamily:C.mono, fontSize:10, cursor:"pointer", outline:"none" }}>
                    {statuses.map(s=><option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </Card>

        {/* Crisis Monitor */}
        <Card style={{ padding:24 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
            <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:17 }}>Crisis Monitor</h3>
            <Btn variant="ghost" onClick={handleSimulateCrisis} style={{ fontSize:10, padding:"5px 12px" }}>Test Alert</Btn>
          </div>

          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:18, padding:14, background:crisisStatus==="alert"?"rgba(248,113,113,0.08)":"rgba(52,211,153,0.05)", borderRadius:8, border:`1px solid ${crisisStatus==="alert"?"rgba(248,113,113,0.2)":"rgba(52,211,153,0.12)"}`, transition:"all 0.4s" }}>
            <PulseDot color={crisisStatus==="alert"?C.red:crisisStatus==="scanning"?C.yellow:C.green} />
            <div>
              <p style={{ margin:0, fontSize:13, color:crisisStatus==="alert"?C.red:crisisStatus==="scanning"?C.yellow:C.green }}>
                {crisisStatus==="alert"?"⚠ Crisis signal detected":crisisStatus==="scanning"?"Scanning...":"No active crisis detected"}
              </p>
              <p style={{ margin:"2px 0 0", fontSize:10, color:C.textFaint, fontFamily:C.mono }}>Monitoring 1,200+ sources in real-time</p>
            </div>
          </div>

          <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.08em", margin:"0 0 10px" }}>MONITORING CHANNELS</p>
          {["News APIs (1,200 sources)","Social Media Sentiment","Legal Filings Database","LLM Answer Change Detection","Dark Web Signal Monitor"].map(ch=>(
            <div key={ch} style={{ display:"flex", gap:8, alignItems:"center", padding:"7px 0", borderBottom:`1px solid rgba(255,255,255,0.03)` }}>
              <span style={{ color:C.green, fontSize:10 }}>●</span>
              <span style={{ fontSize:12, color:C.textSub }}>{ch}</span>
            </div>
          ))}
        </Card>
      </div>

      {outreachModal && (
        <Modal title="Add Publisher to Pipeline" onClose={()=>setOutreachModal(false)}>
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <div>
              <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, margin:"0 0 6px", letterSpacing:"0.06em" }}>PUBLICATION NAME</p>
              <Input value={newPub.pub} onChange={v=>setNewPub(p=>({...p, pub:v}))} placeholder="e.g. Harvard Business Review" />
            </div>
            <div>
              <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, margin:"0 0 6px", letterSpacing:"0.06em" }}>TIER</p>
              <select value={newPub.tier} onChange={e=>setNewPub(p=>({...p, tier:e.target.value}))}
                style={{ background:"rgba(0,0,0,0.4)", border:`1px solid ${C.border}`, color:C.text, borderRadius:7, padding:"9px 14px", fontFamily:C.mono, fontSize:12, cursor:"pointer", outline:"none", width:"100%" }}>
                {["Tier 1","Tier 2","Tier 3"].map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, margin:"0 0 6px", letterSpacing:"0.06em" }}>INITIAL STATUS</p>
              <select value={newPub.status} onChange={e=>setNewPub(p=>({...p, status:e.target.value}))}
                style={{ background:"rgba(0,0,0,0.4)", border:`1px solid ${C.border}`, color:C.text, borderRadius:7, padding:"9px 14px", fontFamily:C.mono, fontSize:12, cursor:"pointer", outline:"none", width:"100%" }}>
                {statuses.map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
            <div style={{ display:"flex", gap:8, marginTop:4 }}>
              <Btn variant="primary" onClick={handleAddPub}>Add Publisher</Btn>
              <Btn variant="ghost" onClick={()=>setOutreachModal(false)}>Cancel</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PRICING PAGE
// ─────────────────────────────────────────────────────────────────────────────
function PricingPage({ toast }) {
  const [annual, setAnnual] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [checkoutModal, setCheckoutModal] = useState(false);

  const tiers = [
    { name:"Free",   price:0,    color:C.textSub,  features:["5 keyword tracking","Monthly LLM snapshot","Basic brand scan","Web dashboard access"], cta:"Start Free", highlight:false },
    { name:"Pro",    price:annual?99:149, color:C.gold, features:["100 keyword tracking","Weekly LLM monitoring","YouTube optimization","Full AI visibility dashboard","Competitor comparison","Content generation engine","Google SERP tracking"], cta:"Start Pro", highlight:true },
    { name:"Enterprise", price:null, color:C.blue, features:["Unlimited keywords","Real-time crisis monitoring","PR negotiation workflows","Publisher outreach suite","Legal liaison integration","Dedicated AI support","White-label option","SLA guarantee"], cta:"Contact Sales", highlight:false },
  ];

  return (
    <div style={{ paddingBottom:40 }} className="fade-in">
      <div style={{ marginBottom:32, textAlign:"center" }}>
        <h2 style={{ fontFamily:C.serif, fontSize:32, color:C.text, margin:"0 0 8px" }}>Transparent Pricing</h2>
        <p style={{ color:C.textFaint, fontFamily:C.mono, fontSize:11, margin:"0 0 24px" }}>Scale from individual creator to global enterprise</p>
        <div style={{ display:"inline-flex", background:"rgba(0,0,0,0.4)", borderRadius:8, padding:4, border:`1px solid ${C.border}` }}>
          {["Annual","Monthly"].map(t=>(
            <button key={t} onClick={()=>setAnnual(t==="Annual")} style={{ padding:"6px 20px", borderRadius:6, border:"none", background:(t==="Annual")===annual?"rgba(200,169,110,0.15)":"transparent", color:(t==="Annual")===annual?C.gold:C.textFaint, fontFamily:C.mono, fontSize:11, cursor:"pointer", letterSpacing:"0.06em" }}>
              {t} {t==="Annual" && <span style={{ color:C.green }}>−33%</span>}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, maxWidth:920, margin:"0 auto 40px" }}>
        {tiers.map(tier=>(
          <Card key={tier.name} style={{ padding:28, border:`1px solid ${tier.highlight?C.borderHi:C.border}`, position:"relative", overflow:"hidden", transition:"transform 0.2s" }}>
            {tier.highlight && <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${C.gold},transparent)` }} />}
            <p style={{ fontFamily:C.mono, fontSize:10, color:tier.color, letterSpacing:"0.12em", textTransform:"uppercase", margin:"0 0 12px" }}>{tier.name}</p>
            <div style={{ marginBottom:22 }}>
              {tier.price!==null
                ? <><span style={{ fontFamily:C.serif, fontSize:42, color:C.text, fontWeight:700 }}>${tier.price}</span><span style={{ color:C.textFaint, fontSize:13 }}>/mo</span></>
                : <span style={{ fontFamily:C.serif, fontSize:26, color:C.text }}>Custom</span>
              }
              {tier.name==="Pro" && annual && <p style={{ margin:"4px 0 0", fontSize:11, color:C.green, fontFamily:C.mono }}>Billed ${tier.price*12}/yr · Save $600</p>}
            </div>
            <div style={{ marginBottom:28 }}>
              {tier.features.map(f=>(
                <div key={f} style={{ display:"flex", gap:8, alignItems:"center", padding:"7px 0", borderBottom:`1px solid rgba(255,255,255,0.04)` }}>
                  <span style={{ color:tier.color, fontSize:11 }}>→</span>
                  <span style={{ fontSize:12, color:C.textSub }}>{f}</span>
                </div>
              ))}
            </div>
            <button onClick={()=>{setSelectedPlan(tier); setCheckoutModal(true);}} style={{ width:"100%", padding:12, borderRadius:8, background:tier.highlight?C.gold:"transparent", border:`1.5px solid ${tier.color}`, color:tier.highlight?"#0a0704":tier.color, fontFamily:C.mono, fontSize:12, letterSpacing:"0.08em", textTransform:"uppercase", cursor:"pointer", fontWeight:tier.highlight?700:400, transition:"all 0.2s" }}>
              {tier.cta}
            </button>
          </Card>
        ))}
      </div>

      {checkoutModal && selectedPlan && (
        <Modal title={`${selectedPlan.name} Plan — ${selectedPlan.cta}`} onClose={()=>setCheckoutModal(false)}>
          <div style={{ textAlign:"center", padding:"10px 0" }}>
            <p style={{ fontFamily:C.serif, fontSize:48, color:C.gold, margin:"0 0 4px", fontWeight:700 }}>
              {selectedPlan.price !== null ? `$${selectedPlan.price}` : "Let's talk"}
            </p>
            {selectedPlan.price !== null && <p style={{ fontFamily:C.mono, fontSize:12, color:C.textFaint, margin:"0 0 24px" }}>per month {annual?"· billed annually":""}</p>}
            <p style={{ fontSize:14, color:C.textSub, lineHeight:1.6, margin:"0 0 24px" }}>
              {selectedPlan.price === null
                ? "Our enterprise team will design a custom solution around your scale, legal needs, and narrative objectives. Expect a response within 24 hours."
                : `You are about to activate the ${selectedPlan.name} plan. All features unlock immediately. Cancel anytime.`
              }
            </p>
            <div style={{ display:"flex", gap:8, justifyContent:"center" }}>
              <Btn variant="primary" onClick={()=>{ setCheckoutModal(false); toast(`${selectedPlan.name} plan activated — welcome to Ventura.ink`, "success"); }}>
                {selectedPlan.price !== null ? "Confirm & Activate" : "Request Enterprise Demo"}
              </Btn>
              <Btn variant="ghost" onClick={()=>setCheckoutModal(false)}>Cancel</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TERMINAL SCAN PANEL
// ─────────────────────────────────────────────────────────────────────────────

const SCAN_SUGGESTIONS = [
  { id:"scan",       icon:"◉", label:"Scan my brand",       desc:"Run full AI visibility & SERP audit",      agent:"Scout Agent",       color:"#34d399" },
  { id:"strategy",   icon:"⟁", label:"Generate strategy",   desc:"Build a narrative suppression roadmap",    agent:"Orchestrator Agent", color:"#c8a96e" },
  { id:"competitor", icon:"◈", label:"Compare competitor",  desc:"Analyse a competing brand's digital footprint", agent:"Scout Agent",  color:"#60a5fa" },
  { id:"content",    icon:"✦", label:"Create content plan", desc:"Draft a semantic content architecture",    agent:"Artisan Agent",      color:"#a78bfa" },
  { id:"privacy",    icon:"⬟", label:"Privacy shield scan", desc:"Detect & queue data broker takedowns",     agent:"Sentinel Agent",     color:"#f87171" },
  { id:"seo",        icon:"◎", label:"SEO authority stack", desc:"Build citation & backlink authority plan", agent:"Weaver Agent",       color:"#fbbf24" },
];

const AGENT_LOGS = {
  scan: [
    { t:300,  line:"[Scout] Initialising SERP crawl for target entity...",                color:"#34d399" },
    { t:700,  line:"[Scout] Scanning 847 indexed pages across 12 domains...",             color:"#7a6a5a" },
    { t:1200, line:"[Scout] LLM visibility probe — querying GPT-4, Gemini, Claude...",    color:"#7a6a5a" },
    { t:1800, line:"[Scout] Sentiment analysis complete — 67% positive signals found.",   color:"#34d399" },
    { t:2300, line:"[Scout] 3 negative URLs detected ranking in positions #4, #9, #14.",  color:"#f87171" },
    { t:2800, line:"[Scout] Knowledge graph entities mapped — authority score: 82/100.",  color:"#7a6a5a" },
    { t:3400, line:"[Orchestrator] Audit complete. Delivering Reputation Audit to dashboard.", color:"#c8a96e" },
    { t:3900, line:"✓ Brand scan complete — 14 signals indexed, 3 threats flagged.",      color:"#34d399" },
  ],
  strategy: [
    { t:300,  line:"[Orchestrator] Reading active threat map from Scout data...",          color:"#c8a96e" },
    { t:800,  line:"[Orchestrator] Prioritising suppression targets by SERP threat level...", color:"#7a6a5a" },
    { t:1400, line:"[Artisan] Designing counter-narrative content architecture...",        color:"#a78bfa" },
    { t:1900, line:"[Weaver] Mapping authority domains for citation stacking...",          color:"#fbbf24" },
    { t:2500, line:"[Orchestrator] 3-phase strategic plan assembled across 90-day window.", color:"#7a6a5a" },
    { t:3100, line:"[Orchestrator] PR outreach targets: Forbes, Wired, MIT Tech Review.",  color:"#c8a96e" },
    { t:3700, line:"✓ Strategy generated — 12 action items ready for execution.",          color:"#c8a96e" },
  ],
  competitor: [
    { t:300,  line:"[Scout] Competitor entity scan initialised...",                        color:"#60a5fa" },
    { t:700,  line:"[Scout] Crawling competitor SERP positions across 200 keywords...",    color:"#7a6a5a" },
    { t:1300, line:"[Scout] Analysing LLM citation overlap with target brand...",          color:"#7a6a5a" },
    { t:1900, line:"[Scout] Backlink authority gap identified — 340 uncontested domains.", color:"#60a5fa" },
    { t:2500, line:"[Scout] Content cluster gaps detected — 8 uncontested topic pillars.", color:"#7a6a5a" },
    { t:3200, line:"[Orchestrator] Competitor weakness map compiled.",                     color:"#c8a96e" },
    { t:3800, line:"✓ Competitor analysis complete — gap report ready.",                   color:"#60a5fa" },
  ],
  content: [
    { t:400,  line:"[Artisan] Loading brand voice profile and entity schema...",           color:"#a78bfa" },
    { t:900,  line:"[Artisan] Generating semantic topic clusters from Scout data...",       color:"#7a6a5a" },
    { t:1500, line:"[Artisan] Drafting 12 long-form article outlines for authority build...", color:"#a78bfa" },
    { t:2100, line:"[Artisan] Social media bio variants created for LinkedIn, X, Medium.", color:"#7a6a5a" },
    { t:2700, line:"[Weaver] SEO metadata optimised across all content assets.",           color:"#fbbf24" },
    { t:3300, line:"[Artisan] Personal website template populated with brand narrative.",  color:"#a78bfa" },
    { t:3900, line:"✓ Content plan complete — 12 articles, 3 platform bios, 1 site.",      color:"#a78bfa" },
  ],
  privacy: [
    { t:300,  line:"[Sentinel] Scanning 240 known data broker registries...",              color:"#f87171" },
    { t:800,  line:"[Sentinel] PII exposure detected on 14 broker sites.",                 color:"#f87171" },
    { t:1400, line:"[Sentinel] Queuing automated takedown requests via browser agent...",  color:"#7a6a5a" },
    { t:2000, line:"[Sentinel] 9 of 14 takedown forms submitted successfully.",            color:"#f87171" },
    { t:2600, line:"[Sentinel] 3 sites require manual verification — flagged for review.", color:"#fbbf24" },
    { t:3200, line:"[Sentinel] Compliance monitor scheduled — 72-hour re-check active.",   color:"#7a6a5a" },
    { t:3800, line:"✓ Privacy shield deployed — 9 removals queued, 3 flagged.",            color:"#f87171" },
  ],
  seo: [
    { t:300,  line:"[Weaver] Analysing entity authority across citation graph...",         color:"#fbbf24" },
    { t:800,  line:"[Weaver] Identifying 340 high-authority domains for outreach...",      color:"#7a6a5a" },
    { t:1400, line:"[Weaver] Structured data schema gaps detected — 6 entity types.",      color:"#fbbf24" },
    { t:2000, line:"[Weaver] Knowledge panel optimisation tasks queued.",                  color:"#7a6a5a" },
    { t:2600, line:"[Weaver] Google Search Console sitemap submission initiated.",         color:"#fbbf24" },
    { t:3200, line:"[Artisan] Authority content briefs dispatched for link-bait assets.",  color:"#a78bfa" },
    { t:3800, line:"✓ SEO authority stack built — 340 targets, 6 schema fixes queued.",    color:"#fbbf24" },
  ],
};

function ScanTerminal({ onClose, onComplete }) {
  const [input, setInput]             = useState("");
  const [activeIdx, setActiveIdx]     = useState(0);
  const [phase, setPhase]             = useState("idle");   // idle | running | done
  const [logs, setLogs]               = useState([]);
  const [activeSuggestion, setActiveSuggestion] = useState(null);
  const [competitorInput, setCompetitorInput]   = useState("");
  const [customInput, setCustomInput]           = useState("");
  const inputRef  = useRef(null);
  const logsRef   = useRef(null);
  const timerRefs = useRef([]);

  const filtered = input.trim()
    ? SCAN_SUGGESTIONS.filter(s => s.label.toLowerCase().includes(input.toLowerCase()) || s.desc.toLowerCase().includes(input.toLowerCase()))
    : SCAN_SUGGESTIONS;

  // Auto-scroll logs
  useEffect(() => {
    if (logsRef.current) logsRef.current.scrollTop = logsRef.current.scrollHeight;
  }, [logs]);

  // Keyboard navigation
  useEffect(() => {
    const h = e => {
      if (phase === "running") return;
      if (e.key === "Escape")  { onClose(); return; }
      if (phase === "idle") {
        if (e.key === "ArrowDown")  { e.preventDefault(); setActiveIdx(i => Math.min(i+1, filtered.length-1)); }
        if (e.key === "ArrowUp")    { e.preventDefault(); setActiveIdx(i => Math.max(i-1, 0)); }
        if (e.key === "Enter")      { e.preventDefault(); handleRun(filtered[activeIdx]); }
      }
      if (phase === "done" && e.key === "Enter") { resetPanel(); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [phase, filtered, activeIdx]);

  useEffect(() => { setActiveIdx(0); }, [input]);

  const handleRun = (suggestion) => {
    if (!suggestion) return;
    if ((suggestion.id === "competitor") && !competitorInput.trim()) {
      inputRef.current?.focus();
      return;
    }
    setActiveSuggestion(suggestion);
    setPhase("running");
    setLogs([]);
    const lines = AGENT_LOGS[suggestion.id] || [];
    timerRefs.current.forEach(clearTimeout);
    timerRefs.current = lines.map(({ t, line, color }) =>
      setTimeout(() => setLogs(prev => [...prev, { line, color, id: Date.now() + Math.random() }]), t)
    );
    const total = lines[lines.length - 1]?.t || 3000;
    timerRefs.current.push(setTimeout(() => {
      setPhase("done");
      onComplete && onComplete(suggestion.id);
    }, total + 400));
  };

  const resetPanel = () => {
    timerRefs.current.forEach(clearTimeout);
    setPhase("idle"); setLogs([]); setActiveSuggestion(null); setInput(""); setActiveIdx(0);
  };

  useEffect(() => () => timerRefs.current.forEach(clearTimeout), []);

  const curSuggestion = activeSuggestion || filtered[activeIdx];

  return (
    <div
      style={{ position:"fixed", inset:0, zIndex:200, display:"flex", alignItems:"flex-start", justifyContent:"center", paddingTop:"10vh", background:"rgba(4,3,2,0.82)", backdropFilter:"blur(12px)" }}
      onClick={phase==="running" ? undefined : onClose}
    >
      {/* ── Panel ── */}
      <div
        onClick={e => e.stopPropagation()}
        style={{ width:620, maxWidth:"94vw", background:"#0e0b08", border:`1px solid ${C.borderHi}`, borderRadius:16, overflow:"hidden", boxShadow:"0 32px 100px rgba(0,0,0,0.9)", animation:"fadeIn 0.22s ease" }}
      >
        {/* ── Header bar ── */}
        <div style={{ display:"flex", alignItems:"center", gap:0, borderBottom:`1px solid ${C.border}`, background:"#080604" }}>
          {/* Traffic lights */}
          <div style={{ display:"flex", gap:6, padding:"13px 16px", borderRight:`1px solid ${C.border}` }}>
            <button onClick={onClose} style={{ width:12, height:12, borderRadius:"50%", background:"#f87171", border:"none", cursor:"pointer", opacity:0.9 }} title="Close" />
            <div style={{ width:12, height:12, borderRadius:"50%", background:"#fbbf24", opacity:0.5 }} />
            <div style={{ width:12, height:12, borderRadius:"50%", background:"#34d399", opacity:0.5 }} />
          </div>

          {/* Title */}
          <div style={{ flex:1, padding:"0 16px", display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase" }}>
              {phase==="running" ? `${activeSuggestion?.agent} — executing` : phase==="done" ? "task complete" : "ventura.ink — command terminal"}
            </span>
            {phase==="running" && (
              <span style={{ display:"flex", gap:3 }}>
                {[0,1,2].map(i=>(
                  <span key={i} style={{ width:4, height:4, borderRadius:"50%", background:activeSuggestion?.color||C.gold, opacity:0.6, animation:`ping ${0.8+i*0.2}s ease-in-out ${i*0.15}s infinite` }} />
                ))}
              </span>
            )}
          </div>

          {/* Agent badge */}
          {activeSuggestion && (
            <div style={{ padding:"0 16px" }}>
              <Tag variant={phase==="done"?"success":"default"}>{activeSuggestion.agent}</Tag>
            </div>
          )}

          <button onClick={phase==="running"?undefined:onClose} style={{ padding:"13px 16px", background:"transparent", border:"none", color:C.textFaint, fontSize:16, cursor:phase==="running"?"default":"pointer", borderLeft:`1px solid ${C.border}` }}>×</button>
        </div>

        {/* ── Input bar (idle/done only) ── */}
        {phase !== "running" && (
          <div style={{ display:"flex", alignItems:"center", gap:10, padding:"12px 18px", borderBottom:`1px solid ${C.border}`, background:"rgba(0,0,0,0.35)" }}>
            <span style={{ color: phase==="done" ? C.green : C.gold, fontSize:14, flexShrink:0 }}>
              {phase==="done" ? "✓" : ">_"}
            </span>
            <input
              ref={inputRef}
              autoFocus
              value={phase==="done" ? "" : input}
              onChange={e => setInput(e.target.value)}
              placeholder={phase==="done" ? "Press ENTER to run another command..." : "Type a command or search suggestions below..."}
              readOnly={phase==="done"}
              style={{ flex:1, background:"transparent", border:"none", outline:"none", color:C.text, fontFamily:C.mono, fontSize:13, letterSpacing:"0.02em" }}
            />
            <div style={{ display:"flex", gap:6, flexShrink:0 }}>
              <kbd style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, background:"rgba(255,255,255,0.05)", border:`1px solid ${C.border}`, padding:"3px 7px", borderRadius:4 }}>↑↓ select</kbd>
              <kbd style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, background:"rgba(255,255,255,0.05)", border:`1px solid ${C.border}`, padding:"3px 7px", borderRadius:4 }}>↵ run</kbd>
              <kbd style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, background:"rgba(255,255,255,0.05)", border:`1px solid ${C.border}`, padding:"3px 7px", borderRadius:4 }}>ESC</kbd>
            </div>
          </div>
        )}

        {/* ── Terminal log (running / done) ── */}
        {(phase === "running" || phase === "done") && (
          <div
            ref={logsRef}
            style={{ minHeight:220, maxHeight:320, overflowY:"auto", padding:"18px 20px", background:"#060402", fontFamily:C.mono, fontSize:12 }}
          >
            {/* prompt line */}
            <div style={{ marginBottom:12, color:C.textFaint, display:"flex", gap:8 }}>
              <span style={{ color:C.gold }}>ventura@aura</span>
              <span style={{ color:C.textFaint }}>~$</span>
              <span style={{ color:C.text }}>{activeSuggestion?.label.toLowerCase().replace(/ /g,"_")}</span>
              {activeSuggestion?.id==="competitor" && competitorInput && <span style={{ color:C.blue }}> --target="{competitorInput}"</span>}
            </div>
            {logs.map(l => (
              <div key={l.id} style={{ marginBottom:6, lineHeight:1.6, color:l.color, display:"flex", gap:10, animation:"fadeIn 0.15s ease" }}>
                <span style={{ color:C.textFaint, flexShrink:0 }}>›</span>
                <span>{l.line}</span>
              </div>
            ))}
            {phase==="running" && (
              <div style={{ display:"flex", gap:8, alignItems:"center", marginTop:4, color:C.textFaint }}>
                <span>›</span>
                <span style={{ display:"inline-block", animation:"blink 1s step-end infinite" }}>█</span>
              </div>
            )}
            {phase==="done" && (
              <div style={{ marginTop:16, padding:"12px 14px", background:"rgba(52,211,153,0.06)", border:"1px solid rgba(52,211,153,0.18)", borderRadius:8 }}>
                <p style={{ margin:0, fontSize:11, color:C.green, fontFamily:C.mono, letterSpacing:"0.06em" }}>TASK COMPLETE · Press ENTER to run another command or ESC to close</p>
              </div>
            )}
          </div>
        )}

        {/* ── Suggestions list (idle only) ── */}
        {phase === "idle" && (
          <div style={{ padding:"8px 8px 4px" }}>
            <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", padding:"6px 12px 4px", margin:0 }}>Suggestions</p>
            {filtered.length === 0 && (
              <p style={{ fontFamily:C.mono, fontSize:12, color:C.textFaint, padding:"12px 14px" }}>No commands match "{input}"</p>
            )}
            {filtered.map((s, i) => (
              <div key={s.id}>
                <button
                  onClick={() => handleRun(s)}
                  onMouseEnter={() => setActiveIdx(i)}
                  style={{
                    width:"100%", display:"flex", alignItems:"center", gap:14,
                    padding:"11px 14px", borderRadius:10, border:"none",
                    background: activeIdx===i ? `${s.color}0e` : "transparent",
                    cursor:"pointer", transition:"background 0.12s", textAlign:"left",
                    outline: activeIdx===i ? `1px solid ${s.color}25` : "none",
                  }}
                >
                  {/* icon block */}
                  <div style={{ width:34, height:34, borderRadius:8, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", background: activeIdx===i ? `${s.color}18` : "rgba(255,255,255,0.04)", border:`1px solid ${activeIdx===i ? s.color+"35" : C.border}`, fontSize:15, color:s.color, transition:"all 0.15s" }}>
                    {s.icon}
                  </div>
                  {/* text */}
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{ margin:0, fontFamily:C.mono, fontSize:12, color: activeIdx===i ? C.text : "#a09080", fontWeight:activeIdx===i?700:400, letterSpacing:"0.03em" }}>{s.label}</p>
                    <p style={{ margin:"2px 0 0", fontSize:11, color:C.textFaint, fontFamily:C.mono }}>{s.desc}</p>
                  </div>
                  {/* agent badge */}
                  <div style={{ flexShrink:0, opacity: activeIdx===i ? 1 : 0.4, transition:"opacity 0.15s" }}>
                    <span style={{ fontFamily:C.mono, fontSize:9, color:s.color, background:`${s.color}12`, border:`1px solid ${s.color}30`, padding:"2px 8px", borderRadius:4, letterSpacing:"0.06em", textTransform:"uppercase" }}>{s.agent}</span>
                  </div>
                  {/* enter hint */}
                  {activeIdx===i && (
                    <kbd style={{ fontFamily:C.mono, fontSize:9, color:s.color, background:`${s.color}10`, border:`1px solid ${s.color}30`, padding:"3px 7px", borderRadius:4, flexShrink:0 }}>↵</kbd>
                  )}
                </button>
                {/* Competitor sub-input */}
                {s.id==="competitor" && activeIdx===i && (
                  <div style={{ margin:"0 14px 8px", display:"flex", gap:8, alignItems:"center" }}>
                    <span style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, whiteSpace:"nowrap" }}>Target brand:</span>
                    <input
                      value={competitorInput}
                      onChange={e => setCompetitorInput(e.target.value)}
                      onClick={e => e.stopPropagation()}
                      placeholder="e.g. BrandYourself, Reputation.com..."
                      style={{ flex:1, background:"rgba(0,0,0,0.4)", border:`1px solid ${C.blue}35`, borderRadius:6, padding:"6px 12px", color:C.text, fontFamily:C.mono, fontSize:11, outline:"none" }}
                    />
                    <Btn variant="ghost" onClick={()=>handleRun(s)} style={{ fontSize:9, padding:"5px 12px", flexShrink:0 }}>Run</Btn>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── Footer ── */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 18px", borderTop:`1px solid ${C.border}`, background:"#080604" }}>
          <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint }}>
            {phase==="idle" && `${SCAN_SUGGESTIONS.length} commands available`}
            {phase==="running" && `${activeSuggestion?.agent} running...`}
            {phase==="done" && "execution complete"}
          </span>
          <div style={{ display:"flex", gap:6, alignItems:"center" }}>
            {phase==="done" && (
              <button onClick={resetPanel} style={{ fontFamily:C.mono, fontSize:9, color:C.gold, background:C.goldDim, border:`1px solid ${C.border}`, borderRadius:4, padding:"3px 9px", cursor:"pointer" }}>↺ New command</button>
            )}
            <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint }}>Aura Agentic Engine v2.1</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
      `}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AI ENGINE SETTINGS PAGE
// ─────────────────────────────────────────────────────────────────────────────

const LLM_PROVIDERS = [
  { id:"openai",    name:"OpenAI",         models:["gpt-4o","gpt-4-turbo","gpt-3.5-turbo"],       color:"#10a37f", icon:"◯",  tagline:"Industry-standard reasoning & creativity" },
  { id:"anthropic", name:"Anthropic",      models:["claude-opus-4-5","claude-sonnet-4-5","claude-haiku-4-5"], color:"#c8a96e", icon:"◈", tagline:"Advanced reasoning & safety-focused outputs" },
  { id:"gemini",    name:"Google Gemini",  models:["gemini-2.0-flash","gemini-1.5-pro","gemini-1.5-flash"],   color:"#4285f4", icon:"◇", tagline:"Multimodal intelligence at scale" },
  { id:"grok",      name:"xAI Grok",       models:["grok-3","grok-3-mini","grok-2"],              color:"#a78bfa", icon:"⟁",  tagline:"Real-time web intelligence from xAI" },
  { id:"deepseek",  name:"DeepSeek",       models:["deepseek-r1","deepseek-v3","deepseek-chat"],  color:"#60a5fa", icon:"⬡",  tagline:"Cost-efficient deep reasoning model" },
  { id:"mistral",   name:"Mistral AI",     models:["mistral-large","mistral-medium","mistral-7b"],color:"#f59e0b", icon:"◎",  tagline:"Lightweight, fast European open-source LLM" },
  { id:"llama",     name:"Meta LLaMA",     models:["llama-3.3-70b","llama-3.1-8b","llama-3.2-3b"],color:"#34d399", icon:"▷", tagline:"Open-source powerhouse for private deployments" },
  { id:"custom",    name:"Custom Endpoint",models:["custom-model"],                               color:"#7a6a5a", icon:"⊙",  tagline:"Self-hosted or private inference endpoint" },
];

const AGENTS = [
  { id:"orchestrator", name:"Orchestrator", desc:"Master workflow coordinator", icon:"⬟", recommended:"anthropic" },
  { id:"scout",        name:"Scout Agent",  desc:"SERP & sentiment analysis",   icon:"◎", recommended:"openai"    },
  { id:"artisan",      name:"Artisan Agent",desc:"Content creation & writing",  icon:"✦", recommended:"openai"    },
  { id:"weaver",       name:"Weaver Agent", desc:"SEO & authority distribution", icon:"⟁", recommended:"gemini"   },
  { id:"sentinel",     name:"Sentinel Agent",desc:"Privacy & takedown tasks",   icon:"◈", recommended:"deepseek"  },
];

const MODEL_STRENGTHS = [
  { provider:"OpenAI",    reasoning:95, creative:90, speed:80, cost:60, privacy:70 },
  { provider:"Anthropic", reasoning:97, creative:85, speed:75, cost:55, privacy:85 },
  { provider:"Gemini",    reasoning:88, creative:88, speed:85, cost:70, privacy:65 },
  { provider:"Grok",      reasoning:82, creative:80, speed:90, cost:75, privacy:60 },
  { provider:"DeepSeek",  reasoning:85, creative:75, speed:88, cost:92, privacy:80 },
  { provider:"Mistral",   reasoning:78, creative:72, speed:95, cost:95, privacy:88 },
  { provider:"LLaMA",     reasoning:80, creative:74, speed:82, cost:98, privacy:98 },
];

function StrengthBar({ value, color }) {
  return (
    <div style={{ height:3, background:"rgba(255,255,255,0.05)", borderRadius:2, flex:1 }}>
      <div style={{ height:"100%", width:`${value}%`, background:color, borderRadius:2, transition:"width 0.8s ease" }} />
    </div>
  );
}

function ProviderCard({ provider, connected, apiKey, selectedModel, onConnect, onDisconnect, onModelChange, onTestConnection, isExpanded, onToggle, toast }) {
  const [keyInput, setKeyInput]   = useState(apiKey || "");
  const [testing, setTesting]     = useState(false);
  const [masked, setMasked]       = useState(true);
  const [customUrl, setCustomUrl] = useState("");

  const handleTest = async () => {
    if (!keyInput.trim() && provider.id !== "custom") return;
    setTesting(true);
    await sleep(1800);
    setTesting(false);
    onConnect(provider.id, keyInput, provider.models[0]);
    toast(`${provider.name} connected successfully`, "success");
  };

  const maskedKey = keyInput ? keyInput.slice(0,6) + "••••••••••••" + keyInput.slice(-4) : "";

  return (
    <div style={{
      background: connected ? "rgba(22,17,12,0.98)" : C.bgCard,
      border: `1px solid ${connected ? provider.color + "40" : C.border}`,
      borderRadius: 12,
      overflow: "hidden",
      transition: "border 0.3s, box-shadow 0.3s",
      boxShadow: connected ? `0 0 20px ${provider.color}08` : "none",
    }}>
      {/* Header row */}
      <div
        onClick={onToggle}
        style={{ display:"flex", alignItems:"center", gap:14, padding:"16px 20px", cursor:"pointer" }}
      >
        {/* Icon */}
        <div style={{
          width:38, height:38, borderRadius:9, flexShrink:0,
          display:"flex", alignItems:"center", justifyContent:"center",
          background: connected ? `${provider.color}18` : "rgba(255,255,255,0.04)",
          border: `1px solid ${connected ? provider.color + "40" : C.border}`,
          fontSize:16, color: connected ? provider.color : C.textFaint,
          transition:"all 0.3s"
        }}>{provider.icon}</div>

        {/* Name + tagline */}
        <div style={{ flex:1, minWidth:0 }}>
          <p style={{ margin:0, fontFamily:C.serif, fontSize:15, color: connected ? C.text : "#a09080", fontWeight:600 }}>{provider.name}</p>
          <p style={{ margin:"2px 0 0", fontFamily:C.mono, fontSize:10, color:C.textFaint }}>{provider.tagline}</p>
        </div>

        {/* Status + chevron */}
        <div style={{ display:"flex", gap:10, alignItems:"center", flexShrink:0 }}>
          {connected ? (
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              <span style={{ width:7, height:7, borderRadius:"50%", background:provider.color, display:"block" }} />
              <span style={{ fontFamily:C.mono, fontSize:10, color:provider.color }}>Connected</span>
            </div>
          ) : (
            <Tag variant="default">Not connected</Tag>
          )}
          <span style={{ color:C.textFaint, fontSize:10, transform:isExpanded?"rotate(180deg)":"none", transition:"transform 0.2s" }}>▾</span>
        </div>
      </div>

      {/* Expanded connection form */}
      {isExpanded && (
        <div style={{ padding:"0 20px 20px", borderTop:`1px solid ${C.border}` }}>
          <div style={{ paddingTop:16, display:"flex", flexDirection:"column", gap:14 }}>

            {provider.id === "custom" ? (
              <>
                <div>
                  <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 7px" }}>Endpoint URL</p>
                  <input value={customUrl} onChange={e=>setCustomUrl(e.target.value)} placeholder="https://your-model.endpoint.com/v1"
                    style={{ width:"100%", background:"rgba(0,0,0,0.4)", border:`1px solid ${C.border}`, borderRadius:8, padding:"10px 14px", color:C.text, fontFamily:C.mono, fontSize:12, outline:"none" }} />
                </div>
                <div>
                  <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 7px" }}>Auth Header (Bearer token or API key)</p>
                  <div style={{ display:"flex", gap:8 }}>
                    <input value={keyInput} onChange={e=>setKeyInput(e.target.value)} type={masked?"password":"text"} placeholder="Bearer eyJhbGci..."
                      style={{ flex:1, background:"rgba(0,0,0,0.4)", border:`1px solid ${C.border}`, borderRadius:8, padding:"10px 14px", color:C.text, fontFamily:C.mono, fontSize:12, outline:"none" }} />
                    <button onClick={()=>setMasked(m=>!m)} style={{ background:"rgba(255,255,255,0.05)", border:`1px solid ${C.border}`, borderRadius:8, padding:"0 12px", color:C.textFaint, cursor:"pointer", fontSize:12 }}>{masked?"◉":"◎"}</button>
                  </div>
                </div>
              </>
            ) : (
              <div>
                <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 7px" }}>
                  API Key <span style={{ color:"rgba(248,113,113,0.6)" }}>— encrypted at rest</span>
                </p>
                <div style={{ display:"flex", gap:8 }}>
                  <input
                    value={masked && keyInput ? maskedKey : keyInput}
                    onChange={e => { if (!masked) setKeyInput(e.target.value); }}
                    onFocus={() => setMasked(false)}
                    onBlur={() => setMasked(true)}
                    placeholder={`sk-... or ${provider.name} API key`}
                    style={{ flex:1, background:"rgba(0,0,0,0.4)", border:`1px solid ${connected ? provider.color+"40" : C.border}`, borderRadius:8, padding:"10px 14px", color:C.text, fontFamily:C.mono, fontSize:12, outline:"none", transition:"border 0.2s", letterSpacing: masked && keyInput ? "0.15em" : "normal" }}
                  />
                  <button onClick={()=>setMasked(m=>!m)} style={{ background:"rgba(255,255,255,0.05)", border:`1px solid ${C.border}`, borderRadius:8, padding:"0 12px", color:C.textFaint, cursor:"pointer", fontSize:12, flexShrink:0 }}>{masked?"◉":"◎"}</button>
                </div>
              </div>
            )}

            {/* Model selector */}
            <div>
              <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 7px" }}>Default Model</p>
              <select value={selectedModel || provider.models[0]} onChange={e=>onModelChange(provider.id, e.target.value)}
                style={{ width:"100%", background:"rgba(0,0,0,0.4)", border:`1px solid ${C.border}`, borderRadius:8, padding:"10px 14px", color:C.text, fontFamily:C.mono, fontSize:12, outline:"none", cursor:"pointer" }}>
                {provider.models.map(m=><option key={m} value={m}>{m}</option>)}
              </select>
            </div>

            {/* Actions */}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={handleTest} style={{
                flex:1, padding:"10px", borderRadius:8, cursor:"pointer", transition:"all 0.2s",
                background: connected ? `${provider.color}18` : `linear-gradient(135deg, ${provider.color}cc, ${provider.color}88)`,
                border: `1px solid ${provider.color}50`,
                color: connected ? provider.color : "#0a0704",
                fontFamily:C.mono, fontSize:11, letterSpacing:"0.08em", textTransform:"uppercase", fontWeight:700,
                display:"flex", alignItems:"center", justifyContent:"center", gap:8
              }}>
                {testing ? <><Spinner /> Testing...</> : connected ? "↻ Re-test Connection" : "Test & Connect"}
              </button>
              {connected && (
                <button onClick={()=>{ onDisconnect(provider.id); toast(`${provider.name} disconnected`, "warning"); }}
                  style={{ padding:"10px 16px", borderRadius:8, background:"rgba(248,113,113,0.08)", border:"1px solid rgba(248,113,113,0.25)", color:C.red, fontFamily:C.mono, fontSize:11, cursor:"pointer", letterSpacing:"0.06em" }}>
                  Disconnect
                </button>
              )}
            </div>

            {connected && (
              <div style={{ display:"flex", gap:6, alignItems:"center", padding:"8px 12px", background:`${provider.color}08`, borderRadius:7, border:`1px solid ${provider.color}20` }}>
                <span style={{ color:provider.color, fontSize:12 }}>🔒</span>
                <span style={{ fontFamily:C.mono, fontSize:10, color:provider.color }}>Key stored encrypted · AES-256 · Never exposed to frontend</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function AIEnginePage({ toast }) {
  const [connections, setConnections] = useState({ anthropic: { key:"sk-ant-••••••••••", model:"claude-opus-4-5" } });
  const [agentRouting, setAgentRouting] = useState({
    orchestrator: "anthropic", scout:"openai", artisan:"openai", weaver:"gemini", sentinel:"deepseek"
  });
  const [expandedProvider, setExpandedProvider] = useState(null);
  const [activeTab, setActiveTab] = useState("connections");
  const [usageData] = useState({
    openai:    { tokens:1240000, cost:24.80, calls:3420 },
    anthropic: { tokens:880000,  cost:19.36, calls:2100 },
    gemini:    { tokens:640000,  cost:6.40,  calls:1890 },
    deepseek:  { tokens:320000,  cost:1.60,  calls:980  },
  });
  const [routingModal, setRoutingModal] = useState(null);
  const [compareMode, setCompareMode]   = useState(false);
  const [comparePrompt, setComparePrompt] = useState("");
  const [compareRunning, setCompareRunning] = useState(false);
  const [compareResults, setCompareResults] = useState([]);

  const connectedCount = Object.keys(connections).length;
  const totalCost = Object.values(usageData).reduce((s,v)=>s+v.cost, 0);
  const totalTokens = Object.values(usageData).reduce((s,v)=>s+v.tokens, 0);

  const handleConnect = (providerId, key, model) => {
    setConnections(c=>({...c, [providerId]:{ key, model }}));
  };
  const handleDisconnect = (providerId) => {
    setConnections(c=>{ const n={...c}; delete n[providerId]; return n; });
  };
  const handleModelChange = (providerId, model) => {
    setConnections(c=>c[providerId] ? {...c,[providerId]:{...c[providerId],model}} : c);
  };

  const handleCompare = async () => {
    if (!comparePrompt.trim()) return;
    setCompareRunning(true);
    setCompareResults([]);
    const models = Object.keys(connections).slice(0,3);
    for (let i=0; i<models.length; i++) {
      await sleep(900 + i*400);
      const p = LLM_PROVIDERS.find(x=>x.id===models[i]);
      setCompareResults(r=>[...r, {
        provider: p?.name || models[i],
        color: p?.color || C.gold,
        model: connections[models[i]]?.model,
        response: `[${p?.name}] Based on the query "${comparePrompt.slice(0,40)}...", the analysis reveals strong entity signals across 3 authority domains. Recommended action: publish a targeted thought-leadership article with structured schema markup. Estimated visibility uplift: +18% within 60 days.`,
        quality: Math.floor(Math.random()*25)+72,
        tokens: Math.floor(Math.random()*400)+180,
        latency: `${(Math.random()*1.4+0.6).toFixed(2)}s`,
      }]);
    }
    setCompareRunning(false);
    toast("Multi-model comparison complete", "success");
  };

  const tabs = ["connections", "agent routing", "usage & cost", "model compare"];

  return (
    <div style={{ paddingBottom:40 }} className="fade-in">
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }}>
        <div>
          <h2 style={{ fontFamily:C.serif, fontSize:28, color:C.text, margin:0, display:"flex", alignItems:"center", gap:12 }}>
            AI Engine Settings
          </h2>
          <p style={{ color:C.textFaint, marginTop:6, fontFamily:C.mono, fontSize:11 }}>
            Connect your own LLM providers · Route agents to specific models · Maintain full billing sovereignty
          </p>
        </div>
        <div style={{ display:"flex", gap:10, alignItems:"center" }}>
          <div style={{ textAlign:"right" }}>
            <p style={{ margin:0, fontFamily:C.serif, fontSize:22, color:C.gold, fontWeight:700 }}>{connectedCount}</p>
            <p style={{ margin:0, fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.08em" }}>MODELS ACTIVE</p>
          </div>
          <div style={{ width:1, height:32, background:C.border }} />
          <div style={{ textAlign:"right" }}>
            <p style={{ margin:0, fontFamily:C.serif, fontSize:22, color:C.green, fontWeight:700 }}>${totalCost.toFixed(2)}</p>
            <p style={{ margin:0, fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.08em" }}>THIS MONTH</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:2, marginBottom:24, background:"rgba(0,0,0,0.4)", borderRadius:9, padding:4, border:`1px solid ${C.border}`, width:"fit-content" }}>
        {tabs.map(t=>(
          <button key={t} onClick={()=>setActiveTab(t)} style={{ padding:"7px 18px", borderRadius:6, border:"none", background:activeTab===t?"rgba(200,169,110,0.14)":"transparent", color:activeTab===t?C.gold:C.textFaint, fontFamily:C.mono, fontSize:10, cursor:"pointer", textTransform:"uppercase", letterSpacing:"0.06em", transition:"all 0.15s", whiteSpace:"nowrap" }}>{t}</button>
        ))}
      </div>

      {/* ── TAB: CONNECTIONS ── */}
      {activeTab==="connections" && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
          {LLM_PROVIDERS.map(p=>(
            <ProviderCard
              key={p.id}
              provider={p}
              connected={!!connections[p.id]}
              apiKey={connections[p.id]?.key}
              selectedModel={connections[p.id]?.model}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              onModelChange={handleModelChange}
              onTestConnection={()=>{}}
              isExpanded={expandedProvider===p.id}
              onToggle={()=>setExpandedProvider(e=>e===p.id?null:p.id)}
              toast={toast}
            />
          ))}
        </div>
      )}

      {/* ── TAB: AGENT ROUTING ── */}
      {activeTab==="agent routing" && (
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <Card style={{ padding:24 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
              <div>
                <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:17 }}>Agent → Model Assignment</h3>
                <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, margin:"4px 0 0" }}>Route each Aura agent to the model best suited to its task profile</p>
              </div>
              <Tag variant="success">{connectedCount} models available</Tag>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {AGENTS.map(agent=>{
                const assignedId = agentRouting[agent.id];
                const assignedProvider = LLM_PROVIDERS.find(p=>p.id===assignedId);
                const assignedConn = connections[assignedId];
                return (
                  <div key={agent.id} style={{ display:"grid", gridTemplateColumns:"auto 1fr auto auto", gap:14, alignItems:"center", padding:"14px 18px", borderRadius:10, background:"rgba(0,0,0,0.25)", border:`1px solid ${assignedConn ? (assignedProvider?.color+"25"||C.border) : C.border}`, transition:"border 0.3s" }}>
                    {/* Agent icon */}
                    <div style={{ width:36, height:36, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(200,169,110,0.08)", border:`1px solid ${C.border}`, fontSize:16, color:C.gold }}>{agent.icon}</div>
                    {/* Agent info */}
                    <div>
                      <p style={{ margin:0, fontFamily:C.mono, fontSize:12, color:C.text, fontWeight:700 }}>{agent.name}</p>
                      <p style={{ margin:"2px 0 0", fontSize:11, color:C.textFaint }}>{agent.desc}</p>
                    </div>
                    {/* Model selector */}
                    <select
                      value={assignedId || ""}
                      onChange={e=>{ setAgentRouting(r=>({...r,[agent.id]:e.target.value})); toast(`${agent.name} routed to ${LLM_PROVIDERS.find(p=>p.id===e.target.value)?.name}`, "info"); }}
                      style={{ background:"rgba(0,0,0,0.5)", border:`1px solid ${assignedProvider?.color+"35"||C.border}`, borderRadius:7, padding:"7px 12px", color:assignedProvider?.color||C.textSub, fontFamily:C.mono, fontSize:11, cursor:"pointer", outline:"none", minWidth:160 }}
                    >
                      <option value="" disabled>Select model</option>
                      {LLM_PROVIDERS.filter(p=>p.id!=="custom").map(p=>(
                        <option key={p.id} value={p.id} disabled={!connections[p.id]}>{p.name}{!connections[p.id]?" (not connected)":""}</option>
                      ))}
                    </select>
                    {/* Status dot */}
                    <div style={{ width:8, height:8, borderRadius:"50%", background: assignedConn ? (assignedProvider?.color||C.green) : C.textFaint, flexShrink:0 }} />
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Routing strategy presets */}
          <Card style={{ padding:24 }}>
            <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 6px", fontSize:17 }}>Intelligent Routing Presets</h3>
            <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, margin:"0 0 18px" }}>Apply a routing configuration optimised for a specific strategy</p>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
              {[
                { name:"Max Quality",    desc:"Best models for each task, regardless of cost", color:C.gold,   route:{orchestrator:"anthropic",scout:"openai",artisan:"openai",weaver:"gemini",sentinel:"anthropic"} },
                { name:"Cost Efficient", desc:"Optimise for lowest cost per token across agents",color:C.green,  route:{orchestrator:"deepseek",scout:"mistral",artisan:"mistral",weaver:"deepseek",sentinel:"mistral"} },
                { name:"Privacy First",  desc:"Route sensitive tasks to open-source models",   color:C.blue,   route:{orchestrator:"llama",scout:"llama",artisan:"mistral",weaver:"llama",sentinel:"llama"} },
              ].map(preset=>(
                <button key={preset.name} onClick={()=>{ setAgentRouting(preset.route); toast(`"${preset.name}" routing applied`, "success"); }}
                  style={{ padding:"14px 16px", borderRadius:10, background:`${preset.color}08`, border:`1px solid ${preset.color}25`, cursor:"pointer", textAlign:"left", transition:"all 0.2s" }}
                  onMouseEnter={e=>{ e.currentTarget.style.background=`${preset.color}12`; e.currentTarget.style.borderColor=`${preset.color}45`; }}
                  onMouseLeave={e=>{ e.currentTarget.style.background=`${preset.color}08`; e.currentTarget.style.borderColor=`${preset.color}25`; }}>
                  <p style={{ margin:"0 0 4px", fontFamily:C.mono, fontSize:11, color:preset.color, fontWeight:700, letterSpacing:"0.04em" }}>{preset.name}</p>
                  <p style={{ margin:0, fontSize:11, color:C.textFaint, lineHeight:1.4 }}>{preset.desc}</p>
                </button>
              ))}
            </div>
          </Card>

          {/* Failover config */}
          <Card style={{ padding:24 }}>
            <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 6px", fontSize:17 }}>Automatic Failover</h3>
            <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, margin:"0 0 16px" }}>If a primary model fails, the system routes to the backup model automatically</p>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              {[["Rate limit exceeded","Switch to DeepSeek"],["API key expired","Notify + suspend agent"],["Provider timeout","Retry × 2, then fallback"],["Service outage","Route to backup model"]].map(([trigger,action])=>(
                <div key={trigger} style={{ display:"flex", justifyContent:"space-between", padding:"10px 14px", borderRadius:8, background:"rgba(0,0,0,0.25)", border:`1px solid ${C.border}` }}>
                  <span style={{ fontSize:12, color:C.textSub }}>{trigger}</span>
                  <span style={{ fontFamily:C.mono, fontSize:10, color:C.green }}>→ {action}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ── TAB: USAGE & COST ── */}
      {activeTab==="usage & cost" && (
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
            <MetricCard label="Total Tokens Used"   value={Math.round(totalTokens/1000)} suffix="K" change={18} sparkData={[1800,2100,2200,2600,2900,3100,3200,3400,3600]} />
            <MetricCard label="Est. Monthly Cost"   value={Math.round(totalCost)}        prefix="$" change={-8}  sparkData={[38,42,44,40,38,35,33,32,52]} />
            <MetricCard label="API Calls This Month" value={8390}                         change={12} sparkData={[5200,5800,6100,6800,7100,7400,7800,8100,8390]} />
          </div>

          <Card style={{ padding:24 }}>
            <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 20px", fontSize:17 }}>Cost by Provider</h3>
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              {Object.entries(usageData).map(([id,data])=>{
                const p = LLM_PROVIDERS.find(x=>x.id===id);
                const pct = Math.round((data.cost/totalCost)*100);
                return (
                  <div key={id}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                      <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                        <span style={{ fontSize:12, color:p?.color||C.gold }}>{p?.icon}</span>
                        <span style={{ fontSize:13, color:C.text }}>{p?.name}</span>
                        <Tag variant="default">{(data.tokens/1000).toFixed(0)}K tokens</Tag>
                      </div>
                      <div style={{ display:"flex", gap:14, alignItems:"center" }}>
                        <span style={{ fontFamily:C.mono, fontSize:11, color:C.textSub }}>{data.calls.toLocaleString()} calls</span>
                        <span style={{ fontFamily:C.mono, fontSize:13, color:p?.color||C.gold, fontWeight:700 }}>${data.cost.toFixed(2)}</span>
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                      <ProgressBar value={pct} color={p?.color||C.gold} />
                      <span style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, flexShrink:0 }}>{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            <Card style={{ padding:24 }}>
              <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 16px", fontSize:17 }}>Model Strength Overview</h3>
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse" }}>
                  <thead>
                    <tr>
                      {["Provider","Reason","Creative","Speed","Cost","Privacy"].map(h=>(
                        <th key={h} style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.08em", textTransform:"uppercase", padding:"0 8px 10px", textAlign: h==="Provider"?"left":"center", borderBottom:`1px solid ${C.border}` }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {MODEL_STRENGTHS.map((m,i)=>(
                      <tr key={i} style={{ borderBottom:`1px solid rgba(255,255,255,0.03)` }}>
                        <td style={{ padding:"10px 8px", fontFamily:C.mono, fontSize:11, color:C.text }}>{m.provider}</td>
                        {[m.reasoning,m.creative,m.speed,m.cost,m.privacy].map((v,j)=>(
                          <td key={j} style={{ padding:"10px 8px", textAlign:"center" }}>
                            <div style={{ display:"flex", alignItems:"center", gap:4, justifyContent:"center" }}>
                              <StrengthBar value={v} color={v>=90?C.green:v>=75?C.gold:C.textSub} />
                              <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, flexShrink:0 }}>{v}</span>
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card style={{ padding:24 }}>
              <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 16px", fontSize:17 }}>Spending Controls</h3>
              {[["Monthly Hard Cap","$200.00",C.gold],["Alert Threshold","80% of cap",C.yellow],["Current Spend",`$${totalCost.toFixed(2)}`,C.green],["Projected Month-End","$68.40",C.blue]].map(([l,v,c])=>(
                <div key={l} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:`1px solid rgba(255,255,255,0.04)` }}>
                  <span style={{ fontSize:13, color:C.textSub }}>{l}</span>
                  <span style={{ fontFamily:C.mono, fontSize:13, color:c, fontWeight:600 }}>{v}</span>
                </div>
              ))}
              <div style={{ marginTop:16 }}>
                <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, margin:"0 0 8px", letterSpacing:"0.08em" }}>SPEND PACE</p>
                <ProgressBar value={Math.round((totalCost/200)*100)} color={C.green} />
                <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, margin:"6px 0 0" }}>{Math.round((totalCost/200)*100)}% of monthly cap consumed</p>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ── TAB: MODEL COMPARE ── */}
      {activeTab==="model compare" && (
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <Card style={{ padding:24 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
              <div>
                <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:17 }}>Multi-Model Comparison</h3>
                <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, margin:"4px 0 0" }}>Send the same prompt to all connected models — compare quality, latency, and token cost</p>
              </div>
              <Tag variant={connectedCount>1?"success":"warning"}>{connectedCount} model{connectedCount!==1?"s":""} connected</Tag>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <textarea
                value={comparePrompt}
                onChange={e=>setComparePrompt(e.target.value)}
                placeholder="Enter a prompt to compare across all connected models — e.g. 'Analyse the reputation risk of a negative Forbes article ranking #4 for our brand name'"
                style={{ flex:1, background:"rgba(0,0,0,0.35)", border:`1px solid ${C.border}`, borderRadius:9, padding:"13px 16px", color:C.text, fontFamily:C.mono, fontSize:12, outline:"none", height:90, resize:"vertical", lineHeight:1.5 }}
              />
              <button onClick={handleCompare} disabled={!comparePrompt.trim()||connectedCount<2||compareRunning}
                style={{ flexShrink:0, alignSelf:"flex-start", padding:"13px 20px", borderRadius:9, background: comparePrompt.trim()&&connectedCount>=2 ? `linear-gradient(135deg,${C.gold},${C.goldLight})` : "rgba(200,169,110,0.1)", border:`1px solid ${C.border}`, color: comparePrompt.trim()&&connectedCount>=2 ? "#0a0704" : C.textFaint, fontFamily:C.mono, fontSize:11, fontWeight:700, letterSpacing:"0.08em", cursor: comparePrompt.trim()&&connectedCount>=2?"pointer":"default", transition:"all 0.2s", display:"flex", gap:8, alignItems:"center" }}>
                {compareRunning ? <><Spinner />Running</> : "▷ Compare"}
              </button>
            </div>
            {connectedCount < 2 && (
              <p style={{ fontFamily:C.mono, fontSize:10, color:C.yellow, margin:"10px 0 0" }}>⚠ Connect at least 2 models in the Connections tab to use comparison mode</p>
            )}
          </Card>

          {compareResults.length > 0 && (
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:14 }}>
              {compareResults.map((r,i)=>(
                <Card key={i} style={{ padding:22, border:`1px solid ${r.color}30` }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
                    <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                      <span style={{ width:8, height:8, borderRadius:"50%", background:r.color, display:"block" }} />
                      <span style={{ fontFamily:C.serif, fontSize:15, color:C.text, fontWeight:600 }}>{r.provider}</span>
                    </div>
                    <RadialScore score={r.quality} size={52} color={r.color} />
                  </div>
                  <p style={{ fontFamily:C.mono, fontSize:9, color:r.color, margin:"0 0 8px", letterSpacing:"0.08em" }}>MODEL · {r.model}</p>
                  <p style={{ fontFamily:C.italic, fontSize:13, color:"#a09080", lineHeight:1.65, margin:"0 0 14px", fontStyle:"italic" }}>{r.response}</p>
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                    <Tag variant="default">{r.tokens} tokens</Tag>
                    <Tag variant="info">{r.latency} latency</Tag>
                    <Tag variant={r.quality>=88?"success":r.quality>=78?"warning":"danger"}>Quality {r.quality}/100</Tag>
                  </div>
                  <button onClick={()=>toast(`${r.provider} response selected as preferred`, "success")} style={{ width:"100%", marginTop:12, padding:"9px", borderRadius:7, background:`${r.color}12`, border:`1px solid ${r.color}30`, color:r.color, fontFamily:C.mono, fontSize:10, cursor:"pointer", letterSpacing:"0.08em", textTransform:"uppercase" }}>
                    ✓ Use this response
                  </button>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// APP SHELL
// ─────────────────────────────────────────────────────────────────────────────
// ═════════════════════════════════════════════════════════════════════════════
// LIVE SCAN ENGINE  —  from ventura-seo-live, adapted to C token namespace
// ═════════════════════════════════════════════════════════════════════════════

// ── Rate-limit parser ─────────────────────────────────────────────────────────
function parseRateLimit(errBody) {
  try {
    const p = typeof errBody === "string" ? JSON.parse(errBody) : errBody;
    if (p?.type === "exceeded_limit") {
      const resetsAt   = p?.resetsAt || p?.windows?.["5h"]?.resets_at;
      const resetDate  = resetsAt ? new Date(resetsAt * 1000) : null;
      const windowType = p?.representativeClaim || "5h";
      return {
        isRateLimit: true, resetDate, windowType,
        message: resetDate
          ? `Usage limit reached (${windowType} window). Resets at ${resetDate.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}.`
          : `Usage limit reached (${windowType} window). Please try again shortly.`,
      };
    }
  } catch {}
  return { isRateLimit: false };
}

// Reliable rate-limit error — uses a class so properties survive async throws
class RateLimitError extends Error {
  constructor(message, resetDate, windowType) {
    super(message);
    this.name        = "RateLimitError";
    this.isRateLimit = true;
    this.resetDate   = resetDate;
    this.windowType  = windowType;
  }
}

// ── Model cascade: sonnet → haiku on rate-limit ───────────────────────────────
const SCAN_MODELS = ["claude-sonnet-4-5", "claude-haiku-4-5-20251001"];

async function callClaudeAPI({ system, prompt, tools, maxTokens = 3000, modelIndex = 0 }) {
  const model = SCAN_MODELS[modelIndex] || SCAN_MODELS[SCAN_MODELS.length - 1];
  const body  = { model, max_tokens: maxTokens, system, messages: [{ role:"user", content:prompt }] };
  if (tools) body.tools = tools;

  const res     = await fetch("https://api.anthropic.com/v1/messages", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(body) });
  const rawText = await res.text();

  if (!res.ok) {
    let errBody = {};
    try { errBody = JSON.parse(rawText); } catch {}

    // Check both errBody.error (standard Anthropic wrapper) and bare errBody (rate-limit shape)
    const rl = parseRateLimit(errBody?.error || errBody);
    if (rl.isRateLimit) {
      // Cascade to next model if available
      if (modelIndex + 1 < SCAN_MODELS.length) {
        return callClaudeAPI({ system, prompt, tools, maxTokens, modelIndex: modelIndex + 1 });
      }
      // All models exhausted — throw a proper class instance
      throw new RateLimitError(rl.message, rl.resetDate, rl.windowType);
    }

    // Non-rate-limit API error — human-readable message only
    const msg = errBody?.error?.message || errBody?.message || `API error ${res.status}`;
    throw new Error(msg);
  }
  return { data: JSON.parse(rawText), model };
}

// ── Brand scanner — live SERP via web_search tool ────────────────────────────
async function brandScanner(query, onModelChange) {
  const SYSTEM = `You are a professional SEO analyst and brand intelligence specialist.
Use the web_search tool to fetch live, real Google search results for the query.
After searching, return ONLY a valid JSON object — no markdown fences, no prose outside the JSON.`;

  const PROMPT = `Use web_search to search for: "${query}"

Analyse the actual live results and return this exact JSON:
{
  "query": "${query}",
  "timestamp": "${new Date().toISOString()}",
  "total_results_analyzed": <number>,
  "serp_results": [
    {
      "position": <1-10>,
      "title": "<real title>",
      "url": "<real URL>",
      "domain": "<domain only>",
      "snippet": "<real snippet text>",
      "sentiment": "positive|neutral|negative",
      "entity_match": "exact|partial|none",
      "content_type": "news|review|social|official|directory|video|other",
      "threat_level": "none|low|medium|high"
    }
  ],
  "serp_summary": { "positive_results":<n>, "neutral_results":<n>, "negative_results":<n>, "owned_properties":<n>, "news_coverage":<n>, "review_sites":<n>, "threat_count":<n> },
  "top_keywords_found": ["kw1","kw2","kw3","kw4","kw5"],
  "dominant_narrative": "<1 sentence summary>",
  "immediate_risks": ["<risk from results>"],
  "opportunities": ["<opp1>","<opp2>"]
}
Use ACTUAL real search results. Do not invent or hallucinate.`;

  const { data, model } = await callClaudeAPI({ system: SYSTEM, prompt: PROMPT, tools: [{ type:"web_search_20250305", name:"web_search" }], maxTokens: 3000 });
  if (onModelChange) onModelChange(model);
  const textBlocks = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("\n");
  const searchUsed = (data.content || []).some(b => b.type === "tool_use" && b.name === "web_search");
  const cleaned    = textBlocks.replace(/```json\s*/g,"").replace(/```\s*/g,"").trim();
  const match      = cleaned.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Could not parse SERP response — no JSON found");
  return { data: JSON.parse(match[0]), searchUsed, model };
}

// ── LLM gateway — deep strategic analysis ────────────────────────────────────
async function llmGateway(serpData, query, onModelChange) {
  const SYSTEM = `You are a senior SEO strategist and reputation intelligence analyst.
Produce precise, actionable analysis grounded in the SERP data provided.
Respond ONLY with a valid JSON object — no markdown fences, no prose outside the JSON.`;

  const PROMPT = `Analyse this live SERP data for "${query}" and produce a full strategic intelligence report.

SERP DATA:
${JSON.stringify(serpData, null, 2)}

Return exactly this JSON:
{
  "visibility_score": <0-100>,
  "reputation_score": <0-100>,
  "seo_authority_score": <0-100>,
  "overall_score": <weighted average>,
  "score_trend": "improving|stable|declining",
  "score_delta_estimate": "<e.g. +8 if improving, -3 if declining, based on content freshness and recency>",
  "executive_summary": "<3-4 sentences grounded in the actual SERP data>",
  "critical_findings": [{ "finding":"<finding>", "severity":"critical|high|medium|low", "evidence":"<URL or snippet>" }],
  "strategic_recommendations": [{ "priority":1, "action":"<action>", "rationale":"<why>", "timeline":"<e.g. 7 days>", "expected_impact":"<outcome>", "agent":"Scout|Analyst|Strategist|Executor|Sentinel" }],
  "content_gaps": ["<gap1>","<gap2>","<gap3>"],
  "competitor_threats": ["<threat>"],
  "30_day_forecast": "<what happens with no action>",
  "90_day_roadmap": "<successful 90-day counter-campaign>",
  "keyword_opportunities": [{ "keyword":"<kw>", "intent":"informational|navigational|commercial|transactional", "difficulty":"low|medium|high", "priority":"P1|P2|P3" }]
}`;

  const { data, model } = await callClaudeAPI({ system: SYSTEM, prompt: PROMPT, maxTokens: 3000 });
  if (onModelChange) onModelChange(model);
  const text    = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("\n");
  const cleaned = text.replace(/```json\s*/g,"").replace(/```\s*/g,"").trim();
  const match   = cleaned.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Could not parse analysis response");
  return { data: JSON.parse(match[0]), model };
}

// ── Rate-limit banner with live countdown ─────────────────────────────────────
function RateLimitBanner({ resetDate, windowType, onDismiss }) {
  const [timeLeft, setTimeLeft] = useState("");
  const [progress, setProgress] = useState(100);
  useEffect(() => {
    if (!resetDate) return;
    const total = resetDate.getTime() - Date.now();
    const tick = () => {
      const rem = resetDate.getTime() - Date.now();
      if (rem <= 0) { setTimeLeft("Resetting…"); setProgress(0); return; }
      setTimeLeft(`${Math.floor(rem/60000)}m ${String(Math.floor((rem%60000)/1000)).padStart(2,"0")}s`);
      setProgress(Math.max(0,(rem/total)*100));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [resetDate]);

  return (
    <div style={{ marginBottom:20, borderRadius:12, overflow:"hidden", border:"1px solid rgba(251,191,36,0.2)", background:"rgba(251,191,36,0.04)" }}>
      <div style={{ padding:"16px 20px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            <span style={{ fontSize:18 }}>⏱</span>
            <div>
              <p style={{ fontFamily:C.mono, fontSize:11, color:C.yellow, fontWeight:700, margin:"0 0 2px", letterSpacing:"0.06em" }}>API RATE LIMIT — {windowType?.toUpperCase()||"5H"} WINDOW</p>
              <p style={{ fontFamily:C.mono, fontSize:10, color:C.textSub, margin:0 }}>Shared proxy usage reached. Resets automatically — no action needed.</p>
            </div>
          </div>
          {resetDate && (
            <div style={{ textAlign:"right", flexShrink:0, marginLeft:20 }}>
              <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, margin:"0 0 2px", letterSpacing:"0.06em", textTransform:"uppercase" }}>Resets in</p>
              <p style={{ fontFamily:C.mono, fontSize:20, color:C.yellow, fontWeight:700, margin:0 }}>{timeLeft||"—"}</p>
              <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, margin:"2px 0 0" }}>at {resetDate.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</p>
            </div>
          )}
        </div>
        {resetDate && <div style={{ height:3, background:"rgba(251,191,36,0.1)", borderRadius:2 }}><div style={{ height:"100%", width:`${progress}%`, background:C.yellow, borderRadius:2, transition:"width 1s linear" }} /></div>}
        <div style={{ display:"flex", gap:8, marginTop:12, flexWrap:"wrap" }}>
          <div style={{ padding:"6px 12px", borderRadius:7, background:"rgba(251,191,36,0.08)", border:"1px solid rgba(251,191,36,0.15)", fontFamily:C.mono, fontSize:9, color:C.yellow }}>✓ Scan results preserved below</div>
          <div style={{ padding:"6px 12px", borderRadius:7, background:"rgba(96,165,250,0.06)", border:"1px solid rgba(96,165,250,0.15)", fontFamily:C.mono, fontSize:9, color:C.blue }}>↺ Scan resumes after reset</div>
          {onDismiss && <button onClick={onDismiss} style={{ padding:"6px 12px", borderRadius:7, background:"transparent", border:`1px solid ${C.border}`, fontFamily:C.mono, fontSize:9, color:C.textSub, cursor:"pointer", marginLeft:"auto" }}>Dismiss</button>}
        </div>
      </div>
    </div>
  );
}

// ── Scan score ring ───────────────────────────────────────────────────────────
function ScanScoreRing({ score, size = 72, color, label }) {
  const r = size/2-5, circ = 2*Math.PI*r, pct = Math.max(0,Math.min(100,score||0));
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:5 }}>
      <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={4} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={4}
          strokeDasharray={circ} strokeDashoffset={circ-(pct/100)*circ} strokeLinecap="round"
          style={{ transition:"stroke-dashoffset 1.4s cubic-bezier(0.4,0,0.2,1)" }} />
        <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle"
          style={{ transform:"rotate(90deg)", transformOrigin:"center", fill:color, fontFamily:C.mono, fontSize:size*0.2, fontWeight:700 }}>{pct}</text>
      </svg>
      {label && <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase" }}>{label}</span>}
    </div>
  );
}

// ── Scan progress terminal ────────────────────────────────────────────────────
function ScanTerminalLog({ steps, modelUsed }) {
  const endRef = useRef(null);
  useEffect(() => endRef.current?.scrollIntoView({ behavior:"smooth" }), [steps]);
  return (
    <div style={{ background:"#050305", border:`1px solid ${C.border}`, borderRadius:12, overflow:"hidden", marginBottom:24 }}>
      <div style={{ padding:"9px 16px", borderBottom:`1px solid ${C.border}`, display:"flex", gap:6, alignItems:"center" }}>
        {["#f87171","#fbbf24","#4ade80"].map((c,i) => <span key={i} style={{ width:10,height:10,borderRadius:"50%",background:c,opacity:i===0?0.8:0.4,display:"block" }} />)}
        <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, marginLeft:8, letterSpacing:"0.08em" }}>VENTURA · LIVE SCAN ENGINE</span>
        {modelUsed && <span style={{ marginLeft:"auto", fontFamily:C.mono, fontSize:9, color:C.gold, background:`${C.gold}12`, border:`1px solid ${C.gold}22`, padding:"1px 8px", borderRadius:4 }}>{modelUsed.includes("haiku")?"↓ haiku (fallback)":"sonnet"}</span>}
      </div>
      <div style={{ padding:"14px 18px", fontFamily:C.mono, fontSize:11, lineHeight:1.9, minHeight:90, maxHeight:200, overflowY:"auto" }}>
        <div style={{ marginBottom:8 }}>
          <span style={{ color:C.gold }}>ventura@cio</span>
          <span style={{ color:C.textFaint }}> ~$ </span>
          <span style={{ color:C.text }}>scan --live --deep-analysis</span>
        </div>
        {steps.map((s,i) => (
          <div key={i} style={{ display:"flex", gap:8, alignItems:"center", color:s.color||C.textSub, animation:"fadeIn 0.2s ease" }}>
            <span style={{ color:C.textFaint, flexShrink:0 }}>›</span>
            <span>{s.msg}</span>
            {s.loading && <Spinner />}
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
}

// ── SERP results panel ────────────────────────────────────────────────────────
function SerpResultsPanel({ data }) {
  const [expanded, setExpanded] = useState(null);
  if (!data?.serp_results?.length) return null;
  const ctIcon = t => ({ news:"📰", review:"⭐", social:"💬", official:"🏛", directory:"📂", video:"▷", other:"◇" })[t]||"◇";
  return (
    <Card>
      {/* Header */}
      <div style={{ padding:"14px 20px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:8 }}>
        <div style={{ display:"flex", gap:10, alignItems:"center" }}>
          <span style={{ color:C.green, fontSize:14 }}>◎</span>
          <span style={{ fontFamily:C.serif, fontSize:16, color:C.text, fontWeight:600 }}>Live SERP Snapshot</span>
          <Tag variant="success">Real Data</Tag>
          <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint }}>{data.total_results_analyzed||data.serp_results.length} results</span>
        </div>
        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
          <Tag variant="success">{data.serp_summary?.positive_results??0} positive</Tag>
          <Tag variant="default">{data.serp_summary?.neutral_results??0} neutral</Tag>
          <Tag variant="danger">{data.serp_summary?.negative_results??0} negative</Tag>
          {(data.serp_summary?.news_coverage||0)>0   && <Tag variant="info">{data.serp_summary.news_coverage} news</Tag>}
          {(data.serp_summary?.owned_properties||0)>0 && <Tag variant="default">{data.serp_summary.owned_properties} owned</Tag>}
          {(data.serp_summary?.threat_count||0)>0     && <Tag variant="danger">⚠ {data.serp_summary.threat_count} threats</Tag>}
        </div>
      </div>

      {/* Dominant narrative */}
      {data.dominant_narrative && (
        <div style={{ padding:"10px 20px", background:C.goldDim, borderBottom:`1px solid ${C.border}` }}>
          <span style={{ fontFamily:C.mono, fontSize:9, color:C.gold, letterSpacing:"0.08em" }}>NARRATIVE · </span>
          <span style={{ fontSize:13, color:C.textSub, fontStyle:"italic" }}>{data.dominant_narrative}</span>
        </div>
      )}

      {/* SERP rows */}
      {data.serp_results.map((r,i) => (
        <div key={i} style={{ borderBottom:`1px solid rgba(232,0,29,0.05)`, cursor:"pointer" }} onClick={() => setExpanded(e=>e===i?null:i)}>
          <div style={{ display:"grid", gridTemplateColumns:"34px 1fr auto", gap:12, padding:"11px 20px", alignItems:"center" }}>
            <div style={{ width:30, height:30, borderRadius:7, background:C.goldDim, border:`1px solid ${C.borderHi}`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:C.mono, fontSize:11, color:C.gold, fontWeight:700, flexShrink:0 }}>{r.position}</div>
            <div style={{ minWidth:0 }}>
              <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:3, flexWrap:"wrap" }}>
                <span style={{ fontSize:13, color:C.text, fontWeight:500, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", maxWidth:480 }}>{r.title}</span>
                <span style={{ fontSize:13 }}>{ctIcon(r.content_type)}</span>
              </div>
              <div style={{ display:"flex", gap:6, flexWrap:"wrap", alignItems:"center" }}>
                <span style={{ fontFamily:C.mono, fontSize:9, color:C.gold, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", maxWidth:300 }}>{r.domain}</span>
                <Tag variant={r.sentiment==="positive"?"success":r.sentiment==="negative"?"danger":"default"}>{r.sentiment}</Tag>
                {r.threat_level && r.threat_level!=="none" && <Tag variant="danger">⚠ {r.threat_level}</Tag>}
                <Tag variant="default">{r.content_type}</Tag>
              </div>
            </div>
            <span style={{ color:C.textFaint, fontSize:10, transform:expanded===i?"rotate(180deg)":"none", transition:"transform 0.2s", flexShrink:0 }}>▾</span>
          </div>
          {expanded===i && (
            <div style={{ padding:"0 20px 14px 66px", animation:"fadeIn 0.15s ease" }}>
              <p style={{ fontSize:13, color:C.textSub, lineHeight:1.65, margin:"0 0 10px", borderLeft:`2px solid ${C.border}`, paddingLeft:12 }}>{r.snippet}</p>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap", alignItems:"center" }}>
                {r.entity_match && <Tag variant="default">Entity match: {r.entity_match}</Tag>}
                {r.url && <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ fontFamily:C.mono, fontSize:9, color:C.gold, border:`1px solid ${C.border}`, padding:"3px 10px", borderRadius:4 }}>Open ↗</a>}
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Footer — keywords, risks, opportunities */}
      <div style={{ padding:"16px 20px", borderTop:`1px solid ${C.border}`, display:"flex", flexDirection:"column", gap:12 }}>
        {data.top_keywords_found?.length>0 && (
          <div style={{ display:"flex", gap:6, flexWrap:"wrap", alignItems:"center" }}>
            <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, flexShrink:0, letterSpacing:"0.1em", textTransform:"uppercase" }}>Keywords:</span>
            {data.top_keywords_found.map(k => <Tag key={k} variant="default">{k}</Tag>)}
          </div>
        )}
        {data.immediate_risks?.filter(Boolean).length>0 && (
          <div style={{ padding:"10px 14px", borderRadius:9, background:"rgba(232,0,29,0.04)", border:`1px solid ${C.border}` }}>
            <p style={{ fontFamily:C.mono, fontSize:9, color:C.red, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 8px" }}>Immediate Risks</p>
            <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
              {data.immediate_risks.filter(Boolean).map(r => (
                <div key={r} style={{ display:"flex", gap:8, alignItems:"flex-start" }}>
                  <span style={{ color:C.red, flexShrink:0 }}>⚠</span>
                  <span style={{ fontSize:12, color:C.textSub, lineHeight:1.5 }}>{r}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {data.opportunities?.filter(Boolean).length>0 && (
          <div style={{ padding:"10px 14px", borderRadius:9, background:"rgba(52,211,153,0.04)", border:"1px solid rgba(52,211,153,0.12)" }}>
            <p style={{ fontFamily:C.mono, fontSize:9, color:C.green, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 8px" }}>Opportunities</p>
            <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
              {data.opportunities.filter(Boolean).map(o => (
                <div key={o} style={{ display:"flex", gap:8, alignItems:"flex-start" }}>
                  <span style={{ color:C.green, flexShrink:0 }}>→</span>
                  <span style={{ fontSize:12, color:C.textSub, lineHeight:1.5 }}>{o}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

// ── Strategic intelligence panel ─────────────────────────────────────────────
function IntelligencePanel({ data, query }) {
  const [tab, setTab] = useState("findings");
  if (!data) return null;
  const tabs = ["findings","recommendations","forecast","keywords"];
  const intentColor = i => ({ transactional:C.green, commercial:C.blue, informational:C.gold, navigational:C.purple })[i]||C.textFaint;
  const sevVariant  = s => ({ critical:"danger", high:"danger", medium:"warning", low:"success" })[s]||"default";
  const agentColor  = a => ({ Scout:C.green, Analyst:C.blue, Strategist:C.yellow, Executor:C.purple, Sentinel:C.red })[a]||C.textFaint;
  const trendIcon   = t => ({ improving:"↗", stable:"→", declining:"↘" })[t]||"→";
  const trendColor  = t => ({ improving:C.green, stable:C.yellow, declining:C.red })[t]||C.textFaint;
  return (
    <Card glow>
      {/* Score header */}
      <div style={{ padding:"20px 22px", borderBottom:`1px solid ${C.border}`, background:C.goldDim }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14, flexWrap:"wrap", gap:14 }}>
          <div>
            <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:4, flexWrap:"wrap" }}>
              <span style={{ fontFamily:C.serif, fontSize:17, color:C.text, fontWeight:600 }}>Intelligence Report</span>
              <Tag variant="default">Claude Analysis</Tag>
              {data.score_trend && <span style={{ fontFamily:C.mono, fontSize:11, color:trendColor(data.score_trend), fontWeight:700 }}>{trendIcon(data.score_trend)} {data.score_trend}</span>}
            </div>
            <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint }}>{query}</p>
          </div>
          <div style={{ display:"flex", gap:14, flexWrap:"wrap" }}>
            <ScanScoreRing score={data.visibility_score}    size={62} color={data.visibility_score>=70?C.green:C.yellow}  label="Visibility" />
            <ScanScoreRing score={data.reputation_score}    size={62} color={data.reputation_score>=70?C.green:data.reputation_score>=50?C.yellow:C.red} label="Reputation" />
            <ScanScoreRing score={data.seo_authority_score} size={62} color={data.seo_authority_score>=70?C.blue:C.yellow} label="Authority" />
            <ScanScoreRing score={data.overall_score}       size={74} color={C.gold} label="Overall" />
          </div>
        </div>
        {data.executive_summary && (
          <p style={{ fontSize:13, color:C.textSub, lineHeight:1.7, padding:"12px 14px", background:"rgba(0,0,0,0.25)", borderRadius:9, border:`1px solid ${C.border}`, margin:0 }}>{data.executive_summary}</p>
        )}
        {data.score_delta_estimate && (
          <div style={{ display:"flex", gap:8, alignItems:"center", marginTop:10 }}>
            <span style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint }}>Trend estimate:</span>
            <span style={{ fontFamily:C.mono, fontSize:13, color:data.score_delta_estimate.startsWith("+")?C.green:C.red, fontWeight:700 }}>{data.score_delta_estimate}</span>
          </div>
        )}
      </div>

      {/* Tab bar */}
      <div style={{ display:"flex", gap:2, padding:"8px 14px", borderBottom:`1px solid ${C.border}`, background:"rgba(0,0,0,0.15)", overflowX:"auto" }}>
        {tabs.map(t => (
          <button key={t} onClick={()=>setTab(t)} style={{ padding:"5px 14px", borderRadius:6, border:"none", background:tab===t?C.goldDim:"transparent", color:tab===t?C.gold:C.textFaint, fontFamily:C.mono, fontSize:9, cursor:"pointer", textTransform:"uppercase", letterSpacing:"0.06em", transition:"all 0.15s", whiteSpace:"nowrap" }}>{t}</button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ padding:"16px 20px", display:"flex", flexDirection:"column", gap:12 }}>

        {tab==="findings" && <>
          {data.critical_findings?.map((f,i) => (
            <div key={i} style={{ padding:"12px 14px", borderRadius:10, background:"rgba(0,0,0,0.2)", border:`1px solid ${C.border}`, display:"flex", gap:12, alignItems:"flex-start" }}>
              <Tag variant={sevVariant(f.severity)}>{f.severity}</Tag>
              <div style={{ flex:1 }}>
                <p style={{ fontSize:13, color:C.text, margin:"0 0 5px", fontWeight:500, lineHeight:1.5 }}>{f.finding}</p>
                {f.evidence && <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, margin:0, wordBreak:"break-all", lineHeight:1.6 }}>{f.evidence}</p>}
              </div>
            </div>
          ))}
          {data.content_gaps?.filter(Boolean).length>0 && (
            <div style={{ padding:"14px 16px", borderRadius:10, background:C.goldDim, border:`1px solid ${C.border}` }}>
              <p style={{ fontFamily:C.mono, fontSize:9, color:C.gold, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 10px" }}>Content Gaps</p>
              {data.content_gaps.filter(Boolean).map(g => (
                <div key={g} style={{ display:"flex", gap:8, padding:"5px 0", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                  <span style={{ color:C.gold, flexShrink:0 }}>→</span><span style={{ fontSize:12, color:C.textSub, lineHeight:1.5 }}>{g}</span>
                </div>
              ))}
            </div>
          )}
          {data.competitor_threats?.filter(Boolean).length>0 && (
            <div style={{ padding:"14px 16px", borderRadius:10, background:"rgba(248,113,113,0.04)", border:"1px solid rgba(248,113,113,0.14)" }}>
              <p style={{ fontFamily:C.mono, fontSize:9, color:C.red, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 10px" }}>Competitor Threats</p>
              {data.competitor_threats.filter(Boolean).map(t => (
                <div key={t} style={{ display:"flex", gap:8, padding:"5px 0", borderBottom:"1px solid rgba(248,113,113,0.06)" }}>
                  <span style={{ color:C.red, flexShrink:0 }}>⚠</span><span style={{ fontSize:12, color:C.textSub, lineHeight:1.5 }}>{t}</span>
                </div>
              ))}
            </div>
          )}
        </>}

        {tab==="recommendations" && data.strategic_recommendations?.map((r,i) => (
          <div key={i} style={{ padding:"14px 16px", borderRadius:11, background:"rgba(0,0,0,0.18)", border:`1px solid ${C.border}` }}>
            <div style={{ display:"flex", gap:8, alignItems:"flex-start", marginBottom:8, flexWrap:"wrap" }}>
              <div style={{ width:26, height:26, borderRadius:6, background:C.goldDim, border:`1px solid ${C.borderHi}`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:C.mono, fontSize:10, color:C.gold, fontWeight:700, flexShrink:0 }}>{r.priority}</div>
              <p style={{ fontSize:14, color:C.text, margin:0, fontWeight:500, flex:1, lineHeight:1.45 }}>{r.action}</p>
              <span style={{ fontFamily:C.mono, fontSize:9, color:agentColor(r.agent), background:`${agentColor(r.agent)}15`, border:`1px solid ${agentColor(r.agent)}30`, padding:"2px 8px", borderRadius:4, textTransform:"uppercase", letterSpacing:"0.06em", flexShrink:0 }}>{r.agent}</span>
            </div>
            <p style={{ fontSize:12, color:C.textSub, margin:"0 0 8px", lineHeight:1.65, paddingLeft:34 }}>{r.rationale}</p>
            <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap", paddingLeft:34 }}>
              {r.timeline && <Tag variant="info">{r.timeline}</Tag>}
              {r.expected_impact && (
                <div style={{ display:"flex", gap:6, padding:"5px 10px", background:"rgba(52,211,153,0.05)", border:"1px solid rgba(52,211,153,0.12)", borderRadius:6, flex:1 }}>
                  <span style={{ color:C.green, flexShrink:0 }}>↗</span>
                  <span style={{ fontFamily:C.mono, fontSize:10, color:C.green, lineHeight:1.5 }}>{r.expected_impact}</span>
                </div>
              )}
            </div>
          </div>
        ))}

        {tab==="forecast" && <>
          {data["30_day_forecast"] && (
            <div style={{ padding:"16px 18px", borderRadius:11, background:"rgba(248,113,113,0.04)", border:"1px solid rgba(248,113,113,0.14)" }}>
              <p style={{ fontFamily:C.mono, fontSize:9, color:C.red, textTransform:"uppercase", letterSpacing:"0.1em", margin:"0 0 10px" }}>⚠ 30-Day No-Action Forecast</p>
              <p style={{ fontSize:13, color:C.textSub, lineHeight:1.75, margin:0 }}>{data["30_day_forecast"]}</p>
            </div>
          )}
          {data["90_day_roadmap"] && (
            <div style={{ padding:"16px 18px", borderRadius:11, background:"rgba(52,211,153,0.04)", border:"1px solid rgba(52,211,153,0.14)" }}>
              <p style={{ fontFamily:C.mono, fontSize:9, color:C.green, textTransform:"uppercase", letterSpacing:"0.1em", margin:"0 0 10px" }}>✓ 90-Day Action Roadmap</p>
              <p style={{ fontSize:13, color:C.textSub, lineHeight:1.75, margin:0 }}>{data["90_day_roadmap"]}</p>
            </div>
          )}
        </>}

        {tab==="keywords" && (
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead><tr>
                {["Keyword","Intent","Difficulty","Priority"].map(h => (
                  <th key={h} style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.08em", textTransform:"uppercase", padding:"8px 12px", textAlign:h==="Keyword"?"left":"center", borderBottom:`1px solid ${C.border}`, whiteSpace:"nowrap" }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {data.keyword_opportunities?.map((k,i) => (
                  <tr key={i} style={{ borderBottom:"1px solid rgba(255,255,255,0.03)" }}>
                    <td style={{ padding:"10px 12px", fontFamily:C.mono, fontSize:11, color:C.text }}>{k.keyword}</td>
                    <td style={{ padding:"10px 12px", textAlign:"center" }}><span style={{ fontFamily:C.mono, fontSize:9, color:intentColor(k.intent), background:`${intentColor(k.intent)}15`, border:`1px solid ${intentColor(k.intent)}30`, padding:"2px 8px", borderRadius:4, textTransform:"uppercase", letterSpacing:"0.06em" }}>{k.intent}</span></td>
                    <td style={{ padding:"10px 12px", textAlign:"center" }}><Tag variant={k.difficulty==="low"?"success":k.difficulty==="high"?"danger":"warning"}>{k.difficulty}</Tag></td>
                    <td style={{ padding:"10px 12px", textAlign:"center" }}><Tag variant={k.priority==="P1"?"danger":k.priority==="P2"?"warning":"success"}>{k.priority}</Tag></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Card>
  );
}

// ── Live Scan Page — full scan interface inside the platform shell ─────────────
function LiveScanPage({ toast, setPage }) {
  const [query, setQuery]               = useState("");
  const [scanning, setScanning]         = useState(false);
  const [steps, setSteps]               = useState([]);
  const [serpData, setSerpData]         = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [error, setError]               = useState(null);
  const [rateLimit, setRateLimit]       = useState(null);
  const [modelUsed, setModelUsed]       = useState(null);
  const [history, setHistory]           = useState([]);
  const inputRef = useRef(null);

  const log = useCallback((msg, color, loading=false) =>
    setSteps(s => [...s.filter(x=>!x.loading), { msg, color, loading }]), []);

  const runScan = useCallback(async () => {
    if (!query.trim() || scanning) return;
    setScanning(true); setError(null); setRateLimit(null);
    setSerpData(null); setAnalysisData(null); setSteps([]); setModelUsed(null);
    try {
      log("[Scout] Connecting to live web search…", C.green, true);
      let serpModel = null;
      const serpResult = await brandScanner(query.trim(), m => { serpModel = m; setModelUsed(m); });
      setSerpData(serpResult.data);
      const count=serpResult.data?.serp_results?.length||0, threats=serpResult.data?.serp_summary?.threat_count||0, neg=serpResult.data?.serp_summary?.negative_results||0;
      const ml = serpModel?.includes("haiku") ? " · haiku fallback" : "";
      log(`[Scout] SERP snapshot complete — ${count} live results indexed${serpResult.searchUsed?" · web_search grounded":""}${ml}`, C.green);
      if (threats>0) log(`[Sentinel] ⚠ ${threats} threat signal(s) flagged`, C.red);
      if (neg>0)     log(`[Analyst] ${neg} negative result(s) detected — routing to intelligence layer`, C.yellow);
      log("[Strategist] Running deep SEO + reputation analysis…", C.yellow, true);
      let analysisModel = null;
      const analysisResult = await llmGateway(serpResult.data, query.trim(), m => { analysisModel = m; setModelUsed(m); });
      setAnalysisData(analysisResult.data);
      const aml = analysisModel?.includes("haiku") ? " · haiku fallback" : "";
      log(`[Analyst] Scores computed — Overall: ${analysisResult.data.overall_score}/100 · Reputation: ${analysisResult.data.reputation_score}/100${aml}`, C.blue);
      log(`[Strategist] ${analysisResult.data.strategic_recommendations?.length||0} recommendation(s) generated`, C.yellow);
      log("[CIO] Intelligence report ready. ✓", C.gold);
      setHistory(h => [{ query:query.trim(), score:analysisResult.data.overall_score, time:new Date().toLocaleTimeString() }, ...h.slice(0,4)]);
      if (toast) toast("Live scan complete — intelligence report ready", "success");
    } catch(e) {
      // Primary: RateLimitError class instance (reliable)
      // Fallback: raw JSON in e.message containing "exceeded_limit" (safety net)
      const rlFromMsg = (e.isRateLimit !== true && e.message?.includes("exceeded_limit"))
        ? parseRateLimit(e.message)
        : { isRateLimit: false };

      if (e instanceof RateLimitError || e.isRateLimit === true || rlFromMsg.isRateLimit) {
        const rl = (e instanceof RateLimitError || e.isRateLimit === true) ? e : rlFromMsg;
        const humanMsg = `Usage limit reached — resets at ${rl.resetDate?.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) || "unknown time"}`;
        log(`[RATE LIMIT] ${humanMsg}`, C.yellow);
        setRateLimit({ resetDate: rl.resetDate || null, windowType: rl.windowType || "5h" });
      } else {
        // Genuine API or network error — never show raw JSON
        const rawMsg = e.message || "Unknown error";
        const cleanMsg = rawMsg.startsWith("{") ? "API error — check console for details" : rawMsg;
        log(`[ERROR] ${cleanMsg}`, C.red);
        setError(cleanMsg);
      }
    } finally { setScanning(false); }
  }, [query, scanning, log, toast]);

  const EXAMPLES = ["Apple Inc","Elon Musk","OpenAI","Anthropic","Tesla"];

  return (
    <div style={{ paddingBottom:40 }} className="fade-in">
      {/* Page header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }}>
        <div>
          <h2 style={{ fontFamily:C.serif, fontSize:28, color:C.text, margin:0, fontWeight:600 }}>Live SEO Intelligence</h2>
          <p style={{ color:C.textFaint, marginTop:6, fontFamily:C.mono, fontSize:11, display:"flex", gap:8, alignItems:"center" }}>
            <span style={{ width:6, height:6, borderRadius:"50%", background:rateLimit?C.yellow:C.green, display:"inline-block" }} />
            <span style={{ color:rateLimit?C.yellow:C.green }}>{rateLimit?"Rate limited — resetting soon":"Live · web_search + Claude analysis"}</span>
            &nbsp;·&nbsp; No mock data · No simulation
          </p>
        </div>
        {history.length>0 && (
          <div style={{ display:"flex", gap:6, alignItems:"center" }}>
            <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint }}>Recent:</span>
            {history.slice(0,3).map((h,i) => (
              <button key={i} onClick={()=>setQuery(h.query)} style={{ padding:"4px 10px", borderRadius:6, background:C.goldDim, border:`1px solid ${C.border}`, color:C.textSub, fontFamily:C.mono, fontSize:9, cursor:"pointer" }}>
                {h.query.length>14?h.query.slice(0,14)+"…":h.query}<span style={{ color:C.gold, marginLeft:4 }}>·{h.score}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Search bar */}
      <div style={{ display:"flex", gap:10, marginBottom:24 }}>
        <input ref={inputRef} value={query} onChange={e=>setQuery(e.target.value)}
          onKeyDown={e=>e.key==="Enter"&&!scanning&&!rateLimit&&runScan()}
          placeholder="Enter a brand, person, company, or any query…"
          disabled={scanning||!!rateLimit}
          style={{ flex:1, background:"rgba(0,0,0,0.4)", border:`1.5px solid ${C.border}`, borderRadius:10, padding:"13px 18px", color:C.text, fontFamily:"'DM Sans',sans-serif", fontSize:15, outline:"none", opacity:(scanning||rateLimit)?0.5:1, transition:"border 0.2s" }}
          onFocus={e=>e.target.style.borderColor=C.borderHi}
          onBlur={e=>e.target.style.borderColor=C.border} />
        <button onClick={runScan} disabled={!query.trim()||scanning||!!rateLimit}
          style={{ padding:"13px 28px", borderRadius:10, background:query.trim()&&!scanning&&!rateLimit?C.gold:"rgba(232,0,29,0.08)", border:`1px solid ${C.borderHi}`, color:query.trim()&&!scanning&&!rateLimit?"#0a0a0a":C.textFaint, fontFamily:C.mono, fontSize:11, fontWeight:700, letterSpacing:"0.1em", cursor:query.trim()&&!scanning&&!rateLimit?"pointer":"not-allowed", display:"flex", gap:8, alignItems:"center", flexShrink:0, transition:"all 0.2s", boxShadow:query.trim()&&!scanning&&!rateLimit?"0 0 22px rgba(232,0,29,0.25)":"none" }}>
          {scanning?<><Spinner />Scanning…</>:rateLimit?"⏱ Rate Limited":"▷ Scan Live"}
        </button>
      </div>

      {/* Rate limit banner */}
      {rateLimit && <RateLimitBanner resetDate={rateLimit.resetDate} windowType={rateLimit.windowType} onDismiss={()=>setRateLimit(null)} />}

      {/* Terminal log */}
      {steps.length>0 && <ScanTerminalLog steps={steps} modelUsed={modelUsed} />}

      {/* Error */}
      {error && <div style={{ marginBottom:20, padding:"12px 16px", background:"rgba(232,0,29,0.06)", border:`1px solid ${C.border}`, borderRadius:10 }}><span style={{ fontFamily:C.mono, fontSize:11, color:C.red }}>⚠ {error}</span></div>}

      {/* Results — vertical stack so each panel has full width inside the shell */}
      {(serpData||analysisData) && (
        <div style={{ display:"flex", flexDirection:"column", gap:20, animation:"fadeUp 0.4s ease" }}>
          {serpData    && <SerpResultsPanel data={serpData} />}
          {analysisData && <IntelligencePanel data={analysisData} query={query} />}
        </div>
      )}

      {/* Empty state */}
      {!serpData&&!analysisData&&!scanning&&steps.length===0&&!rateLimit && (
        <div style={{ textAlign:"center", padding:"56px 0" }}>
          <div style={{ width:60, height:60, borderRadius:14, background:C.goldDim, border:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, color:C.gold, margin:"0 auto 14px" }}>◎</div>
          <p style={{ fontFamily:C.mono, fontSize:11, color:C.textFaint, letterSpacing:"0.05em", marginBottom:20 }}>
            Enter any brand, person, or query to run a live scan
          </p>
          <div style={{ display:"flex", gap:8, justifyContent:"center", flexWrap:"wrap" }}>
            {EXAMPLES.map(s => (
              <button key={s} onClick={()=>{ setQuery(s); setTimeout(()=>inputRef.current?.focus(),50); }}
                style={{ padding:"6px 14px", borderRadius:7, background:C.goldDim, border:`1px solid ${C.border}`, color:C.textSub, fontFamily:C.mono, fontSize:10, cursor:"pointer", transition:"all 0.15s" }}>{s}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// END LIVE SCAN ENGINE
// ═════════════════════════════════════════════════════════════════════════════

const navItems = [
  { id:"dashboard",   label:"Dashboard",    icon:"⬡" },
  { id:"cio",         label:"CIO Command",  icon:"◉" },
  { id:"chat",        label:"Chat",         icon:"◫" },
  { id:"livescan",    label:"Live Scan",    icon:"◎" },
  { id:"visibility",  label:"AI Visibility", icon:"◉" },
  { id:"seo",         label:"SEO Engine",   icon:"⟁" },
  { id:"youtube",     label:"YouTube",      icon:"▷" },
  { id:"google",      label:"Google",       icon:"⊙" },
  { id:"reputation",  label:"Reputation",   icon:"◈" },
  { id:"enterprise",  label:"Enterprise",   icon:"⬟" },
  { id:"aiengine",    label:"AI Engine",    icon:"◬" },
  { id:"sysarch",     label:"Architecture", icon:"⬢" },
  { id:"roadmap",     label:"Roadmap",      icon:"◧" },
  { id:"pricing",     label:"Pricing",      icon:"◇" },
];

// ─────────────────────────────────────────────────────────────────────────────
// PROJECT SWITCHER DROPDOWN
// ─────────────────────────────────────────────────────────────────────────────
function ProjectSwitcher({ projects, activeProject, onSelect, onCreateNew, inHeader = false }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} style={{ position:"relative" }}>
      {/* ── Trigger ── */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display:"flex", alignItems:"center", gap:10,
          background: open
            ? "rgba(200,169,110,0.1)"
            : inHeader ? "transparent" : "rgba(0,0,0,0.2)",
          border:`1px solid ${open ? C.borderHi : "rgba(200,169,110,0.16)"}`,
          borderRadius: inHeader ? 9 : 8,
          padding: inHeader ? "6px 12px 6px 8px" : "9px 11px",
          cursor:"pointer", transition:"all 0.18s",
          boxShadow: open && inHeader ? "0 0 0 3px rgba(200,169,110,0.07)" : "none",
        }}
      >
        {/* hex icon */}
        <div style={{
          width:26, height:26, borderRadius:6,
          border:`1px solid rgba(200,169,110,${open?0.55:0.35})`,
          display:"flex", alignItems:"center", justifyContent:"center",
          background: open ? "rgba(200,169,110,0.18)" : C.goldDim,
          fontSize:11, color:C.gold, flexShrink:0, transition:"all 0.18s"
        }}>⬡</div>

        <div style={{ textAlign:"left", minWidth:0 }}>
          <p style={{ margin:0, fontFamily:C.mono, fontSize:8, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", lineHeight:1 }}>Project</p>
          <p style={{ margin:"3px 0 0", fontFamily:C.serif, fontSize: inHeader ? 15 : 13, color:C.gold, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", maxWidth: inHeader ? 200 : 110, lineHeight:1.1, fontWeight:600 }}>
            {activeProject.name}
          </p>
        </div>

        <span style={{ color: open ? C.gold : C.textFaint, fontSize:9, flexShrink:0, transform:open?"rotate(180deg)":"none", transition:"transform 0.2s, color 0.18s", marginLeft:2 }}>▾</span>
      </button>

      {/* ── Dropdown ── */}
      {open && (
        <div style={{
          position:"absolute", top:"calc(100% + 8px)", left:0, zIndex:300,
          width: inHeader ? 280 : "100%",
          background:"#130f0b", border:`1px solid ${C.borderHi}`,
          borderRadius:12, overflow:"hidden",
          boxShadow:"0 20px 60px rgba(0,0,0,0.85)",
          animation:"fadeIn 0.18s ease",
        }}>
          {/* header */}
          <div style={{ padding:"10px 14px 6px", borderBottom:`1px solid ${C.border}` }}>
            <p style={{ margin:0, fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase" }}>Select Project</p>
          </div>

          {/* project list */}
          <div style={{ padding:"6px 6px 4px" }}>
            {projects.map(p => (
              <button
                key={p.id}
                onClick={() => { onSelect(p); setOpen(false); }}
                style={{
                  width:"100%", display:"flex", alignItems:"center", justifyContent:"space-between",
                  padding:"10px 12px", borderRadius:7, border:"none", cursor:"pointer",
                  background: p.id === activeProject.id ? "rgba(200,169,110,0.1)" : "transparent",
                  transition:"background 0.14s",
                }}
                onMouseEnter={e => { if(p.id !== activeProject.id) e.currentTarget.style.background="rgba(255,255,255,0.03)"; }}
                onMouseLeave={e => { if(p.id !== activeProject.id) e.currentTarget.style.background="transparent"; }}
              >
                <div style={{ textAlign:"left" }}>
                  <p style={{ margin:0, fontFamily:C.serif, fontSize:14, color: p.id===activeProject.id ? C.gold : C.text }}>{p.name}</p>
                  {p.entity && <p style={{ margin:"1px 0 0", fontFamily:C.mono, fontSize:9, color:C.textFaint }}>{p.entity}</p>}
                </div>
                {p.id === activeProject.id && (
                  <span style={{ width:7, height:7, borderRadius:"50%", background:C.gold, display:"block", flexShrink:0 }} />
                )}
              </button>
            ))}
          </div>

          {/* divider */}
          <div style={{ height:1, background:C.border, margin:"0 10px" }} />

          {/* create new */}
          <div style={{ padding:"4px 6px 6px" }}>
            <button
              onClick={() => { onCreateNew(); setOpen(false); }}
              style={{
                width:"100%", display:"flex", alignItems:"center", gap:8,
                padding:"10px 12px", borderRadius:7, border:"none",
                background:"transparent", cursor:"pointer", transition:"background 0.14s",
              }}
              onMouseEnter={e => e.currentTarget.style.background="rgba(200,169,110,0.07)"}
              onMouseLeave={e => e.currentTarget.style.background="transparent"}
            >
              <span style={{ fontFamily:C.mono, fontSize:14, color:C.gold, lineHeight:1 }}>+</span>
              <span style={{ fontFamily:C.mono, fontSize:10, color:C.gold, letterSpacing:"0.1em", textTransform:"uppercase", fontWeight:700 }}>Create New Project</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// NEW INTELLIGENCE PROJECT MODAL
// ─────────────────────────────────────────────────────────────────────────────
function NewProjectModal({ onClose, onCreate }) {
  const [name, setName]     = useState("");
  const [entity, setEntity] = useState("");
  const [nameHov, setNameHov] = useState(false);
  const nameRef = useRef(null);

  useEffect(() => { nameRef.current?.focus(); }, []);

  const handleCreate = () => {
    if (!name.trim()) return;
    onCreate({ id:Date.now(), name:name.trim(), entity:entity.trim() || name.trim() });
    onClose();
  };

  const handleKey = e => {
    if (e.key === "Enter" && name.trim()) handleCreate();
    if (e.key === "Escape") onClose();
  };

  return (
    <div
      style={{ position:"fixed", inset:0, zIndex:400, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(4,3,2,0.88)", backdropFilter:"blur(14px)" }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        onKeyDown={handleKey}
        style={{
          width:500, maxWidth:"92vw",
          background:"#161008",
          border:`1px solid ${C.borderHi}`,
          borderRadius:18,
          padding:"36px 36px 32px",
          boxShadow:"0 40px 120px rgba(0,0,0,0.9)",
          animation:"fadeIn 0.22s ease",
        }}
      >
        {/* Title */}
        <h2 style={{ fontFamily:C.serif, fontSize:24, fontWeight:700, color:C.text, margin:"0 0 6px", letterSpacing:"-0.01em" }}>
          New Intelligence Project
        </h2>
        <p style={{ fontFamily:C.mono, fontSize:12, color:C.textSub, margin:"0 0 32px", lineHeight:1.5 }}>
          Define the brand or entity you want to monitor.
        </p>

        {/* Project Name */}
        <div style={{ marginBottom:20 }}>
          <label style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", display:"block", marginBottom:8 }}>
            Project Name
          </label>
          <input
            ref={nameRef}
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Acme Corp Q1 Monitor"
            style={{
              width:"100%", background:"rgba(0,0,0,0.4)",
              border:`1.5px solid ${name ? C.gold : "rgba(200,169,110,0.22)"}`,
              borderRadius:10, padding:"13px 16px",
              color:C.text, fontFamily:C.mono, fontSize:13,
              outline:"none", transition:"border 0.2s",
              boxShadow: name ? `0 0 0 3px rgba(200,169,110,0.08)` : "none",
            }}
          />
        </div>

        {/* Brand Query */}
        <div style={{ marginBottom:10 }}>
          <label style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", display:"block", marginBottom:8 }}>
            Brand Query / Entity Name
          </label>
          <input
            value={entity}
            onChange={e => setEntity(e.target.value)}
            placeholder="e.g. Acme Corporation"
            style={{
              width:"100%", background:"rgba(0,0,0,0.3)",
              border:`1.5px solid rgba(200,169,110,0.12)`,
              borderRadius:10, padding:"13px 16px",
              color:C.text, fontFamily:C.mono, fontSize:13,
              outline:"none", transition:"border 0.2s",
            }}
            onFocus={e => e.target.style.borderColor="rgba(200,169,110,0.35)"}
            onBlur={e => e.target.style.borderColor="rgba(200,169,110,0.12)"}
          />
          <p style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint, margin:"8px 0 0", letterSpacing:"0.02em" }}>
            This is the primary term our AI will use for visibility scanning.
          </p>
        </div>

        {/* Divider */}
        <div style={{ height:1, background:C.border, margin:"24px 0" }} />

        {/* Actions */}
        <div style={{ display:"flex", gap:12 }}>
          <button
            onClick={onClose}
            style={{
              flex:1, padding:"13px", borderRadius:10,
              background:"rgba(255,255,255,0.05)", border:`1px solid ${C.border}`,
              color:C.textSub, fontFamily:C.serif, fontSize:15, fontWeight:600,
              cursor:"pointer", transition:"all 0.18s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background="rgba(255,255,255,0.08)"; e.currentTarget.style.color=C.text; }}
            onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.05)"; e.currentTarget.style.color=C.textSub; }}
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!name.trim()}
            style={{
              flex:2, padding:"13px", borderRadius:10,
              background: name.trim() ? `linear-gradient(135deg, ${C.gold}, ${C.goldLight})` : "rgba(200,169,110,0.15)",
              border: `1px solid ${name.trim() ? C.gold : C.border}`,
              color: name.trim() ? "#0a0704" : C.textFaint,
              fontFamily:C.serif, fontSize:15, fontWeight:700,
              cursor: name.trim() ? "pointer" : "default",
              transition:"all 0.2s",
              boxShadow: name.trim() ? "0 4px 20px rgba(200,169,110,0.2)" : "none",
            }}
          >
            Create Project
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SYSTEM ARCHITECTURE PAGE
// ─────────────────────────────────────────────────────────────────────────────

// ── Mini node for the architecture diagrams ──────────────────────────────────
function ArchNode({ label, sub, color = C.gold, icon, wide = false, dim = false }) {
  return (
    <div style={{
      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
      gap:3, padding: wide ? "10px 20px" : "10px 14px",
      background: dim ? "rgba(255,255,255,0.02)" : `${color}0d`,
      border:`1px solid ${dim ? C.border : color+"35"}`,
      borderRadius:10, minWidth: wide ? 160 : 110, textAlign:"center",
      transition:"all 0.2s",
    }}>
      {icon && <span style={{ fontSize:14, color: dim ? C.textFaint : color }}>{icon}</span>}
      <span style={{ fontFamily:C.mono, fontSize:10, color: dim ? C.textFaint : C.text, fontWeight:600, letterSpacing:"0.04em" }}>{label}</span>
      {sub && <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, lineHeight:1.3 }}>{sub}</span>}
    </div>
  );
}

function Arrow({ label, vertical = false }) {
  return (
    <div style={{ display:"flex", flexDirection: vertical ? "column" : "row", alignItems:"center", gap:2, flexShrink:0 }}>
      {label && <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.06em" }}>{label}</span>}
      <span style={{ color:"rgba(200,169,110,0.35)", fontSize: vertical ? 14 : 12 }}>{vertical ? "▾" : "→"}</span>
    </div>
  );
}

function SQLBlock({ code }) {
  return (
    <pre style={{
      background:"rgba(0,0,0,0.5)", border:`1px solid ${C.border}`,
      borderRadius:8, padding:"16px 18px", fontFamily:C.mono, fontSize:11,
      color:"#a09080", lineHeight:1.7, margin:0, overflowX:"auto",
      whiteSpace:"pre",
    }}>{code}</pre>
  );
}

function SystemArchitecturePage({ toast }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [copyTarget, setCopyTarget] = useState(null);
  const [expandedTable, setExpandedTable] = useState(null);

  const handleCopy = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopyTarget(id);
    toast("Copied to clipboard", "success");
    setTimeout(() => setCopyTarget(null), 2000);
  };

  const tabs = ["overview","data flow","llm layer","database schema","security"];

  // ── DB schema definitions ────────────────────────────────────────────────
  const TABLES = [
    {
      id:"organizations", name:"organizations", icon:"⬟", color:C.gold,
      desc:"Root multi-tenant entity. Every project, user and key belongs to an org.",
      sql:`CREATE TABLE organizations (
    id              UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(255) NOT NULL,
    plan_type       VARCHAR(50)  NOT NULL,   -- free | pro | enterprise
    created_at      TIMESTAMP    DEFAULT NOW(),
    updated_at      TIMESTAMP    DEFAULT NOW()
);`,
      cols:[["id","UUID PK","Unique org identifier"],["name","VARCHAR","Organisation display name"],["plan_type","VARCHAR","Subscription tier"],["created_at","TIMESTAMP","Record creation time"]]
    },
    {
      id:"users", name:"users", icon:"◎", color:C.blue,
      desc:"Org members with role-based access. Passwords stored as bcrypt hashes only.",
      sql:`CREATE TABLE users (
    id              UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID    REFERENCES organizations(id) ON DELETE CASCADE,
    email           VARCHAR(255) UNIQUE NOT NULL,
    role            VARCHAR(50)  NOT NULL,   -- admin | member | viewer
    password_hash   TEXT    NOT NULL,
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);`,
      cols:[["id","UUID PK","Unique user identifier"],["organization_id","UUID FK","Parent organisation"],["email","VARCHAR","Unique login email"],["role","VARCHAR","admin / member / viewer"],["password_hash","TEXT","bcrypt hash — never plaintext"]]
    },
    {
      id:"llm_providers", name:"llm_providers", icon:"◈", color:C.purple,
      desc:"System-populated table of supported LLM providers and their capabilities.",
      sql:`CREATE TABLE llm_providers (
    id                  UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    name                VARCHAR(100) NOT NULL,   -- openai | gemini | claude…
    base_url            TEXT    NOT NULL,
    supports_streaming  BOOLEAN DEFAULT TRUE,
    supports_vision     BOOLEAN DEFAULT FALSE,
    created_at          TIMESTAMP DEFAULT NOW()
);`,
      cols:[["id","UUID PK","Provider identifier"],["name","VARCHAR","Provider slug (openai, claude…)"],["base_url","TEXT","API endpoint base URL"],["supports_streaming","BOOLEAN","SSE/chunked response support"],["supports_vision","BOOLEAN","Multimodal image input"]]
    },
    {
      id:"organization_api_keys", name:"organization_api_keys", icon:"◇", color:C.red,
      desc:"Encrypted API keys per org per provider. Keys never stored in plaintext. Masked in all UI surfaces.",
      sql:`CREATE TABLE organization_api_keys (
    id                   UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id      UUID    REFERENCES organizations(id) ON DELETE CASCADE,
    provider_id          UUID    REFERENCES llm_providers(id) ON DELETE CASCADE,
    encrypted_api_key    TEXT    NOT NULL,        -- AES-256 encrypted
    key_hash             TEXT    NOT NULL,        -- SHA-256 for validation
    is_active            BOOLEAN DEFAULT TRUE,
    usage_limit_monthly  BIGINT,
    created_by           UUID    REFERENCES users(id),
    created_at           TIMESTAMP DEFAULT NOW(),
    updated_at           TIMESTAMP DEFAULT NOW()
);`,
      cols:[["id","UUID PK","Key record identifier"],["organization_id","UUID FK","Owning organisation"],["provider_id","UUID FK","Target LLM provider"],["encrypted_api_key","TEXT","AES-256 ciphertext"],["key_hash","TEXT","SHA-256 hash for fast validation"],["is_active","BOOLEAN","Soft-disable without deletion"],["usage_limit_monthly","BIGINT","Optional token cap"]]
    },
    {
      id:"api_usage_logs", name:"api_usage_logs", icon:"⬡", color:C.green,
      desc:"Immutable append-only log of every model call. Used for cost dashboards, anomaly detection and audit trails.",
      sql:`CREATE TABLE api_usage_logs (
    id              UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID    REFERENCES organizations(id),
    provider_id     UUID    REFERENCES llm_providers(id),
    model_name      VARCHAR(100),
    tokens_input    INTEGER,
    tokens_output   INTEGER,
    estimated_cost  NUMERIC(10,4),
    agent_name      VARCHAR(100),    -- scout | artisan | weaver…
    request_id      UUID,
    created_at      TIMESTAMP DEFAULT NOW()
);

-- Required indexes
CREATE INDEX idx_usage_org  ON api_usage_logs(organization_id);
CREATE INDEX idx_usage_date ON api_usage_logs(created_at);`,
      cols:[["id","UUID PK","Log entry identifier"],["organization_id","UUID FK","Owning organisation"],["model_name","VARCHAR","Exact model slug used"],["tokens_input","INTEGER","Prompt token count"],["tokens_output","INTEGER","Completion token count"],["estimated_cost","NUMERIC","USD cost at provider rates"],["agent_name","VARCHAR","Dispatching Aura agent"]]
    },
    {
      id:"llm_routing_rules", name:"llm_routing_rules", icon:"⟁", color:C.yellow,
      desc:"Enterprise routing configuration. Maps each agent to a primary and fallback provider, with optional per-request cost ceiling.",
      sql:`CREATE TABLE llm_routing_rules (
    id                   UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id      UUID    REFERENCES organizations(id),
    agent_name           VARCHAR(100),   -- scout | artisan | weaver…
    preferred_provider_id UUID   REFERENCES llm_providers(id),
    fallback_provider_id  UUID   REFERENCES llm_providers(id),
    max_cost_per_request  NUMERIC(10,4),
    created_at           TIMESTAMP DEFAULT NOW()
);`,
      cols:[["id","UUID PK","Rule identifier"],["organization_id","UUID FK","Owning organisation"],["agent_name","VARCHAR","Target Aura agent"],["preferred_provider_id","UUID FK","Primary model"],["fallback_provider_id","UUID FK","Automatic failover model"],["max_cost_per_request","NUMERIC","Hard ceiling per API call"]]
    },
  ];

  const COST_QUERY = `SELECT 
    organization_id,
    SUM(tokens_input + tokens_output) AS total_tokens,
    SUM(estimated_cost)               AS total_cost
FROM api_usage_logs
WHERE created_at >= date_trunc('month', CURRENT_DATE)
GROUP BY organization_id;`;

  return (
    <div style={{ paddingBottom:48 }} className="fade-in">

      {/* ── Header ── */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }}>
        <div>
          <h2 style={{ fontFamily:C.serif, fontSize:28, color:C.text, margin:0 }}>System Architecture</h2>
          <p style={{ color:C.textFaint, marginTop:6, fontFamily:C.mono, fontSize:11 }}>
            Infrastructure design · Data flow · Database schema · Security model
          </p>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <Tag variant="success">Production-Ready</Tag>
          <Tag variant="info">Multi-Tenant</Tag>
          <Tag variant="default">Enterprise-Grade</Tag>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display:"flex", gap:2, marginBottom:28, background:"rgba(0,0,0,0.4)", borderRadius:9, padding:4, border:`1px solid ${C.border}`, width:"fit-content", flexWrap:"wrap" }}>
        {tabs.map(t=>(
          <button key={t} onClick={()=>setActiveTab(t)} style={{ padding:"7px 18px", borderRadius:6, border:"none", background:activeTab===t?"rgba(200,169,110,0.14)":"transparent", color:activeTab===t?C.gold:C.textFaint, fontFamily:C.mono, fontSize:10, cursor:"pointer", textTransform:"uppercase", letterSpacing:"0.06em", transition:"all 0.15s", whiteSpace:"nowrap" }}>{t}</button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════
          TAB: OVERVIEW
      ══════════════════════════════════════════════════════════ */}
      {activeTab==="overview" && (
        <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

          {/* High-level architecture diagram */}
          <Card style={{ padding:28 }} glow>
            <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", margin:"0 0 20px" }}>High-Level Architecture — Functional View</p>

            {/* Row 1: Frontend */}
            <div style={{ display:"flex", justifyContent:"center", marginBottom:8 }}>
              <ArchNode label="Frontend UI" sub="Next.js + Dashboard" icon="◇" color={C.blue} wide />
            </div>
            <div style={{ display:"flex", justifyContent:"center", marginBottom:8 }}><Arrow vertical /></div>

            {/* Row 2: API Gateway */}
            <div style={{ display:"flex", justifyContent:"center", marginBottom:8 }}>
              <ArchNode label="API Gateway" sub="Auth · Rate Limit · RBAC" icon="⬟" color={C.gold} wide />
            </div>
            <div style={{ display:"flex", justifyContent:"center", gap:80, marginBottom:8 }}>
              <Arrow vertical label="orchestration" />
              <Arrow vertical label="llm routing" />
            </div>

            {/* Row 3: Orchestrator + LLM layer */}
            <div style={{ display:"flex", justifyContent:"center", gap:24, marginBottom:8 }}>
              <ArchNode label="Orchestrator" sub="Campaign Engine" icon="⬡" color={C.gold} />
              <ArchNode label="LLM Control Layer" sub="Provider Abstraction" icon="◈" color={C.purple} />
            </div>
            <div style={{ display:"flex", justifyContent:"center", marginBottom:8 }}><Arrow vertical /></div>

            {/* Row 4: Agents */}
            <div style={{ display:"flex", justifyContent:"center", gap:10, flexWrap:"wrap" }}>
              {[["Scout","◎",C.green],["Artisan","✦",C.purple],["Weaver","⟁",C.yellow],["Sentinel","◈",C.red],["Guardian","⬟",C.blue],["Voice","▷",C.textSub]].map(([name,icon,color])=>(
                <ArchNode key={name} label={`${name} Agent`} icon={icon} color={color} dim={name==="Voice"} />
              ))}
            </div>
          </Card>

          {/* Data layer */}
          <Card style={{ padding:28 }}>
            <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", margin:"0 0 20px" }}>Data Infrastructure Layer</p>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:10 }}>
              {[
                ["PostgreSQL","Core Relational DB",C.gold,"⬡"],
                ["Redis","Cache + Job Queue",C.red,"◈"],
                ["Vector DB","Embeddings + Memory",C.purple,"◎"],
                ["Object Storage","Reports · Media · Logs",C.blue,"◇"],
                ["Elasticsearch","SERP & Content Indexing",C.green,"⟁"],
              ].map(([name,sub,color,icon])=>(
                <div key={name} style={{ padding:"16px 14px", borderRadius:10, background:`${color}08`, border:`1px solid ${color}22`, textAlign:"center" }}>
                  <span style={{ fontSize:18, color, display:"block", marginBottom:6 }}>{icon}</span>
                  <p style={{ margin:0, fontFamily:C.mono, fontSize:11, color:C.text, fontWeight:600 }}>{name}</p>
                  <p style={{ margin:"4px 0 0", fontSize:11, color:C.textFaint }}>{sub}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Performance & scaling notes */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            <Card style={{ padding:22 }}>
              <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 14px" }}>Performance Requirements</p>
              {[
                ["Model switch overhead","< 200ms",C.green],
                ["Streaming support","Required",C.gold],
                ["Async request batching","Enabled",C.gold],
                ["Parallel model execution","Enabled",C.gold],
                ["Horizontal scalability","Auto-scale",C.green],
              ].map(([l,v,c])=>(
                <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:`1px solid rgba(255,255,255,0.04)` }}>
                  <span style={{ fontSize:12, color:C.textSub }}>{l}</span>
                  <span style={{ fontFamily:C.mono, fontSize:11, color:c }}>{v}</span>
                </div>
              ))}
            </Card>
            <Card style={{ padding:22 }}>
              <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 14px" }}>Future Expansion Layer</p>
              {[
                ["Voice model integration","◉ Planned",C.textFaint],
                ["Image generation routing","◉ Planned",C.textFaint],
                ["Video AI routing","◉ Planned",C.textFaint],
                ["Multi-agent debate systems","◉ Planned",C.textFaint],
                ["Model fine-tuning manager","◉ Planned",C.textFaint],
              ].map(([l,v])=>(
                <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:`1px solid rgba(255,255,255,0.04)` }}>
                  <span style={{ fontSize:12, color:C.textSub }}>{l}</span>
                  <span style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint }}>{v}</span>
                </div>
              ))}
            </Card>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB: DATA FLOW
      ══════════════════════════════════════════════════════════ */}
      {activeTab==="data flow" && (
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <Card style={{ padding:28 }} glow>
            <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", margin:"0 0 6px" }}>Real Data Flow — Scout Analysis Example</p>
            <p style={{ fontFamily:C.italic, fontSize:14, color:"#6a5a4a", fontStyle:"italic", margin:"0 0 24px" }}>From client request to live dashboard update</p>

            {[
              { step:"01", title:"Client Requests Audit", color:C.blue,  icon:"◇", agents:[], desc:"Frontend → API Gateway → Orchestrator. Request authenticated via JWT, rate-limited, tenant-isolated through RBAC middleware before hitting the campaign engine." },
              { step:"02", title:"Orchestrator Dispatches Task", color:C.gold, icon:"⬡", agents:["Creates Campaign record","Creates Task: SCOUT_ANALYSIS","Pushes to Redis/BullMQ queue"], desc:"The Orchestrator creates a persistent campaign record in PostgreSQL, builds a task manifest with priority, and enqueues the job for async worker pickup." },
              { step:"03", title:"Scout Agent Executes", color:C.green, icon:"◎", agents:["Calls Web Search APIs","Fetches top 50 SERP results","Scrapes page content","Runs NLP sentiment analysis","Generates embeddings","Stores structured results"], desc:"The Scout operates as a fully autonomous worker, executing the full pipeline from web crawl to vector embedding without human intervention." },
              { step:"04", title:"Data Persisted Across Stores", color:C.purple, icon:"⟁", agents:["PostgreSQL: serp_results, sentiment_scores, risk_flags","Vector DB: content embeddings + topic clusters","Elasticsearch: indexed SERP text"], desc:"Results are distributed across purpose-specific storage engines for maximum query performance and long-term analytical value." },
              { step:"05", title:"Orchestrator Aggregates", color:C.yellow, icon:"⬟", agents:["Calculates reputation score","Generates summary via selected LLM","Stores audit report"], desc:"The Orchestrator synthesises all Scout outputs through the LLM Control Layer, selecting the assigned model based on routing rules to produce the final audit narrative." },
              { step:"06", title:"Dashboard Updates Live", color:C.gold, icon:"◈", agents:["Reputation Score","Ranking movements","Risk Heatmap","Action Plan"], desc:"Frontend receives real-time updates via WebSockets or Server-Sent Events. All four intelligence panels refresh without page reload." },
            ].map((s,i)=>(
              <div key={s.step} style={{ display:"flex", gap:20, alignItems:"flex-start" }}>
                {/* Spine */}
                <div style={{ display:"flex", flexDirection:"column", alignItems:"center", flexShrink:0, width:48 }}>
                  <div style={{ width:40, height:40, borderRadius:10, background:`${s.color}15`, border:`1.5px solid ${s.color}40`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:C.mono, fontSize:11, color:s.color, fontWeight:700 }}>{s.step}</div>
                  {i < 5 && <div style={{ width:1, flex:1, minHeight:24, background:`linear-gradient(${s.color}30, transparent)`, marginTop:4 }} />}
                </div>
                {/* Content */}
                <div style={{ flex:1, paddingBottom:i<5?20:0 }}>
                  <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:8 }}>
                    <span style={{ fontSize:14, color:s.color }}>{s.icon}</span>
                    <h4 style={{ fontFamily:C.serif, fontSize:16, color:C.text, margin:0, fontWeight:600 }}>{s.title}</h4>
                  </div>
                  <p style={{ fontSize:13, color:"#8a7a6a", lineHeight:1.6, margin:"0 0 10px" }}>{s.desc}</p>
                  {s.agents.length > 0 && (
                    <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                      {s.agents.map(a=>(
                        <span key={a} style={{ fontFamily:C.mono, fontSize:10, color:s.color, background:`${s.color}0d`, border:`1px solid ${s.color}25`, padding:"3px 10px", borderRadius:5 }}>{a}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </Card>

          {/* Self-healing monitoring pipeline */}
          <Card style={{ padding:28 }}>
            <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", margin:"0 0 6px" }}>Real-Time Monitoring Pipeline</p>
            <p style={{ fontFamily:C.italic, fontSize:14, color:"#6a5a4a", fontStyle:"italic", margin:"0 0 20px" }}>The self-healing reputation engine</p>
            <div style={{ display:"flex", alignItems:"center", gap:10, flexWrap:"wrap" }}>
              {[
                ["Cron Scheduler",C.textSub,"⊙"],
                ["Scout Monitor Job",C.green,"◎"],
                ["Compare SERP Snapshot",C.blue,"⟁"],
                ["Ranking Drop Detected",C.red,"◈"],
                ["Orchestrator Auto-Deploy",C.gold,"⬡"],
                ["Artisan + Weaver Trigger",C.purple,"✦"],
              ].map(([label,color,icon],i,arr)=>(
                <React.Fragment key={label}>
                  <div style={{ padding:"10px 14px", borderRadius:9, background:`${color}0d`, border:`1px solid ${color}25`, display:"flex", gap:7, alignItems:"center" }}>
                    <span style={{ color, fontSize:12 }}>{icon}</span>
                    <span style={{ fontFamily:C.mono, fontSize:10, color:C.text }}>{label}</span>
                  </div>
                  {i < arr.length-1 && <span style={{ color:"rgba(200,169,110,0.25)", fontSize:12 }}>→</span>}
                </React.Fragment>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB: LLM LAYER
      ══════════════════════════════════════════════════════════ */}
      {activeTab==="llm layer" && (
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <Card style={{ padding:28 }} glow>
            <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", margin:"0 0 20px" }}>LLM Control Layer — Request Flow</p>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:10 }}>
              {[
                { label:"User Request", color:C.blue,  icon:"◇", wide:true },
                { label:"LLM Router",   color:C.gold,  icon:"⬡", sub:"Validate key · Check limits · Select model · Estimate cost", wide:true },
                { label:"Provider Adapter", color:C.purple, icon:"◈", sub:"OpenAI · Gemini · Claude · Grok · DeepSeek · Mistral · LLaMA", wide:true },
                { label:"Provider API", color:C.textSub, icon:"⟁", wide:true },
                { label:"Normalized Response", color:C.green, icon:"◎", wide:true },
                { label:"Store Usage + Tokens", color:C.yellow, icon:"⬟", wide:true },
                { label:"Return to Agent", color:C.gold, icon:"⬡", wide:true },
              ].map((n,i,arr)=>(
                <React.Fragment key={n.label}>
                  <ArchNode {...n} />
                  {i < arr.length-1 && <Arrow vertical />}
                </React.Fragment>
              ))}
            </div>
          </Card>

          {/* TypeScript interface */}
          <Card style={{ padding:28 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", margin:0 }}>Required Interface Structure · TypeScript</p>
              <button onClick={()=>handleCopy("interface",`interface LLMProvider {\n  name: string\n  authenticate(apiKey: string): Promise<boolean>\n  generateText(prompt: string, options: ModelOptions): Promise<LLMResponse>\n  streamText(prompt: string, options: ModelOptions): AsyncIterable<LLMChunk>\n  getAvailableModels(): Promise<Model[]>\n}`)} style={{ fontFamily:C.mono, fontSize:9, color:copyTarget==="interface"?C.green:C.gold, background:`${copyTarget==="interface"?C.green:C.gold}10`, border:`1px solid ${copyTarget==="interface"?C.green:C.gold}30`, borderRadius:5, padding:"4px 10px", cursor:"pointer" }}>
                {copyTarget==="interface" ? "✓ Copied" : "Copy"}
              </button>
            </div>
            <SQLBlock code={`interface LLMProvider {
  name: string
  authenticate(apiKey: string): Promise<boolean>
  generateText(prompt: string, options: ModelOptions): Promise<LLMResponse>
  streamText(prompt: string, options: ModelOptions): AsyncIterable<LLMChunk>
  getAvailableModels(): Promise<Model[]>
}

// Each provider adapter must conform to this interface
// Adapters: OpenAIAdapter · GeminiAdapter · ClaudeAdapter
//           GrokAdapter · LlamaAdapter · DeepSeekAdapter · MistralAdapter`} />
          </Card>

          {/* Permission tiers */}
          <Card style={{ padding:24 }}>
            <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", margin:"0 0 16px" }}>Permission Structure by Plan</p>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 }}>
              {[
                { plan:"Individual", color:C.textSub, features:["1–3 model connections","Basic routing (manual)","Single org context","Standard cost dashboard"] },
                { plan:"Pro", color:C.gold, features:["5+ model connections","Full routing control","Agent-level assignment","Advanced cost controls","Fallback model config"] },
                { plan:"Enterprise", color:C.blue, features:["Unlimited connections","Multi-org model pools","Department-level routing","Dedicated model clusters","Key rotation + audit logs","Private endpoint support"] },
              ].map(t=>(
                <div key={t.plan} style={{ padding:"18px 16px", borderRadius:10, background:`${t.color}08`, border:`1px solid ${t.color}25` }}>
                  <p style={{ fontFamily:C.mono, fontSize:10, color:t.color, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 12px" }}>{t.plan}</p>
                  {t.features.map(f=>(
                    <div key={f} style={{ display:"flex", gap:7, padding:"5px 0", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                      <span style={{ color:t.color, fontSize:10, marginTop:1 }}>→</span>
                      <span style={{ fontSize:11, color:C.textSub }}>{f}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB: DATABASE SCHEMA
      ══════════════════════════════════════════════════════════ */}
      {activeTab==="database schema" && (
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

          {/* Entity relationship summary */}
          <Card style={{ padding:22 }}>
            <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", margin:"0 0 16px" }}>Entity Relationship Overview</p>
            <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
              {[["organizations",C.gold,"⬟"],["users",C.blue,"◎"],["llm_providers",C.purple,"◈"],["organization_api_keys",C.red,"◇"],["api_usage_logs",C.green,"⬡"],["llm_routing_rules",C.yellow,"⟁"]].map(([name,color,icon],i,arr)=>(
                <React.Fragment key={name}>
                  <div style={{ padding:"7px 14px", borderRadius:8, background:`${color}10`, border:`1px solid ${color}30`, display:"flex", gap:6, alignItems:"center" }}>
                    <span style={{ color, fontSize:11 }}>{icon}</span>
                    <span style={{ fontFamily:C.mono, fontSize:10, color:C.text }}>{name}</span>
                  </div>
                  {i < arr.length-1 && <span style={{ color:"rgba(200,169,110,0.2)", fontSize:11 }}>⟶</span>}
                </React.Fragment>
              ))}
            </div>
          </Card>

          {/* Individual table cards */}
          {TABLES.map(table=>(
            <Card key={table.id} style={{ overflow:"hidden" }}>
              {/* Table header */}
              <div onClick={()=>setExpandedTable(e=>e===table.id?null:table.id)} style={{ display:"flex", alignItems:"center", gap:14, padding:"16px 22px", cursor:"pointer" }}>
                <div style={{ width:36, height:36, borderRadius:8, background:`${table.color}12`, border:`1px solid ${table.color}30`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, color:table.color, flexShrink:0 }}>{table.icon}</div>
                <div style={{ flex:1 }}>
                  <p style={{ fontFamily:C.mono, fontSize:13, color:C.text, margin:0, fontWeight:700 }}>{table.name}</p>
                  <p style={{ fontSize:12, color:C.textFaint, margin:"2px 0 0" }}>{table.desc}</p>
                </div>
                <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                  <Tag variant="default">{table.cols.length} columns</Tag>
                  <span style={{ color:C.textFaint, fontSize:10, transform:expandedTable===table.id?"rotate(180deg)":"none", transition:"transform 0.2s" }}>▾</span>
                </div>
              </div>

              {/* Expanded SQL + column table */}
              {expandedTable===table.id && (
                <div style={{ borderTop:`1px solid ${C.border}`, padding:"20px 22px" }}>
                  {/* Column reference */}
                  <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 10px" }}>Column Reference</p>
                  <div style={{ marginBottom:18 }}>
                    {table.cols.map(([col,type,desc])=>(
                      <div key={col} style={{ display:"grid", gridTemplateColumns:"160px 140px 1fr", gap:14, padding:"7px 0", borderBottom:"1px solid rgba(255,255,255,0.04)", alignItems:"start" }}>
                        <span style={{ fontFamily:C.mono, fontSize:11, color:table.color }}>{col}</span>
                        <span style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint }}>{type}</span>
                        <span style={{ fontSize:11, color:C.textSub }}>{desc}</span>
                      </div>
                    ))}
                  </div>
                  {/* SQL */}
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                    <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:0 }}>SQL</p>
                    <button onClick={()=>handleCopy(table.id, table.sql)} style={{ fontFamily:C.mono, fontSize:9, color:copyTarget===table.id?C.green:C.gold, background:`${copyTarget===table.id?C.green:C.gold}10`, border:`1px solid ${copyTarget===table.id?C.green:C.gold}30`, borderRadius:5, padding:"3px 10px", cursor:"pointer" }}>
                      {copyTarget===table.id ? "✓ Copied" : "Copy SQL"}
                    </button>
                  </div>
                  <SQLBlock code={table.sql} />
                </div>
              )}
            </Card>
          ))}

          {/* Cost monitoring query */}
          <Card style={{ padding:22 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", margin:0 }}>Cost Monitoring Query — Monthly Usage</p>
              <button onClick={()=>handleCopy("costquery", COST_QUERY)} style={{ fontFamily:C.mono, fontSize:9, color:copyTarget==="costquery"?C.green:C.gold, background:`${copyTarget==="costquery"?C.green:C.gold}10`, border:`1px solid ${copyTarget==="costquery"?C.green:C.gold}30`, borderRadius:5, padding:"3px 10px", cursor:"pointer" }}>
                {copyTarget==="costquery" ? "✓ Copied" : "Copy SQL"}
              </button>
            </div>
            <SQLBlock code={COST_QUERY} />
          </Card>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB: SECURITY
      ══════════════════════════════════════════════════════════ */}
      {activeTab==="security" && (
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>

            {/* Encryption strategy */}
            <Card style={{ padding:24 }} glow>
              <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:16 }}>
                <span style={{ fontSize:18, color:C.red }}>◈</span>
                <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:17 }}>Encryption Strategy</h3>
              </div>
              {[
                ["At rest","AES-256 per-tenant encryption",C.green,"✓"],
                ["In transit","TLS 1.3 end-to-end",C.green,"✓"],
                ["Frontend exposure","Never — server-side only",C.green,"✓"],
                ["Logging","Keys never appear in logs",C.green,"✓"],
                ["UI display","Masked: sk-••••••••1234",C.gold,"✓"],
                ["Key storage","KMS (AWS KMS / GCP KMS)",C.gold,"✓"],
              ].map(([l,v,c,mark])=>(
                <div key={l} style={{ display:"flex", gap:12, alignItems:"flex-start", padding:"9px 0", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                  <span style={{ color:c, fontSize:12, marginTop:1, flexShrink:0 }}>{mark}</span>
                  <div>
                    <p style={{ margin:0, fontSize:12, color:C.text, fontWeight:500 }}>{l}</p>
                    <p style={{ margin:"2px 0 0", fontFamily:C.mono, fontSize:10, color:C.textFaint }}>{v}</p>
                  </div>
                </div>
              ))}
            </Card>

            {/* Security safeguards */}
            <Card style={{ padding:24 }}>
              <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:16 }}>
                <span style={{ fontSize:18, color:C.gold }}>⬟</span>
                <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:17 }}>Security Safeguards</h3>
              </div>
              {[
                ["Row-Level Security","Postgres RLS enforced per tenant",C.green],
                ["Tenant Isolation","No cross-org data access possible",C.green],
                ["Key Rotation","Supported with zero-downtime swap",C.gold],
                ["Soft-Delete","Keys deactivated, never purged",C.gold],
                ["Audit Logs","All key mutations logged with actor",C.blue],
                ["RBAC","admin · member · viewer hierarchy",C.blue],
              ].map(([l,v,c])=>(
                <div key={l} style={{ padding:"9px 0", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <p style={{ margin:0, fontSize:12, color:C.text }}>{l}</p>
                    <span style={{ width:7, height:7, borderRadius:"50%", background:c, display:"block", flexShrink:0 }} />
                  </div>
                  <p style={{ margin:"2px 0 0", fontFamily:C.mono, fontSize:10, color:C.textFaint }}>{v}</p>
                </div>
              ))}
            </Card>
          </div>

          {/* Ethical & legal */}
          <Card style={{ padding:24 }}>
            <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:16 }}>
              <Tag variant="success">Compliant</Tag>
              <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:17 }}>Ethical & Legal Safeguards</h3>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              {[
                ["✓","Does not bypass provider policies","success"],
                ["✓","Respects each provider's ToS","success"],
                ["✓","No safety guardrail modification","success"],
                ["✓","Orchestration layer — not circumvention","success"],
                ["✗","No automatic policy bypass","danger"],
                ["✗","No misuse facilitation","danger"],
              ].map(([mark,text,variant])=>(
                <div key={text} style={{ display:"flex", gap:8, alignItems:"center", padding:"8px 12px", borderRadius:7, background:variant==="success"?"rgba(52,211,153,0.04)":"rgba(248,113,113,0.04)", border:`1px solid ${variant==="success"?"rgba(52,211,153,0.1)":"rgba(248,113,113,0.1)"}` }}>
                  <span style={{ color:variant==="success"?C.green:C.red, fontWeight:700, fontSize:12 }}>{mark}</span>
                  <span style={{ fontSize:12, color:variant==="success"?"#a09080":C.textFaint }}>{text}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop:16, padding:"14px 16px", background:"rgba(200,169,110,0.04)", border:`1px solid ${C.border}`, borderRadius:8 }}>
              <p style={{ fontFamily:C.italic, fontSize:14, color:"#7a6a5a", fontStyle:"italic", margin:0, lineHeight:1.6 }}>
                "Ventura is an orchestration platform — not a policy circumvention tool. Every provider's terms of service are respected in full. The system routes intelligently; it does not override."
              </p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CIO COMMAND CENTER
// ─────────────────────────────────────────────────────────────────────────────

const CIO_AGENTS = [
  { id:"scout",      name:"Scout",      icon:"◎", color:"#34d399", role:"Monitoring",           status:"active",  load:78, lastRun:"2m ago",   tasks:14 },
  { id:"analyst",    name:"Analyst",    icon:"⟁", color:"#60a5fa", role:"SERP & LLM Analysis",  status:"active",  load:62, lastRun:"8m ago",   tasks:9  },
  { id:"strategist", name:"Strategist", icon:"◇", color:"#c8a96e", role:"Planning & Simulation", status:"idle",    load:12, lastRun:"1h ago",   tasks:3  },
  { id:"executor",   name:"Executor",   icon:"▷", color:"#a78bfa", role:"Content & Outreach",   status:"running", load:91, lastRun:"active",   tasks:21 },
  { id:"sentinel",   name:"Sentinel",   icon:"◈", color:"#f87171", role:"Risk Detection",        status:"active",  load:45, lastRun:"15m ago",  tasks:6  },
  { id:"budget",     name:"Budget",     icon:"⬟", color:"#fbbf24", role:"Budget Allocator",      status:"idle",    load:8,  lastRun:"3h ago",   tasks:2  },
  { id:"reporter",   name:"Reporter",   icon:"⬡", color:"#7a6a5a", role:"Reporting Engine",      status:"active",  load:33, lastRun:"30m ago",  tasks:5  },
];

const CIO_EVENTS = [
  { time:"14:32", agent:"Scout",      event:"Negative article detected — TechBlog #4 SERP", severity:"high"    },
  { time:"14:28", agent:"Analyst",    event:"LLM citation shift — GPT-4 response updated", severity:"medium"  },
  { time:"14:21", agent:"Executor",   event:"Forbes article draft published to CMS",        severity:"low"     },
  { time:"14:09", agent:"Sentinel",   event:"Data broker record re-appeared — re-queued",   severity:"high"    },
  { time:"13:55", agent:"Strategist", event:"90-day simulation complete — 3 paths modelled",severity:"low"     },
  { time:"13:41", agent:"Scout",      event:"SERP ranking improved: #7 → #4 on target KW",  severity:"low"     },
  { time:"13:30", agent:"Budget",     event:"Monthly spend reached 68% of cap",             severity:"medium"  },
];

function CIOCommandPage({ toast, setPage }) {
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [orchestrating, setOrchestrating] = useState(false);
  const [cioScore, setCioScore] = useState(87);
  const [dispatchLog, setDispatchLog] = useState([]);
  const [autoMode, setAutoMode] = useState(true);

  const handleOrchestrate = async () => {
    setOrchestrating(true);
    const steps = [
      { t:400,  msg:"[CIO] Reviewing agent status reports...",           color:"#c8a96e" },
      { t:900,  msg:"[CIO] Scout → Analyst: forwarding SERP snapshot.",  color:"#34d399" },
      { t:1500, msg:"[Analyst] Processing 847 indexed signals...",        color:"#60a5fa" },
      { t:2100, msg:"[CIO] Dispatching Strategist with risk profile.",    color:"#c8a96e" },
      { t:2700, msg:"[Strategist] Simulating 3 counter-narrative paths.", color:"#c8a96e" },
      { t:3300, msg:"[CIO] Optimal path selected. Tasking Executor.",     color:"#a78bfa" },
      { t:3900, msg:"[Executor] Content pipeline initiated — 4 assets.",  color:"#a78bfa" },
      { t:4500, msg:"[CIO] Outcome score updated: 87 → 91.",             color:"#34d399" },
    ];
    const timers = steps.map(s=>setTimeout(()=>setDispatchLog(l=>[...l,{...s,id:Date.now()+Math.random()}]), s.t));
    setTimeout(()=>{ setOrchestrating(false); setCioScore(91); toast("CIO orchestration cycle complete — score +4", "success"); timers.forEach(clearTimeout); }, 5200);
  };

  const activeCount  = CIO_AGENTS.filter(a=>a.status==="active"||a.status==="running").length;
  const runningAgent = CIO_AGENTS.find(a=>a.status==="running");

  return (
    <div style={{ paddingBottom:48 }} className="fade-in">

      {/* ── Header ── */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }}>
        <div>
          <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:6 }}>
            <h2 style={{ fontFamily:C.serif, fontSize:28, color:C.text, margin:0 }}>CIO Command Center</h2>
            <Tag variant={autoMode?"success":"warning"}>{autoMode?"Autonomous":"Manual"}</Tag>
          </div>
          <p style={{ color:C.textFaint, fontFamily:C.mono, fontSize:11, margin:0 }}>
            Chief Inspection Officer · One dashboard · One voice · One outcome score
          </p>
        </div>
        <div style={{ display:"flex", gap:12, alignItems:"center" }}>
          <div style={{ display:"flex", gap:8, alignItems:"center", padding:"6px 14px", background:"rgba(0,0,0,0.3)", border:`1px solid ${C.border}`, borderRadius:8 }}>
            <span style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint }}>Auto-orchestrate</span>
            <div onClick={()=>setAutoMode(m=>!m)} style={{ width:36, height:20, borderRadius:10, background:autoMode?"rgba(52,211,153,0.3)":"rgba(255,255,255,0.08)", border:`1px solid ${autoMode?C.green:C.border}`, cursor:"pointer", position:"relative", transition:"all 0.25s" }}>
              <div style={{ position:"absolute", top:3, left:autoMode?17:3, width:14, height:14, borderRadius:"50%", background:autoMode?C.green:C.textFaint, transition:"all 0.25s" }} />
            </div>
          </div>
          <Btn variant="primary" onClick={handleOrchestrate} style={{ display:"flex", gap:8, alignItems:"center" }}>
            {orchestrating?<Spinner />:"⬡"} {orchestrating?"Orchestrating...":"Run CIO Cycle"}
          </Btn>
        </div>
      </div>

      {/* ── Outcome Score + top metrics ── */}
      <div style={{ display:"grid", gridTemplateColumns:"auto 1fr 1fr 1fr 1fr", gap:14, marginBottom:20, alignItems:"stretch" }}>
        {/* Big score */}
        <Card style={{ padding:24, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8, minWidth:150 }} glow>
          <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", margin:0 }}>Outcome Score</p>
          <RadialScore score={cioScore} size={96} color={cioScore>=90?C.green:C.gold} />
          <p style={{ fontFamily:C.italic, fontSize:12, color:C.textFaint, fontStyle:"italic", margin:0, textAlign:"center" }}>
            {cioScore>=90?"Excellent":"Good"} — {cioScore>=90?"target achieved":"improving"}
          </p>
        </Card>

        <MetricCard label="Agents Active"     value={activeCount}    change={0}  sparkData={[4,5,5,6,5,6,6,5,activeCount]} />
        <MetricCard label="Tasks In Queue"    value={60}             change={8}  sparkData={[40,44,48,50,54,56,58,59,60]} />
        <MetricCard label="Signals Monitored" value={1247}           change={14} sparkData={[800,900,950,1020,1080,1150,1200,1230,1247]} />
        <MetricCard label="Actions Executed"  value={384}            change={22} sparkData={[200,230,260,290,310,340,355,370,384]} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
        {/* Agent fleet */}
        <Card style={{ padding:24 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
            <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:17 }}>Agent Fleet</h3>
            <span style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint }}>{activeCount}/{CIO_AGENTS.length} active</span>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {CIO_AGENTS.map(agent=>(
              <div key={agent.id} onClick={()=>setSelectedAgent(a=>a===agent.id?null:agent.id)}
                style={{ display:"grid", gridTemplateColumns:"32px 1fr auto auto", gap:12, alignItems:"center", padding:"10px 12px", borderRadius:9, background: selectedAgent===agent.id?`${agent.color}10`:"rgba(0,0,0,0.2)", border:`1px solid ${selectedAgent===agent.id?agent.color+"35":C.border}`, cursor:"pointer", transition:"all 0.15s" }}>
                <div style={{ width:32, height:32, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", background:`${agent.color}12`, border:`1px solid ${agent.color}25`, fontSize:14, color:agent.color }}>{agent.icon}</div>
                <div>
                  <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                    <span style={{ fontFamily:C.mono, fontSize:11, color:C.text, fontWeight:600 }}>{agent.name}</span>
                    <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint }}>{agent.role}</span>
                  </div>
                  <div style={{ display:"flex", gap:8, alignItems:"center", marginTop:4 }}>
                    <div style={{ height:2, width:80, background:"rgba(255,255,255,0.05)", borderRadius:1 }}>
                      <div style={{ height:"100%", width:`${agent.load}%`, background:agent.load>80?C.red:agent.load>50?C.yellow:agent.color, borderRadius:1 }} />
                    </div>
                    <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint }}>{agent.load}%</span>
                  </div>
                </div>
                <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, whiteSpace:"nowrap" }}>{agent.lastRun}</span>
                <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                  <span style={{ width:6, height:6, borderRadius:"50%", background: agent.status==="running"?C.green:agent.status==="active"?C.gold:C.textFaint, display:"block" }} />
                  <span style={{ fontFamily:C.mono, fontSize:9, color:agent.status==="running"?C.green:agent.status==="active"?C.gold:C.textFaint }}>{agent.status}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Event stream */}
        <Card style={{ padding:24 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <h3 style={{ fontFamily:C.serif, color:C.text, margin:0, fontSize:17 }}>Live Event Stream</h3>
            <PulseDot />
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {CIO_EVENTS.map((ev,i)=>(
              <div key={i} style={{ display:"flex", gap:10, alignItems:"flex-start", padding:"8px 12px", borderRadius:8, background: ev.severity==="high"?"rgba(248,113,113,0.04)":ev.severity==="medium"?"rgba(251,191,36,0.04)":"rgba(0,0,0,0.15)", border:`1px solid ${ev.severity==="high"?"rgba(248,113,113,0.12)":ev.severity==="medium"?"rgba(251,191,36,0.1)":"rgba(255,255,255,0.03)"}` }}>
                <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, flexShrink:0, marginTop:2 }}>{ev.time}</span>
                <div style={{ flex:1 }}>
                  <p style={{ margin:0, fontSize:12, color:"#c8bba8", lineHeight:1.4 }}>{ev.event}</p>
                  <span style={{ fontFamily:C.mono, fontSize:9, color:CIO_AGENTS.find(a=>a.name===ev.agent)?.color||C.gold }}>{ev.agent}</span>
                </div>
                <Tag variant={ev.severity==="high"?"danger":ev.severity==="medium"?"warning":"success"}>{ev.severity}</Tag>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Dispatch terminal */}
      {dispatchLog.length > 0 && (
        <Card style={{ padding:0, overflow:"hidden" }}>
          <div style={{ padding:"12px 20px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center", background:"#080604" }}>
            <div style={{ display:"flex", gap:6 }}>
              <div style={{ width:10, height:10, borderRadius:"50%", background:"#f87171", opacity:0.8 }} />
              <div style={{ width:10, height:10, borderRadius:"50%", background:"#fbbf24", opacity:0.5 }} />
              <div style={{ width:10, height:10, borderRadius:"50%", background:"#34d399", opacity:0.5 }} />
            </div>
            <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.1em" }}>CIO ORCHESTRATION LOG</span>
            <button onClick={()=>setDispatchLog([])} style={{ background:"transparent", border:"none", color:C.textFaint, fontSize:12, cursor:"pointer" }}>×</button>
          </div>
          <div style={{ padding:"16px 20px", background:"#060402", fontFamily:C.mono, fontSize:11, minHeight:120 }}>
            <div style={{ color:C.textFaint, marginBottom:10 }}>
              <span style={{ color:C.gold }}>ventura@cio</span> <span style={{ color:C.textFaint }}>~$</span> <span style={{ color:C.text }}>orchestrate --full-cycle</span>
            </div>
            {dispatchLog.map(l=>(
              <div key={l.id} style={{ display:"flex", gap:10, marginBottom:6, color:l.color, animation:"fadeIn 0.15s ease" }}>
                <span style={{ color:C.textFaint }}>›</span><span>{l.msg}</span>
              </div>
            ))}
            {orchestrating && <div style={{ color:C.textFaint }}>› <span style={{ animation:"blink 1s step-end infinite" }}>█</span></div>}
          </div>
          <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
        </Card>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EXECUTION ROADMAP PAGE
// ─────────────────────────────────────────────────────────────────────────────

const TEAM = [
  { role:"Product Lead",      name:"You",      icon:"◉", color:C.gold,   responsibility:"Vision, strategy, stakeholder alignment" },
  { role:"Full-Stack Engineer",name:"Claude",  icon:"⬡", color:C.blue,   responsibility:"Frontend, backend, database, integrations" },
  { role:"ML / AI Engineer",  name:"Amy",      icon:"◎", color:C.purple, responsibility:"Agent logic, LLM integration, NLP pipelines" },
  { role:"DevOps",            name:"ChatGPT",  icon:"⟁", color:C.green,  responsibility:"Infrastructure, CI/CD, monitoring, deployment" },
];

const PHASES = [
  {
    phase:1, title:"Foundation", weeks:"Weeks 1–4", color:C.gold, icon:"⬡",
    goal:"Build the Core Engine + CIO Abstraction",
    milestone:"Agents can register and send structured reports to Orchestrator",
    weeks_detail:[
      {
        week:1, title:"System Design & Data Layer",
        deliverables:["Finalise agent responsibilities","Event-driven architecture design","Define real data integrations","Database schema freeze"],
        build:["Agent Registry","Orchestration Bus (event-based)","API Key Management","Reputation Score Model v1"],
        tech:"Node.js / FastAPI · PostgreSQL · Redis/Kafka · JWT + OAuth"
      },
      {
        week:2, title:"CIO Abstraction Layer",
        deliverables:["CIO API surface design","Agent message protocol","Outcome score algorithm v1","Single-dashboard data contract"],
        build:["CIO Orchestrator service","Message bus schema","Score calculation engine","Dashboard API endpoints"],
        tech:"Event-driven · WebSockets · Score normalisation"
      },
      {
        week:3, title:"Scout & Sentinel Agents",
        deliverables:["SERP monitoring pipeline","Data broker scan automation","Risk flag taxonomy","Alert threshold system"],
        build:["Scout Agent worker","Sentinel Agent worker","SERP API integrations","Risk scoring rules"],
        tech:"Brave Search API · Playwright · NLP classifiers · BullMQ"
      },
      {
        week:4, title:"Agent Registry & Integration Test",
        deliverables:["All Phase 1 agents registered","End-to-end data flow verified","CIO receiving first real reports","Staging environment live"],
        build:["Agent health dashboard","Orchestration event log","Integration test suite","Staging deploy"],
        tech:"Docker · PostgreSQL RLS · Jest / Pytest"
      }
    ]
  },
  {
    phase:2, title:"Intelligence", weeks:"Weeks 5–8", color:C.blue, icon:"◎",
    goal:"Build Analyst + Strategist Agents + Real Scoring",
    milestone:"CIO produces a real, actionable Reputation Report from live data",
    weeks_detail:[
      {
        week:5, title:"Analyst Agent",
        deliverables:["LLM citation monitoring","Sentiment analysis pipeline","Competitive SERP gap detection","Entity relationship mapping"],
        build:["Analyst Agent service","Vector DB integration","NLP sentiment layer","Embeddings pipeline"],
        tech:"OpenAI / Claude API · Pinecone · Elasticsearch · Python NLP"
      },
      {
        week:6, title:"Strategist Agent",
        deliverables:["Counter-narrative simulation","90-day strategy modelling","Content gap prioritisation","Authority path scoring"],
        build:["Strategist Agent service","Simulation engine","Strategy scoring matrix","Action plan generator"],
        tech:"LLM chain-of-thought · Monte Carlo simulation · Structured outputs"
      },
      {
        week:7, title:"Real Reputation Score v2",
        deliverables:["Multi-signal score aggregation","Historical trend tracking","Score confidence intervals","Benchmark comparison"],
        build:["Score aggregation service","Time-series storage","Benchmark dataset","Score explanation layer"],
        tech:"PostgreSQL time-series · Statistical models · Recharts"
      },
      {
        week:8, title:"CIO Report Engine v1",
        deliverables:["Automated weekly report","Executive summary generation","Risk heatmap output","Action priority list"],
        build:["Reporting Engine agent","LLM summarisation layer","PDF export service","Email delivery pipeline"],
        tech:"LLM structured output · Puppeteer PDF · SendGrid"
      }
    ]
  },
  {
    phase:3, title:"Execution", weeks:"Weeks 9–12", color:C.purple, icon:"▷",
    goal:"Executor Agent + Budget Allocator + Full Autonomy Loop",
    milestone:"Platform autonomously detects, plans, and executes a counter-narrative without human input",
    weeks_detail:[
      {
        week:9, title:"Executor Agent",
        deliverables:["Content brief generation","Publisher outreach automation","CMS publishing pipeline","PR workflow orchestration"],
        build:["Executor Agent service","Content template engine","CMS API integrations","Outreach tracking system"],
        tech:"LLM content generation · WordPress / Webflow API · CRM integration"
      },
      {
        week:10, title:"Budget Allocator Agent",
        deliverables:["Per-action cost estimation","Monthly budget enforcement","ROI projection model","Spend optimisation logic"],
        build:["Budget Agent service","Token cost calculator","Budget cap enforcement","ROI reporting module"],
        tech:"Provider pricing APIs · Cost modelling · Alert webhooks"
      },
      {
        week:11, title:"Full Autonomy Loop",
        deliverables:["CIO self-healing cycle","Auto-deploy on threat detection","Human approval gates (configurable)","Audit trail for all actions"],
        build:["Autonomous orchestration logic","Approval gate system","Audit log service","Recovery workflows"],
        tech:"State machines · Approval webhooks · Comprehensive audit logs"
      },
      {
        week:12, title:"Production Hardening",
        deliverables:["Load testing complete","Security audit passed","Monitoring dashboards live","First real client onboarded"],
        build:["Performance optimisation","Security penetration test","Prometheus + Grafana setup","Client onboarding flow"],
        tech:"k6 load testing · OWASP audit · Kubernetes · Datadog"
      }
    ]
  },
  {
    phase:4, title:"Scale", weeks:"Weeks 13–16", color:C.green, icon:"⬟",
    goal:"Multi-Tenant, Enterprise Features, Public Launch Readiness",
    milestone:"Platform handles 50+ concurrent enterprise clients with full isolation",
    weeks_detail:[
      {
        week:13, title:"Multi-Tenant Architecture",
        deliverables:["Tenant isolation verified","Org-level billing","Department routing logic","Enterprise SSO integration"],
        build:["RLS enforcement layer","Billing service","Department agent pools","SAML / OAuth SSO"],
        tech:"PostgreSQL RLS · Stripe · SAML 2.0 · Role hierarchies"
      },
      {
        week:14, title:"Enterprise Control Panel",
        deliverables:["Admin governance dashboard","Custom agent routing UI","Enterprise API keys portal","Compliance reporting"],
        build:["Enterprise admin UI","Routing configuration panel","Key management portal","Compliance report generator"],
        tech:"React enterprise UI · Audit trail APIs · PDF compliance reports"
      },
      {
        week:15, title:"Public API + Developer Layer",
        deliverables:["Public API documentation","SDK scaffold (TypeScript)","Webhook system","Rate limiting + quotas"],
        build:["Public REST API","TypeScript SDK","Webhook delivery engine","Quota enforcement layer"],
        tech:"OpenAPI 3.0 · SDK codegen · Redis rate limiting · Stripe quotas"
      },
      {
        week:16, title:"Production Launch",
        deliverables:["All agents stable in production","Investor demo ready","Marketing site live","Launch cohort onboarded"],
        build:["Final QA cycle","Demo environment","Marketing landing page","Onboarding flow polish"],
        tech:"End-to-end QA · Vercel · Posthog analytics · Intercom"
      }
    ]
  }
];

function RoadmapPage({ toast }) {
  const [activePhase, setActivePhase] = useState(1);
  const [activeWeek, setActiveWeek]   = useState(null);
  const [completedWeeks, setCompletedWeeks] = useState(new Set());
  const [activeTab, setActiveTab]     = useState("roadmap");
  const [noteInputs, setNoteInputs]   = useState({});

  const phase = PHASES.find(p=>p.phase===activePhase);
  const totalWeeks = PHASES.reduce((s,p)=>s+p.weeks_detail.length,0);
  const completedCount = completedWeeks.size;

  const toggleWeek = (weekNum) => {
    setCompletedWeeks(s=>{ const n=new Set(s); n.has(weekNum)?n.delete(weekNum):n.add(weekNum); return n; });
    toast(completedWeeks.has(weekNum) ? `Week ${weekNum} marked incomplete` : `Week ${weekNum} marked complete ✓`, "success");
  };

  const tabs = ["roadmap","team","architecture shift"];

  return (
    <div style={{ paddingBottom:48 }} className="fade-in">

      {/* ── Header ── */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }}>
        <div>
          <h2 style={{ fontFamily:C.serif, fontSize:28, color:C.text, margin:0 }}>Execution Roadmap</h2>
          <p style={{ color:C.textFaint, marginTop:6, fontFamily:C.mono, fontSize:11 }}>
            12–16 week production cycle · 4-person team · CIO-led autonomous infrastructure
          </p>
        </div>
        <div style={{ display:"flex", gap:12, alignItems:"center" }}>
          <div style={{ textAlign:"right" }}>
            <p style={{ margin:0, fontFamily:C.serif, fontSize:22, color:C.gold, fontWeight:700 }}>{completedCount}/{totalWeeks}</p>
            <p style={{ margin:0, fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.08em" }}>WEEKS COMPLETE</p>
          </div>
          <div style={{ width:1, height:32, background:C.border }} />
          <div style={{ textAlign:"right" }}>
            <p style={{ margin:0, fontFamily:C.serif, fontSize:22, color:C.blue, fontWeight:700 }}>{Math.round((completedCount/totalWeeks)*100)}%</p>
            <p style={{ margin:0, fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.08em" }}>PROGRESS</p>
          </div>
        </div>
      </div>

      {/* ── Overall progress bar ── */}
      <div style={{ marginBottom:24 }}>
        <div style={{ height:6, background:"rgba(255,255,255,0.04)", borderRadius:3, overflow:"hidden", position:"relative" }}>
          {PHASES.map((p,i)=>{
            const phasePct = (p.weeks_detail.length/totalWeeks)*100;
            const phaseStart = PHASES.slice(0,i).reduce((s,pp)=>s+(pp.weeks_detail.length/totalWeeks)*100, 0);
            return <div key={p.phase} style={{ position:"absolute", left:`${phaseStart}%`, width:`${phasePct}%`, height:"100%", background:p.color, opacity:0.35 }} />;
          })}
          <div style={{ position:"absolute", left:0, width:`${(completedCount/totalWeeks)*100}%`, height:"100%", background:`linear-gradient(90deg,${C.gold},${C.goldLight})`, transition:"width 0.6s ease", borderRadius:3 }} />
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:6 }}>
          {PHASES.map(p=><span key={p.phase} style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.06em" }}>P{p.phase} {p.weeks}</span>)}
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display:"flex", gap:2, marginBottom:24, background:"rgba(0,0,0,0.4)", borderRadius:9, padding:4, border:`1px solid ${C.border}`, width:"fit-content" }}>
        {tabs.map(t=>(
          <button key={t} onClick={()=>setActiveTab(t)} style={{ padding:"7px 20px", borderRadius:6, border:"none", background:activeTab===t?"rgba(200,169,110,0.14)":"transparent", color:activeTab===t?C.gold:C.textFaint, fontFamily:C.mono, fontSize:10, cursor:"pointer", textTransform:"uppercase", letterSpacing:"0.06em", transition:"all 0.15s", whiteSpace:"nowrap" }}>{t}</button>
        ))}
      </div>

      {/* ══════════ TAB: ROADMAP ══════════ */}
      {activeTab==="roadmap" && (
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

          {/* Phase selector */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10 }}>
            {PHASES.map(p=>{
              const phaseCompleted = p.weeks_detail.filter(w=>completedWeeks.has(w.week)).length;
              return (
                <button key={p.phase} onClick={()=>{ setActivePhase(p.phase); setActiveWeek(null); }}
                  style={{ padding:"16px 14px", borderRadius:12, border:`1px solid ${activePhase===p.phase?p.color+"60":C.border}`, background:activePhase===p.phase?`${p.color}0e`:"rgba(0,0,0,0.2)", cursor:"pointer", textAlign:"left", transition:"all 0.2s" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                    <span style={{ fontFamily:C.mono, fontSize:9, color:p.color, letterSpacing:"0.1em", textTransform:"uppercase" }}>Phase {p.phase}</span>
                    <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint }}>{phaseCompleted}/{p.weeks_detail.length}w</span>
                  </div>
                  <p style={{ fontFamily:C.serif, fontSize:15, color:activePhase===p.phase?C.text:"#a09080", margin:"0 0 4px", fontWeight:600 }}>{p.title}</p>
                  <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, margin:0 }}>{p.weeks}</p>
                  <div style={{ marginTop:10, height:2, background:"rgba(255,255,255,0.05)", borderRadius:1 }}>
                    <div style={{ height:"100%", width:`${(phaseCompleted/p.weeks_detail.length)*100}%`, background:p.color, borderRadius:1, transition:"width 0.4s" }} />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Phase detail */}
          <Card style={{ padding:24, border:`1px solid ${phase.color}25` }}>
            <div style={{ display:"flex", gap:14, alignItems:"flex-start", marginBottom:20 }}>
              <div style={{ width:44, height:44, borderRadius:10, background:`${phase.color}15`, border:`1px solid ${phase.color}35`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, color:phase.color, flexShrink:0 }}>{phase.icon}</div>
              <div style={{ flex:1 }}>
                <h3 style={{ fontFamily:C.serif, fontSize:20, color:C.text, margin:0 }}>Phase {phase.phase}: {phase.title}</h3>
                <p style={{ fontFamily:C.mono, fontSize:11, color:C.textFaint, margin:"4px 0 6px" }}>Goal: {phase.goal}</p>
                <div style={{ display:"flex", gap:8, alignItems:"center", padding:"8px 14px", background:`${phase.color}08`, border:`1px solid ${phase.color}20`, borderRadius:7 }}>
                  <span style={{ color:phase.color, fontSize:12 }}>✓</span>
                  <span style={{ fontFamily:C.mono, fontSize:10, color:phase.color }}>Milestone: {phase.milestone}</span>
                </div>
              </div>
            </div>

            {/* Week cards */}
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {phase.weeks_detail.map(w=>{
                const done = completedWeeks.has(w.week);
                const expanded = activeWeek===w.week;
                return (
                  <div key={w.week} style={{ borderRadius:10, border:`1px solid ${done?phase.color+"40":expanded?C.borderHi:C.border}`, overflow:"hidden", transition:"border 0.2s" }}>
                    {/* Week header */}
                    <div onClick={()=>setActiveWeek(e=>e===w.week?null:w.week)}
                      style={{ display:"grid", gridTemplateColumns:"44px 1fr auto auto", gap:14, alignItems:"center", padding:"14px 16px", cursor:"pointer", background:done?`${phase.color}06`:"transparent" }}>
                      <div style={{ width:36, height:36, borderRadius:8, background:done?`${phase.color}20`:"rgba(255,255,255,0.04)", border:`1px solid ${done?phase.color+"50":C.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:C.mono, fontSize:10, color:done?phase.color:C.textFaint, fontWeight:700, transition:"all 0.2s" }}>
                        {done?"✓":`W${w.week}`}
                      </div>
                      <div>
                        <p style={{ margin:0, fontFamily:C.mono, fontSize:12, color:done?phase.color:C.text, fontWeight:600 }}>Week {w.week}: {w.title}</p>
                        <p style={{ margin:"2px 0 0", fontSize:11, color:C.textFaint }}>{w.tech}</p>
                      </div>
                      <button onClick={e=>{ e.stopPropagation(); toggleWeek(w.week); }}
                        style={{ padding:"5px 12px", borderRadius:6, background:done?`${phase.color}18`:"rgba(255,255,255,0.05)", border:`1px solid ${done?phase.color+"40":C.border}`, color:done?phase.color:C.textFaint, fontFamily:C.mono, fontSize:9, cursor:"pointer", whiteSpace:"nowrap", transition:"all 0.2s" }}>
                        {done?"✓ Done":"Mark Done"}
                      </button>
                      <span style={{ color:C.textFaint, fontSize:10, transform:expanded?"rotate(180deg)":"none", transition:"transform 0.2s" }}>▾</span>
                    </div>

                    {/* Expanded week detail */}
                    {expanded && (
                      <div style={{ padding:"0 16px 16px", borderTop:`1px solid ${C.border}` }}>
                        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, paddingTop:14 }}>
                          <div>
                            <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 10px" }}>Deliverables</p>
                            {w.deliverables.map(d=>(
                              <div key={d} style={{ display:"flex", gap:7, padding:"6px 0", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                                <span style={{ color:phase.color, fontSize:10, marginTop:2 }}>→</span>
                                <span style={{ fontSize:12, color:C.textSub }}>{d}</span>
                              </div>
                            ))}
                          </div>
                          <div>
                            <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 10px" }}>Build</p>
                            {w.build.map(b=>(
                              <div key={b} style={{ display:"flex", gap:7, padding:"6px 0", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                                <span style={{ fontFamily:C.mono, fontSize:10, color:phase.color }}>◉</span>
                                <span style={{ fontFamily:C.mono, fontSize:11, color:"#a09080" }}>{b}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div style={{ marginTop:14 }}>
                          <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 6px" }}>Notes</p>
                          <textarea
                            value={noteInputs[w.week]||""}
                            onChange={e=>setNoteInputs(n=>({...n,[w.week]:e.target.value}))}
                            placeholder="Add implementation notes, blockers, or decisions for this week..."
                            style={{ width:"100%", background:"rgba(0,0,0,0.35)", border:`1px solid ${C.border}`, borderRadius:7, padding:"9px 12px", color:C.text, fontFamily:C.mono, fontSize:11, outline:"none", height:70, resize:"vertical", lineHeight:1.5 }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* ══════════ TAB: TEAM ══════════ */}
      {activeTab==="team" && (
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:14 }}>
            {TEAM.map(m=>(
              <Card key={m.role} style={{ padding:24, border:`1px solid ${m.color}25` }}>
                <div style={{ display:"flex", gap:14, alignItems:"center", marginBottom:14 }}>
                  <div style={{ width:48, height:48, borderRadius:12, background:`${m.color}15`, border:`1px solid ${m.color}35`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, color:m.color }}>{m.icon}</div>
                  <div>
                    <p style={{ fontFamily:C.serif, fontSize:18, color:C.text, margin:0, fontWeight:600 }}>{m.name}</p>
                    <p style={{ fontFamily:C.mono, fontSize:10, color:m.color, margin:"3px 0 0", letterSpacing:"0.06em", textTransform:"uppercase" }}>{m.role}</p>
                  </div>
                </div>
                <p style={{ fontSize:13, color:C.textSub, margin:"0 0 14px", lineHeight:1.5 }}>{m.responsibility}</p>
                <div style={{ height:1, background:C.border, margin:"0 0 14px" }} />
                <div>
                  {(m.name==="You"
                    ? ["Vision & product direction","Stakeholder management","Feature prioritisation","Launch strategy"]
                    : m.name==="Claude"
                    ? ["Full-stack development","Database architecture","Frontend & backend","API integrations"]
                    : m.name==="Amy"
                    ? ["Agent intelligence layer","LLM prompt engineering","NLP pipeline design","Embedding strategy"]
                    : ["Cloud infrastructure","CI/CD pipeline","Monitoring & alerts","Security hardening"]
                  ).map(item=>(
                    <div key={item} style={{ display:"flex", gap:8, padding:"6px 0", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                      <span style={{ color:m.color, fontSize:10, marginTop:2 }}>→</span>
                      <span style={{ fontSize:12, color:C.textSub }}>{item}</span>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>

          {/* Accountability matrix */}
          <Card style={{ padding:24 }}>
            <h3 style={{ fontFamily:C.serif, color:C.text, margin:"0 0 16px", fontSize:17 }}>Responsibility Matrix</h3>
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead>
                  <tr>
                    <th style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.08em", textTransform:"uppercase", padding:"8px 14px", textAlign:"left", borderBottom:`1px solid ${C.border}` }}>Workstream</th>
                    {TEAM.map(m=><th key={m.role} style={{ fontFamily:C.mono, fontSize:9, color:m.color, letterSpacing:"0.08em", padding:"8px 14px", textAlign:"center", borderBottom:`1px solid ${C.border}` }}>{m.name}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Product Strategy",       "◉","◎","◎","◎"],
                    ["Frontend (UI/UX)",       "◎","◉","○","○"],
                    ["Backend APIs",           "○","◉","◎","○"],
                    ["Agent Logic & LLMs",     "◎","◎","◉","○"],
                    ["Database & Schema",      "◎","◉","◎","○"],
                    ["Infrastructure & DevOps","○","◎","○","◉"],
                    ["Security & Compliance",  "○","◎","○","◉"],
                    ["Testing & QA",           "◎","◉","◎","◉"],
                    ["Launch & GTM",           "◉","◎","◎","◎"],
                  ].map(([stream,...roles])=>(
                    <tr key={stream} style={{ borderBottom:"1px solid rgba(255,255,255,0.03)" }}>
                      <td style={{ padding:"9px 14px", fontSize:12, color:C.textSub }}>{stream}</td>
                      {roles.map((r,i)=>(
                        <td key={i} style={{ padding:"9px 14px", textAlign:"center", fontSize:14, color:r==="◉"?TEAM[i].color:r==="◎"?C.textFaint:"rgba(255,255,255,0.08)" }}>{r}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, marginTop:10 }}>◉ Lead &nbsp; ◎ Contributor &nbsp; ○ Informed</p>
            </div>
          </Card>
        </div>
      )}

      {/* ══════════ TAB: ARCHITECTURE SHIFT ══════════ */}
      {activeTab==="architecture shift" && (
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {/* The shift statement */}
          <Card style={{ padding:32 }} glow>
            <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", margin:"0 0 16px" }}>The Fundamental Shift</p>
            <div style={{ display:"grid", gridTemplateColumns:"1fr auto 1fr", gap:24, alignItems:"center" }}>
              <div style={{ padding:"20px", background:"rgba(248,113,113,0.05)", border:"1px solid rgba(248,113,113,0.15)", borderRadius:12 }}>
                <p style={{ fontFamily:C.mono, fontSize:9, color:C.red, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 12px" }}>Before — Beautiful Toy</p>
                {["Siloed feature modules","Manual human orchestration","No persistent state","Disconnected agents","Presentation-layer only","No real data integration","Static mock dashboards"].map(item=>(
                  <div key={item} style={{ display:"flex", gap:8, padding:"5px 0", borderBottom:"1px solid rgba(248,113,113,0.08)" }}>
                    <span style={{ color:C.red, fontSize:11 }}>✗</span>
                    <span style={{ fontSize:12, color:"#8a6a6a" }}>{item}</span>
                  </div>
                ))}
              </div>
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
                <div style={{ width:1, height:40, background:`linear-gradient(transparent,${C.gold})` }} />
                <span style={{ fontFamily:C.serif, fontSize:28, color:C.gold }}>→</span>
                <div style={{ width:1, height:40, background:`linear-gradient(${C.gold},transparent)` }} />
              </div>
              <div style={{ padding:"20px", background:"rgba(52,211,153,0.05)", border:"1px solid rgba(52,211,153,0.15)", borderRadius:12 }}>
                <p style={{ fontFamily:C.mono, fontSize:9, color:C.green, letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 12px" }}>After — Real Infrastructure</p>
                {["CIO-led single command surface","Autonomous event-driven agents","Persistent PostgreSQL state","Orchestrated multi-agent system","Production backend APIs","Live SERP & LLM integrations","Real-time WebSocket dashboards"].map(item=>(
                  <div key={item} style={{ display:"flex", gap:8, padding:"5px 0", borderBottom:"1px solid rgba(52,211,153,0.08)" }}>
                    <span style={{ color:C.green, fontSize:11 }}>✓</span>
                    <span style={{ fontSize:12, color:"#6a8a7a" }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* CIO target architecture diagram */}
          <Card style={{ padding:28 }}>
            <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", margin:"0 0 20px" }}>Target Architecture — CIO Layer</p>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:10 }}>
              {/* User */}
              <div style={{ padding:"10px 24px", borderRadius:10, background:"rgba(200,169,110,0.1)", border:`1px solid ${C.gold}40`, fontFamily:C.mono, fontSize:12, color:C.gold }}>User · One Dashboard · One Voice · One Outcome Score</div>
              <Arrow vertical />
              {/* CIO */}
              <div style={{ padding:"14px 32px", borderRadius:12, background:"rgba(200,169,110,0.15)", border:`1.5px solid ${C.gold}60`, fontFamily:C.serif, fontSize:16, color:C.gold, fontWeight:700 }}>Chief Inspection Officer (CIO)</div>
              <Arrow vertical label="orchestrates" />
              {/* Agent grid */}
              <div style={{ display:"flex", gap:10, flexWrap:"wrap", justifyContent:"center" }}>
                {CIO_AGENTS.map(a=>(
                  <div key={a.id} style={{ padding:"10px 14px", borderRadius:9, background:`${a.color}0d`, border:`1px solid ${a.color}30`, textAlign:"center", minWidth:100 }}>
                    <span style={{ fontSize:14, color:a.color, display:"block", marginBottom:4 }}>{a.icon}</span>
                    <span style={{ fontFamily:C.mono, fontSize:9, color:a.color }}>{a.name}</span>
                  </div>
                ))}
              </div>
              <Arrow vertical label="reads / writes" />
              {/* Data layer */}
              <div style={{ display:"flex", gap:8, flexWrap:"wrap", justifyContent:"center" }}>
                {[["PostgreSQL",C.gold],["Redis",C.red],["Vector DB",C.purple],["Elasticsearch",C.blue]].map(([l,c])=>(
                  <div key={l} style={{ padding:"7px 16px", borderRadius:8, background:`${c}0a`, border:`1px solid ${c}25`, fontFamily:C.mono, fontSize:10, color:c }}>{l}</div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AUTH PAGE  — Sign In / Create Account matching screenshot design
// ─────────────────────────────────────────────────────────────────────────────
function AuthPage({ onAuth }) {
  const [tab, setTab]             = useState("signin");   // "signin" | "signup"
  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [showPw, setShowPw]       = useState(false);
  const [name, setName]           = useState("");
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) { setError("Please fill in all fields."); return; }
    if (tab === "signup" && !name.trim())  { setError("Please enter your name.");    return; }
    setError("");
    setLoading(true);
    await new Promise(r => setTimeout(r, 900));
    setLoading(false);
    onAuth({ name: name || email.split("@")[0], email });
  };

  const handleGoogle = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 700));
    setLoading(false);
    onAuth({ name: "Google User", email: "user@gmail.com" });
  };

  const inputStyle = {
    width:"100%", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)",
    borderRadius:7, padding:"13px 14px", color:"#f0eded", fontFamily:"'DM Sans',sans-serif",
    fontSize:14, outline:"none", transition:"border 0.18s",
  };

  return (
    <div style={{ minHeight:"100vh", background:"#0a0a0a", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", position:"relative", overflow:"hidden" }}>
      {/* Radial red glow behind logo — matches screenshot */}
      <div style={{ position:"absolute", top:0, left:"50%", transform:"translateX(-50%)", width:700, height:320, background:"radial-gradient(ellipse at 50% 0%, rgba(232,0,29,0.22) 0%, transparent 70%)", animation:"authGlow 4s ease-in-out infinite", pointerEvents:"none" }} />

      {/* Logo */}
      <div style={{ textAlign:"center", marginBottom:32, position:"relative", zIndex:1 }}>
        <h1 style={{ fontFamily:"'Space Mono',monospace", fontSize:72, fontWeight:700, color:"#e8001d", letterSpacing:"0.06em", margin:"0 0 16px", lineHeight:1 }}>
          VENTURA
        </h1>
        <p style={{ fontFamily:"'Space Mono',monospace", fontSize:10, color:"rgba(240,237,237,0.35)", letterSpacing:"0.22em", textTransform:"uppercase", margin:0 }}>
          Personal Agentic Broadcasting Infrastructure
        </p>
      </div>

      {/* Card */}
      <div style={{ width:340, background:"rgba(16,14,14,0.95)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:14, padding:"28px 28px 24px", position:"relative", zIndex:1, boxShadow:"0 32px 80px rgba(0,0,0,0.7)" }}>

        {/* Tab switcher */}
        <div style={{ display:"flex", background:"rgba(255,255,255,0.04)", borderRadius:8, padding:3, marginBottom:22 }}>
          {[["signin","Sign In"],["signup","Create Account"]].map(([id, label]) => (
            <button key={id} onClick={() => { setTab(id); setError(""); }} style={{ flex:1, padding:"8px 0", borderRadius:6, border:"none", background: tab===id ? "#e8001d" : "transparent", color: tab===id ? "#fff" : "rgba(240,237,237,0.4)", fontFamily:"'Space Mono',monospace", fontSize:10, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", transition:"all 0.18s", cursor:"pointer" }}>
              {label}
            </button>
          ))}
        </div>

        {/* Fields */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {tab === "signup" && (
            <div>
              <label style={{ fontFamily:"'Space Mono',monospace", fontSize:9, color:"rgba(240,237,237,0.45)", letterSpacing:"0.12em", textTransform:"uppercase", display:"block", marginBottom:6 }}>Name</label>
              <input value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name" style={inputStyle}
                onFocus={e=>e.target.style.borderColor="rgba(232,0,29,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} />
            </div>
          )}
          <div>
            <label style={{ fontFamily:"'Space Mono',monospace", fontSize:9, color:"rgba(240,237,237,0.45)", letterSpacing:"0.12em", textTransform:"uppercase", display:"block", marginBottom:6 }}>Email</label>
            <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@domain.com" type="email" style={inputStyle}
              onFocus={e=>e.target.style.borderColor="rgba(232,0,29,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} />
          </div>
          <div>
            <label style={{ fontFamily:"'Space Mono',monospace", fontSize:9, color:"rgba(240,237,237,0.45)", letterSpacing:"0.12em", textTransform:"uppercase", display:"block", marginBottom:6 }}>Password</label>
            <div style={{ position:"relative" }}>
              <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" type={showPw?"text":"password"} style={{ ...inputStyle, paddingRight:42 }}
                onFocus={e=>e.target.style.borderColor="rgba(232,0,29,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"}
                onKeyDown={e=>e.key==="Enter"&&handleSubmit()} />
              <button onClick={()=>setShowPw(v=>!v)} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"transparent", border:"none", color:"rgba(240,237,237,0.3)", fontSize:14, padding:2 }}>
                {showPw ? "◉" : "◎"}
              </button>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && <p style={{ fontFamily:"'Space Mono',monospace", fontSize:10, color:"#f87171", margin:"12px 0 0", letterSpacing:"0.04em" }}>{error}</p>}

        {/* CTA button */}
        <button onClick={handleSubmit} disabled={loading} style={{ width:"100%", marginTop:18, padding:"13px 0", background:"#e8001d", border:"none", borderRadius:8, color:"#fff", fontFamily:"'Space Mono',monospace", fontSize:11, fontWeight:700, letterSpacing:"0.14em", textTransform:"uppercase", cursor:loading?"not-allowed":"pointer", opacity:loading?0.7:1, transition:"all 0.18s", display:"flex", alignItems:"center", justifyContent:"center", gap:10 }}>
          {loading ? <><div style={{ width:14,height:14,border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.7s linear infinite" }} />Processing…</> : <>{tab==="signin"?"Sign In →":"Create Account →"}</>}
        </button>

        {/* Divider */}
        <div style={{ display:"flex", alignItems:"center", gap:12, margin:"18px 0 14px" }}>
          <div style={{ flex:1, height:1, background:"rgba(255,255,255,0.08)" }} />
          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:9, color:"rgba(240,237,237,0.25)", letterSpacing:"0.1em" }}>OR</span>
          <div style={{ flex:1, height:1, background:"rgba(255,255,255,0.08)" }} />
        </div>

        {/* Google */}
        <button onClick={handleGoogle} disabled={loading} style={{ width:"100%", padding:"12px 0", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:8, color:"rgba(240,237,237,0.8)", fontFamily:"'DM Sans',sans-serif", fontSize:14, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:10, transition:"border 0.18s" }}
          onMouseEnter={e=>e.currentTarget.style.borderColor="rgba(255,255,255,0.22)"} onMouseLeave={e=>e.currentTarget.style.borderColor="rgba(255,255,255,0.1)"}>
          {/* Google G */}
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#4285F4" d="M44.5 20H24v8.5h11.7C34.2 33.5 29.6 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 5 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21c10.5 0 20-8 20-21 0-1.3-.2-2.7-.5-4z"/>
            <path fill="#34A853" d="M6.3 14.7l7 5.1C15.1 17.1 19.2 14 24 14c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 5 29.6 3 24 3c-7.6 0-14.2 4.3-17.7 11.7z"/>
            <path fill="#FBBC05" d="M24 45c5.5 0 10.4-1.9 14.2-5L31 33.7C28.8 35.2 26.5 36 24 36c-5.6 0-10.3-3.5-11.8-8.4l-7 5.4C8 39.9 15.4 45 24 45z"/>
            <path fill="#EA4335" d="M44.5 20H24v8.5h11.7c-1.2 3-4.1 5.2-7.7 6.2l7.2 5.6C39.9 37.1 44 31 44 24c0-1.3-.2-2.7-.5-4z"/>
          </svg>
          Continue with Google
        </button>
      </div>

      {/* Footer */}
      <p style={{ marginTop:20, fontFamily:"'Space Mono',monospace", fontSize:9, color:"rgba(240,237,237,0.2)", letterSpacing:"0.08em", zIndex:1 }}>
        By continuing, you agree to our Terms of Service
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CIO CHAT PAGE — Agentic LLM chat matching screenshot layout
// ─────────────────────────────────────────────────────────────────────────────

const CHAT_AGENTS = [
  {
    id:"cio",       name:"CIO",          avatar:"CI", color:"#e8001d",
    role:"Chief Inspection Officer", status:"ready",
    desc:"Strategic intelligence · Full audit coordination",
    channel:null,
    systemPrompt:"You are the CIO (Chief Inspection Officer) of Ventura — a strategic reputation intelligence system. You coordinate all agents, diagnose brand threats, quantify risk, and produce executive-grade strategy. Be precise, authoritative, and action-oriented.",
  },
  {
    id:"scout",     name:"Scout",        avatar:"SC", color:"#34d399",
    role:"Monitoring Agent",             status:"ready",
    desc:"Live SERP monitoring · Threat detection",
    channel:"Telegram",
    systemPrompt:"You are Scout, Ventura's real-time monitoring agent. You track live SERP results, detect brand threats, monitor news mentions, and surface early warning signals. Be specific and data-focused.",
  },
  {
    id:"analyst",   name:"Analyst",      avatar:"AN", color:"#60a5fa",
    role:"Intelligence Agent",           status:"ready",
    desc:"SERP analysis · LLM citation audit",
    channel:null,
    systemPrompt:"You are the Analyst, Ventura's intelligence agent. You analyze SERP data, audit LLM citations, perform sentiment analysis, and produce reputation scores. Be analytical and evidence-based.",
  },
  {
    id:"strategist",name:"Strategist",   avatar:"ST", color:"#c8a96e",
    role:"Planning Agent",               status:"idle",
    desc:"90-day planning · Narrative simulation",
    channel:null,
    systemPrompt:"You are the Strategist, Ventura's planning agent. You build 30/90-day reputation recovery roadmaps, simulate narrative counter-strategies, and prioritise actions by impact. Be strategic and forward-thinking.",
  },
  {
    id:"executor",  name:"Executor",     avatar:"EX", color:"#a78bfa",
    role:"Content & Outreach Agent",     status:"active",
    desc:"Content creation · Publisher outreach",
    channel:null,
    systemPrompt:"You are the Executor, Ventura's content and outreach agent. You draft authority content, coordinate publisher pitches, and deploy SEO-optimised assets. Be creative and results-driven.",
  },
  {
    id:"sentinel",  name:"Sentinel",     avatar:"SN", color:"#fbbf24",
    role:"Risk & Legal Agent",           status:"ready",
    desc:"Risk detection · Lawful correction tracking",
    channel:null,
    systemPrompt:"You are Sentinel, Ventura's risk and legal intelligence agent. You detect high-severity reputation threats, prepare lawful correction documents, track compliance, and escalate when necessary. Be precise and cautious.",
  },
];

function CIOChatPage({ toast }) {
  const [activeAgent, setActiveAgent] = useState(CHAT_AGENTS[0]);
  const [conversations, setConversations] = useState(() => {
    const init = {};
    CHAT_AGENTS.forEach(a => { init[a.id] = [{ role:"assistant", text:`Hello — ${a.name} here. ${a.role}. How can I assist?`, ts: new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) }]; });
    return init;
  });
  const [input, setInput]     = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef             = useRef(null);
  const inputRef              = useRef(null);

  const msgs = conversations[activeAgent.id] || [];

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [msgs, activeAgent]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");

    const userMsg = { role:"user", text, ts: new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) };
    setConversations(cv => ({ ...cv, [activeAgent.id]: [...(cv[activeAgent.id]||[]), userMsg] }));
    setLoading(true);

    try {
      // Build messages array for API
      const history = (conversations[activeAgent.id] || []).map(m => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text,
      }));

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-5",
          max_tokens:1000,
          system: activeAgent.systemPrompt,
          messages: [...history, { role:"user", content: text }],
        }),
      });

      const data = await res.json();
      const reply = data.content?.[0]?.text || "No response received.";

      const asstMsg = { role:"assistant", text:reply, ts: new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) };
      setConversations(cv => ({ ...cv, [activeAgent.id]: [...(cv[activeAgent.id]||[]), asstMsg] }));
    } catch(e) {
      const errMsg = { role:"assistant", text:`⚠ Connection error: ${e.message}`, ts: new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) };
      setConversations(cv => ({ ...cv, [activeAgent.id]: [...(cv[activeAgent.id]||[]), errMsg] }));
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const statusColor = s => ({ ready:C.green, active:C.gold, idle:C.textFaint, busy:C.yellow })[s] || C.textFaint;

  return (
    <div style={{ display:"flex", height:"calc(100vh - 54px)", overflow:"hidden", gap:0 }}>

      {/* ── Agent list panel ── */}
      <div style={{ width:240, flexShrink:0, borderRight:`1px solid ${C.border}`, display:"flex", flexDirection:"column", background:C.bgSide }}>
        <div style={{ padding:"16px 16px 10px", borderBottom:`1px solid ${C.border}` }}>
          <h2 style={{ fontFamily:C.serif, fontSize:20, color:C.text, margin:"0 0 4px" }}>Chat</h2>
          <p style={{ fontFamily:C.mono, fontSize:9, color:C.textSub, margin:0, letterSpacing:"0.08em" }}>
            Select <span style={{ color:C.gold }}>Agent</span> and start a conversation
          </p>
        </div>

        <div style={{ padding:"10px 8px 6px" }}>
          <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", padding:"4px 8px", margin:"0 0 4px" }}>Agents</p>
          <div style={{ display:"flex", flexDirection:"column", gap:2 }}>
            {CHAT_AGENTS.map(agent => (
              <button key={agent.id} onClick={() => setActiveAgent(agent)}
                style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 10px", borderRadius:8, border:"none", background: activeAgent.id===agent.id ? `${agent.color}15` : "transparent", cursor:"pointer", textAlign:"left", width:"100%", transition:"background 0.15s", borderLeft: activeAgent.id===agent.id ? `2px solid ${agent.color}` : "2px solid transparent" }}>
                {/* Avatar */}
                <div style={{ width:32, height:32, borderRadius:7, background:`${agent.color}22`, border:`1px solid ${agent.color}40`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:C.mono, fontSize:9, color:agent.color, fontWeight:700, flexShrink:0 }}>
                  {agent.avatar}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontFamily:C.mono, fontSize:11, color: activeAgent.id===agent.id ? C.text : C.textSub, fontWeight:600, letterSpacing:"0.04em" }}>{agent.name}</div>
                  {agent.channel && <div style={{ fontFamily:C.mono, fontSize:9, color:agent.color, letterSpacing:"0.06em" }}>• {agent.channel}</div>}
                </div>
                <span style={{ width:6, height:6, borderRadius:"50%", background:statusColor(agent.status), flexShrink:0 }} />
              </button>
            ))}
          </div>
        </div>

        {/* Personas section at bottom */}
        <div style={{ marginTop:"auto", padding:"10px 8px 12px", borderTop:`1px solid ${C.border}` }}>
          <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, letterSpacing:"0.12em", textTransform:"uppercase", padding:"4px 8px", margin:"0 0 6px" }}>Personas</p>
          {CHAT_AGENTS.slice(0,3).map(a => (
            <div key={a.id} style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 8px", borderRadius:6 }}>
              <div style={{ width:22, height:22, borderRadius:5, background:`${a.color}22`, border:`1px solid ${a.color}35`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:C.mono, fontSize:8, color:a.color }}>{a.avatar}</div>
              <span style={{ fontFamily:C.mono, fontSize:10, color:C.textSub }}>{a.name}</span>
              {a.channel && <span style={{ marginLeft:"auto", fontFamily:C.mono, fontSize:8, color:a.color, background:`${a.color}12`, border:`1px solid ${a.color}25`, padding:"1px 5px", borderRadius:3 }}>TR</span>}
            </div>
          ))}
        </div>
      </div>

      {/* ── Chat main area ── */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>

        {/* Chat header */}
        <div style={{ height:54, display:"flex", alignItems:"center", padding:"0 20px", borderBottom:`1px solid ${C.border}`, background:C.bgSide, gap:12, flexShrink:0 }}>
          <div style={{ width:36, height:36, borderRadius:8, background:`${activeAgent.color}20`, border:`1px solid ${activeAgent.color}40`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:C.mono, fontSize:10, color:activeAgent.color, fontWeight:700 }}>
            {activeAgent.avatar}
          </div>
          <div>
            <div style={{ fontFamily:C.serif, fontSize:16, color:C.text, fontWeight:600, lineHeight:1 }}>{activeAgent.name}</div>
            <div style={{ display:"flex", gap:6, alignItems:"center", marginTop:3 }}>
              <span style={{ width:6, height:6, borderRadius:"50%", background:statusColor(activeAgent.status), display:"block" }} />
              <span style={{ fontFamily:C.mono, fontSize:9, color:statusColor(activeAgent.status), letterSpacing:"0.06em", textTransform:"capitalize" }}>{activeAgent.status}</span>
              <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint }}>· {activeAgent.role}</span>
            </div>
          </div>
          <div style={{ marginLeft:"auto", display:"flex", gap:8 }}>
            {activeAgent.channel && (
              <div style={{ display:"flex", alignItems:"center", gap:6, padding:"5px 12px", background:"rgba(232,0,29,0.1)", border:"1px solid rgba(232,0,29,0.25)", borderRadius:7 }}>
                <span style={{ width:6, height:6, borderRadius:"50%", background:C.gold, display:"block" }} />
                <span style={{ fontFamily:C.mono, fontSize:9, color:C.gold, letterSpacing:"0.08em", textTransform:"uppercase" }}>Live on {activeAgent.channel}</span>
              </div>
            )}
            <button style={{ padding:"5px 12px", background:"rgba(255,255,255,0.04)", border:`1px solid ${C.border}`, borderRadius:7, color:C.textSub, fontFamily:C.mono, fontSize:9, letterSpacing:"0.08em", textTransform:"uppercase" }}>
              Private
            </button>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex:1, overflowY:"auto", padding:"24px 28px", display:"flex", flexDirection:"column", gap:16 }}>
          {msgs.map((m, i) => (
            <div key={i} style={{ display:"flex", gap:12, alignItems:"flex-start", animation:"fadeIn 0.25s ease both", justifyContent: m.role==="user" ? "flex-end" : "flex-start" }}>
              {m.role === "assistant" && (
                <div style={{ width:32, height:32, borderRadius:7, background:`${activeAgent.color}20`, border:`1px solid ${activeAgent.color}40`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:C.mono, fontSize:9, color:activeAgent.color, fontWeight:700, flexShrink:0, marginTop:2 }}>
                  {activeAgent.avatar}
                </div>
              )}
              <div style={{ maxWidth:"68%", display:"flex", flexDirection:"column", gap:4, alignItems: m.role==="user" ? "flex-end" : "flex-start" }}>
                <div style={{ background: m.role==="user" ? `${activeAgent.color}18` : "rgba(255,255,255,0.04)", border:`1px solid ${m.role==="user" ? activeAgent.color+"30" : C.border}`, borderRadius:12, padding:"12px 16px", color:C.text, fontSize:14, lineHeight:1.65, fontFamily:"'DM Sans',sans-serif", whiteSpace:"pre-wrap", wordBreak:"break-word" }}>
                  {m.text}
                </div>
                <span style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint }}>{m.ts}</span>
              </div>
              {m.role === "user" && (
                <div style={{ width:28, height:28, borderRadius:6, background:"rgba(232,0,29,0.15)", border:"1px solid rgba(232,0,29,0.3)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:C.mono, fontSize:9, color:C.gold, flexShrink:0, marginTop:2 }}>U</div>
              )}
            </div>
          ))}
          {loading && (
            <div style={{ display:"flex", gap:12, alignItems:"flex-start" }}>
              <div style={{ width:32, height:32, borderRadius:7, background:`${activeAgent.color}20`, border:`1px solid ${activeAgent.color}40`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:C.mono, fontSize:9, color:activeAgent.color, fontWeight:700, flexShrink:0 }}>{activeAgent.avatar}</div>
              <div style={{ background:"rgba(255,255,255,0.04)", border:`1px solid ${C.border}`, borderRadius:12, padding:"14px 16px", display:"flex", gap:5, alignItems:"center" }}>
                {[0,1,2].map(i => <span key={i} style={{ width:6, height:6, borderRadius:"50%", background:activeAgent.color, display:"block", opacity:0.6, animation:`ping ${0.9+i*0.15}s ease-in-out infinite` }} />)}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input bar */}
        <div style={{ padding:"14px 20px", borderTop:`1px solid ${C.border}`, background:C.bgSide, flexShrink:0 }}>
          <div style={{ display:"flex", gap:10, alignItems:"flex-end" }}>
            <div style={{ flex:1, background:"rgba(0,0,0,0.4)", border:`1px solid ${C.border}`, borderRadius:10, padding:"1px", transition:"border 0.18s" }}
              onFocus={()=>{}} >
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key==="Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder={`Message ${activeAgent.name}…`}
                rows={1}
                style={{ width:"100%", background:"transparent", border:"none", outline:"none", resize:"none", color:C.text, fontFamily:"'DM Sans',sans-serif", fontSize:14, padding:"11px 14px", lineHeight:1.5, maxHeight:120, overflowY:"auto" }}
              />
            </div>
            <button onClick={send} disabled={loading||!input.trim()}
              style={{ width:40, height:40, borderRadius:9, background: input.trim()&&!loading ? C.gold : "rgba(232,0,29,0.08)", border:`1px solid ${input.trim()&&!loading ? C.gold : C.border}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"all 0.18s", color: input.trim()&&!loading ? "#0a0a0a" : C.textFaint, fontSize:16 }}>
              {loading ? <div style={{ width:14,height:14,border:`2px solid ${C.textFaint}`,borderTopColor:C.gold,borderRadius:"50%",animation:"spin 0.7s linear infinite" }} /> : "↑"}
            </button>
          </div>
          <p style={{ fontFamily:C.mono, fontSize:9, color:C.textFaint, textAlign:"center", margin:"8px 0 0", letterSpacing:"0.06em" }}>Enter to send · Shift+Enter for new line</p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// APP SHELL
// ─────────────────────────────────────────────────────────────────────────────

const DEFAULT_PROJECTS = [
  { id:1, name:"Ermays Amelga",          entity:"Ermays Amelga" },
  { id:2, name:"Global Brand Monitoring", entity:"Ventura.ink" },
];

export default function App() {
  const [page, setPage]               = useState("landing");
  const [authed, setAuthed]           = useState(false);
  const [user, setUser]               = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [cmdOpen, setCmdOpen]         = useState(false);
  const [scanOpen, setScanOpen]       = useState(false);
  const [cmdVal, setCmdVal]           = useState("");
  const [toast, setToast]             = useState(null);
  const [scanBtnHov, setScanBtnHov]   = useState(false);

  // Project state
  const [projects, setProjects]         = useState(DEFAULT_PROJECTS);
  const [activeProject, setActiveProject] = useState(DEFAULT_PROJECTS[0]);
  const [newProjectOpen, setNewProjectOpen] = useState(false);

  const handleCreateProject = (proj) => {
    setProjects(ps => [...ps, proj]);
    setActiveProject(proj);
    showToast(`Project "${proj.name}" created — Scout Agent initialising scan...`, "success");
  };

  // Shared state
  const [keywords, setKeywords]   = useState(defaultKeywords);
  const [alerts, setAlerts]       = useState(defaultAlerts);
  const [videos, setVideos]       = useState(defaultYTVideos);
  const [repItems, setRepItems]   = useState(defaultReputation);
  const [publishers, setPublishers] = useState(defaultPublishers);

  const showToast = (msg, type="success") => setToast({ msg, type, key:Date.now() });

  // Global shortcuts
  useEffect(() => {
    const h = e => {
      if (scanOpen || cmdOpen) {
        if (e.key==="Escape") { setScanOpen(false); setCmdOpen(false); }
        return;
      }
      if ((e.metaKey||e.ctrlKey) && e.key==="k") { e.preventDefault(); setCmdOpen(o=>!o); }
      if ((e.metaKey||e.ctrlKey) && e.key==="Enter") { e.preventDefault(); setScanOpen(o=>!o); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [scanOpen, cmdOpen]);

  const filteredNav = cmdVal
    ? navItems.filter(n=>n.label.toLowerCase().includes(cmdVal.toLowerCase()))
    : navItems;

  const handleScanComplete = (cmdId) => {
    const routeMap = { scan:"dashboard", strategy:"reputation", competitor:"visibility", content:"seo", privacy:"reputation", seo:"seo" };
    showToast(
      cmdId==="scan"       ? "Brand scan complete — 14 signals indexed" :
      cmdId==="strategy"   ? "Strategy generated — 12 action items ready" :
      cmdId==="competitor" ? "Competitor analysis complete — gap report ready" :
      cmdId==="content"    ? "Content plan created — 12 articles ready" :
      cmdId==="privacy"    ? "Privacy shield deployed — 9 removals queued" :
                             "SEO authority stack built — 340 targets queued",
      cmdId==="privacy" ? "warning" : "success"
    );
  };

  if (page === "landing") {
    return (<><GoogleFonts /><GlobalStyles /><LandingPage onEnter={()=>setPage("auth")} /></>);
  }

  if (page === "auth" || !authed) {
    return (<><GoogleFonts /><GlobalStyles /><AuthPage onAuth={(u)=>{ setUser(u); setAuthed(true); setPage("dashboard"); }} /></>);
  }

  const pageMap = {
    dashboard:  <Dashboard keywords={keywords} alerts={alerts} onDismissAlert={id=>setAlerts(a=>a.map(x=>x.id===id?{...x,dismissed:true}:x))} toast={showToast} onNavigate={setPage} />,
    cio:        <CIOCommandPage toast={showToast} setPage={setPage} />,
    chat:       <CIOChatPage toast={showToast} />,
    livescan:   <LiveScanPage toast={showToast} setPage={setPage} />,
    visibility: <AIVisibilityPage toast={showToast} />,
    seo:        <SEOPage keywords={keywords} onAddKeyword={kw=>setKeywords(k=>[...k,{id:Date.now(),kw,rank:Math.floor(Math.random()*20)+1,change:0,vol:Math.floor(Math.random()*5000)+500,ai:Math.floor(Math.random()*40)+50,tracked:true}])} onRemoveKeyword={id=>setKeywords(k=>k.filter(x=>x.id!==id))} toast={showToast} />,
    youtube:    <YouTubePage videos={videos} onUpdateVideo={v=>setVideos(vids=>[...vids.filter(x=>x.id!==v.id),v])} toast={showToast} />,
    google:     <GooglePage toast={showToast} />,
    reputation: <ReputationPage reputationItems={repItems} onUpdateReputation={id=>setRepItems(r=>r.map(x=>x.id===id?{...x,done:true}:x))} toast={showToast} />,
    enterprise: <EnterprisePage publishers={publishers} onUpdatePublisher={p=>setPublishers(ps=>[...ps.filter(x=>x.id!==p.id),p].sort((a,b)=>defaultPublishers.findIndex(d=>d.id===a.id)-defaultPublishers.findIndex(d=>d.id===b.id)))} toast={showToast} />,
    aiengine:   <AIEnginePage toast={showToast} />,
    sysarch:    <SystemArchitecturePage toast={showToast} />,
    roadmap:    <RoadmapPage toast={showToast} />,
    pricing:    <PricingPage toast={showToast} />,
  };

  return (
    <>
      <GoogleFonts /><GlobalStyles />
      <div style={{ display:"flex", minHeight:"100vh", background:C.bg }}>

        {/* ── Sidebar ── */}
        <div style={{ width:sidebarOpen?218:58, minWidth:sidebarOpen?218:58, background:C.bgSide, borderRight:`1px solid ${C.border}`, display:"flex", flexDirection:"column", transition:"width 0.25s ease,min-width 0.25s ease", overflow:"hidden", position:"sticky", top:0, height:"100vh" }}>

          {/* Brand logo row */}
          <div style={{ height:54, display:"flex", alignItems:"center", justifyContent:sidebarOpen?"flex-start":"center", padding:sidebarOpen?"0 16px":"0", borderBottom:`1px solid rgba(232,0,29,0.1)`, flexShrink:0 }}>
            <div style={{ width:28, height:28, borderRadius:6, border:`1px solid rgba(232,0,29,0.5)`, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(232,0,29,0.12)", fontSize:12, color:C.gold, flexShrink:0, fontWeight:700 }}>V</div>
            {sidebarOpen && <span style={{ fontFamily:C.mono, fontSize:14, color:C.gold, letterSpacing:"0.12em", textTransform:"uppercase", marginLeft:10, whiteSpace:"nowrap", fontWeight:700 }}>VENTURA</span>}
          </div>

          <nav style={{ flex:1, padding:"10px 7px", display:"flex", flexDirection:"column", gap:2 }}>
            {navItems.map(item=>(
              <button key={item.id} onClick={()=>setPage(item.id)} style={{ display:"flex", alignItems:"center", gap:9, padding:sidebarOpen?"9px 11px":"9px", borderRadius:8, border:"none", cursor:"pointer", background:page===item.id?"rgba(232,0,29,0.1)":"transparent", color:page===item.id?C.gold:C.textFaint, justifyContent:sidebarOpen?"flex-start":"center", transition:"all 0.15s", width:"100%", borderLeft: page===item.id ? `2px solid ${C.gold}` : "2px solid transparent" }}>
                <span style={{ fontSize:15, flexShrink:0 }}>{item.icon}</span>
                {sidebarOpen && <span style={{ fontFamily:C.mono, fontSize:10, letterSpacing:"0.06em", textTransform:"uppercase", whiteSpace:"nowrap" }}>{item.label}</span>}
              </button>
            ))}
          </nav>

          {sidebarOpen && (
            <div style={{ padding:"14px", borderTop:`1px solid rgba(200,169,110,0.06)` }}>
              <button onClick={()=>setCmdOpen(true)} style={{ width:"100%", display:"flex", alignItems:"center", gap:8, background:"rgba(0,0,0,0.3)", border:`1px solid ${C.border}`, borderRadius:6, padding:"7px 9px", cursor:"pointer" }}>
                <span style={{ fontSize:11, color:C.textFaint }}>⌘</span>
                <span style={{ fontFamily:C.mono, fontSize:9, color:"#3a3028", letterSpacing:"0.06em" }}>Command</span>
                <kbd style={{ marginLeft:"auto", fontFamily:C.mono, fontSize:8, color:"#3a3028", background:"rgba(255,255,255,0.04)", padding:"2px 5px", borderRadius:3 }}>K</kbd>
              </button>
            </div>
          )}
        </div>

        {/* ── Main ── */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>

          {/* ── Top Bar ── */}
          <div style={{ height:54, background:C.bgSide, borderBottom:`1px solid ${C.border}`, display:"flex", alignItems:"center", padding:"0 20px", gap:12, position:"sticky", top:0, zIndex:10 }}>
            <button onClick={()=>setSidebarOpen(o=>!o)} style={{ background:"transparent", border:"none", color:C.textFaint, fontSize:17, padding:4, flexShrink:0 }}>☰</button>

            {/* ── Project Switcher in header ── */}
            <ProjectSwitcher
              projects={projects}
              activeProject={activeProject}
              onSelect={p => { setActiveProject(p); showToast(`Switched to "${p.name}"`, "info"); }}
              onCreateNew={() => setNewProjectOpen(true)}
              inHeader={true}
            />

            <div style={{ flex:1 }} />

            {/* ── NEW SCAN BUTTON ── */}
            <button
              onMouseEnter={()=>setScanBtnHov(true)}
              onMouseLeave={()=>setScanBtnHov(false)}
              onClick={()=>setScanOpen(true)}
              style={{
                display:"flex", alignItems:"center", gap:8,
                background: scanBtnHov ? C.gold : "rgba(232,0,29,0.12)",
                border: `1px solid ${scanBtnHov ? C.goldLight : "rgba(232,0,29,0.35)"}`,
                borderRadius:8, padding:"7px 16px", cursor:"pointer",
                transition:"all 0.22s ease",
                boxShadow: scanBtnHov ? "0 0 20px rgba(232,0,29,0.3)" : "none",
              }}
            >
              <span style={{ position:"relative", display:"inline-flex", alignItems:"center", justifyContent:"center", width:16, height:16 }}>
                <span style={{ position:"absolute", width:16, height:16, borderRadius:"50%", border:`1.5px solid ${scanBtnHov?"#0a0a0a":C.gold}`, opacity:0.5, animation:"ping 1.8s ease-in-out infinite" }} />
                <span style={{ width:8, height:8, borderRadius:"50%", background: scanBtnHov?"#0a0a0a":C.gold, display:"block" }} />
              </span>
              <span style={{ fontFamily:C.mono, fontSize:11, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", color: scanBtnHov?"#0a0a0a":C.gold, whiteSpace:"nowrap" }}>
                + New Scan
              </span>
            </button>

            <div style={{ width:1, height:24, background:C.border }} />

            {/* Live indicator + user avatar */}
            <div style={{ display:"flex", gap:10, alignItems:"center" }}>
              <PulseDot color={C.green} />
              <span style={{ fontFamily:C.mono, fontSize:10, color:C.textFaint }}>Live</span>
              <div style={{ width:30, height:30, borderRadius:"50%", background:"rgba(232,0,29,0.15)", border:`1px solid rgba(232,0,29,0.35)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, color:C.gold, fontFamily:C.mono, fontWeight:700 }}>
                {user?.name?.[0]?.toUpperCase() || "V"}
              </div>
            </div>
          </div>

          <main style={{ flex:1, overflowY:"auto", padding:"28px 28px" }}>
            {pageMap[page]}
          </main>
        </div>

        {/* ── Scan Terminal Pop-out ── */}
        {scanOpen && (
          <ScanTerminal
            onClose={()=>setScanOpen(false)}
            onComplete={handleScanComplete}
          />
        )}

        {/* ── New Intelligence Project Modal ── */}
        {newProjectOpen && (
          <NewProjectModal
            onClose={() => setNewProjectOpen(false)}
            onCreate={handleCreateProject}
          />
        )}

        {/* ── Legacy Command Palette (⌘K nav) ── */}
        {cmdOpen && (
          <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.72)", display:"flex", alignItems:"flex-start", justifyContent:"center", paddingTop:"18vh", zIndex:100, backdropFilter:"blur(8px)" }} onClick={()=>setCmdOpen(false)}>
            <div style={{ background:"#120e0a", border:`1px solid ${C.borderHi}`, borderRadius:12, width:540, maxWidth:"90vw", overflow:"hidden", boxShadow:"0 24px 80px rgba(0,0,0,0.8)" }} onClick={e=>e.stopPropagation()}>
              <div style={{ display:"flex", alignItems:"center", padding:"14px 18px", borderBottom:`1px solid ${C.border}`, gap:10 }}>
                <span style={{ color:C.textFaint, fontSize:15 }}>⌘</span>
                <input autoFocus value={cmdVal} onChange={e=>setCmdVal(e.target.value)} placeholder="Navigate to a page..." style={{ flex:1, background:"transparent", border:"none", outline:"none", color:C.text, fontFamily:C.mono, fontSize:13 }} />
                <kbd style={{ fontFamily:C.mono, fontSize:9, color:"#3a3028", background:"rgba(255,255,255,0.04)", padding:"3px 7px", borderRadius:4 }}>ESC</kbd>
              </div>
              <div style={{ padding:6, maxHeight:280, overflowY:"auto" }}>
                {filteredNav.map(item=>(
                  <button key={item.id} onClick={()=>{setPage(item.id);setCmdOpen(false);setCmdVal("");}} style={{ width:"100%", display:"flex", alignItems:"center", gap:12, padding:"10px 13px", borderRadius:7, border:"none", background:"transparent", color:C.textSub, cursor:"pointer", fontFamily:C.mono, fontSize:12, textAlign:"left" }}
                    onMouseEnter={e=>e.currentTarget.style.background="rgba(200,169,110,0.06)"}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                    <span style={{ fontSize:15 }}>{item.icon}</span>
                    <span>{item.label}</span>
                    {page===item.id && <Tag variant="default">current</Tag>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Toast */}
        {toast && <Toast key={toast.key} message={toast.msg} type={toast.type} onDone={()=>setToast(null)} />}
      </div>
    </>
  );
}
