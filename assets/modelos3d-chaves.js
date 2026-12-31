/* Mecânica 4.1 — Modelos 3D do módulo Chaves, Porcas e Estojos (Three.js r128).
   Geometria original gerada por código. Esquemática: use as tabelas do módulo para medidas. */
(function () {
  'use strict';
  if (!window.M41_3D || !M41_3D.kit.filete) return;
  var K = M41_3D.kit, mat = K.mat, cyl = K.cyl, boxm = K.boxm, alongX = K.alongX, part = K.part, V = K.V, grupo = K.grupo, em = K.em, torno = K.torno, anel = K.anel, PI = Math.PI;
  var ACO = 0xcfd6df, ACO2 = 0x9aa8b8, FERRO = 0x7c8ba1, AZUL = 0x4d7ba6, ESC = 0x2b3646, VERM = 0xc0392b, BRONZE = 0xd9a441, POL = { metal: 0.35, rough: 0.3 };

  /* haste roscada em pé, com perfil triangular de 60 graus */
  function rosca(R, passo, y0, y1, cor) {
    var h = 0.6134 * passo, g = grupo(em(alongX(cyl(R - h, y1 - y0, cor || ACO2, POL)), (y0 + y1) / 2, 0, 0), K.filete(R - h - 0.002, R, passo * 0.99, passo / 8, passo, y0, y1 - passo * 0.3, 0, cor || ACO));
    g.rotation.z = PI / 2; return grupo(g);
  }
  /* porca sextavada com chanfro; s = medida entre faces, faces paralelas a Z */
  function sextavado(s, h, cor, furo) {
    var n = 96, c = s / 2 * 0.96, pos = [], i, j;
    function ponto(j, k) {
      var a = 2 * PI * j / n, m = ((a % (PI / 3)) + PI / 3) % (PI / 3), r = s / 2 / Math.cos(Math.min(m, PI / 3 - m)), b = h / 2 - (r - c) * 0.577;
      var q = [[furo, h / 2], [c, h / 2], [r, b], [r, -b], [c, -h / 2], [furo, -h / 2]][k % 6]; return [q[0] * Math.cos(a), q[1], q[0] * Math.sin(a)];
    }
    for (j = 0; j < n; j++) for (i = 0; i < 6; i++) { var p = [ponto(j, i), ponto(j + 1, i), ponto(j + 1, i + 1), ponto(j, i + 1)]; [0, 1, 2, 0, 2, 3].forEach(function (t) { pos.push.apply(pos, p[t]); }); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    return grupo(new THREE.Mesh(g, mat(cor || FERRO, { metal: 0.4, rough: 0.4, double: true })));
  }

  /* ---------------- JUNTA FLANGEADA COM ESTOJOS ---------------- */
  function junta() {
    var P = [], rb = 1.45, R = 0.17, ps = 0.075, i, s = 0.56, hp = 0.33, e = 0.42, y0 = 0.07;
    function flange(sinal) { return torno([[0.7, y0], [1.02, y0], [1.02, y0 + 0.05], [rb - R - 0.03, y0 + 0.05], [rb - R - 0.03, y0 + e], [1.05, y0 + e], [0.86, y0 + 0.85], [0.86, y0 + 1.35], [0.7, y0 + 1.35]].map(function (p) { return [p[0], p[1] * sinal]; }), AZUL, {}, true); }
    /* aro externo, além dos furos cortados pelo plano */
    function aro(sinal) { var g = grupo(torno(anel(rb + R + 0.03, 1.85, y0 + 0.05, y0 + e).map(function (p) { return [p[0], p[1] * sinal]; }), AZUL, {}, true)); 
      var sh = new THREE.Shape(), k; for (k = 0; k <= 48; k++) { var a = 0.14 + (PI - 0.28) * k / 48; sh[k ? 'lineTo' : 'moveTo'](1.7 * Math.cos(a), 1.7 * Math.sin(a)); } for (k = 48; k >= 0; k--) { a = 0.14 + (PI - 0.28) * k / 48; sh.lineTo(1.2 * Math.cos(a), 1.2 * Math.sin(a)); }
      [1, 2, 3].forEach(function (n) { var h = new THREE.Path(), c = n * PI / 4; h.absarc(rb * Math.cos(c), rb * Math.sin(c), R + 0.03, 0, 2 * PI, true); sh.holes.push(h); });
      var ge = new THREE.ExtrudeGeometry(sh, { depth: e - 0.052, bevelEnabled: false, curveSegments: 24 }); ge.rotateX(-PI / 2); ge.translate(0, sinal > 0 ? y0 + 0.051 : -y0 - e + 0.001, 0); g.add(new THREE.Mesh(ge, mat(AZUL, { double: true, rough: 0.55 }))); return g; }
    P.push(part('Flange superior', 'Só o ressalto central encosta na junta. As duas faces precisam estar limpas, sem riscos e paralelas antes do aperto.', grupo(flange(1), aro(1)), V(0, 0.75, -0.2)));
    P.push(part('Flange inferior', 'Está em meio corte, com o metal cortado em laranja.', grupo(flange(-1), aro(-1)), V(0, -0.75, -0.2)));
    P.push(part('Junta de vedação', 'Trabalha esmagada na medida certa. Pouco aperto vaza; aperto demais destrói a junta. Junta usada não se reaproveita.', grupo(torno(anel(0.72, 0.82, -0.062, 0.062), ACO, {}, true), torno(anel(0.82, 0.98, -0.068, 0.068), BRONZE, {}, true), torno(anel(0.98, rb - R - 0.02, -0.05, 0.05), 0x2e9e5b, {}, true)), V(0, 0, 1.3)));
    var es = new THREE.Group(), ps1 = new THREE.Group(), ps2 = new THREE.Group(), porcas = [], comp = 0.98;
    for (i = 0; i <= 4; i++) {
      var a = i * PI / 4, x = rb * Math.cos(a), z = -rb * Math.sin(a);
      es.add(em(rosca(R, ps, -comp, comp), x, 0, z));
      var u = em(sextavado(s, hp, FERRO, R), x, y0 + e + hp / 2 + 0.002, z), d = em(sextavado(s, hp, FERRO, R), x, -(y0 + e + hp / 2 + 0.002), z); u.rotation.y = d.rotation.y = -a; ps1.add(u); ps2.add(d); porcas.push([u, -a, y0 + e + hp / 2 + 0.002]);
    }
    P.push(part('Estojos (prisioneiros)', 'Barra roscada de ponta a ponta. O comprimento é medido de ponta a ponta. É a tensão no estojo que mantém a junta fechada.', es, V(0.0, 0.25, 0.9)));
    P.push(part('Porcas superiores', 'Porca pesada (heavy hex). Depois do aperto, pelo menos um fio de rosca deve passar da porca; a prática comum é deixar de dois a três.', ps1, V(0, 1.5, 0.5)));
    P.push(part('Porcas inferiores', 'Mesma medida e mesma classe das de cima. Não misture graus de material.', ps2, V(0, -1.5, 0.5)));
    var ordem = [0, 4, 2, 1, 3];
    return { parts: P, vista: [0.4, 0.3], anim: function (t) { var c = t % 13, k; ordem.forEach(function (n, j) { var q = porcas[n], ini = j * 1.0; k = Math.max(0, Math.min(1, (c - 1.5 - ini) / 0.9)); if (c < 1.2) k = 0; q[0].rotation.y = q[1] - 2 * PI * k; q[0].position.y = q[2] + ps * (1 - k); }); if (c > 12) porcas.forEach(function (q) { q[0].position.y = q[2] + ps * (c - 12); }); },
      titulo: 'Junta flangeada com estojos e porcas pesadas', resumo: 'Aperte sempre em cruz, em passadas crescentes, e termine com uma volta em sequência circular. Assim a junta esmaga por igual. Na animação aparecem só os estojos da metade de trás, então a ordem mostrada é parcial. Confira torque e lubrificação na tabela do módulo.' };
  }

  /* ---------------- ROSCA EM CORTE ---------------- */
  function roscaCorte() {
    var P = [], R = 1.0, p = 0.42, H = 1.7, s = 3.2;
    function porca(x, y, z) {
      var r = Math.hypot(x, z), hx = Math.max(Math.abs(x), Math.abs(x) * 0.5 + Math.abs(z) * 0.8660254) - s / 2, ch = r + Math.abs(y) * 1.7 - (s / 2 + H / 2 * 1.7 + 0.02);
      /* mesma hélice da haste: a crista fica em y = passo * ângulo / volta */
      var f = (y - p * Math.atan2(z, -x) / (2 * PI)) / p; f = Math.abs(f - Math.round(f)) * p; /* 0 na crista do parafuso */
      var furo = Math.max(R - 0.5413 * p, Math.min(R + 0.02, R + 0.05 - f * 1.732 + p / 16 * 1.732));
      return Math.max(hx, Math.abs(y) - H / 2, ch, (furo - r) * 0.6);
    }
    P.push(part('Porca em meio corte', 'Os filetes de dentro encaixam nos do parafuso. A maior parte da carga fica nos primeiros fios encaixados.', K.fundido('rosca', [-1.95, 1.95, -0.95, 0.95, 1.95], porca, AZUL), V(0, 0, -1.6)));
    var hs = rosca(R, p, -5 * p, 7 * p, ACO), hg = grupo(hs), ang = 0;
    P.push(part('Parafuso ou estojo', 'O diâmetro nominal é medido sobre as cristas, com paquímetro. Nunca no fundo do filete.', grupo(hg), V(0, 0, 0.7)));
    /* pente: dentes de 60 graus entrando no filete, no plano do corte */
    var n = 3, h = 0.6134 * p;
    P.push(part('Pente de rosca', 'Encoste nos filetes contra a luz. Se não passar luz, a lâmina marcada mostra o passo em milímetros ou os fios por polegada.', em(pente(n, p, h), 0, 0, 0), V(1.2, 0.5, 0.6)));
    function pente(n, p, h) {
      var q = new THREE.Shape(), k0 = 3, x = R + 0.012; q.moveTo(x + 0.75, k0 * p - p / 2); q.lineTo(x + 0.02, k0 * p - p / 2);
      for (var k = 0; k < n - 1; k++) { var yc = (k0 + k) * p; q.lineTo(x - h + 0.02, yc - p / 2 + 0.02); q.lineTo(x + 0.02, yc - p / 16); q.lineTo(x + 0.02, yc + p / 16); q.lineTo(x - h + 0.02, yc + p / 2 - 0.02); }
      q.lineTo(x + 0.75, (k0 + n - 1.5) * p); q.lineTo(x + 0.75, k0 * p - p / 2);
      var g = new THREE.ExtrudeGeometry(q, { depth: 0.05, bevelEnabled: false }); return grupo(new THREE.Mesh(g, mat(BRONZE, { double: true, metal: 0.3 })), em(boxm(0.9, 0.5, 0.12, ESC), x + 1.15, (k0 + 0.5) * p, 0.025));
    }
    var c = 0xfacc15, cota = grupo(em(boxm(0.5, 0.02, 0.02, c), -R - 0.28, -3 * p - p / 2 + p / 2, 0.02), em(boxm(0.5, 0.02, 0.02, c), -R - 0.28, -4 * p, 0.02), em(cyl(0.012, p, c, {}, 8), -R - 0.42, -3.5 * p, 0.02));
    [[-3 * p - 0.06, 0], [-4 * p + 0.06, PI]].forEach(function (q) { var k = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 12), mat(c)); k.position.set(-R - 0.42, q[0], 0.02); k.rotation.x = q[1]; cota.add(k); });
    cota.position.y = p / 2; P.push(part('Passo da rosca', 'Distância entre duas cristas vizinhas. Em uma volta, a porca anda exatamente um passo. Em rosca de polegada, conte os fios em 25,4 mm.', grupo(cota), V(-1.2, -0.3, 0.6)));
    return { parts: P, vista: [0.25, 0.12], anim: function (t) { var u = t % 12, k = u < 6 ? u / 6 : 2 - u / 6; ang = 2 * PI * 1.5 * k; hs.rotation.y = -ang; hs.position.y = p * 1.5 * k * SENT; },
      titulo: 'Rosca em corte: passo, cristas e encaixe', resumo: 'Na rosca métrica ISO e na UNC, o ângulo entre os lados do filete é de 60 graus. Na Whitworth (BSW) é de 55. Roscas parecidas entram uma ou duas voltas e travam. Se a porca não corre com a mão, pare e confira o diâmetro e o passo.' };
  }
  var SENT = -1;

  /* ---------------- CHAVES NA PORCA ---------------- */
  function chaves() {
    var P = [], s = 0.9, h = 0.52, xa = -1.6, xb = 1.6, i, R = 0.29;
    P.push(part('Chapa com estojos', 'Peças que estão sendo apertadas.', grupo(em(boxm(5.0, 0.3, 1.7, ESC), 0, -0.15, 0), em(rosca(R, 0.11, 0, 0.78), xa, 0, 0), em(rosca(R, 0.11, 0, 0.78), xb, 0, 0)), V(0, -0.7, 0)));
    var pa = sextavado(s, h, FERRO, R), pb = sextavado(s, h, FERRO, R);
    P.push(part('Porca na chave combinada', 'A chave é escolhida pela medida entre faces, e não pelo diâmetro da rosca.', em(grupo(pa), xa, h / 2 + 0.02, 0), V(0, 0.15, 0)));
    P.push(part('Porca no soquete', 'O soquete pega as seis faces e distribui a força. É o melhor para torque alto.', em(grupo(pb), xb, h / 2 + 0.02, 0), V(0, 0.15, 0)));
    /* arruelas */
    P.push(part('Arruelas', 'Protegem a superfície e deixam o atrito mais constante, o que melhora a precisão do torque.', grupo(em(torno(anel(R + 0.02, 0.56, 0, 0.03), ACO, POL), xa, -0.005, 0), em(torno(anel(R + 0.02, 0.56, 0, 0.03), ACO, POL), xb, -0.005, 0)), V(0, -0.25, 0)));
    /* chave combinada: boca na origem, cabo a 15 graus do rasgo */
    var f = s / 2 + 0.012, Rb = 0.86, b = Math.asin(f / Rb), sh = new THREE.Shape(), k; sh.moveTo(Rb * Math.cos(b), f);
    for (k = 1; k <= 40; k++) { var a = b + (2 * PI - 2 * b) * k / 40; sh.lineTo(Rb * Math.cos(a), Rb * Math.sin(a)); }
    sh.lineTo(-f / Math.sqrt(3), -f); sh.lineTo(-f * 2 / Math.sqrt(3), 0); sh.lineTo(-f / Math.sqrt(3), f); sh.lineTo(Rb * Math.cos(b), f);
    function ext(q, d, y) { var g = new THREE.ExtrudeGeometry(q, { depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 40 }); g.rotateX(-PI / 2); g.translate(0, y, 0); return new THREE.Mesh(g, mat(ACO, { metal: 0.4, rough: 0.28 })); }
    var L = 4.1, boca = ext(sh, 0.24, -0.12), cabo = new THREE.Shape(); boca.rotation.y = PI + 15 * PI / 180;
    cabo.moveTo(0.72, -0.24); cabo.lineTo(1.1, -0.17); cabo.lineTo(L - 0.95, -0.15); cabo.lineTo(L - 0.6, -0.24); cabo.lineTo(L - 0.6, 0.24); cabo.lineTo(L - 0.95, 0.15); cabo.lineTo(1.1, 0.17); cabo.lineTo(0.72, 0.24);
    var est = new THREE.Shape(); est.absarc(0, 0, 0.74, 0, 2 * PI, false); var fu = new THREE.Path(); for (k = 0; k < 24; k++) { var ra = k % 2 ? f / Math.cos(PI / 12) : 2 * f / Math.sqrt(3), an = k * PI / 12; fu[k ? 'lineTo' : 'moveTo'](ra * Math.cos(an), ra * Math.sin(an)); } est.holes.push(fu);
    var chv = grupo(boca, ext(cabo, 0.13, -0.065), em(ext(est, 0.3, -0.15), L, 0, 0)), DIR = -PI * 0.62; 
    P.push(part('Chave combinada', 'A boca fixa serve para girar rápido; ela pega só duas faces. Para soltar ou dar o aperto final, use o lado estrela, que apoia nos cantos e não espana a porca.', em(grupo(chv), xa, h / 2 + 0.05, 0), V(-0.2, 0.8, 0)));
    var so = grupo(torno([[0.5, 0], [0.68, 0], [0.68, 0.62], [0.5, 0.75], [0.5, 1.1], [0, 1.1], [0, 0.6], [0.5, 0.6]], ACO2, POL)), sg = grupo(so);
    P.push(part('Soquete', 'Use soquete de impacto (preto) em parafusadeira de impacto. O cromado comum pode quebrar.', em(sg, xb, 0.08, 0), V(0.1, 1.3, 0)));
    var tq = grupo(em(cyl(0.42, 0.3, ESC), 0, 1.3, 0), em(boxm(0.26, 0.3, 0.26, ACO, POL), 0, 1.05, 0), em(alongX(cyl(0.09, 2.6, ACO, POL)), 1.55, 1.3, 0), em(alongX(cyl(0.14, 0.7, BRONZE, POL)), 2.45, 1.3, 0), em(alongX(cyl(0.16, 0.95, ESC, { metal: 0, rough: 0.9 })), 3.25, 1.3, 0));
    for (i = 0; i < 6; i++) tq.add(em(alongX(cyl(0.144, 0.012, 0x111827)), 2.2 + i * 0.1, 1.3, 0));
    var tg = grupo(tq); P.push(part('Torquímetro', 'Dá o aperto no valor certo. Segure no cabo, puxe devagar e pare no estalo. Não use para soltar parafuso. Guarde com a escala no mínimo.', em(tg, xb, 0.08, 0), V(0.2, 2.0, 0)));
    function anim(t) {
      var u = t % 6, g = u < 2.5 ? u / 2.5 : 1, volta = u < 2.5 ? 0 : u < 3.2 ? 0 : u < 5.4 ? (u - 3.2) / 2.2 : 1, sobe = u < 2.5 ? 0 : u < 3.2 ? suave((u - 2.5) / 0.7) : u < 5.4 ? 1 : 1 - suave((u - 5.4) / 0.6), n = Math.floor(t / 6), A = PI / 3;
      function suave(q) { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); }
      var giro = A * (g - volta); /* sentido horário visto de cima aperta: rotação negativa em Y */
      chv.rotation.y = DIR - giro; chv.position.y = sobe * 0.62; tq.rotation.y = -PI * 0.3 - giro; so.rotation.y = pb.rotation.y = -(n * A + A * g); pa.rotation.y = DIR + PI + 15 * PI / 180 + PI / 2 - (n * A + A * g);
    }
    anim(0);
    return { parts: P, vista: [0.25, 0.7], margem: 0.72, anim: anim, titulo: 'Chaves na porca: boca, estrela, soquete e torquímetro', resumo: 'Folga entre chave e porca espana os cantos e faz a mão escapar. Escolha a chave exata, nunca use a métrica no lugar da polegada, e puxe em vez de empurrar. Cano para aumentar o braço quebra a chave e machuca.' };
  }

  M41_3D.registrar('estojo', junta);
  M41_3D.registrar('rosca', roscaCorte);
  M41_3D.registrar('chave', chaves);
})();
