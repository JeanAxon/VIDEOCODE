// Escenas de ESTE video. Reescríbelo entero: lugar, objetos y planos propios. No copies las de otro video.
const VIDEO = {
  fondo: 0x101820, ambiente: [0xaac8e8, 0x40261a], principal: 0xffd9b0, contraluz: [0x2cc4ff, 0xff9a3a],
  foto: {}, // acabado de fotografía: exposición, ventana de luz en casa, color de cine y desgaste. { desgaste: 0 a 1.6, ventana: false }
  ella: {}, el: {}, // p. ej. { cloth: 0xffb0ff, hair: 0x9a9aa8, beard: 0, bald: 1, must: 1, vest: 1 }
};

function escenario() {
  mesh(new T.PlaneGeometry(40, 30), mat({ color: 0x2a4a58, roughness: .8 }), [0, 2, -5], room);
  // extra(objeto) para lo que aparece solo en algunos planos; mesh(), lathe(), rr(), cvt(), glow() para construirlo.
}

function ocultar() {}

function planos({ at, add }) {
  add(0, (t, u) => {
    PO(w, t, { ...SMK, op: habla(t), lx: .6 });
    PO(m, t, { ...SHO, lx: -.6 });
    dos(u);
    AL.f = () => titulo(u, 'GANCHO', 300, 120, '#fff', .1);
  });
}
