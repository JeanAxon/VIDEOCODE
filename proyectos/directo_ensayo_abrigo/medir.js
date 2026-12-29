return globalThis.GENTE_ABRIGO.filter((p) => p.marco?.visible).map((p) => { const m = p.medirAbrigo(); return `${p.nombre} pierna ${m.dentro}/${m.peor_mm}mm mano ${m.manos}/${m.mano_mm}mm`; });
