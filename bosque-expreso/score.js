// La partitura y la detección de ataques provienen de bosque-maqueta/main.js.
import {createAmbience} from './ambience.js';


const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const now = () => performance.now() / 1000;

// ───────────────────────── notas ─────────────────────────
const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
function toMidi(n) {
  if (typeof n === 'number') return n;
  if (typeof n !== 'string') return 60;
  const m = /^([a-gA-G])([#sb]*)(-?\d+)?$/.exec(n.trim());
  if (!m) return 60;
  let pc = PC[m[1].toLowerCase()];
  for (const ch of m[2]) pc += ch === 'b' ? -1 : 1;
  const oct = m[3] !== undefined ? parseInt(m[3], 10) : 3;
  return (oct + 1) * 12 + pc;
}

// ───────────────────────── capas ─────────────────────────
const KINDS = [
  ['melody', /MOTIVO|MELOD/i],
  ['arp', /ARPEG/i],
  ['pad', /COLCH|PAD/i],
  ['drone', /DRONE/i],
  ['cloud', /NUBE/i],
  ['sonar', /ECO|SONAR/i],
  ['sparks', /CHISP|REFLEJ/i],
  ['breath', /MASA|RESPIR/i],
  ['dust', /AGUD|POLVO|ELECTR/i],
  ['sub', /SUBGRAV|PULSO/i],
];
function parseLayers(code) {
  const out = [];
  const re = /\/\/[ \t]*(.+)/g;
  let m, lastEnd = -1;
  while ((m = re.exec(code))) {
    const between = lastEnd >= 0 ? code.slice(lastEnd, m.index) : 'x';
    const text = m[1].trim();
    if (out.length && /^\s*$/.test(between)) out[out.length - 1].sub = (out[out.length - 1].sub || '') + ' ' + text;
    else out.push({ start: m.index, label: text, kind: (KINDS.find(([, r]) => r.test(text)) || [null])[0] });
    lastEnd = m.index + m[0].length;
  }
  return out;
}
let layerCache = { code: null, layers: [] };
function layersFor(code) {
  if (layerCache.code !== code) layerCache = { code, layers: parseLayers(code) };
  return layerCache.layers;
}
function classify(hap, code) {
  const v = hap.value || {};
  const locs = hap.context?.locations || [];
  const layers = layersFor(code);
  if (locs.length && layers.length) {
    const pos = Math.min(...locs.map((l) => l.start));
    let found = null;
    for (const Ly of layers) if (Ly.start < pos) found = Ly;
    if (found?.kind) return found;
  }
  const s = v.s || '';
  const m = toMidi(v.note ?? v.n ?? 60);
  let kind = 'melody';
  if (s === 'noise') kind = v.hpf ? 'dust' : 'breath';
  else if (s === 'sawtooth') kind = 'pad';
  else if (s === 'piano') kind = m >= 64 ? 'melody' : 'arp';
  else if (s === 'sine') kind = m < 30 ? 'sub' : m < 50 ? 'drone' : 'sonar';
  else if (s === 'triangle') kind = (v.release ?? 1) < 0.5 ? 'sparks' : 'cloud';
  return { kind, label: kind, start: -1 };
}


export const code = document.getElementById('compo').textContent.replace(/^\n/, '');

export function tokens(source) {
  const layers=layersFor(source);
  const notes=[];
  for(let j=0;j<layers.length;j++) {
    const ly=layers[j], chunk=source.slice(ly.start,layers[j+1]?.start);
    const pattern=/note\(\s*`([^`]+)`/.exec(chunk);
    if(!pattern)continue;
    const start=ly.start+pattern.index+pattern[0].indexOf(pattern[1]);
    let number=0;
    for(const m of pattern[1].matchAll(/\b[a-g](?:#|b)?-?\d\b/gi)) {
      notes.push({kind:ly.kind, name:m[0],midi:toMidi(m[0]),start:start+m.index,end:start+m.index+m[0].length,number:number++});
    }
  }
  return notes;
}

const SOUND_OF = {
  melody: { s: 'piano', gain: 0.4, release: 2.7, room: 0.85, delay: 0.28, delaytime: 0.375, delayfeedback: 0.38 },
  arp: { s: 'piano', gain: 0.3, release: 3.2, room: 0.95, delay: 0.42, delaytime: 0.5, delayfeedback: 0.5 },
  pad: { s: 'sawtooth', gain: 0.06, attack: 0.4, release: 3, lpf: 900, room: 1 },
  drone: { s: 'sine', gain: 0.16, attack: 0.3, release: 3, room: 1 },
  cloud: { s: 'triangle', gain: 0.09, attack: 0.05, release: 2, room: 1, delay: 0.5, delaytime: 0.375, delayfeedback: 0.5 },
  sonar: { s: 'sine', gain: 0.09, release: 1.2, room: 1, delay: 0.6, delaytime: 0.375, delayfeedback: 0.6 },
  sparks: { s: 'triangle', gain: 0.06, release: 0.3, room: 1, delay: 0.5, delaytime: 0.25, delayfeedback: 0.5 },
  sub: { s: 'sine', gain: 0.2, release: 1.5 },
};

export function music(spawn, status, changeScore) {
  const editorEl=document.querySelector('strudel-editor');
  const ambience=createAmbience('../bosque-maqueta/audio/ambiente.m4a');
  const pending=[];
  let uidSeq=0, mirror, playing=false, ready=false, starting=false, wanted=false;
  let source=code, cycle=0, lastTick=0, rate=38/60;
  const context=()=>globalThis.getAudioContext?.();

  function noteLoc(hap) {
    let best = null;
    for (const l of hap.context?.locations || []) if (!best || l.start < best.start) best = l;
    return best;
  }
  
  function onHap(hap, code, cps) {
    const v = hap.value || {};
    const layer = classify(hap, code);
    const kind = layer.kind || 'melody';
    const gain = v.gain ?? 0.5;
    const REF = { melody: 0.38, arp: 0.2, pad: 0.055, drone: 0.11, cloud: 0.075, sonar: 0.065, sparks: 0.045, breath: 0.025, dust: 0.018, sub: 0.14 };
    const base = {
      kind,
      layerKey: layer.start >= 0 ? layer.label : kind,
      midi: toMidi(v.note ?? v.n ?? 60),
      amp: clamp(gain / (REF[kind] || gain || 1)),
      echo: 0,
      uid: ++uidSeq,
      loc: noteLoc(hap),
      dur: (hap.duration?.valueOf?.() ?? 1) / (cps || 0.6),
    };
    spawn(base);
    // ecos del delay: cada repetición vuelve a dibujarse, más débil
    const d = v.delay ?? 0, dt = v.delaytime ?? 0.25, fb = v.delayfeedback ?? 0.5;
    if (d > 0 && dt > 0) {
      const t0 = now();
      let a = d;
      for (let k = 1; k <= 12 && a > 0.05; k++) {
        pending.push({ at: t0 + k * dt, ev: { ...base, amp: base.amp * a, echo: k } });
        a *= fb;
      }
    }
  }

  function draw() {
    const t=now();
    for(let j=pending.length-1;j>=0;j--) if(pending[j].at<=t) {
      spawn(pending[j].ev);
      pending.splice(j,1);
    }
  }
  function setPlaying(on) {
    playing=wanted=on;
    if(!on) pending.length=0;
    if(on&&!lastTick) lastTick=now();
    ambience.enable(on,context());
    status(on?'playing':'idle');
  }
  function tap(note) {
    if(!ready) return;
    context()?.resume();
    const sound=SOUND_OF[note.kind] || SOUND_OF.melody;
    globalThis.superdough?.({...sound,note:note.midi},(context()?.currentTime||0)+.03,.5);
    spawn({...note,loc:note,amp:1,echo:0,uid:++uidSeq});
  }
  async function start() {
    if(globalThis.offlineAudio){status('error');return}
    cycle=0;lastTick=0;
    wanted=true;
    status('loading');
    context()?.resume();
    if(!ready||starting||playing)return;
    starting=true;
    try {
      await mirror.evaluate();
      if(!wanted)mirror.stop();
      else setPlaying(true);
    } catch(e) {
      console.warn('Strudel',e); setPlaying(false); status('error');
    } finally {starting=false;}
  }
  function toggle() {
    if(playing||wanted){mirror?.stop();setPlaying(false)}
    else start();
  }
  function refresh() {
    if(!mirror.code||source===mirror.code) return;
    source=mirror.code;
    changeScore(tokens(source));
  }
  async function boot() {
    const until=async test=>{
      while(!test())await new Promise(r=>setTimeout(r,60));
    };
    await until(()=>editorEl.editor);
    mirror=editorEl.editor;
    await until(()=>mirror.code && !mirror.code.startsWith('// LOADING'));
    mirror.setFontSize(13);
    await mirror.prebaked;
    if(globalThis.getSound && !globalThis.getSound('noise')) globalThis.soundAlias?.('white','noise');
    const seen=new WeakSet();
    const original=mirror.onDraw.bind(mirror);
    mirror.onDraw=(haps,time,painters)=>{
      original(haps,time,painters);
      cycle=Number(time);
      rate=Number(mirror.repl.scheduler.cps);
      lastTick=now();
      refresh();
      for(const h of haps) {
        if(seen.has(h)||!h.hasOnset?.())continue;
        const b=h.whole.begin.valueOf();
        if(b>time+.001)continue;
        seen.add(h);
        if(time-b>.25)continue;
        onHap(h,mirror.code,mirror.repl.scheduler.cps);
      }
    };
    editorEl.addEventListener('update', e=>{
      if(typeof e.detail?.started==='boolean' && e.detail.started!==playing) setPlaying(e.detail.started);
    });
    ready=true;
    if(wanted)start();
  }
  const timeout=setTimeout(()=>{if(!ready&&wanted){wanted=false;status('error')}},22000);
  boot().then(()=>clearTimeout(timeout)).catch(e=>{console.warn(e);status('error')});
  return {draw,tap,toggle,get ready(){return ready},
    get cycles(){
      return Number.isFinite(cycle) ? cycle+Math.min(.18,Math.max(0,now()-lastTick))*(rate||38/60) : 0;
    },get playing(){return playing}, get wanted(){return wanted},
    evaluate:async()=>{if(!ready)return;context()?.resume();await mirror.evaluate();refresh();setPlaying(true)}};
}
