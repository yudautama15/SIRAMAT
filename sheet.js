// Perhitungan material, penggambaran lembar gambar survei (format UP3 Nias), dan pembuat PDF
const ULP_LIST = ['ULP Gunung Sitoli', 'ULP Nias Barat', 'ULP Teluk Dalam'];
const PAGE = { w: 1190.55, h: 841.89 }; // A3 landscape (pt)
const FONT = 'Arial, Helvetica, "Liberation Sans", sans-serif';

// Daftar material = nama baku di "FORMAT RAB UNTUK KR" (sheet ISIAN / RAB (tunai)).
// cell = sel input volume di file RAB (untuk sinkron ke dashboard RAB).
// kind dipakai untuk menggambar: tiang, kabel, kons, skur, span, ground, kumis, trafo, opstig, app, btiang, bkabel, bkons, btrafo
const R = (name, unit, cell, kind, x = {}) => ({ name, unit, cell, kind, ...x });
const MAT_SECTIONS = [
  { key: 'HUTM', title: 'MATERIAL HUTM', color: '#c4d79b', groups: [
    { t: 'TIANG', rows: [
      R('Tiang Besi 12 mtr 200 daN', 'Btg', 'ISIAN!E10', 'tiang', { net: 'TM', tinggi: 12 }),
      R('Tiang Besi 9 mtr 200 daN', 'Btg', 'ISIAN!E11', 'tiang', { net: 'TM', tinggi: 9 })] },
    { t: 'KABEL', rows: [
      R('AAAC-S 70 mm²', 'Mtr', 'ISIAN!E15', 'kabel', { net: 'TM', short: 'AAAC-S 70', note: 'panjang jalur; RAB otomatis ×3 phasa + andongan' })] },
    { t: 'KONSTRUKSI', rows: ['SC1', 'SC2', 'SC4', 'SC5', 'SC5DP', 'SC7', 'SC8'].map((k, i) =>
      R('KONSTRUKSI ' + k, 'Unit', 'ISIAN!F' + [18, 29, 40, 51, 64, 79, 93][i], 'kons', { net: 'TM', short: k })) },
    { t: 'SKUR', rows: [
      R('SKUR TM', 'Unit', 'ISIAN!F107', 'skur', { net: 'TM' }),
      R('SPUNH GUY TM', 'Unit', 'ISIAN!F117', 'span', { net: 'TM' })] }] },
  { key: 'HUTR', title: 'MATERIAL HUTR', color: '#fabf8f', groups: [
    { t: 'TIANG', rows: [
      R('POLE;STEEL;220V;CIRCL;9m;200daN', 'Btg', 'ISIAN!F235', 'tiang', { net: 'TR', tinggi: 9 })] },
    { t: 'KABEL', rows: [
      R('CABLE PWR;NFA2X-T;3X70+1X70;0.6/1kV;OH', 'Mtr', 'ISIAN!F236', 'kabel', { net: 'TR', short: 'NFA2X-T 3x70+1x70', note: 'panjang jalur; RAB otomatis + andongan' }),
      R('CABLE PWR;NFA2X-T;3X35+1X35;0.6/1kV;OH', 'Mtr', 'ISIAN!F237', 'kabel', { net: 'TR', short: 'NFA2X-T 3x35+1x35', note: 'panjang jalur; RAB otomatis + andongan' })] },
    { t: 'KONSTRUKSI', rows: [
      R('Konstruksi X1 TR', 'Unit', 'ISIAN!F240', 'kons', { net: 'TR', short: 'X1' }),
      R('Konstruksi X3 TR (25-50 mm²)', 'Unit', 'ISIAN!F252', 'kons', { net: 'TR', short: 'X3' }),
      R('Konstruksi X3 TR (50-70 mm²)', 'Unit', 'ISIAN!F253', 'kons', { net: 'TR', short: 'X3' }),
      R('Konstruksi X4 TR (25-50 mm²) Awal', 'Unit', 'ISIAN!F258', 'kons', { net: 'TR', short: 'X4' }),
      R('Konstruksi X4 TR (50-70 mm²) Awal', 'Unit', 'ISIAN!F259', 'kons', { net: 'TR', short: 'X4' }),
      R('Konstruksi X4 TR (25-50 mm²) Akhir', 'Unit', 'ISIAN!F260', 'kons', { net: 'TR', short: 'X4' }),
      R('Konstruksi X4 TR (50-70 mm²) Akhir', 'Unit', 'ISIAN!F261', 'kons', { net: 'TR', short: 'X4' }),
      R('Konstruksi M1 (Grounding)', 'Unit', 'ISIAN!F268', 'ground', { net: 'TR' })] },
    { t: 'KUMIS KUCING', rows: [
      R('Kumis Kucing NFA2X-T 3X70+1X70', 'Tiang', 'ISIAN!F245', 'kumis', { net: 'TR' }),
      R('Kumis Kucing NFA2X-T 3X35+1X35', 'Tiang', 'ISIAN!F246', 'kumis', { net: 'TR' }),
      R('Line Tap Connector CCO 35-50/10-16 mm² (per pelanggan)', 'Plgn', 'ISIAN!F247', 'kumis', { net: 'TR' })] },
    { t: 'SKUR', rows: [
      R('SKUR TR', 'Unit', 'ISIAN!F277', 'skur', { net: 'TR' }),
      R('SPUNH GUY TR', 'Unit', 'ISIAN!F288', 'span', { net: 'TR' })] }] },
  { key: 'GARDU', title: 'GARDU DISTRIBUSI', color: '#92cddc', groups: [
    { t: 'SINGLE POLE', rows: [
      R('TRF DIS;D3;20kV/400V;3P;50kVA;YZN5;OD', 'Unit', 'ISIAN!F132', 'trafo', { daya: 50 }),
      R('CABLE PWR;NYY;1X70mm2;0.6/1kV;Opstig 1 Jurusan', 'Unit', 'ISIAN!F137', 'opstig'),
      R('CABLE PWR;NYY;1X70mm2;0.6/1kV;Opstig 2 Jurusan', 'Unit', 'ISIAN!F138', 'opstig')] },
    { t: 'DOUBLE POLE', rows: [
      R('TRF DIS;D3;20kV/400V;3P;50kVA;YZN5;OD', 'Unit', 'ISIAN!F166', 'trafo', { daya: 50 }),
      R('TRF DIS;D3;20kV/400V;3P;100kVA;YZN5;OD', 'Unit', 'ISIAN!F167', 'trafo', { daya: 100 }),
      R('TRF DIS;D3;20kV/400V;3P;160kVA;YZN5;OD', 'Unit', 'ISIAN!F168', 'trafo', { daya: 160 }),
      R('TRF DIS;D3;20kV/400V;3P;250kVA;DYN5;OD', 'Unit', 'ISIAN!F169', 'trafo', { daya: 250 }),
      ...[['1X70', 178, 179], ['1X95', 180, 181], ['1X150', 182, 183]].flatMap(([c, r1, r2]) => [
        R(`CABLE PWR;NYY;${c}mm2;0.6/1kV;Opstig 1 Jurusan`, 'Unit', 'ISIAN!F' + r1, 'opstig'),
        R(`CABLE PWR;NYY;${c}mm2;0.6/1kV;Opstig 2 Jurusan`, 'Unit', 'ISIAN!F' + r2, 'opstig')])] }] },
  { key: 'APP', title: 'MATERIAL APP', color: '#e4dfec', groups: [
    { t: 'APP', rows: [R('kWh Meter Statik Phase Tiga Pengukuran Tidak Langsung Kelas 1', 'Unit', 'ISIAN!F223', 'app')] }] },
  { key: 'BONGKAR', title: 'PEMBONGKARAN', color: '#d9d9d9', groups: [
    { t: 'TIANG', rows: [
      R('Pembongkaran Tiang Besi 9 M - 200 dAN (HUTM)', 'Btg', "'RAB (tunai)'!E168", 'btiang', { net: 'TM', tinggi: 9 }),
      R('Pembongkaran Tiang Besi 9 M - 200 dAN (HUTR)', 'Btg', "'RAB (tunai)'!E223", 'btiang', { net: 'TR', tinggi: 9 }),
      R('Pembongkaran Tiang Besi 7 M - 100 dAN', 'Btg', "'RAB (tunai)'!E224", 'btiang', { net: 'TR', tinggi: 7 })] },
    { t: 'KABEL', rows: [
      R('Jasa Pembongkaran Kawat AAAC 70 mm', 'Mtr', "'RAB (tunai)'!E169", 'bkabel', { net: 'TM', short: 'AAAC 70' }),
      R('Jasa Menggulung Kembali Kawat AAAC 70 mm Ke Haspel', 'Mtr', "'RAB (tunai)'!E170", 'bkabel', { net: 'TM', short: 'AAAC 70' }),
      R('Jasa Pembongkaran Kabel LVTC 2 x 25 + 25 mm', 'Mtr', "'RAB (tunai)'!E217", 'bkabel', { net: 'TR', short: 'LVTC 2x25+25' })] },
    { t: 'KONSTRUKSI', rows: [
      ...[['C 4 - D P', 166], ['C 5 - D G', 167], ['B 1', 171], ['B 2', 172], ['B 4', 173], ['B 7', 174], ['B 8', 175]].map(([k, r]) =>
        R('Jasa Pembongkaran Konstruksi ' + k, 'Unit', "'RAB (tunai)'!E" + r, 'bkons', { net: 'TM' })),
      ...[['X 1', 218], ['X 2', 219], ['X 3', 220], ['X 4 (A)', 221]].map(([k, r]) =>
        R('Jasa Pembongkaran Konstruksi ' + k, 'Unit', "'RAB (tunai)'!E" + r, 'bkons', { net: 'TR' }))] },
    { t: 'GARDU DISTRIBUSI', rows: [
      R('Jasa Pembongkaran Trafo Distribusi 3 Phase 25 KVA', 'Unit', "'RAB (tunai)'!E196", 'btrafo'),
      R('Jasa Pembongkaran Trafo Distribusi 3 Phase 50 KVA', 'Unit', 'ISIAN!L220 (belum ada baris di RAB tunai)', 'btrafo')] }] },
];
const CAT = {};
for (const s of MAT_SECTIONS) for (const g of s.groups) for (const r of g.rows) CAT[`${s.key}|${g.t}|${r.name}`] = { ...r, sec: s.key, grp: g.t };

