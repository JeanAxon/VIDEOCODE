#!/usr/bin/env node
/**
 * Buscador local del catálogo curado de video skills (reglas/catalogo_video_skills.json).
 * Permite filtrar por categoría o texto sin gastar búsquedas web ni tokens.
 *
 * Uso:
 *   npm run skills:buscar -- --categoria=explainer --top=10
 *   npm run skills:buscar -- --texto=manim --top=10
 *   npm run skills:buscar -- --categorias
 *   npm run skills:buscar -- --locales [--texto=guion]   # solo las skills de .agents/skills (las de este repo)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RUTA_CATALOGO = path.join(RAIZ, "reglas", "catalogo_video_skills.json");

if (!fs.existsSync(RUTA_CATALOGO)) {
  console.error(`[skills:buscar] No existe ${RUTA_CATALOGO}.`);
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(RUTA_CATALOGO, "utf8"));
const argv = process.argv.slice(2);
let categoria = "";
let texto = "";
let top = 12;
let soloCategorias = false;
let soloLocales = false;

for (const a of argv) {
  if (a.startsWith("--categoria=")) categoria = a.slice(12).trim().toLowerCase();
  else if (a.startsWith("--texto=")) texto = a.slice(8).trim().toLowerCase();
  else if (a.startsWith("--top=")) top = Math.max(1, Number.parseInt(a.slice(6), 10) || 12);
  else if (a === "--categorias") soloCategorias = true;
  else if (a === "--locales") soloLocales = true;
}

// Skills locales de este repo (.agents/skills/*/SKILL.md): el catálogo externo no las conoce.
function leerSkillsLocales() {
  const dir = path.join(RAIZ, ".agents", "skills");
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entrada.isDirectory()) continue;
    const ruta = path.join(dir, entrada.name, "SKILL.md");
    if (!fs.existsSync(ruta)) continue;
    const textoMd = fs.readFileSync(ruta, "utf8");
    const fm = textoMd.match(/^---\n([\s\S]*?)\n---/);
    const name = fm?.[1].match(/^name:\s*(.+)$/m)?.[1]?.trim() || entrada.name;
    const desc = fm?.[1].match(/^description:\s*(.+)$/m)?.[1]?.trim() || "";
    out.push({ name, desc, carpeta: entrada.name });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

function imprimirLocales(lista) {
  console.log(`[skills:buscar] Skills locales en .agents/skills: ${lista.length} (mostrando ${Math.min(top, lista.length)})`);
  for (const s of lista.slice(0, top)) {
    const desc = s.desc.replace(/\s+/g, " ").trim().slice(0, 140);
    console.log(`  [local] ${s.name}`);
    if (desc) console.log(`          ${desc}`);
    console.log(`          .agents/skills/${s.carpeta}/SKILL.md`);
  }
}

if (soloLocales) {
  let lista = leerSkillsLocales();
  if (texto) lista = lista.filter((s) => `${s.name} ${s.desc}`.toLowerCase().includes(texto));
  imprimirLocales(lista);
  process.exit(0);
}

if (soloCategorias) {
  console.log("Categorías disponibles en reglas/catalogo_video_skills.json:");
  for (const k of data.kinds || []) {
    const n = (data.skills || []).filter((s) => s.kind === k.id).length;
    console.log(`  - ${k.id.padEnd(12)} (${n})  ${k.en}`);
  }
  process.exit(0);
}

let lista = Array.isArray(data.skills) ? data.skills : [];
if (categoria) {
  lista = lista.filter((s) => (s.kind || "").toLowerCase() === categoria);
}
if (texto) {
  lista = lista.filter((s) => {
    const bolsa = `${s.repo_full_name || ""} ${s.path || ""} ${s.description || ""} ${s.language || ""}`.toLowerCase();
    return bolsa.includes(texto);
  });
}

lista = lista.slice().sort((a, b) => (b.stars || 0) - (a.stars || 0));
console.log(`[skills:buscar] Encontradas: ${lista.length} (mostrando top ${Math.min(top, lista.length)})`);
for (const s of lista.slice(0, top)) {
  const nombre = s.repo_full_name || "sin-nombre";
  const desc = (s.description || "").replace(/\s+/g, " ").trim().slice(0, 110);
  const sub = s.path ? `/tree/HEAD/${s.path}` : "";
  const url = `https://github.com/${nombre}${sub}`;
  const seg = s.security_grade ? ` (${s.security_grade})` : "";
  console.log(`  ★ ${String(s.stars || 0).padStart(6)} | [${s.kind || "-"}] ${nombre}${seg}`);
  if (desc) console.log(`           ${desc}`);
  console.log(`           ${url}`);
}

// Con --texto, las skills locales que coincidan van al final como [local]: a menudo son la respuesta correcta.
if (texto) {
  const locales = leerSkillsLocales().filter((s) => `${s.name} ${s.desc}`.toLowerCase().includes(texto));
  if (locales.length) {
    console.log("");
    imprimirLocales(locales);
  }
}
