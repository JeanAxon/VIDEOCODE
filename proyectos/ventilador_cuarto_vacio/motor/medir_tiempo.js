const r = []; for (const s of [1, 4.5, 12, 18, 33, 45]) { const a = performance.now(); window.frame(s, 0); r.push([s, Math.round(performance.now() - a)]); } return r;