// Konversi nama material versi sebelumnya ke nama RAB
const OLD_KEYS = {
  'HUTM|TIANG|Besi 12': 'HUTM|TIANG|Tiang Besi 12 mtr 200 daN', 'HUTM|TIANG|Beton 12': 'HUTM|TIANG|Tiang Besi 12 mtr 200 daN',
  'HUTM|TIANG|Besi 9': 'HUTM|TIANG|Tiang Besi 9 mtr 200 daN', 'HUTM|TIANG|Beton 9': 'HUTM|TIANG|Tiang Besi 9 mtr 200 daN',
  'HUTM|KABEL|A3CS 70 mm': 'HUTM|KABEL|AAAC-S 70 mm²', 'HUTM|KABEL|A3CS 150 mm': 'HUTM|KABEL|AAAC-S 70 mm²',
  'HUTR|KABEL|JTR 70 mm': 'HUTR|KABEL|CABLE PWR;NFA2X-T;3X70+1X70;0.6/1kV;OH',
  'HUTR|KABEL|JTR 35 mm': 'HUTR|KABEL|CABLE PWR;NFA2X-T;3X35+1X35;0.6/1kV;OH', 'HUTR|KABEL|JTR 25 mm': 'HUTR|KABEL|CABLE PWR;NFA2X-T;3X35+1X35;0.6/1kV;OH',
  'HUTR|KONSTRUKSI|X1 TR': 'HUTR|KONSTRUKSI|Konstruksi X1 TR', 'HUTR|KONSTRUKSI|X3 TR': 'HUTR|KONSTRUKSI|Konstruksi X3 TR (50-70 mm²)',
  'HUTR|KONSTRUKSI|X4 TR': 'HUTR|KONSTRUKSI|Konstruksi X4 TR (50-70 mm²) Akhir', 'HUTR|KONSTRUKSI|Grounding': 'HUTR|KONSTRUKSI|Konstruksi M1 (Grounding)',
  'HUTM|SKUR|Skur TM': 'HUTM|SKUR|SKUR TM', 'HUTM|SKUR|Spunh Guy TM': 'HUTM|SKUR|SPUNH GUY TM',
  'HUTR|SKUR|Skur TR': 'HUTR|SKUR|SKUR TR', 'HUTR|SKUR|Spunh Guy TR': 'HUTR|SKUR|SPUNH GUY TR',
  'GARDU|SINGLE POLE|Trafo 50 KVa': 'GARDU|SINGLE POLE|TRF DIS;D3;20kV/400V;3P;50kVA;YZN5;OD',
  'GARDU|DOUBLE POLE|Trafo 50 KVa': 'GARDU|DOUBLE POLE|TRF DIS;D3;20kV/400V;3P;50kVA;YZN5;OD',
  'GARDU|DOUBLE POLE|Trafo 100 KVa': 'GARDU|DOUBLE POLE|TRF DIS;D3;20kV/400V;3P;100kVA;YZN5;OD',
  'GARDU|DOUBLE POLE|Trafo 160 KVa': 'GARDU|DOUBLE POLE|TRF DIS;D3;20kV/400V;3P;160kVA;YZN5;OD',
  'GARDU|DOUBLE POLE|Trafo 250 KVa': 'GARDU|DOUBLE POLE|TRF DIS;D3;20kV/400V;3P;250kVA;DYN5;OD',
  'BONGKAR|KABEL|A3CS 70 mm': 'BONGKAR|KABEL|Jasa Pembongkaran Kawat AAAC 70 mm', 'BONGKAR|KABEL|A3CS 150 mm': 'BONGKAR|KABEL|Jasa Pembongkaran Kawat AAAC 70 mm',
  'BONGKAR|KABEL|JTR 70 mm': 'BONGKAR|KABEL|Jasa Pembongkaran Kabel LVTC 2 x 25 + 25 mm', 'BONGKAR|KABEL|JTR 35 mm': 'BONGKAR|KABEL|Jasa Pembongkaran Kabel LVTC 2 x 25 + 25 mm',
  'BONGKAR|KABEL|JTR 25 mm': 'BONGKAR|KABEL|Jasa Pembongkaran Kabel LVTC 2 x 25 + 25 mm',
  'BONGKAR|KONSTRUKSI|X1 TR': 'BONGKAR|KONSTRUKSI|Jasa Pembongkaran Konstruksi X 1', 'BONGKAR|KONSTRUKSI|X3 TR': 'BONGKAR|KONSTRUKSI|Jasa Pembongkaran Konstruksi X 3',
  'BONGKAR|KONSTRUKSI|X4 TR': 'BONGKAR|KONSTRUKSI|Jasa Pembongkaran Konstruksi X 4 (A)',
  'BONGKAR|GARDU DISTRIBUSI|Trafo 50 KVa': 'BONGKAR|GARDU DISTRIBUSI|Jasa Pembongkaran Trafo Distribusi 3 Phase 50 KVA',
};
function migrateMatKeys(p, extra) {
  if (!p.mat) return;
  const out = {};
  for (const [k, v] of Object.entries(p.mat)) {
    let nk = CAT[k] || (extra && k in extra) ? k : OLD_KEYS[k];
    if (!nk && /^BONGKAR\|TIANG\|/.test(k)) nk = 'BONGKAR|TIANG|Pembongkaran Tiang Besi 9 M - 200 dAN (HUTR)';
    if (!nk && /^HUTR\|TIANG\|/.test(k)) nk = 'HUTR|TIANG|POLE;STEEL;220V;CIRCL;9m;200daN';
    if (nk) out[nk] = v;
  }
  p.mat = out;
}

const asArr = v => Array.isArray(v) ? v : v ? String(v).split(/[\s,+]+/).filter(Boolean) : [];
const keyName = k => k.split('|')[2];
const keyGroup = k => k.split('|')[1];
const isKabel = k => keyGroup(k) === 'KABEL';
const isNet = p => p.type === 'jaringan' || p.type === 'pelanggan';

// Ringkasan isi satu titik (dari material yang dipilih + kondisi eksisting)
function pointInfo(p) {
  const m = p.mat || {}, eks = p.eks || {};
  const sel = Object.keys(m).map(k => CAT[k]).filter(Boolean);
  const kind = k => sel.filter(r => r.kind === k);
  const tb = kind('tiang')[0], bt = kind('btiang')[0], trafo = kind('trafo')[0];
  const nets = {};
  for (const net of ['TM', 'TR']) {
    const baru = kind('kabel').find(r => r.net === net);
    const bong = kind('bkabel').find(r => r.net === net);
    const eksOn = asArr(eks.jar).includes(net);
    if (baru) nets[net] = { status: 'rencana', hantar: baru.short, lama: bong ? bong.short : eksOn ? (eks.hantar || {})[net] || '' : '', ganti: !!bong || eksOn };
    else if (bong) nets[net] = { status: 'bongkar', hantar: bong.short };
    else if (eksOn) nets[net] = { status: 'eks', hantar: (eks.hantar || {})[net] || '' };
  }
  const uniq = a => [...new Set(a)];
  return {
    tiangBaru: tb ? { jenis: 'besi', tinggi: String(tb.tinggi), net: tb.net } : null,
    tiangEks: eks.tiang || null,
    tiangBongkar: bt ? { jenis: eks.tiang || 'besi', tinggi: String(bt.tinggi) } : null,
    trafoBaru: trafo ? { daya: String(trafo.daya), tipe: trafo.grp } : null,
    trafoBongkar: kind('btrafo').length > 0,
    garduEks: eks.gardu ? { daya: eks.dayaGardu || '' } : null,
    konsTM: uniq(kind('kons').filter(r => r.net === 'TM').map(r => r.short)),
    konsTR: uniq(kind('kons').filter(r => r.net === 'TR').map(r => r.short)),
    grounding: kind('ground').length > 0,
    skur: kind('skur').length > 0,
    spanGuy: kind('span').length > 0,
    nets,
  };
}
const hasTiang = i => !!(i.tiangBaru || i.tiangEks || i.tiangBongkar);
const hasGardu = i => !!(i.trafoBaru || i.garduEks);

// Simbol gabungan satu titik (tiang + gardu + bongkar) – dipakai peta & PDF
function drawPointSymbols(ctx, p, x, y, k) {
  const i = pointInfo(p);
  const sym = (o, dx, kk) => SurveyMap.symbol(ctx, o, x + dx, y, kk || k);
  const old = i.tiangBongkar || i.tiangEks ? { type: 'tiang', status: i.tiangBongkar ? 'bongkar' : 'eks', jenis: i.tiangEks || (i.tiangBongkar || {}).jenis } : null;
  if (i.tiangBaru) { sym({ type: 'tiang', status: 'rencana' }, 0); if (old) sym(old, -17 * k, k * 0.8); }
  else if (old) sym(old, 0);
  if (hasGardu(i)) sym({ type: 'gardu', status: i.trafoBaru && !i.garduEks ? 'rencana' : 'eks' }, hasTiang(i) ? 17 * k : 0);
  if (!hasTiang(i) && !hasGardu(i)) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, 3.5 * k, 0, 7); ctx.fillStyle = '#555'; ctx.fill(); ctx.restore();
  }
  return i;
}
// Garis ruas dari induk: satu garis per jaringan (TM merah, TR biru)
function netLines(p) {
  const i = pointInfo(p); const out = Object.entries(i.nets).map(([net, v]) => ({ net, ...v }));
  return out.length ? out : [{ net: '-', status: 'none' }];
}
function strokeNet(ctx, a, b, l, idx, n, k, map) {
  const off = n > 1 ? (idx === 0 ? -3 : 3) * k : 0;
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, ox = -dy / d * off, oy = dx / d * off;
  ctx.save();
  ctx.strokeStyle = l.net === 'TM' ? '#e0141e' : l.net === 'TR' ? '#1d9be0' : '#888';
  ctx.lineWidth = (l.net === '-' ? 1.2 : map ? 3 : 2.2) * (map ? 1 : 1);
  const dash = l.status === 'eks' ? [] : l.status === 'bongkar' ? [1.5, 3] : l.status === 'none' ? [3, 3] : [5, 4];
  ctx.setLineDash(dash.map(v => v * (map ? 1.5 : 1)));
  ctx.beginPath(); ctx.moveTo(a.x + ox, a.y + oy); ctx.lineTo(b.x + ox, b.y + oy); ctx.stroke(); ctx.restore();
}

