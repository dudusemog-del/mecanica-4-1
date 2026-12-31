/* Mecânica 4.1 — Modelos 3D do módulo Alinhamento (Three.js r128).
   Geometria original gerada por código. Os desvios foram ampliados para ficarem visíveis. */
(function () {
  'use strict';
  if (!window.M41_3D || !M41_3D.kit.torno) return;
  var K = M41_3D.kit, mat = K.mat, cyl = K.cyl, boxm = K.boxm, alongX = K.alongX, part = K.part, V = K.V, grupo = K.grupo, em = K.em, anel = K.anel, PI = Math.PI;
  var AZUL = 0x3f73a8, VERDE = 0x3d7a5a, ACO = 0xcfd6df, FERRO = 0x7c8ba1, ESC = 0x2b3646, VERM = 0xc0392b, CIANO = 0x22d3ee, LARANJA = 0xfb923c, AMAR = 0xfacc15, POL = { metal: 0.35, rough: 0.3 };
  var PISO = -1.45;
  function cheio(p, cor, op) { return K.deitar(K.torno(p, cor, op)); }

  function pes(xs, z, cor) { var g = new THREE.Group(); xs.forEach(function (x) { [z, -z].forEach(function (q) { g.add(em(boxm(0.5, 0.14, 0.42, cor), x, PISO + 0.15, q)); g.add(em(boxm(0.14, 0.55, 0.36, cor), x, PISO + 0.45, q * 0.9)); }); }); return g; }
  /* motor visto por fora, com o eixo apontando para -X */
  function motor(semPe) {
    var g = grupo(cheio([[0, 1.0], [0.55, 1.0], [0.85, 1.1], [0.9, 1.25], [0.9, 3.0], [0.85, 3.1], [0, 3.1]], AZUL), cheio([[0, 3.1], [0.95, 3.05], [0.95, 3.5], [0.85, 3.6], [0, 3.6]], 0x35507a)), i;
    for (i = 0; i < 26; i++) { var a = i * 2 * PI / 26; if (Math.cos(a) < -0.8) continue; var b = boxm(1.65, 0.14, 0.035, AZUL); b.position.set(2.12, 0.95 * Math.cos(a), 0.95 * Math.sin(a)); b.rotation.x = a; g.add(b); }
    g.add(em(boxm(0.8, 0.4, 0.62, AZUL), 2.1, 1.12, 0)); g.add(em(boxm(0.84, 0.05, 0.66, 0x5b8fc4), 2.1, 1.34, 0));
    if (!semPe) g.add(pes([1.45, 2.8], 0.85, AZUL));
    return g;
  }
  /* máquina acionada: caixa de mancal e voluta */
  function bomba() {
    var g = grupo(cheio([[0, -1.0], [0.36, -1.0], [0.42, -1.08], [0.42, -2.2], [0, -2.2]], VERDE), cheio([[0, -2.2], [0.75, -2.2], [0.75, -2.32], [0.98, -2.4], [0.98, -2.95], [0.5, -3.05], [0.42, -3.4], [0.62, -3.4], [0.62, -3.52], [0, -3.52]], VERDE));
    g.add(em(cyl(0.34, 1.5, VERDE), -2.68, 0.85, -0.55)); g.add(em(cyl(0.58, 0.13, VERDE), -2.68, 1.6, -0.55));
    g.add(em(boxm(0.35, 1.0, 0.6, VERDE), -1.5, PISO + 0.6, 0)); g.add(em(boxm(0.4, 0.7, 0.9, VERDE), -2.68, PISO + 0.4, 0)); g.add(em(boxm(2.0, 0.12, 1.5, VERDE), -2.05, PISO + 0.14, 0));
    return g;
  }
  /* meia luva de acoplamento de garras; lado = +1 motor, -1 bomba */
  function luva(l, cor) {
    var g = grupo(cheio([[0.17, 0.62], [0.36, 0.62], [0.36, 0.42], [0.56, 0.36], [0.56, 0.16], [0.17, 0.16]].map(function (p) { return [p[0], p[1] * l]; }), cor)), i;
    for (i = 0; i < 3; i++) { var a = i * 2 * PI / 3 + (l > 0 ? 0 : PI / 3), h = new THREE.Group(); h.add(em(boxm(0.26, 0.24, 0.3, cor), 0.05 * l, 0.42, 0)); h.rotation.x = a; g.add(h); }
    g.add(em(cyl(0.035, 0.1, ESC), 0.52 * l, 0.36, 0)); return g;
  }
  function estrela() {
    var g = grupo(cheio(anel(0.2, 0.3, -0.13, 0.13), LARANJA, { metal: 0, rough: 0.7 }));
    for (var i = 0; i < 6; i++) { var h = new THREE.Group(), b = boxm(0.25, 0.28, 0.1, LARANJA, { metal: 0, rough: 0.7 }); b.position.y = 0.42; h.add(b); h.rotation.x = (i + 0.5) * PI / 3; g.add(h); }
    return g;
  }
  /* linha de centro: aparece mesmo atrás das peças */
  function linha(x0, x1, cor) { var m = alongX(cyl(0.022, x1 - x0, cor, { metal: 0, rough: 1 }, 10)); m.material.emissive.setHex(cor); m.material.emissiveIntensity = 0.5; m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 5; return em(m, (x0 + x1) / 2, 0, 0); }
  /* quatro pilhas de calços; a altura de cada pilha acompanha o pé */
  var CALCO = 0.22;
  function calcos() { var g = new THREE.Group(); [1.45, 2.8].forEach(function (x) { [0.85, -0.85].forEach(function (z) { var p = new THREE.Group(); for (var i = 0; i < 4; i++) p.add(em(boxm(0.54, CALCO / 4 - 0.006, 0.46, i % 2 ? 0xf1f5f9 : 0x9fb0c3, POL), 0, (i + 0.5) * CALCO / 4, 0)); p.position.set(x, PISO + 0.08 - CALCO, z); p.userData.x = x; g.add(p); }); }); return g; }
  function parafusos() { var g = new THREE.Group(); [1.45, 2.8].forEach(function (x) { [0.95, -0.95].forEach(function (z) { g.add(em(cyl(0.05, 0.6, ACO, POL, 12), x, PISO + 0.12, z)); g.add(em(cyl(0.12, 0.03, ACO, POL), x, PISO + 0.24, z)); g.add(em(cyl(0.1, 0.1, FERRO, {}, 6), x, PISO + 0.31, z)); }); }); return g; }
  function base(so) { return so ? grupo(em(boxm(3.9, 0.2, 2.9, ESC), 1.95, PISO - 0.12, 0), em(boxm(2.3, 0.1, 2.3, 0x475569), 2.12, PISO + 0.03, 0)) : grupo(em(boxm(7.6, 0.2, 2.9, 0x334155), 0, PISO - 0.24, 0), em(boxm(2.1, 0.24, 1.6, 0x475569), -2.05, PISO - 0.03, 0)); }
  function relogio() {
    var cx = grupo(em(cyl(0.24, 0.12, 0x111827), 0, 0, 0), em(cyl(0.2, 0.02, 0xf8fafc, { metal: 0 }), 0, 0.065, 0)), i, p = new THREE.Group(), h;
    for (i = 0; i < 12; i++) { h = new THREE.Group(); h.add(em(boxm(0.012, 0.01, 0.045, 0x111827), 0, 0.08, 0.165)); h.rotation.y = i * PI / 6; cx.add(h); }
    p.add(em(boxm(0.016, 0.012, 0.16, VERM), 0, 0.09, 0.07)); cx.add(p); cx.rotation.x = PI / 2;
    var ap = grupo(em(cyl(0.025, 0.42, ACO, POL), 0, -0.4, 0), em(new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), mat(VERM)), 0, -0.6, 0));
    return { obj: grupo(cx, ap), ponteiro: p, apalpador: ap };
  }
  function suave(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }

  function conjunto(d) {
    var P = [], mov = [], gir = [], i;
    function movel(o) { mov.push(o); return o; }
    P.push(part('Base', 'Precisa estar rígida, nivelada e limpa. Tinta velha ou ferrugem sob os pés estraga o alinhamento.', base(), V(0, -0.8, 0)));
    P.push(part('Máquina fixa (bomba)', 'É a referência. Não se mexe nela durante o alinhamento.', bomba(), V(-1.2, 0.2, 0)));
    var ef = grupo(cheio([[0, -1.05], [0.17, -1.05], [0.17, -0.16], [0, -0.16]], ACO, POL), luva(-1, FERRO)); gir.push(ef);
    P.push(part('Eixo e cubo da máquina fixa', 'A linha azul mostra o centro deste eixo.', grupo(ef), V(-0.5, 0.2, 0)));
    var mo = movel(motor()); P.push(part('Máquina móvel (motor)', 'É a que se move: calços corrigem a altura e os parafusos laterais corrigem o lado.', grupo(mo), V(1.2, 0.2, 0)));
    var em1 = grupo(cheio([[0, 0.16], [0.17, 0.16], [0.17, 1.05], [0, 1.05]], ACO, POL), luva(1, 0x94a3b8)); gir.push(em1); if (d.face) em1.add(cheio(anel(0.3, 0.98, 0.42, 0.47), ACO, POL));
    P.push(part('Eixo e cubo do motor', 'A linha laranja mostra o centro deste eixo. O alvo é fazer as duas linhas coincidirem com a máquina em temperatura de trabalho.', grupo(movel(grupo(em1))), V(0.5, 0.2, 0)));
    var es = estrela(), esg = grupo(es); gir.push(es);
    P.push(part('Elemento elástico', 'Absorve pequenos desvios, mas não corrige desalinhamento. Esfarelado ou quente é sinal de alinhamento ruim.', grupo(esg), V(0, 1.0, 0)));
    P.push(part('Linhas de centro', 'Azul: eixo fixo. Laranja: eixo móvel. Desvio ampliado para ficar visível; na prática se trabalha em centésimos de milímetro.', grupo(linha(-4.1, 1.0, CIANO), movel(grupo(linha(-1.0, 4.2, LARANJA)))), V(0, 1.7, 0)));
    var ca = calcos(); P.push(part('Calços dos pés', 'Lâminas de inox, limpas e sem rebarba. Use poucas e mais grossas, em vez de muitas finas.', ca, V(0.6, -0.5, 0.6)));
    P.push(part('Parafusos dos pés', 'Aperte em cruz, sempre na mesma sequência, e confira a leitura de novo depois do aperto.', grupo(movel(parafusos())), V(0.9, 0.9, 0.9)));
    var mc = new THREE.Group(); [1.45, 2.8].forEach(function (x) { [1.22, -1.22].forEach(function (z) { mc.add(em(boxm(0.26, 0.46, 0.09, FERRO), x, PISO + 0.09, z)); var c = cyl(0.045, 0.32, ACO, POL, 12); c.rotation.x = PI / 2; mc.add(em(c, x, PISO + 0.12, z * 1.02)); }); });
    P.push(part('Parafusos laterais (macacos)', 'Empurram o motor de lado com precisão. Não use marreta.', mc, V(0.6, 0, 1.4)));
    var rel = null;
    if (d.laser) {
      var a = grupo(em(boxm(0.16, 0.5, 0.3, AMAR), -0.72, 0.62, 0), em(boxm(0.1, 0.3, 0.42, ESC), -0.72, 0.22, 0)), b = grupo(em(boxm(0.16, 0.5, 0.3, AMAR), 0.78, 0.62, 0), em(boxm(0.1, 0.3, 0.42, ESC), 0.78, 0.22, 0)), f = alongX(cyl(0.014, 1.36, 0xff2d2d, {}, 8)); f.material.emissive.setHex(0xff2020);
      P.push(part('Cabeçotes do alinhador a laser', 'Um em cada eixo. Girando os dois juntos, o aparelho calcula o desvio e os calços. Laser: não olhe para o feixe.', (function () { var fx = grupo(a, em(f, 0.03, 0.7, 0)); gir.push(fx, b); return grupo(fx, movel(grupo(b))); })(), V(0, 1.2, 0.5)));
    } else {
      var r = relogio(), sup = grupo(em(r.obj, 0.24, 1.18, 0), em(cyl(0.03, 0.95, FERRO, POL), -0.5, 0.75, 0), em(alongX(cyl(0.03, 0.72, FERRO, POL)), -0.15, 1.18, 0), em(boxm(0.14, 0.12, 0.5, ESC), -0.5, 0.36, 0)); rel = r; gir.push(sup);
      if (d.face) { sup = grupo(em(r.obj, -0.21, 0.84, 0), em(cyl(0.03, 0.62, FERRO, POL), -0.5, 0.55, 0), em(boxm(0.14, 0.12, 0.5, ESC), -0.5, 0.3, 0)); r.obj.rotation.z = PI / 2; gir[gir.length - 1] = sup; }
      P.push(part(d.face ? 'Relógio comparador na face' : 'Relógio comparador no diâmetro', d.face ? 'Preso ao eixo fixo e apoiado na face do disco do motor. Gira junto e mostra a abertura em cada posição.' : 'Preso ao eixo fixo e apoiado no diâmetro do cubo do motor. Os dois giram juntos. Em meia volta, a leitura total é o dobro do desvio entre os eixos.', grupo(sup), V(0, 1.2, 0.7)));
    }
    function pose(k) { mov.forEach(function (m) { m.position.set(0, d.dy * k, d.dz * k); m.rotation.set(0, d.ry * k, d.rz * k); }); esg.position.set(0, d.dy * k / 2, d.dz * k / 2); esg.rotation.set(0, d.ry * k / 2, d.rz * k / 2); ca.children.forEach(function (c) { c.scale.y = Math.max(0.05, (CALCO + (d.dy + d.rz * c.userData.x) * k) / CALCO); }); }
    function ler(k, th) { if (!rel) return; var q = Math.cos(th) * k; rel.ponteiro.rotation.y = 1.3 * q; rel.apalpador.position.y = d.face ? 0.84 * d.rz * q : d.dy * q; }
    function anim(t) {
      var u = t % 12, k = u < 4.5 ? 1 : u < 7 ? 1 - suave((u - 4.5) / 2.5) : u < 11 ? 0 : suave(u - 11), th = t * 1.5;
      pose(k); gir.forEach(function (g) { g.rotation.x = th; }); ler(k, th);
    }
    pose(1); ler(1, 0);
    return { parts: P, margem: 0.72, vista: [0.35, 0.22], anim: anim, titulo: d.titulo, resumo: d.resumo + ' Marque "Animar peças móveis" para ver os calços corrigirem o desvio.' };
  }

  function paralelo() { return conjunto({ dy: -0.18, dz: 0, ry: 0, rz: 0, titulo: 'Desalinhamento paralelo (offset)', resumo: 'Os eixos estão paralelos, mas em alturas ou lados diferentes. Força os rolamentos no sentido radial e costuma aparecer como vibração em 2X a rotação.' }); }
  function angular() { return conjunto({ dy: 0, dz: 0, ry: 0, rz: -0.07, face: true, titulo: 'Desalinhamento angular (gap)', resumo: 'As linhas de centro se cruzam em ângulo e as faces do acoplamento ficam mais abertas de um lado. Costuma aparecer como vibração axial.' }); }
  function combinado() { return conjunto({ dy: -0.07, dz: 0.09, ry: -0.05, rz: -0.045, laser: true, titulo: 'Desalinhamento combinado', resumo: 'É o caso comum em campo: desvio paralelo e angular juntos, na vertical e na horizontal. Corrija primeiro o pé manco, depois a vertical com calços e por último a horizontal.' }); }

  /* ---------------- PÉ MANCO ---------------- */
  function peManco() {
    var P = [], F = 0.13;
    P.push(part('Base', 'Tem de estar plana sob os quatro pés.', base(true), V(0, -0.8, 0)));
    var corpo = grupo(motor(true), cheio([[0, 0.35], [0.17, 0.35], [0.17, 1.05], [0, 1.05]], ACO, POL), pes([2.8], 0.85, AZUL), em(boxm(0.5, 0.14, 0.42, AZUL), 1.45, PISO + 0.15, -0.85), em(boxm(0.14, 0.55, 0.36, AZUL), 1.45, PISO + 0.45, -0.77));
    P.push(part('Carcaça do motor', 'Três pés apoiados e um no ar. Apertar o parafuso do pé solto torce a carcaça, força os mancais e altera o entreferro.', grupo(corpo), V(0, 0.9, 0)));
    var pe = grupo(em(boxm(0.5, 0.14, 0.42, 0xe08a4f), 1.45, PISO + 0.15, 0.85), em(boxm(0.14, 0.55, 0.36, 0xe08a4f), 1.45, PISO + 0.45, 0.77)); pe.position.y = F;
    P.push(part('Pé manco', 'Este pé não encosta na base. A folga foi ampliada no desenho. Acima de 0,05 mm já se corrige.', grupo(pe), V(-0.4, 0.5, 0.7)));
    var cal = grupo(em(boxm(0.62, F - 0.012, 0.44, 0xf1f5f9, POL), 1.45, PISO + 0.08 + F / 2, 0.85)); cal.position.z = 1.1;
    P.push(part('Calço de correção', 'Entra só na folga medida. Se a folga for em cunha, o calço também precisa ser em cunha, ou o pé deve ser usinado.', grupo(cal), V(-0.4, -0.2, 1.1)));
    var pf = parafusos(), solto = pf.children.slice(0, 3); /* x = 1,45 e z = +0,95 */ var sg = grupo(); solto.forEach(function (o) { sg.add(o); });
    P.push(part('Parafusos apertados', 'Solte um pé de cada vez, com os outros três apertados.', pf, V(0.6, 0.6, 0)));
    P.push(part('Parafuso do pé em teste', 'Ao soltar, veja quanto o pé sobe no relógio. Esse valor é a folga a corrigir.', grupo(sg), V(-0.4, 1.0, 0.8)));
    var r = relogio(); r.obj.scale.setScalar(1.15); P.push(part('Relógio comparador', 'Base magnética presa na base da máquina e ponta apoiada sobre o pé. Zere com o pé apertado e solte o parafuso.', grupo(em(r.obj, 1.27, PISO + 0.22 + F + 0.735, 1.0), em(cyl(0.03, 1.05, FERRO, POL), 0.65, PISO + 0.55, 1.0), em(alongX(cyl(0.03, 0.45, FERRO, POL)), 0.87, PISO + 1.0, 1.0), em(boxm(0.32, 0.26, 0.32, VERM), 0.65, PISO + 0.1, 1.0)), V(-1.0, 0.4, 1.0)));
    /* 0-3 solto; 3-4 aperta e o pé desce torcendo; 4-6; 6-7 solta; 7-8,5 entra o calço; aperta sem mover */
    function anim(t) {
      var u = t % 13, k = u < 2 ? 0 : u < 3 ? suave(u - 2) : u < 5 ? 1 : u < 6 ? 1 - suave(u - 5) : 0, c = u < 6.5 ? 0 : u < 8 ? suave((u - 6.5) / 1.5) : u < 12 ? 1 : 1 - suave(u - 12), ap = u < 6 ? k : u < 8.3 ? 0 : u < 9.3 ? suave(u - 8.3) : u < 11.5 ? 1 : 1 - suave((u - 11.5) * 2);
      pe.position.y = F * (1 - k); corpo.rotation.x = 0.03 * k; corpo.rotation.z = 0.012 * k; cal.position.z = 1.1 * (1 - c); sg.position.y = Math.max(0.2 * (1 - ap), F * (1 - k)); r.ponteiro.rotation.y = 2.2 * (1 - k); r.apalpador.position.y = -F * k / 1.15;
    }
    anim(0);
    return { parts: P, vista: [-0.35, 0.25], anim: anim, titulo: 'Pé manco (soft foot)', resumo: 'Um dos quatro pés não assenta na base. Na animação, primeiro o aperto puxa o pé para baixo e torce a carcaça. Depois o calço preenche a folga e o aperto já não deforma nada. Corrija o pé manco antes de alinhar.' };
  }

  M41_3D.registrar('alinparalelo', paralelo);
  M41_3D.registrar('alinangular', angular);
  M41_3D.registrar('alincombinado', combinado);
  M41_3D.registrar('pemanco', peManco);
})();
