/* Mecânica 4.1 — Modelos 3D do módulo Bombas (Three.js r128).
   Geometria original gerada por código. Esquemática: mostra função e montagem, não medidas de fabricante. */
(function () {
  'use strict';
  if (!window.M41_3D || typeof THREE === 'undefined') return;
  var K = window.M41_3D.kit, mat = K.mat, cyl = K.cyl, boxm = K.boxm, alongX = K.alongX, part = K.part, V = K.V;
  var ACO = 0xcfd6df, FERRO = 0x64748b, AZUL = 0x2f6fa8, BRONZE = 0xd9a441, VEDA = 0xc0392b, ESC = 0x334155;
  var VIDRO = { opacity: 0.28, double: true };

  function grupo() { var g = new THREE.Group(); for (var i = 0; i < arguments.length; i++) g.add(arguments[i]); return g; }
  function em(o, x, y, z) { o.position.set(x, y, z); return o; }
  function eixoX(r, h, c, o, s) { return grupo(alongX(cyl(r, h, c, o, s))); }
  /* flange com furos representados por parafusos; normal no eixo pedido */
  function flange(r, eixo, n) {
    var g = grupo(cyl(r, 0.13, FERRO, {}, 48));
    for (var i = 0; i < n; i++) { var a = (i + 0.5) * 2 * Math.PI / n; g.add(em(cyl(0.045, 0.24, ACO, { metal: 0.7 }, 6), r * 0.82 * Math.cos(a), 0, r * 0.82 * Math.sin(a))); }
    if (eixo === 'x') g.rotation.z = Math.PI / 2;
    return g;
  }
  /* extrusão de um contorno desenhado no plano perpendicular ao eixo X, centrada na origem */
  function extrudeX(shape, esp, cor, op) {
    var geo = new THREE.ExtrudeGeometry(shape, { depth: esp, bevelEnabled: false, curveSegments: 48 });
    geo.translate(0, 0, -esp / 2); geo.rotateY(Math.PI / 2);
    return new THREE.Mesh(geo, mat(cor, op));
  }
  function contorno(pts) { return new THREE.Shape(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); })); }

  /* impelidor fechado: dois discos e pás curvadas para trás em relação ao giro */
  function impelidor(re, larg, nPas, cor) {
    var g = new THREE.Group(), ri = re * 0.36, t = 0.035;
    g.add(em(alongX(cyl(re, t, cor, {}, 56)), larg / 2, 0, 0));
    var fr = new THREE.Mesh(new THREE.RingGeometry(ri, re, 56), mat(cor, { opacity: 0.45, double: true }));
    fr.rotation.y = -Math.PI / 2; fr.position.x = -larg / 2; g.add(fr);
    g.add(alongX(cyl(re * 0.24, larg * 1.25, cor, {}, 28)));
    for (var p = 0; p < nPas; p++) {
      var a0 = p * 2 * Math.PI / nPas, ext = [], int = [];
      for (var i = 0; i <= 14; i++) {
        var u = i / 14, r = ri * 0.85 + (re - ri * 0.85) * u, a = a0 - 1.05 * u, e = 0.022;
        ext.push([r * Math.cos(a) - e * Math.sin(a), r * Math.sin(a) + e * Math.cos(a)]);
        int.unshift([r * Math.cos(a) + e * Math.sin(a), r * Math.sin(a) - e * Math.cos(a)]);
      }
      g.add(extrudeX(contorno(ext.concat(int)), larg, 0xf0c566));
    }
    return g;
  }

  /* ---------------- CENTRÍFUGA RADIAL ---------------- */
  function centrifuga() {
    var P = [], i;
    P.push(part('Base (placa de assentamento)', 'Estrutura rígida onde bomba e acionador são fixados. Base trincada ou mal assentada causa desalinhamento e vibração.', grupo(em(boxm(5.6, 0.2, 2.6, ESC), 1.2, -2.0, 0), em(boxm(0.7, 0.45, 1.5, FERRO), 0, -1.7, 0), em(boxm(0.5, 1.25, 0.9, FERRO), 2.1, -1.3, 0)), V(0, -0.8, 0)));
    var vol = [[1.6, 0], [1.6, 1.9], [1.02, 1.9], [1.04, 0.49]];
    for (i = 25; i <= 360; i += 5) { var a = i * Math.PI / 180, r = 1.1 + 0.5 * i / 360; vol.push([r * Math.cos(a), r * Math.sin(a)]); }
    var casc = grupo(extrudeX(contorno(vol), 0.8, AZUL, VIDRO), em(alongX(cyl(0.46, 1.0, AZUL, { opacity: 0.45, double: true })), -0.9, 0, 0), em(flange(0.78, 'x', 8), -1.45, 0, 0), em(flange(0.62, 'y', 8), 0, 1.95, -1.31));
    P.push(part('Carcaça em voluta e bocais', 'A seção da voluta cresce até a descarga e transforma parte da velocidade do fluido em pressão. A sucção é axial, no centro do impelidor.', casc, V(-1.3, 0, 0)));
    P.push(part('Impelidor (rotor fechado)', 'Recebe o fluido no centro e o acelera para a periferia. As pás são curvadas para trás em relação ao giro. Erosão e cavitação reduzem vazão e pressão.', impelidor(0.98, 0.42, 6, BRONZE), V(-0.4, 0, 0)));
    P.push(part('Eixo', 'Transmite o torque do acionador ao impelidor. Eixo empenado aparece como vibração na frequência de rotação (1X).', eixoX(0.13, 4.0, ACO, { metal: 0.8, rough: 0.25 }, 28).translateX(1.7), V(0.4, 0, 0)));
    P.push(part('Tampa da carcaça', 'Fecha a voluta pelo lado do acionamento e aloja a câmara de selagem.', em(alongX(cyl(1.08, 0.12, FERRO, { opacity: 0.6, double: true }, 56)), 0.47, 0, 0), V(0.5, 0, 0)));
    P.push(part('Selo mecânico', 'Veda a passagem do eixo. Uma face gira com o eixo e a outra fica fixa, separadas por um filme de líquido. Trabalho a seco danifica as faces.', grupo(em(alongX(cyl(0.3, 0.14, VEDA)), 0.68, 0, 0), em(alongX(cyl(0.36, 0.12, 0x1f2937)), 0.83, 0, 0)), V(0.9, 0, 0)));
    var cx = grupo(em(alongX(cyl(0.52, 1.5, 0x3f5a7a, { opacity: 0.5, double: true })), 2.1, 0, 0), em(alongX(cyl(0.6, 0.1, FERRO)), 1.35, 0, 0), em(alongX(cyl(0.6, 0.1, FERRO)), 2.85, 0, 0));
    P.push(part('Caixa de mancais', 'Aloja os rolamentos e o óleo. Nível de óleo errado encurta a vida dos rolamentos.', cx, V(1.3, 0.9, 0)));
    var rol = new THREE.Group();
    [1.6, 2.6].forEach(function (x) { rol.add(rolamento(x, 0.14, 0.42)); });
    P.push(part('Rolamentos', 'Sustentam o eixo e suportam as cargas radial e axial.', rol, V(1.3, -0.5, 0)));
    P.push(part('Acoplamento', 'Liga o eixo da bomba ao do motor. O alinhamento a laser ou com relógio comparador é feito aqui.', eixoX(0.42, 0.45, 0x22863a).translateX(3.55), V(1.9, 0, 0)));
    return { parts: P, vista: [-0.75, 0.3], rot: [{ obj: 'Impelidor (rotor fechado)', axis: 'x', speed: 4 }],
      titulo: 'Bomba centrífuga radial (rotor em balanço)',
      resumo: 'O fluido entra pelo centro, ganha velocidade nas pás e a voluta converte parte dessa velocidade em pressão. Se a pressão na entrada do impelidor cai abaixo da pressão de vapor do líquido, ocorre cavitação. Por isso o NPSH disponível precisa ser maior que o requerido.' };
  }
  function rolamento(x, ri, re) {
    var g = new THREE.Group(), m = (ri + re) / 2, e = (re - ri) / 2;
    [[ri + e * 0.25, ri], [re, re - e * 0.25]].forEach(function (q) {
      var s = new THREE.Shape(); s.absarc(0, 0, q[0], 0, Math.PI * 2, false);
      var h = new THREE.Path(); h.absarc(0, 0, q[1], 0, Math.PI * 2, true); s.holes.push(h);
      g.add(extrudeX(s, 0.2, ACO, { metal: 0.7, rough: 0.3 }));
    });
    for (var i = 0; i < 9; i++) { var b = new THREE.Mesh(new THREE.SphereGeometry(e * 0.62, 14, 10), mat(0xe5e7eb, { metal: 0.8, rough: 0.2 })); b.position.set(0, m * Math.cos(i * 2 * Math.PI / 9), m * Math.sin(i * 2 * Math.PI / 9)); g.add(b); }
    g.position.x = x; return g;
  }

  /* ---------------- MULTIESTÁGIO SEGMENTADA ---------------- */
  function multiestagio() {
    var P = [], N = 5, passo = 0.62, x0 = -1.24, i, rot = new THREE.Group(), dif = new THREE.Group(), aneis = new THREE.Group(), tir = new THREE.Group();
    P.push(part('Base', 'Estrutura comum da bomba e do acionador. Precisa estar nivelada e com fixação uniforme.', grupo(em(boxm(7.6, 0.2, 2.5, ESC), 0, -1.65, 0), em(boxm(0.4, 0.6, 1.5, FERRO), -2.0, -1.3, 0), em(boxm(0.4, 0.6, 1.5, FERRO), 2.0, -1.3, 0)), V(0, -0.8, 0)));
    for (i = 0; i < N; i++) {
      var x = x0 + i * passo;
      rot.add(em(impelidor(0.72, 0.2, 6, BRONZE), x - 0.08, 0, 0));
      aneis.add(em(alongX(cyl(1.06, passo - 0.05, AZUL, { opacity: 0.2, double: true }, 56)), x, 0, 0));
      var d = new THREE.Group();
      var sh = new THREE.Shape(); sh.absarc(0, 0, 0.98, 0, Math.PI * 2, false); var fu = new THREE.Path(); fu.absarc(0, 0, 0.25, 0, Math.PI * 2, true); sh.holes.push(fu);
      d.add(em(extrudeX(sh, 0.05, 0x5b8a72), 0.21, 0, 0));
      for (var k = 0; k < 9; k++) { var a = k * 2 * Math.PI / 9, pa = boxm(0.22, 0.2, 0.035, 0x7fb59a); pa.position.set(0.02, 0.86 * Math.cos(a), 0.86 * Math.sin(a)); pa.rotation.x = a + 0.9; d.add(pa); }
      dif.add(em(d, x, 0, 0));
    }
    P.push(part('Corpos de estágio (anéis)', 'Cada anel forma a carcaça de um estágio. Eles são empilhados e vedados entre si.', aneis, V(0, 0, -1.5)));
    P.push(part('Impelidores em série', 'Todos giram no mesmo eixo. Cada estágio soma pressão; a vazão é a mesma em todos.', rot, V(0, 1.4, 0)));
    P.push(part('Difusores', 'Peças fixas que reduzem a velocidade do fluido, recuperam pressão e o conduzem ao próximo estágio.', dif, V(0, -0.2, 1.5)));
    var suc = grupo(em(alongX(cyl(1.18, 0.7, 0x2b5f91, { opacity: 0.5, double: true }, 56)), -2.0, 0, 0), em(cyl(0.42, 0.8, 0x2b5f91, { opacity: 0.6, double: true }), -2.0, 1.45, 0), em(flange(0.68, 'y', 8), -2.0, 1.9, 0));
    P.push(part('Cabeça de sucção', 'Entrada do fluido em baixa pressão. NPSH insuficiente causa cavitação no primeiro impelidor.', suc, V(-1.2, 0.2, 0)));
    var des = grupo(em(alongX(cyl(1.18, 0.7, 0x9a3b34, { opacity: 0.45, double: true }, 56)), 2.0, 0, 0), em(cyl(0.34, 0.8, 0x9a3b34, { opacity: 0.6, double: true }), 2.0, 1.45, 0), em(flange(0.6, 'y', 8), 2.0, 1.9, 0));
    P.push(part('Cabeça de descarga', 'Saída do fluido na pressão final, depois do último estágio.', des, V(1.2, 0.2, 0)));
    for (i = 0; i < 8; i++) { var b = (i + 0.5) * Math.PI / 4, c = alongX(cyl(0.055, 5.0, ACO, { metal: 0.8, rough: 0.3 }, 14)); c.position.set(0, 1.13 * Math.cos(b), 1.13 * Math.sin(b)); tir.add(c); [-2.42, 2.42].forEach(function (q) { tir.add(em(alongX(cyl(0.11, 0.13, FERRO, {}, 6)), q, 1.13 * Math.cos(b), 1.13 * Math.sin(b))); }); }
    P.push(part('Tirantes', 'Comprimem os estágios entre as duas cabeças. O aperto deve ser cruzado e em etapas, com o torque do fabricante.', tir, V(0, 0, 2.3)));
    P.push(part('Eixo', 'Apoiado nas duas extremidades. O batimento é conferido com relógio comparador antes da montagem.', eixoX(0.15, 7.0, ACO, { metal: 0.8, rough: 0.25 }, 28).translateX(0.1), V(0, 2.2, 0)));
    P.push(part('Tambor de balanceamento', 'Gira com o eixo depois do último estágio e compensa a maior parte do empuxo axial. O mancal axial absorve o restante.', eixoX(0.46, 0.4, 0x8b5cf6).translateX(1.95), V(0.6, 1.4, 0)));
    var cano = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(2.2, 0, 1.15), V(2.2, 0, 1.5), V(1.8, 0, 1.6), V(-1.8, 0, 1.6), V(-2.2, 0, 1.5), V(-2.2, 0, 1.15)]), 60, 0.06, 12), mat(0x22863a));
    P.push(part('Linha de balanceamento', 'Devolve à sucção o fluido que passa pelo tambor. Se entope, o empuxo axial sobrecarrega o mancal.', grupo(cano), V(0, -0.5, 1.6)));
    P.push(part('Selos mecânicos', 'Vedam o eixo nas duas extremidades.', grupo(em(alongX(cyl(0.32, 0.3, VEDA)), -2.52, 0, 0), em(alongX(cyl(0.32, 0.3, VEDA)), 2.52, 0, 0)), V(0, -1.0, 1.2)));
    P.push(part('Mancais', 'Apoiam o eixo dos dois lados. Um deles também limita o deslocamento axial.', grupo(em(alongX(cyl(0.5, 0.6, 0x3f5a7a)), -3.05, 0, 0), em(alongX(cyl(0.5, 0.6, 0x3f5a7a)), 3.05, 0, 0), em(boxm(0.4, 1.2, 0.7, FERRO), -3.05, -0.98, 0), em(boxm(0.4, 1.2, 0.7, FERRO), 3.05, -0.98, 0)), V(0, -0.6, -1.4)));
    return { parts: P, vista: [0.5, 0.35], rot: [{ obj: 'Impelidores em série', axis: 'x', speed: 4 }],
      titulo: 'Bomba centrífuga multiestágio (corpo segmentado)',
      resumo: 'O fluido passa por vários impelidores em série no mesmo eixo. A altura manométrica total é aproximadamente a soma das alturas de cada estágio. O modelo mostra 5 estágios apenas como exemplo.' };
  }

  /* ---------------- ENGRENAGENS EXTERNAS ---------------- */
  var N_D = 12, RP = 0.8, RA = 0.92, RF = 0.66;
  function dentada(cor) {
    var pts = [], pz = 2 * Math.PI / N_D;
    for (var i = 0; i < N_D; i++) {
      var c = i * pz;
      [[-0.30, RF], [-0.235, RP], [-0.10, RA], [0.10, RA], [0.235, RP], [0.30, RF]].forEach(function (q) { pts.push([q[1] * Math.cos(c + q[0] * pz), q[1] * Math.sin(c + q[0] * pz)]); });
    }
    var sh = contorno(pts), furo = new THREE.Path(); furo.absarc(0, 0, 0.24, 0, Math.PI * 2, true); sh.holes.push(furo);
    return extrudeX(sh, 1.1, cor, { metal: 0.6, rough: 0.35 });
  }
  function engrenagens() {
    var P = [], i, a, oito = [], R = 0.95, corte = Math.acos(RP / R);
    /* câmara em "8": arco superior e arco inferior */
    for (i = 0; i <= 40; i++) { a = -Math.PI / 2 + corte + (2 * Math.PI - 2 * corte) * i / 40; oito.push([R * Math.cos(a), RP + R * Math.sin(a)]); }
    for (i = 0; i <= 40; i++) { a = Math.PI / 2 + corte + (2 * Math.PI - 2 * corte) * i / 40; oito.push([R * Math.cos(a), -RP + R * Math.sin(a)]); }
    var ext = new THREE.Shape(); ext.absarc(0, RP, 1.3, 0, Math.PI, false); ext.absarc(0, -RP, 1.3, Math.PI, 2 * Math.PI, false); ext.closePath();
    ext.holes.push(new THREE.Path(oito.map(function (p) { return new THREE.Vector2(p[0], p[1]); })));
    P.push(part('Carcaça', 'Envolve as engrenagens com folga pequena. O fluido é levado nos vãos dos dentes, junto à parede.', grupo(extrudeX(ext, 1.12, AZUL, { opacity: 0.42, double: true })), V(0, 0, 0)));
    var g1 = grupo(dentada(BRONZE)); g1.children[0].position.y = 0;
    /* o giro é aplicado no filho 0; a posição da peça fica no grupo externo */
    var p1 = part('Engrenagem motriz', 'Recebe o torque do eixo e aciona a outra engrenagem.', g1, V(-0.9, 0.5, 0)); p1.position.y = RP; P.push(p1);
    var d2 = dentada(0x7fa8c9); d2.rotation.x = Math.PI / N_D;
    var p2 = part('Engrenagem movida', 'Gira no sentido contrário, acionada pelo contato entre os dentes.', grupo(d2), V(-0.9, -0.5, 0)); p2.position.y = -RP; P.push(p2);
    P.push(part('Eixo motriz com chaveta', 'Traz o torque do acionador. A chaveta trava a engrenagem no eixo.', grupo(em(alongX(cyl(0.24, 4.0, ACO, { metal: 0.8, rough: 0.25 }, 28)), 0.9, RP, 0), em(boxm(0.6, 0.1, 0.12, ESC), 2.55, RP + 0.24, 0)), V(1.6, 0.4, 0)));
    P.push(part('Eixo movido', 'Apenas apoia a engrenagem movida.', em(alongX(cyl(0.24, 2.1, ACO, { metal: 0.8, rough: 0.25 }, 28)), 0, -RP, 0), V(1.6, -0.4, 0)));
    var buch = new THREE.Group();
    [-0.8, 0.8].forEach(function (x) { [RP, -RP].forEach(function (y) { var an = new THREE.Shape(); an.absarc(0, 0, 0.36, 0, Math.PI * 2, false); var fb = new THREE.Path(); fb.absarc(0, 0, 0.245, 0, Math.PI * 2, true); an.holes.push(fb); buch.add(em(extrudeX(an, 0.3, 0xb87333), x, y, 0)); }); });
    P.push(part('Buchas (mancais de deslizamento)', 'Apoiam os eixos e, em geral, são lubrificadas pelo próprio fluido bombeado.', buch, V(0, 0, 1.9)));
    var tshape = function () { var s = new THREE.Shape(); s.absarc(0, RP, 1.3, 0, Math.PI, false); s.absarc(0, -RP, 1.3, Math.PI, 2 * Math.PI, false); s.closePath(); return s; };
    P.push(part('Tampa dianteira', 'Fecha a câmara. A folga lateral entre tampa e engrenagens define grande parte da fuga interna.', em(extrudeX(tshape(), 0.35, FERRO, { opacity: 0.32, double: true }), -0.76, 0, 0), V(-2.0, 0, 0)));
    P.push(part('Tampa traseira', 'Fecha o lado do acionamento e aloja a vedação do eixo.', em(extrudeX(tshape(), 0.35, FERRO, { opacity: 0.55, double: true }), 0.76, 0, 0), V(1.0, 0, 0)));
    P.push(part('Vedação do eixo', 'Retentor ou selo mecânico que impede o vazamento pelo eixo.', em(alongX(cyl(0.4, 0.2, VEDA)), 1.05, RP, 0), V(1.4, 0.4, 0)));
    /* giro da motriz: sucção em +z local, descarga em -z (ver verificação em girar) */
    function bocal(z, cor) { var t = cyl(0.4, 0.8, cor, { opacity: 0.65, double: true }); t.rotation.x = Math.PI / 2; var f = flange(0.62, 'y', 6); f.rotation.x = Math.PI / 2; return grupo(em(t, 0, 0, z * 1.6), em(f, 0, 0, z * 2.0)); }
    P.push(part('Sucção', 'Os dentes se separam deste lado, o volume aumenta e o fluido entra.', bocal(-1, 0x3b82f6), V(0, 0, -0.9)));
    P.push(part('Descarga', 'Os dentes voltam a engrenar deste lado e expulsam o fluido. Nunca opere com a descarga bloqueada sem válvula de alívio.', bocal(1, 0xc0392b), V(0, 0, 0.9)));
    return { parts: P, vista: [-1.0, 0.28], rot: [{ obj: 'Engrenagem motriz', axis: 'x', speed: 1.6 }, { obj: 'Engrenagem movida', axis: 'x', speed: -1.6 }],
      titulo: 'Bomba de engrenagens externas',
      resumo: 'É uma bomba de deslocamento positivo: a cada volta desloca um volume quase fixo, então a vazão acompanha a rotação. O fluido contorna as engrenagens por fora, junto à carcaça; o engrenamento no centro impede o retorno. Exige válvula de alívio.' };
  }

  /* ---------------- TRÊS FUSOS ---------------- */
  /* Proporções do perfil: motriz 5/3 e 1, conduzido 1 e 1/3 (diâmetros externo e de fundo, em módulo da distância entre centros) */
  function raioMotriz(t) {
    t = Math.abs(((t % Math.PI) + Math.PI) % Math.PI); if (t > Math.PI / 2) t = Math.PI - t;
    var a = 0.38, b = 0.86; if (t <= a) return 0.833; if (t >= b) return 0.5; return 0.833 - 0.333 * (t - a) / (b - a);
  }
  var perfilC = null;
  function perfilConduzido() {
    if (perfilC) return perfilC;
    var n = 144, out = [], m = 180;
    for (var i = 0; i < n / 2; i++) {
      var f = i * 2 * Math.PI / n, r = 0.495;
      for (var k = 0; k < m; k++) {
        var t = k * Math.PI / m, ang = f - t;
        /* recua o raio até o ponto ficar fora do fuso motriz nesta posição de giro */
        while (r > 0.16) { var y = 1 + r * Math.cos(ang), z = r * Math.sin(ang); if (Math.sqrt(y * y + z * z) >= raioMotriz(Math.atan2(z, y) - t) + 0.006) break; r -= 0.006; }
      }
      out.push(r);
    }
    return (perfilC = out.concat(out));
  }
  function fuso(raios, comp, voltas, sinal, cor) {
    var n = raios.length, m = 150, pos = [], idx = [], i, j;
    for (j = 0; j <= m; j++) for (i = 0; i < n; i++) { var a = i * 2 * Math.PI / n + sinal * voltas * 2 * Math.PI * j / m; pos.push(comp * (j / m - 0.5), raios[i] * Math.cos(a), raios[i] * Math.sin(a)); }
    for (j = 0; j < m; j++) for (i = 0; i < n; i++) { var p = j * n + i, q = j * n + (i + 1) % n; idx.push(p, p + n, q, q, p + n, q + n); }
    [0, m].forEach(function (jj) { var c = pos.length / 3; pos.push(comp * (jj / m - 0.5), 0, 0); for (i = 0; i < n; i++) { var u = jj * n + i, w = jj * n + (i + 1) % n; if (jj) idx.push(c, w, u); else idx.push(c, u, w); } });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return new THREE.Mesh(g, mat(cor, { metal: 0.6, rough: 0.35, double: true }));
  }
  function fusos() {
    var P = [], L = 4.2, vt = 2.0, rm = [], i;
    for (i = 0; i < 144; i++) rm.push(raioMotriz(i * 2 * Math.PI / 144));
    P.push(part('Fuso motriz (central)', 'Recebe o torque do acionador. Tem duas entradas de rosca, com hélice contrária à dos fusos conduzidos.', grupo(fuso(rm, L, vt, 1, BRONZE)), V(0, 0, 1.6)));
    var rc = perfilConduzido();
    [[1, 'superior'], [-1, 'inferior']].forEach(function (q) {
      var p = part('Fuso conduzido ' + q[1], 'Gira no sentido contrário ao motriz. Fecha as câmaras que levam o fluido ao longo do eixo.', grupo(fuso(rc, L, vt, -1, 0x7fa8c9)), V(0, q[0] * 0.8, 1.6));
      p.position.y = q[0]; P.push(p);
    });
    P.push(part('Eixo de acionamento', 'Prolongamento do fuso motriz até o acoplamento.', em(alongX(cyl(0.24, 1.9, ACO, { metal: 0.8, rough: 0.25 }, 28)), 3.0, 0, 0), V(1.4, 0, 0)));
    var s = new THREE.Shape(), k, cam = [];
    s.absarc(0, 0.9, 0.85, 0, Math.PI, false); s.absarc(0, -0.9, 0.85, Math.PI, 2 * Math.PI, false); s.closePath();
    P.push(part('Camisa (cartucho)', 'Envolve os fusos com folga pequena. O desgaste aumenta a fuga interna e reduz a vazão.', extrudeX(s, L, 0x5b8a72, { opacity: 0.2, double: true }), V(0, 0, -0.9)));
    P.push(part('Carcaça', 'Contém a pressão e os bocais de sucção e descarga.', grupo(em(alongX(cyl(1.95, L + 0.9, AZUL, { opacity: 0.16, double: true }, 56)), 0, 0, 0), em(alongX(cyl(2.1, 0.16, FERRO, { opacity: 0.45, double: true }, 56)), -2.6, 0, 0), em(alongX(cyl(2.1, 0.16, FERRO, { opacity: 0.45, double: true }, 56)), 2.6, 0, 0)), V(0, 0, -2.4)));
    function boc(x, cor) { return grupo(em(cyl(0.48, 0.8, cor, { opacity: 0.65, double: true }), x, 2.2, 0), em(flange(0.74, 'y', 8), x, 2.65, 0)); }
    P.push(part('Sucção', 'O fluido entra e preenche a primeira câmara que se abre entre os filetes.', boc(-1.75, 0x3b82f6), V(-0.4, 1.1, 0)));
    P.push(part('Descarga', 'As câmaras chegam aqui de forma contínua, por isso a pulsação é baixa. Exige válvula de alívio.', boc(1.75, 0xc0392b), V(0.4, 1.1, 0)));
    P.push(part('Selo mecânico', 'Veda o eixo de acionamento.', em(alongX(cyl(0.42, 0.3, VEDA)), 2.85, 0, 0), V(1.9, 0, 0)));
    P.push(part('Mancal externo', 'Posiciona o fuso motriz. Fica fora do fluido bombeado.', rolamento(3.3, 0.24, 0.62), V(2.4, 0, 0)));
    /* giro negativo no motriz leva as câmaras de -x (sucção) para +x (descarga) */
    return { parts: P, vista: [0.45, 0.25], rot: [{ obj: 'Fuso motriz (central)', axis: 'x', speed: -2 }, { obj: 'Fuso conduzido superior', axis: 'x', speed: 2 }, { obj: 'Fuso conduzido inferior', axis: 'x', speed: 2 }],
      titulo: 'Bomba de três fusos',
      resumo: 'Os três fusos formam câmaras fechadas que andam ao longo do eixo, da sucção para a descarga. A vazão é contínua e com pouca pulsação, boa para óleos. É de deslocamento positivo: não pode operar com a descarga bloqueada nem a seco.' };
  }

  M41_3D.registrar('bomba', centrifuga);
  M41_3D.registrar('multiestagio', multiestagio);
  M41_3D.registrar('engrenagens', engrenagens);
  M41_3D.registrar('fusos', fusos);
})();
