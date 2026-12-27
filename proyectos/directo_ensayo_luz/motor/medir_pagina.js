const seg = Number(foto.split('_')[1]), con = [], sin = [];
const mide = async () => { const a = performance.now(); for (let i = 0; i < 12; i++) await window.frame(seg + i / 30, .92); return Math.round((performance.now() - a) / 12); };
await mide();
for (let i = 0; i < 3; i++) { window.__sencilla = false; con.push(await mide()); window.__sencilla = true; sin.push(await mide()); }
window.__sencilla = false; return { con, sin };