const URAIAN_ROWS = [
  ['#', 'JTM'], ['kodePenyulang', 'Kode Penyulang'], ['hantarJTM', 'Penghantar (mm²)'], ['teganganJTM', 'Tegangan JTM'],
  ['#', 'GARDU'], ['daya', 'Daya (KVA)'], ['phasa', 'Phasa'], ['bebanA', 'Beban (A)'], ['bebanP', 'Beban (%)'], ['jurusan', 'Jumlah Jurusan'],
  ['#', 'JTR'], ['hantarJTR', 'Penghantar (mm²)'], ['panjangJTR', 'Panjang JTR (kms)'], ['tegPangkal', 'Teg. Pangkal (V)'], ['tegUjung', 'Teg. Ujung (V)'],
];

function segments(sv) {
  const byId = Object.fromEntries(sv.points.map(p => [p.id, p]));
  const out = [];
  for (const p of sv.points) {
    const q = p.parent && byId[p.parent];
    if (!q || !isNet(p) || p.lat == null || q.lat == null) continue;
    const len = haversine(q, p);
    for (const l of netLines(p)) if (l.net !== '-') out.push({ from: q, to: p, len, jar: l.net, status: l.status, hantar: l.hantar, lama: l.lama, ganti: l.ganti });
  }
  return out;
}
function segLen(sv, p) {
  const q = p.parent && sv.points.find(x => x.id === p.parent);
  return q && q.lat != null && p.lat != null ? haversine(q, p) : 0;
}

function computeMaterial(sv) {
  const st = sv.settings || {};
  const tol = +(st.toleransi ?? 0), bulat = +(st.bulat ?? 1) || 1;
  const auto = {}, raw = {}, warn = [];
  const add = (k, q) => { auto[k] = (auto[k] || 0) + q; };
  for (const p of sv.points) {
    for (const [k, v] of Object.entries(p.mat || {})) {
      if (isKabel(k) && (v === 'auto' || v === '' || v == null)) {
        const L = segLen(sv, p);
        if (!L) warn.push(`${keyName(k)} di titik ${p.no || ''} belum punya induk – panjang kabel 0`);
        raw[k] = (raw[k] || 0) + L;
      } else add(k, +v || (isKabel(k) ? 0 : 1));
    }
  }
  const len = {};
  for (const [k, m] of Object.entries(raw)) {
    len[keyName(k) + (k.startsWith('BONGKAR') ? ' (bongkar)' : '')] = m;
    add(k, k.startsWith('BONGKAR') ? Math.round(m) : Math.ceil(m * (1 + tol / 100) / bulat) * bulat);
  }
  const sections = MAT_SECTIONS.map(s => ({ key: s.key, title: s.title, color: s.color,
    groups: s.groups.map(g => ({ t: g.t, rows: g.rows.map(r => ({ ...r, key: `${s.key}|${g.t}|${r.name}` })) })) }));
  const ensure = (k, unit) => {
    const [sec, grp, name] = k.split('|'); const s = sections.find(x => x.key === sec); if (!s) return;
    let g = s.groups.find(x => x.t === grp); if (!g) { g = { t: grp, rows: [] }; s.groups.push(g); }
    if (!g.rows.find(r => r.key === k)) g.rows.push({ name, unit: unit || (grp === 'KABEL' ? 'Mtr' : grp === 'TIANG' ? 'Btg' : /Trafo/.test(name) ? 'Unit' : 'Set'), key: k, extra: true });
  };
  Object.keys(auto).forEach(k => ensure(k));
  Object.entries(sv.materialExtra || {}).forEach(([k, u]) => ensure(k, u));
  const ov = sv.material || {};
  for (const s of sections) for (const g of s.groups) for (const r of g.rows) {
    r.auto = auto[r.key] || 0;
    r.qty = ov[r.key] !== undefined && ov[r.key] !== '' ? ov[r.key] : (r.auto || '');
  }
  return { sections, warn, len };
}
// Katalog untuk editor titik (semua baris baku + tambahan survei)
function catalog(sv) {
  return MAT_SECTIONS.map(s => ({ key: s.key, title: s.title, color: s.color,
    groups: s.groups.map(g => ({ t: g.t, rows: [...g.rows.map(r => ({ ...r, key: `${s.key}|${g.t}|${r.name}` })),
      ...Object.entries(sv.materialExtra || {}).filter(([k]) => k.startsWith(`${s.key}|${g.t}|`)).map(([k, u]) => ({ name: keyName(k), unit: u, key: k, extra: true }))] })) }));
}

function uraianAuto(sv) {
  const g = sv.points.map(p => ({ p, i: pointInfo(p) })).find(x => hasGardu(x.i));
  const seg = segments(sv);
  const sum = f => seg.filter(f).reduce((a, s) => a + s.len, 0) / 1000;
  const fmt = v => v ? v.toFixed(3).replace('.', ',') : '';
  const lamaTR = seg.find(s => s.jar === 'TR' && (s.lama || s.status === 'bongkar' || s.status === 'eks') && (s.lama || s.hantar));
  const baruTR = seg.find(s => s.jar === 'TR' && s.status === 'rencana' && s.hantar);
  const tm = seg.find(s => s.jar === 'TM' && (s.lama || (s.status !== 'rencana' && s.hantar)));
  const gi = g ? g.i : {};
  return {
    kodePenyulang: { seb: sv.penyulang || '' },
    hantarJTM: { seb: tm ? (tm.lama || tm.hantar) : '' },
    daya: { seb: gi.garduEks ? gi.garduEks.daya : '', baru: gi.trafoBaru ? gi.trafoBaru.daya : '' },
    phasa: { seb: gi.garduEks ? '3' : '' },
    hantarJTR: { seb: lamaTR ? (lamaTR.lama || lamaTR.hantar) : '', baru: baruTR ? baruTR.hantar : '' },
    panjangJTR: { seb: fmt(sum(s => s.jar === 'TR' && (s.status !== 'rencana' || s.ganti))), baru: fmt(sum(s => s.jar === 'TR' && s.status === 'rencana')) },
  };
}
function uraianValue(sv, key, col) {
  const m = (sv.uraian || {})[key] || {};
  if (m[col] !== undefined && m[col] !== '') return m[col];
  return ((uraianAuto(sv)[key] || {})[col]) || '';
}

// Konversi data versi lama (tipe tiang/gardu) ke model material per titik
function migratePoint(p) {
  if (p.type !== 'tiang' && p.type !== 'gardu' && !(p.type === 'pelanggan' && !p.mat)) return;
  const mat = {}, eks = { jar: [], hantar: {} };
  const sec = p.jar === 'TM' ? 'HUTM' : 'HUTR';
  const tn = `${p.jenis === 'besi' ? 'Besi' : 'Beton'} ${p.tinggi || 9}`;
  if (p.type === 'tiang') {
    if (p.status === 'rencana') { mat[`${sec}|TIANG|${tn}`] = 1; asArr(p.konsTM).forEach(k => mat[`HUTM|KONSTRUKSI|${k}`] = 1); asArr(p.konsTR).forEach(k => mat[`HUTR|KONSTRUKSI|${k.replace(/ TR$/, '')} TR`] = 1); }
    else if (p.status === 'bongkar') { mat[`BONGKAR|TIANG|${tn}`] = 1; eks.tiang = p.jenis; }
    else eks.tiang = p.jenis || 'beton';
    if (p.skur) mat[`${sec}|SKUR|Skur ${p.jar || 'TR'}`] = 1;
    if (p.spanGuy) mat[`${sec}|SKUR|Spunh Guy ${p.jar || 'TR'}`] = 1;
    if (p.grounding) mat['HUTR|KONSTRUKSI|Grounding'] = 1;
  }
  if (p.type === 'gardu') {
    if (p.status !== 'rencana') { eks.gardu = true; eks.dayaGardu = p.dayaEks || ''; }
    if (p.dayaEks && ((p.dayaRencana && +p.dayaRencana !== +p.dayaEks) || p.status === 'bongkar')) mat[`BONGKAR|GARDU DISTRIBUSI|Trafo ${p.dayaEks} KVa`] = 1;
    if (p.dayaRencana && p.status !== 'bongkar') mat[`GARDU|${p.tipe || (+p.dayaRencana <= 25 ? 'SINGLE POLE' : 'DOUBLE POLE')}|Trafo ${p.dayaRencana} KVa`] = 1;
  }
  const net = p.jar === 'TM' ? 'TM' : 'TR';
  if (p.parent && p.hantar && !/tidak/.test(p.hantar)) {
    if (p.segStatus === 'rencana' || p.segStatus === 'ganti') mat[`${net === 'TM' ? 'HUTM' : 'HUTR'}|KABEL|${p.hantar}`] = 'auto';
    if (p.segStatus === 'ganti' && p.hantarLama) mat[`BONGKAR|KABEL|${p.hantarLama}`] = 'auto';
    if (p.segStatus === 'bongkar') mat[`BONGKAR|KABEL|${p.hantar}`] = 'auto';
    if (p.segStatus === 'eks') { eks.jar.push(net); eks.hantar[net] = p.hantar; }
  } else if (p.parent && p.segStatus === 'eks') eks.jar.push(net);
  if (p.type !== 'pelanggan') p.type = 'jaringan';
  p.mat = mat; p.eks = eks;
}

