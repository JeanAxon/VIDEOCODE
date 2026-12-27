const pon = window.viejos(), T0 = performance.now(), n = { viejo: [], nuevo: [] };
for (const k of [1, 0]) { pon(k); await window.frame(32.2, .92); await window.frame(33, .92); }
for (let v = 0; v < 8; v++) for (const k of v % 2 ? [0, 1] : [1, 0]) { pon(k); await window.frame(32.1, .92); const a = performance.now(); for (let i = 0; i < 8; i++) await window.frame(32.2 + i / 15, .92); n[k ? 'viejo' : 'nuevo'].push((performance.now() - a) / 8); }
pon(0); const med = (l) => +[...l].sort((a, b) => a - b)[l.length >> 1].toFixed(1), S = [3.5, 5.6, 9.8, 13.7, 21.4, 25.9, 33, 37.4, 41], foto = async (s) => { await window.frame(s, 0); return atob(window.testigo(216, 384)); }, uno = {}, dif = {};
for (const s of S) uno[s] = await foto(s);
for (const s of [...S].reverse()) { await window.frame((s + 11) % 40, 0); const o = await foto(s); let m = 0, c = 0; for (let i = 0; i < o.length; i++) { const d = Math.abs(o.charCodeAt(i) - uno[s].charCodeAt(i)); m = Math.max(m, d); if (d > 4) c++; } dif[s] = [m, c]; }
return { viejo: med(n.viejo), nuevo: med(n.nuevo), sube: +((med(n.nuevo) / med(n.viejo) - 1) * 100).toFixed(1), dif, total: Math.round((performance.now() - T0) / 1000) };