// ---------- utilitas gambar ----------
function wrapText(ctx, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const w of para.split(' ')) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
    }
    out.push(line);
  }
  return out;
}
function cellText(ctx, t, x, y, w, h, o = {}) {
  ctx.font = `${o.bold ? 'bold ' : ''}${o.size || 7.5}px ${FONT}`;
  ctx.fillStyle = o.color || '#000'; ctx.textBaseline = 'middle';
  let s = String(t ?? ''); let size = o.size || 7.5;
  while (ctx.measureText(s).width > w - 4 && size > 4) { size -= 0.5; ctx.font = `${o.bold ? 'bold ' : ''}${size}px ${FONT}`; }
  const tw = ctx.measureText(s).width;
  const tx = o.align === 'center' ? x + (w - tw) / 2 : o.align === 'right' ? x + w - tw - 3 : x + 2.5;
  ctx.fillText(s, tx, y + h / 2 + 0.5);
}
function rect(ctx, x, y, w, h, fill, lw = 0.6) {
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
  ctx.strokeStyle = '#000'; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h);
}
function arrowHead(ctx, x, y, ang, s = 5) {
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x - s * Math.cos(ang - 0.45), y - s * Math.sin(ang - 0.45));
  ctx.moveTo(x, y); ctx.lineTo(x - s * Math.cos(ang + 0.45), y - s * Math.sin(ang + 0.45));
  ctx.stroke();
}

// ---------- lembar gambar survei ----------
const L = {
  border: { x: 22, y: 22, w: PAGE.w - 44, h: PAGE.h - 44 },
  left: 252, titleTop: 700, uraianX: 905,
};
L.right = L.border.x + L.border.w; L.bottom = L.border.y + L.border.h;
L.draw = { x: L.left + 6, y: L.border.y + 6, w: L.right - L.left - 12, h: 0 };

function renderSheet(ctx, sv, opts = {}) {
  const hits = [];
  ctx.save();
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, PAGE.w, PAGE.h);
  ctx.lineJoin = 'round';
  rect(ctx, L.border.x, L.border.y, L.border.w, L.border.h, null, 1.6);
  ctx.beginPath(); ctx.moveTo(L.left, L.border.y); ctx.lineTo(L.left, L.bottom); ctx.lineWidth = 1.2; ctx.stroke();

  // --- tabel kebutuhan material: hanya baris yang terisi, nama sesuai FORMAT RAB ---
  const mat = computeMaterial(sv);
  const mx = L.border.x, mw = L.left - L.border.x;
  const used = mat.sections.map(s => ({ ...s, groups: s.groups.map(g => ({ ...g, rows: g.rows.filter(r => r.qty !== '' && +r.qty !== 0) })).filter(g => g.rows.length) })).filter(s => s.groups.length);
  const nRows = used.reduce((a, s) => a + 1 + s.groups.reduce((b, g) => b + 1 + g.rows.length, 0), 0);
  const y0 = L.border.y + 8, rh = Math.max(8, Math.min(12, 430 / Math.max(nRows + 1, 1)));
  const fs = Math.min(7, rh * 0.62), cn = 12, cq = 30, cu = 26, cname = mw - cn - cq - cu;
  rect(ctx, mx, y0, mw, rh + 3, '#fff'); cellText(ctx, 'KEBUTUHAN MATERIAL', mx, y0, mw, rh + 3, { bold: true, align: 'center', size: 8 });
  let yEnd = y0 + rh + 3;
  if (!used.length) { rect(ctx, mx, yEnd, mw, rh * 2); cellText(ctx, '(belum ada material dipilih)', mx, yEnd, mw, rh * 2, { align: 'center', size: fs, color: '#777' }); yEnd += rh * 2; }
  for (const s of used) {
    rect(ctx, mx, yEnd, mw, rh, s.color); cellText(ctx, s.title, mx, yEnd, mw, rh, { bold: true, align: 'center', size: fs }); yEnd += rh;
    s.groups.forEach((g, gi) => {
      rect(ctx, mx, yEnd, cn, rh); rect(ctx, mx + cn, yEnd, mw - cn, rh, '#f2f2f2');
      cellText(ctx, gi + 1, mx, yEnd, cn, rh, { bold: true, align: 'center', size: fs });
      cellText(ctx, g.t, mx + cn, yEnd, mw - cn, rh, { bold: true, size: fs }); yEnd += rh;
      for (const r of g.rows) {
        rect(ctx, mx, yEnd, cn, rh); rect(ctx, mx + cn, yEnd, cname, rh); rect(ctx, mx + cn + cname, yEnd, cq, rh); rect(ctx, mx + cn + cname + cq, yEnd, cu, rh);
        cellText(ctx, r.name, mx + cn, yEnd, cname, rh, { size: fs });
        cellText(ctx, r.qty, mx + cn + cname, yEnd, cq, rh, { align: 'center', bold: true, size: fs });
        cellText(ctx, r.unit, mx + cn + cname + cq, yEnd, cu, rh, { align: 'center', size: fs * 0.92 });
        yEnd += rh;
      }
    });
  }
  const y = yEnd;
  // --- keterangan (legenda) ---
  const ky = y + 6, kh = L.bottom - ky;
  ctx.beginPath(); ctx.moveTo(mx, ky); ctx.lineTo(L.left, ky); ctx.lineWidth = 1.2; ctx.stroke();
  rect(ctx, mx + 8, ky + 8, mw - 16, 24, '#c4d79b', 0.8);
  ctx.font = `15px ${FONT}`; ctx.fillStyle = '#000'; ctx.textBaseline = 'middle';
  ctx.fillText('Keterangan', mx + mw / 2 - ctx.measureText('Keterangan').width / 2, ky + 21);
  const items = [
    ['jalan', 'Jalan'], ['beton', 'Tiang Beton Eksisting'], ['besi', 'Tiang Besi Eksisting'], ['kayu', 'Tiang Kayu Eksisting'],
    ['gardueks', 'Gardu Distribusi Eksisting'], ['jareks', '1. HUTM Eksisting|2. HUTR Eksisting'], ['tiangren', 'Rencana Tiang'],
    ['gardurem', 'Rencana Gardu Distribusi'], ['jarren', '1. Rencana HUTM|2. Rencana HUTR'], ['skur', 'Rencana Skur'],
    ['ground', 'Rencana Grounding'], ['bongkar', 'Rencana Bongkar Tiang'], ['bulat', 'a. Nomor Tiang|b. Tinggi Tiang|c. Konstruksi TM|d. Konstruksi TR'],
  ];
  const ih = Math.min(26, (kh - 44) / (items.length + 0.6));
  let iy = ky + 40;
  for (const [k, t] of items) {
    const cx = mx + 48, cy = iy + ih / 2, tx = mx + 92;
    legendIcon(ctx, k, cx, cy, ih);
    const lines = t.split('|'); ctx.font = `6.6px ${FONT}`; ctx.fillStyle = '#000';
    lines.forEach((ln, i) => ctx.fillText(': ' + ln, tx, cy + (i - (lines.length - 1) / 2) * 7.4));
    iy += k === 'bulat' ? ih * 1.6 : ih;
  }

  // --- tabel uraian ---
  const ux = L.uraianX, uw = L.right - ux, ucol = [ux, ux + 108, ux + 160, ux + 213, L.right];
  const urh = 15.2; const uy0 = L.bottom - urh * (URAIAN_ROWS.length + 2);
  L.draw.h = uy0 - L.draw.y - 8;
  rect(ctx, ux, uy0, ucol[1] - ux, urh * 2, '#95b3d7'); cellText(ctx, 'URAIAN', ux, uy0, ucol[1] - ux, urh * 2, { bold: true, align: 'center' });
  rect(ctx, ucol[1], uy0, ucol[2] - ucol[1], urh, '#95b3d7'); cellText(ctx, 'SEBELUM', ucol[1], uy0, ucol[2] - ucol[1], urh, { bold: true, align: 'center', size: 7 });
  rect(ctx, ucol[2], uy0, L.right - ucol[2], urh, '#95b3d7'); cellText(ctx, 'SESUDAH', ucol[2], uy0, L.right - ucol[2], urh, { bold: true, align: 'center', size: 7 });
  [['EKS', 1], ['EKS', 2], ['BARU', 3]].forEach(([t, i]) => {
    rect(ctx, ucol[i], uy0 + urh, ucol[i + 1] - ucol[i], urh, '#95b3d7');
    cellText(ctx, t, ucol[i], uy0 + urh, ucol[i + 1] - ucol[i], urh, { bold: true, align: 'center', size: 7 });
  });
  let uy = uy0 + urh * 2;
  for (const [key, label] of URAIAN_ROWS) {
    const head = key === '#';
    for (let i = 0; i < 4; i++) rect(ctx, ucol[i], uy, ucol[i + 1] - ucol[i], urh, head ? '#dce6f1' : '#fff');
    cellText(ctx, label, ux, uy, ucol[1] - ux, urh, { bold: head, size: 7.3 });
    if (!head) ['seb', 'eks', 'baru'].forEach((c, i) =>
      cellText(ctx, uraianValue(sv, key, c), ucol[i + 1], uy, ucol[i + 2] - ucol[i + 1], urh, { bold: true, align: 'center', size: 7.3 }));
    uy += urh;
  }

  // --- kolom judul ---
  const tx0 = L.left, tx1 = ux, ty = L.titleTop, tr = (L.bottom - ty - 34) / 5;
  ctx.beginPath(); ctx.moveTo(tx0, ty); ctx.lineTo(tx1, ty); ctx.lineWidth = 1.2; ctx.stroke();
  rect(ctx, tx0, ty, 26, 34); rect(ctx, tx0 + 26, ty, 120, 34); rect(ctx, tx0 + 146, ty, tx1 - tx0 - 146, 34);
  if (opts.logo) { const im = opts.logo; const s = Math.min(22 / im.width, 30 / im.height); ctx.drawImage(im, tx0 + 13 - im.width * s / 2, ty + 17 - im.height * s / 2, im.width * s, im.height * s); }
  ctx.font = `6.6px ${FONT}`; ctx.fillStyle = '#000';
  const kop = String((sv.settings || {}).kop || 'PT PLN (PERSERO)\nUID SUMATERA UTARA\nUP3 NIAS').split('\n').slice(0, 3);
  if (sv.unit) kop.push(sv.unit.toUpperCase());
  const ks = kop.length > 3 ? 7.2 : 9;
  kop.forEach((ln, i) => ctx.fillText(ln, tx0 + 29, ty + 17 + (i - (kop.length - 1) / 2) * ks));
  ctx.font = `7.6px ${FONT}`;
  const jl = wrapText(ctx, (sv.judul || '').toUpperCase(), tx1 - tx0 - 156).slice(0, 3);
  jl.forEach((ln, i) => ctx.fillText(ln, tx0 + 146 + (tx1 - tx0 - 146 - ctx.measureText(ln).width) / 2, ty + 17 + (i - (jl.length - 1) / 2) * 10));
  const tc = [tx0, tx0 + 335, tx0 + 425, tx0 + 485, tx1];
  const ry = i => ty + 34 + tr * i;
  const rows = [['Skala      : NTS', 'Tanggal', 'Paraf'], ['Disurvey   : ' + (sv.surveyor || ''), sv.tglSurvey], ['Digambar  : ' + (sv.digambar || ''), sv.tglGambar],
    ['Diketahui  : ' + (sv.diketahui || ''), sv.tglDiketahui], ['Disetujui   : ' + (sv.disetujui || ''), sv.tglDisetujui]];
  rows.forEach((r, i) => {
    for (let c = 0; c < 3; c++) rect(ctx, tc[c], ry(i), tc[c + 1] - tc[c], tr);
    cellText(ctx, r[0], tc[0], ry(i), tc[1] - tc[0], tr, { size: 9.5 });
    cellText(ctx, i === 0 ? r[1] : fmtTgl(r[1]), tc[1], ry(i), tc[2] - tc[1], tr, { size: 9.5, align: 'center' });
    if (i === 0) cellText(ctx, r[2], tc[2], ry(i), tc[3] - tc[2], tr, { size: 9.5, align: 'center' });
  });
  rect(ctx, tc[3], ry(0), tc[4] - tc[3], tr); cellText(ctx, 'Program / Basket', tc[3], ry(0), tc[4] - tc[3], tr, { size: 9.5, align: 'center' });
  rect(ctx, tc[3], ry(1), tc[4] - tc[3], tr * 4); cellText(ctx, (sv.program || '').toUpperCase(), tc[3], ry(1), tc[4] - tc[3], tr * 4, { size: 9.5, align: 'center' });

  // --- gambar jaringan ---
  drawNetwork(ctx, sv, hits, opts);
  ctx.restore();
  return { hits, warn: mat.warn };
}
function fmtTgl(s) { if (!s) return ''; const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : s; }

function legendIcon(ctx, k, x, y, h) {
  ctx.save(); ctx.lineWidth = 1;
  const P = (o) => SurveyMap.symbol(ctx, o, x, y, 0.85);
  if (k === 'jalan') { ctx.fillStyle = '#9a9a9a'; ctx.fillRect(x - 22, y - 3.5, 40, 7); }
  else if (k === 'beton' || k === 'besi' || k === 'kayu') P({ type: 'tiang', status: 'eks', jenis: k });
  else if (k === 'gardueks') P({ type: 'gardu', status: 'eks' });
  else if (k === 'gardurem') P({ type: 'gardu', status: 'rencana' });
  else if (k === 'tiangren') P({ type: 'tiang', status: 'rencana' });
  else if (k === 'bongkar') P({ type: 'tiang', status: 'bongkar', jenis: 'beton' });
  else if (k === 'jareks' || k === 'jarren') {
    const dash = k === 'jarren' ? [4, 3] : [];
    ctx.setLineDash(dash); ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#d62828'; ctx.beginPath(); ctx.moveTo(x - 28, y - 3); ctx.lineTo(x + 18, y - 3); ctx.stroke();
    ctx.strokeStyle = '#1d8fd6'; ctx.beginPath(); ctx.moveTo(x - 28, y + 3); ctx.lineTo(x + 18, y + 3); ctx.stroke();
    ctx.setLineDash([]);
    const sym = k === 'jarren' ? { type: 'tiang', status: 'rencana' } : { type: 'tiang', status: 'eks', jenis: 'kayu' };
    SurveyMap.symbol(ctx, sym, x - 5, y, 0.7);
    ctx.font = `6px ${FONT}`; ctx.fillStyle = '#000'; ctx.fillText('1', x + 21, y - 4); ctx.fillText('2', x + 21, y + 4);
  } else if (k === 'skur') skurIcon(ctx, x - 20, y, 34);
  else if (k === 'ground') groundIcon(ctx, x - 20, y, 34);
  else if (k === 'bulat') poleBubble(ctx, x, y + 2, 15, 'a', 'b', 'c', 'd', true);
  ctx.restore();
}
function skurIcon(ctx, x, y, len) {
  ctx.save(); ctx.strokeStyle = '#000'; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4); ctx.stroke();
  ctx.setLineDash([1.5, 1.5]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke(); ctx.restore();
}
function groundIcon(ctx, x, y, len) {
  ctx.save(); ctx.strokeStyle = '#000'; ctx.lineWidth = 0.9;
  for (let i = 0; i < 3; i++) { const h = 4 - i * 1.2; ctx.beginPath(); ctx.moveTo(x + i * 2.2, y - h); ctx.lineTo(x + i * 2.2, y + h); ctx.stroke(); }
  ctx.setLineDash([1.5, 1.5]); ctx.beginPath(); ctx.moveTo(x + 5, y); ctx.lineTo(x + len, y); ctx.stroke(); ctx.restore();
}
function poleBubble(ctx, x, y, r, a, b, c, d, thin) {
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y, r * 1.08, r, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.strokeStyle = '#000'; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - r * 1.08, y); ctx.lineTo(x + r * 1.08, y);
  ctx.moveTo(x, y - r); ctx.lineTo(x, y);
  if (c && d || thin) { ctx.moveTo(x, y); ctx.lineTo(x, y + r); }
  ctx.lineWidth = 0.7; ctx.stroke();
  const txt = (t, cx, cy, mw, sz) => {
    if (!t) return; let s = sz; ctx.font = `bold ${s}px ${FONT}`;
    while (ctx.measureText(t).width > mw && s > 3.5) { s -= 0.4; ctx.font = `bold ${s}px ${FONT}`; }
    ctx.fillStyle = '#000'; ctx.textBaseline = 'middle'; ctx.fillText(t, cx - ctx.measureText(t).width / 2, cy);
  };
  const fs = thin ? 6 : 8.5;
  txt(a, x - r * 0.45, y - r * 0.45, r * 0.85, fs); txt(b, x + r * 0.45, y - r * 0.45, r * 0.85, fs);
  if (c && d || thin) { txt(c, x - r * 0.48, y + r * 0.42, r * 0.85, fs * 0.8); txt(d, x + r * 0.48, y + r * 0.42, r * 0.85, fs * 0.8); }
  else txt(c || d, x, y + r * 0.42, r * 1.5, fs * 0.8);
  ctx.restore();
}

function drawNetwork(ctx, sv, hits, opts) {
  const D = L.draw;
  const pts = sv.points.filter(p => p.lat != null);
  if (!pts.length) {
    ctx.font = `12px ${FONT}`; ctx.fillStyle = '#999'; ctx.fillText('(belum ada titik survei)', D.x + D.w / 2 - 60, D.y + D.h / 2);
    return;
  }
  const hasNotes = pts.some(p => p.ket);
  // area jaringan (sisakan pojok kanan atas untuk mata angin)
  const net = hasNotes ? { x: D.x + D.w * 0.36, y: D.y + 40, w: D.w * 0.6 - 50, h: D.h - 90 } : { x: D.x + 60, y: D.y + 40, w: D.w - 170, h: D.h - 90 };
  const lat0 = pts.reduce((a, p) => a + p.lat, 0) / pts.length, lng0 = pts.reduce((a, p) => a + p.lng, 0) / pts.length;
  const kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 110540;
  // utara di atas; bila diputar, seluruh gambar + jalan + mata angin ikut diputar (searah jarum jam)
  const th = (+sv.rotasi || 0) * Math.PI / 180, ct = Math.cos(th), st = Math.sin(th);
  const tr = (lat, lng) => { const X0 = (lng - lng0) * kx, Y0 = -(lat - lat0) * ky; return { X: X0 * ct - Y0 * st, Y: X0 * st + Y0 * ct }; };
  const T = pts.map(p => tr(p.lat, p.lng));
  const minX = Math.min(...T.map(t => t.X)), maxX = Math.max(...T.map(t => t.X)), minY = Math.min(...T.map(t => t.Y)), maxY = Math.max(...T.map(t => t.Y));
  const sx = (maxX - minX) || 1, sy = (maxY - minY) || 1;
  const s = pts.length === 1 ? 4 : Math.min(net.w / sx, net.h / sy);
  const ox = net.x + (net.w - sx * s) / 2, oy = net.y + (net.h - sy * s) / 2;
  const pos = {};
  const proj = (lat, lng) => { const t = tr(lat, lng);
    return pts.length === 1 ? { x: net.x + net.w / 2 + t.X * s, y: net.y + net.h / 2 + t.Y * s } : { x: ox + (t.X - minX) * s, y: oy + (t.Y - minY) * s }; };
  compassRose(ctx, D.x + D.w - 48, D.y + 50, 30, th);
  for (const p of pts) { const q = proj(p.lat, p.lng); pos[p.id] = { x: q.x + (p.ox || 0), y: q.y + (p.oy || 0) }; } // tiang/titik digeser → kabel ikut
  const byId = Object.fromEntries(pts.map(p => [p.id, p]));
  // --- jalan: dari peta OSM (opsional) + titik jalan manual, dipotong di area gambar ---
  ctx.save(); ctx.beginPath(); ctx.rect(D.x, D.y, D.w, D.h); ctx.clip(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const roadLines = []; // {name, a, b}
  const mode = roadMode(sv);
  if (mode === 'osm') for (const r of routeRoads(sv)) {
    const xy = r.pts.map(([la, lo]) => proj(la, lo));
    ctx.strokeStyle = '#a8a8a8'; ctx.lineWidth = r.major ? 12 : 10; ctx.beginPath();
    xy.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.stroke();
    for (let i = 1; i < xy.length; i++) roadLines.push({ name: r.name, a: xy[i - 1], b: xy[i] });
  }
  if (mode === 'auto') {
    // jalan sesuai format: mengikuti jalur survei utama, di samping jaringan; nama diisi manual
    const line = offsetLine(mainRoute(sv).map(p => pos[p.id]).filter(Boolean), (sv.roadSide === 'kiri' ? -1 : 1) * (+sv.roadOffset || 22), 30);
    if (line.length > 1) {
      ctx.strokeStyle = '#a8a8a8'; ctx.lineWidth = 11; ctx.beginPath();
      line.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.stroke();
      for (let i = 1; i < line.length; i++) roadLines.push({ name: sv.roadName || '', a: line[i - 1], b: line[i], side: sv.roadSide === 'kiri' ? -1 : 1 });
    }
  }
  for (const p of pts) if (p.type === 'jalan' && p.parent && pos[p.parent]) {
    const a = pos[p.parent], b = pos[p.id];
    ctx.strokeStyle = '#9a9a9a'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    roadLines.push({ name: p.nama || (byId[p.parent] || {}).nama || '', a, b });
  }
  // nama jalan: satu label per nama, di ruas terpanjang yang terlihat
  const inside = q => q.x > D.x + 20 && q.x < D.x + D.w - 20 && q.y > D.y + 15 && q.y < D.y + D.h - 15;
  const best = {};
  for (const l of roadLines) {
    if (!l.name) continue;
    const m = { x: (l.a.x + l.b.x) / 2, y: (l.a.y + l.b.y) / 2 }, len = Math.hypot(l.b.x - l.a.x, l.b.y - l.a.y);
    if (!inside(m) || len < 40) continue;
    if (!best[l.name] || len > best[l.name].len) best[l.name] = { ...l, m, len };
  }
  for (const l of Object.values(best)) {
    let ang = Math.atan2(l.b.y - l.a.y, l.b.x - l.a.x);
    if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
    const t = String(l.name).toUpperCase();
    ctx.save(); ctx.translate(l.m.x, l.m.y); ctx.rotate(ang);
    ctx.font = `bold 7px ${FONT}`; ctx.textBaseline = 'middle';
    const w = Math.min(ctx.measureText(t).width, l.len - 6);
    ctx.fillStyle = '#fff'; ctx.fillText(t, -w / 2, 0.5, l.len - 6);
    ctx.restore();
  }
  ctx.restore();
  // jaringan: satu garis per jaringan pada ruas (TM merah, TR biru; eksisting penuh, rencana putus-putus, bongkar titik-titik)
  for (const p of pts) {
    const q = p.parent && byId[p.parent];
    if (!q || !isNet(p) || !isNet(q)) continue;
    const ls = netLines(p);
    ls.forEach((l, i) => strokeNet(ctx, pos[q.id], pos[p.id], l, i, ls.length, 1, false));
  }
  // area yang bisa digeser: f = nama properti offset, v = nilai offset sekarang
  const reg = (kind, p, x, y, w, h, f, v) => hits.push({ kind, id: p.id, x, y, w, h, f, v });
  for (const p of pts) {
    const B = pos[p.id];
    if (p.type === 'jalan') continue;
    const o = [p.ox || 0, p.oy || 0], P = B;
    if (p.type === 'label') {
      ctx.save(); ctx.font = `bold 11px ${FONT}`; ctx.fillStyle = '#000'; ctx.textBaseline = 'middle';
      const lines = String(p.teks || '').toUpperCase().split('\n');
      const w = Math.max(...lines.map(l => ctx.measureText(l).width));
      lines.forEach((ln, i) => ctx.fillText(ln, P.x - ctx.measureText(ln).width / 2, P.y + (i - (lines.length - 1) / 2) * 12));
      ctx.restore(); reg('sym', p, P.x - w / 2 - 4, P.y - lines.length * 6 - 4, w + 8, lines.length * 12 + 8, ['ox', 'oy'], o);
      continue;
    }
    let info;
    if (p.type === 'pelanggan') {
      ctx.save(); ctx.fillStyle = '#fff'; ctx.fillRect(P.x - 38, P.y - 18, 76, 36);
      ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.strokeRect(P.x - 38, P.y - 18, 76, 36);
      cellText(ctx, 'PELANGGAN', P.x - 38, P.y - 16, 76, 18, { align: 'center', size: 9 });
      if (p.nama) cellText(ctx, p.nama, P.x - 38, P.y + 1, 76, 14, { align: 'center', size: 6.5 });
      ctx.restore(); reg('sym', p, P.x - 38, P.y - 18, 76, 36, ['ox', 'oy'], o);
      info = pointInfo(p);
    } else {
      info = pointInfo(p);
      const k = 1.05;
      const old = info.tiangBongkar || info.tiangEks ? { type: 'tiang', status: info.tiangBongkar ? 'bongkar' : 'eks', jenis: info.tiangEks || (info.tiangBongkar || {}).jenis } : null;
      if (hasTiang(info)) {
        if (info.tiangBaru) { SurveyMap.symbol(ctx, { type: 'tiang', status: 'rencana' }, P.x, P.y, k); if (old) SurveyMap.symbol(ctx, old, P.x - 17, P.y, k * 0.8); }
        else SurveyMap.symbol(ctx, old, P.x, P.y, k);
        reg('sym', p, P.x - 11, P.y - 11, 22, 22, ['ox', 'oy'], o);
      }
      if (hasGardu(info)) {
        const g = [p.gdx ?? (hasTiang(info) ? 17 : 0), p.gdy ?? 0], G = { x: B.x + g[0], y: B.y + g[1] };
        SurveyMap.symbol(ctx, { type: 'gardu', status: info.trafoBaru && !info.garduEks ? 'rencana' : 'eks' }, G.x, G.y, k);
        reg('gardu', p, G.x - 11, G.y - 11, 22, 21, ['gdx', 'gdy'], g);
        ctx.save(); ctx.font = `bold 9.5px ${FONT}`; ctx.fillStyle = '#000'; ctx.textBaseline = 'middle';
        const gl = [p.gx ?? 13, p.gy ?? 0], gx = G.x + gl[0], gy = G.y + gl[1];
        const de = info.garduEks && info.garduEks.daya, db = info.trafoBaru && info.trafoBaru.daya;
        const l1 = (p.kode || '').toUpperCase();
        const l2 = de && db && de !== db ? `${de} → ${db} KVA` : (db || de) ? `${db || de} KVA` : '';
        ctx.fillText(l1, gx, gy - 6); ctx.fillText(l2, gx, gy + 6);
        const w = Math.max(ctx.measureText(l1).width, ctx.measureText(l2).width, 10);
        ctx.restore(); reg('glbl', p, gx, gy - 12, w, 24, ['gx', 'gy'], gl);
      }
      if (!hasTiang(info) && !hasGardu(info)) {
        ctx.save(); ctx.beginPath(); ctx.arc(P.x, P.y, 3.5, 0, 7); ctx.fillStyle = '#555'; ctx.fill(); ctx.restore();
        reg('sym', p, P.x - 8, P.y - 8, 16, 16, ['ox', 'oy'], o);
      }
    }
    // aksesori tiang: masing-masing bisa digeser sendiri
    if (info.skur) { const v = [p.skx ?? -6, p.sky ?? 12]; skurIcon(ctx, B.x + v[0], B.y + v[1], 18); reg('skur', p, B.x + v[0] - 3, B.y + v[1] - 6, 22, 12, ['skx', 'sky'], v); }
    if (info.spanGuy) { const v = [p.spx ?? -6, p.spy ?? 19]; skurIcon(ctx, B.x + v[0], B.y + v[1], 24); ctx.save(); ctx.font = `6px ${FONT}`; ctx.fillText('SG', B.x + v[0] + 26, B.y + v[1] + 2); ctx.restore(); reg('span', p, B.x + v[0] - 3, B.y + v[1] - 6, 36, 12, ['spx', 'spy'], v); }
    if (info.grounding) { const v = [p.grx ?? 6, p.gry ?? 12]; groundIcon(ctx, B.x + v[0], B.y + v[1], 18); reg('ground', p, B.x + v[0] - 3, B.y + v[1] - 6, 22, 12, ['grx', 'gry'], v); }
    if (p.type === 'jaringan' && (info.tiangBaru || (hasTiang(info) && p.showBubble))) {
      const t = info.tiangBaru || info.tiangBongkar || {};
      const lv = [p.lx ?? 0, p.ly ?? -34], bx = P.x + lv[0], by = P.y + lv[1];
      poleBubble(ctx, bx, by, 17, String(p.no || ''), String(t.tinggi || ''), info.konsTM.join(' '), info.konsTR.join(' '));
      reg('lbl', p, bx - 18, by - 17, 36, 34, ['lx', 'ly'], lv);
    }
    if (p.showKoord) {
      ctx.save(); ctx.font = `bold 8.5px ${FONT}`; ctx.fillStyle = '#000'; ctx.textBaseline = 'middle';
      const kv = [p.kx ?? 0, p.ky ?? 30], cx = P.x + kv[0], cy = P.y + kv[1];
      const t2 = `${p.lat.toFixed(6)} ${p.lng.toFixed(6)}`;
      const w = Math.max(ctx.measureText('TITIK KOORDINAT').width, ctx.measureText(t2).width);
      ctx.fillText('TITIK KOORDINAT', cx - ctx.measureText('TITIK KOORDINAT').width / 2, cy - 5);
      ctx.fillText(t2, cx - ctx.measureText(t2).width / 2, cy + 6);
      ctx.restore(); reg('koord', p, cx - w / 2, cy - 11, w, 22, ['kx', 'ky'], kv);
    }
  }
  // catatan rencana: kolom kiri, garis titik-titik + panah menuju teks
  const notes = pts.filter(p => p.ket).sort((a, b) => pos[a.id].y - pos[b.id].y);
  let lastBottom = D.y + 10;
  const colW = D.w * 0.33;
  for (const p of notes) {
    ctx.save(); ctx.font = `bold 8.5px ${FONT}`;
    const lines = wrapText(ctx, String(p.ket).toUpperCase(), colW - 16);
    const h = lines.length * 10.5;
    let nx, ny;
    if (p.nx != null) { nx = p.nx; ny = p.ny; }
    else { nx = D.x + 8 + colW / 2; ny = Math.max(pos[p.id].y, lastBottom + h / 2 + 6); ny = Math.min(ny, D.y + D.h - h / 2); }
    lastBottom = ny + h / 2;
    const w = Math.max(...lines.map(l => ctx.measureText(l).width));
    ctx.fillStyle = '#000'; ctx.textBaseline = 'middle';
    lines.forEach((ln, i) => ctx.fillText(ln, nx - ctx.measureText(ln).width / 2, ny + (i - (lines.length - 1) / 2) * 10.5));
    const P = pos[p.id];
    const ex = P.x > nx ? nx + w / 2 + 4 : nx - w / 2 - 4;
    ctx.strokeStyle = '#000'; ctx.lineWidth = 0.8; ctx.setLineDash([1.6, 1.6]);
    ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(ex, ny); ctx.stroke(); ctx.setLineDash([]);
    arrowHead(ctx, ex, ny, Math.atan2(ny - P.y, ex - P.x), 5);
    ctx.restore();
    reg('note', p, nx - w / 2, ny - h / 2, w, h, ['nx', 'ny'], [nx, ny]);
  }
}

// ---------- mata angin ----------
function compassRose(ctx, x, y, r, th) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, 7); ctx.strokeStyle = '#000'; ctx.lineWidth = 0.7; ctx.stroke();
  ctx.rotate(th);
  const pt = (ang, len, w, fillL, fillR) => {
    ctx.save(); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(-w, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = fillL; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(w, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = fillR; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(-w, 0); ctx.lineTo(0, w * 0.01); ctx.lineTo(w, 0); ctx.closePath();
    ctx.strokeStyle = '#000'; ctx.lineWidth = 0.6; ctx.stroke(); ctx.restore();
  };
  for (const a of [45, 135, 225, 315]) pt(a * Math.PI / 180, r * 0.55, r * 0.11, '#fff', '#888');
  for (const a of [90, 180, 270]) pt(a * Math.PI / 180, r * 0.82, r * 0.16, '#fff', '#222');
  pt(0, r * 0.95, r * 0.17, '#e0141e', '#9b0d14');
  ctx.font = `bold ${r * 0.34}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
  [['U', 0], ['T', 90], ['S', 180], ['B', 270]].forEach(([t, a]) => {
    const ang = a * Math.PI / 180, d = t === 'U' ? r * 1.2 : r * 1.08;
    ctx.save(); ctx.translate(Math.sin(ang) * d, -Math.cos(ang) * d); ctx.rotate(-th);
    if (t === 'U') ctx.fillStyle = '#e0141e';
    ctx.fillText(t, -ctx.measureText(t).width / 2, 0); ctx.restore();
  });
  ctx.restore();
}

// ---------- jalan ----------
function roadMode(sv) {
  if (sv.showRoads === false) return 'none';
  return sv.roadMode || ((sv.roads || []).length ? 'osm' : 'auto');
}
// jalur utama survei: rantai titik jaringan/pelanggan terpanjang dari titik awal
function mainRoute(sv) {
  const net = sv.points.filter(p => isNet(p) && p.lat != null);
  const kids = {}; net.forEach(p => { if (p.parent) (kids[p.parent] ||= []).push(p); });
  const ids = new Set(net.map(p => p.id));
  let best = [];
  const walk = (p, path, len) => {
    const ch = kids[p.id] || [];
    if (!ch.length) { if (len > best.len || !best.length) { best = [...path]; best.len = len; } return; }
    for (const c of ch) walk(c, [...path, c], len + haversine(p, c));
  };
  net.filter(p => !p.parent || !ids.has(p.parent)).forEach(r => walk(r, [r], 0));
  return best;
}
// garis sejajar (offset tegak lurus) + perpanjangan di kedua ujung
function offsetLine(xy, off, ext) {
  const q = xy.filter((p, i) => !i || Math.hypot(p.x - xy[i - 1].x, p.y - xy[i - 1].y) > 1);
  if (q.length < 2) return [];
  const nrm = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; return { x: -dy / d, y: dx / d, ux: dx / d, uy: dy / d }; };
  const out = q.map((p, i) => {
    const n1 = nrm(q[Math.max(0, i - 1)], q[Math.max(1, i)]), n2 = nrm(q[Math.min(i, q.length - 2)], q[Math.min(i + 1, q.length - 1)]);
    let nx = n1.x + n2.x, ny = n1.y + n2.y; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
    return { x: p.x + nx * off, y: p.y + ny * off };
  });
  const s = nrm(q[0], q[1]), e = nrm(q[q.length - 2], q[q.length - 1]);
  out.unshift({ x: out[0].x - s.ux * ext, y: out[0].y - s.uy * ext });
  out.push({ x: out[out.length - 1].x + e.ux * ext, y: out[out.length - 1].y + e.uy * ext });
  return out;
}
// jalan peta: hanya ruas yang dilalui/berada dekat titik survei (≤ 40 m)
function routeRoads(sv, maxD = 40) {
  const net = sv.points.filter(p => isNet(p) && p.lat != null);
  if (!net.length) return [];
  const lat0 = net[0].lat, kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 110540;
  const m = (la, lo) => ({ x: lo * kx, y: la * ky });
  const P = net.map(p => m(p.lat, p.lng));
  const segD = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2)); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
  return (sv.roads || []).filter(r => {
    const xy = r.pts.map(([la, lo]) => m(la, lo));
    for (let i = 1; i < xy.length; i++) for (const p of P) if (segD(p, xy[i - 1], xy[i]) <= maxD) return true;
    return false;
  });
}

// ---------- lampiran foto ----------
function renderPhotoPage(ctx, sv, items, pageNo, total, opts = {}) {
  ctx.save(); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, PAGE.w, PAGE.h);
  rect(ctx, L.border.x, L.border.y, L.border.w, L.border.h, null, 1.6);
  ctx.font = `bold 13px ${FONT}`; ctx.fillStyle = '#000'; ctx.textBaseline = 'middle';
  ctx.fillText(`LAMPIRAN FOTO SURVEI (${pageNo}/${total})`, L.border.x + 14, L.border.y + 18);
  ctx.font = `9px ${FONT}`;
  ctx.fillText((sv.judul || '').toUpperCase().slice(0, 190), L.border.x + 14, L.border.y + 34);
  const gx = L.border.x + 14, gy = L.border.y + 48, gw = L.border.w - 28, gh = L.border.h - 62;
  const cw = gw / 3, ch = gh / 2;
  items.forEach((it, i) => {
    const cx = gx + (i % 3) * cw, cy = gy + Math.floor(i / 3) * ch;
    rect(ctx, cx + 4, cy + 4, cw - 8, ch - 8, '#fafafa', 0.6);
    const im = it.img, aw = cw - 20, ah = ch - 48;
    if (im) { const s = Math.min(aw / im.width, ah / im.height); ctx.drawImage(im, cx + 10 + (aw - im.width * s) / 2, cy + 10 + (ah - im.height * s) / 2, im.width * s, im.height * s); }
    cellText(ctx, it.title, cx + 6, cy + ch - 38, cw - 12, 14, { bold: true, size: 9 });
    cellText(ctx, it.sub, cx + 6, cy + ch - 24, cw - 12, 14, { size: 8 });
  });
  ctx.restore();
}

// ---------- pembuat PDF (gambar JPEG per halaman) ----------
function buildPDF(pages) {
  const enc = new TextEncoder(); const parts = []; const offs = []; let len = 0;
  const push = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const n = pages.length; const obj = id => { offs[id] = len; };
  obj(1); push('1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n');
  const kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  obj(2); push(`2 0 obj<</Type/Pages/Count ${n}/Kids[${kids}]>>endobj\n`);
  pages.forEach((p, i) => {
    const pid = 3 + i * 3, cid = pid + 1, iid = pid + 2;
    const W = PAGE.w.toFixed(2), H = PAGE.h.toFixed(2);
    obj(pid); push(`${pid} 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</Im${i} ${iid} 0 R>>>>/Contents ${cid} 0 R>>endobj\n`);
    const cs = `q ${W} 0 0 ${H} 0 0 cm /Im${i} Do Q`;
    obj(cid); push(`${cid} 0 obj<</Length ${cs.length}>>stream\n${cs}\nendstream endobj\n`);
    obj(iid); push(`${iid} 0 obj<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.jpeg.length}>>stream\n`);
    push(p.jpeg); push('\nendstream endobj\n');
  });
  const total = 3 + n * 3; const xref = len;
  let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
  for (let i = 1; i < total; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
  push(x + `trailer<</Size ${total}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
async function canvasToJpeg(cv, q = 0.9) {
  const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', q));
  return { jpeg: new Uint8Array(await blob.arrayBuffer()), w: cv.width, h: cv.height };
}

// ---------- Ekspor KMZ (Google Earth / Avenza / SW Maps) ----------
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u) { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC_T[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function makeZip(files) { // tanpa kompresi (store) – cukup untuk KMZ
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  for (const f of files) {
    const name = enc.encode(f.name), data = f.data, crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
    parts.push(new Uint8Array(h.buffer), name, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
    c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true);
    c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), name);
    off += 30 + name.length + data.length;
  }
  const cs = central.reduce((a, b) => a + b.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
  e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/vnd.google-earth.kmz' });
}
const xesc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
async function iconPng(draw) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.translate(32, 32); draw(x);
  const b = await new Promise(r => c.toBlob(r, 'image/png')); return new Uint8Array(await b.arrayBuffer());
}
async function buildKMZ(sv, opts = {}) {
  const enc = new TextEncoder(), files = [];
  const icons = {
    tren: x => SurveyMap.symbol(x, { type: 'tiang', status: 'rencana' }, 0, 0, 2.6),
    teks: x => SurveyMap.symbol(x, { type: 'tiang', status: 'eks', jenis: 'beton' }, 0, 0, 2.6),
    tbong: x => SurveyMap.symbol(x, { type: 'tiang', status: 'bongkar', jenis: 'besi' }, 0, 0, 2.2),
    gren: x => SurveyMap.symbol(x, { type: 'gardu', status: 'rencana' }, 0, 0, 2.6),
    geks: x => SurveyMap.symbol(x, { type: 'gardu', status: 'eks' }, 0, 0, 2.6),
    plg: x => SurveyMap.symbol(x, { type: 'pelanggan' }, 0, 0, 2.6),
    titik: x => { x.beginPath(); x.arc(0, 0, 9, 0, 7); x.fillStyle = '#555'; x.fill(); },
  };
  for (const [k, f] of Object.entries(icons)) files.push({ name: `files/${k}.png`, data: await iconPng(f) });
  const style = (id, icon) => `<Style id="${id}"><IconStyle><scale>1.1</scale><Icon><href>files/${icon}.png</href></Icon><hotSpot x="0.5" y="0.5" xunits="fraction" yunits="fraction"/></IconStyle><LabelStyle><scale>0.8</scale></LabelStyle></Style>`;
  const line = (id, color, w) => `<Style id="${id}"><LineStyle><color>${color}</color><width>${w}</width></LineStyle></Style>`;
  let styles = Object.keys(icons).map(k => style(k, k)).join('')
    + line('TM-rencana', 'ff1e14e0', 4) + line('TM-eks', 'cc1e14e0', 2.5) + line('TM-bongkar', '661e14e0', 2)
    + line('TR-rencana', 'ffe09b1d', 4) + line('TR-eks', 'cce09b1d', 2.5) + line('TR-bongkar', '66e09b1d', 2)
    + line('lain', 'ff888888', 2) + line('jalan', '99a8a8a8', 8)
    + '<Style id="teks"><IconStyle><scale>0</scale></IconStyle><LabelStyle><scale>1.1</scale></LabelStyle></Style>';
  const byId = Object.fromEntries(sv.points.map(p => [p.id, p]));
  const name = p => p.type === 'jaringan' ? (hasTiang(pointInfo(p)) ? (p.no ? 'T' + p.no : 'Tiang') : hasGardu(pointInfo(p)) ? (p.kode || 'Gardu ' + (p.no || '')) : 'Titik ' + (p.no || ''))
    : p.type === 'pelanggan' ? (p.nama || 'Pelanggan') : p.type === 'label' ? String(p.teks || '').replace(/\n/g, ' ') : 'Jalan';
  const iconOf = (p, i) => p.type === 'pelanggan' ? 'plg' : i.trafoBaru && !i.garduEks ? 'gren' : i.garduEks ? 'geks' : i.tiangBaru ? 'tren' : i.tiangBongkar ? 'tbong' : i.tiangEks ? 'teks' : 'titik';
  let pm = '', ln = '', rd = '', lb = '';
  for (const p of sv.points) {
    if (p.lat == null) continue;
    const coord = `${p.lng.toFixed(7)},${p.lat.toFixed(7)},0`;
    if (p.type === 'label') { lb += `<Placemark><name>${xesc(name(p))}</name><styleUrl>#teks</styleUrl><Point><coordinates>${coord}</coordinates></Point></Placemark>`; continue; }
    if (p.type === 'jalan') {
      const q = p.parent && byId[p.parent];
      if (q) rd += `<Placemark><name>${xesc(p.nama || q.nama || 'Jalan')}</name><styleUrl>#jalan</styleUrl><LineString><tessellate>1</tessellate><coordinates>${q.lng},${q.lat},0 ${p.lng},${p.lat},0</coordinates></LineString></Placemark>`;
      continue;
    }
    const i = pointInfo(p);
    const mat = Object.entries(p.mat || {}).map(([k, v]) => {
      const c = CAT[k] || {}; const qty = isKabel(k) ? (v === 'auto' ? Math.round(segLen(sv, p)) : v) + ' m (jalur)' : v + ' ' + (c.unit || '');
      return `<tr><td>${k.startsWith('BONGKAR') ? 'Bongkar: ' : ''}${xesc(keyName(k))}</td><td style="text-align:right">${xesc(qty)}</td></tr>`;
    }).join('');
    const eks = [i.tiangEks && 'Tiang eksisting ' + i.tiangEks, i.garduEks && 'Gardu eksisting ' + (i.garduEks.daya || '') + ' kVA', asArr((p.eks || {}).jar).length && 'Jaringan eksisting ' + asArr(p.eks.jar).join('/')].filter(Boolean).join('<br>');
    let photos = '';
    if (opts.photos) for (const f of p.photos || []) {
      const r = await DB.getPhoto(f); if (!r) continue;
      files.push({ name: `files/${f}.jpg`, data: new Uint8Array(await r.blob.arrayBuffer()) });
      photos += `<img src="files/${f}.jpg" width="320"><br>`;
    }
    const q = p.parent && byId[p.parent];
    const desc = `<b>${xesc(sv.unit || '')}</b> · ${xesc(sv.judul || '')}<br>Koordinat: ${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}${p.acc != null ? ' (±' + Math.round(p.acc) + ' m)' : ''}`
      + (q ? `<br>Dari ${xesc(name(q))}: ${haversine(q, p).toFixed(1)} m` : '')
      + (mat ? `<br><br><b>Material</b><table border="1" cellpadding="3" style="border-collapse:collapse">${mat}</table>` : '')
      + (eks ? `<br><b>Eksisting</b><br>${eks}` : '') + (p.ket ? `<br><br><b>Catatan</b><br>${xesc(p.ket)}` : '') + (photos ? '<br><br>' + photos : '');
    pm += `<Placemark><name>${xesc(name(p))}</name><description><![CDATA[${desc}]]></description><styleUrl>#${iconOf(p, i)}</styleUrl><Point><coordinates>${coord}</coordinates></Point></Placemark>`;
    if (q && isNet(q)) for (const l of netLines(p)) {
      const sty = l.net === '-' ? 'lain' : `${l.net}-${l.status === 'eks' ? 'eks' : l.status === 'bongkar' ? 'bongkar' : 'rencana'}`;
      const nm = l.net === '-' ? 'Sambungan' : `${l.net === 'TM' ? 'JTM' : 'JTR'} ${l.ganti ? 'ganti' : l.status}${l.hantar ? ' ' + l.hantar : ''}`;
      ln += `<Placemark><name>${xesc(nm)} · ${xesc(name(q))}–${xesc(name(p))} · ${haversine(q, p).toFixed(1)} m</name><styleUrl>#${sty}</styleUrl><LineString><tessellate>1</tessellate><coordinates>${q.lng},${q.lat},0 ${p.lng},${p.lat},0</coordinates></LineString></Placemark>`;
    }
  }
  if (roadMode(sv) === 'osm') for (const r of routeRoads(sv))
    rd += `<Placemark><name>${xesc(r.name || 'Jalan')}</name><styleUrl>#jalan</styleUrl><LineString><tessellate>1</tessellate><coordinates>${r.pts.map(([a, b]) => `${b},${a},0`).join(' ')}</coordinates></LineString></Placemark>`;
  const m = computeMaterial(sv);
  const tot = m.sections.map(s => {
    const rows = s.groups.flatMap(g => g.rows).filter(r => r.qty !== '' && +r.qty !== 0);
    return rows.length ? `<tr><th colspan="3" style="background:${s.color}">${s.title}</th></tr>` + rows.map(r => `<tr><td>${xesc(r.name)}</td><td>${xesc(r.qty)}</td><td>${r.unit}</td></tr>`).join('') : '';
  }).join('');
  const docDesc = `${xesc(sv.unit || '')}<br>${xesc(sv.judul || '')}<br>Disurvey: ${xesc(sv.surveyor || '')} (${xesc(sv.tglSurvey || '')})${tot ? `<br><br><b>Kebutuhan material</b><table border="1" cellpadding="3" style="border-collapse:collapse">${tot}</table>` : ''}`;
  const folder = (n, c) => c ? `<Folder><name>${n}</name>${c}</Folder>` : '';
  const kml = `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${xesc((sv.unit ? sv.unit + ' - ' : '') + (sv.judul || 'Survei'))}</name><description><![CDATA[${docDesc}]]></description>${styles}`
    + folder('Titik survei', pm) + folder('Jaringan', ln) + folder('Jalan', rd) + folder('Teks / arah', lb) + `</Document></kml>`;
  files.unshift({ name: 'doc.kml', data: enc.encode(kml) });
  return makeZip(files);
}
