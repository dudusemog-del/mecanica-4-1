/* Mecânica 4.1 — Modelos 3D do módulo Redutores (Three.js r128).
   Geometria original gerada por código. Dentes em perfil evolvente de 20 graus; relações reais entre os números de dentes.
   Esquemática: mostra função e montagem, não medidas de fabricante. */
(function () {
  'use strict';
  if (!window.M41_3D || !M41_3D.kit.torno) return;
  var K = M41_3D.kit, mat = K.mat, cyl = K.cyl, boxm = K.boxm, alongX = K.alongX, part = K.part, V = K.V, grupo = K.grupo, em = K.em,
    torno = K.torno, anel = K.anel, deitar = K.deitar, caixa = K.caixa, uniao = K.uniao, CORTE = K.CORTE;
  var AZUL = 0x3f73a8, TAMPA = 0x5b8fc4, ACO = 0xcfd6df, DENTE = 0xa9b6c6, DENTE2 = 0x8fa3bb, BRONZE = 0xd9a441, VEDA = 0x2e9e5b, ESC = 0x2b3646, FERRO = 0x7c8ba1, OLEO = 0xd99a1c, PI = Math.PI;
  var POL = { metal: 0.35, rough: 0.3 }, ENG = { metal: 0.35, rough: 0.38, double: true };

  function cheio(p, cor, op) { return deitar(torno(p, cor, op)); }
  function meio(p, cor, op) { return deitar(torno(p, cor, op, true)); }
  /* objeto feito no eixo X passa para o eixo Z (ponta +X vira +Z) */
  function noZ(x, y, z, o) { var g = grupo(o); g.rotation.y = -PI / 2; g.position.set(x, y, z); return g; }

  /* ---- engrenagens ---- */
  var A20 = PI / 9;
  function inv(a) { return Math.tan(a) - a; }
  /* meio dente: lista [raio, meio ângulo], do pé à cabeça */
  function meioDente(N, r, rf, ra, folga) {
    var rb = r * Math.cos(A20), ri = Math.max(rb * 1.0005, rf), p = [], i;
    function a(q) { return PI / (2 * N) * (1 - (folga == null ? 0.05 : folga)) + inv(A20) - inv(Math.acos(Math.min(1, rb / q))); }
    if (ri > rf) p.push([rf, a(ri)]);
    for (i = 0; i <= 6; i++) { var q = ri + (ra - ri) * i / 6; p.push([q, Math.max(0.002, a(q))]); }
    return p;
  }
  function contornoEng(N, md) {
    var o = [], k, i;
    for (k = 0; k < N; k++) { var c = 2 * PI * k / N; for (i = 0; i < md.length; i++) o.push([md[i][0], c - md[i][1]]); for (i = md.length - 1; i >= 0; i--) o.push([md[i][0], c + md[i][1]]); }
    return o;
  }
  /* varre o contorno por ns fatias; f(j, raio, ângulo) devolve [x, y, z] */
  function varrer(cont, ns, f, cor, furo) {
    var pos = [], ix = [], n = cont.length, i, j;
    for (i = 0; i < n; i++) {
      var a = cont[i], b = cont[(i + 1) % n], s = pos.length / 3;
      for (j = 0; j < ns; j++) { pos.push.apply(pos, f(j, a[0], a[1])); pos.push.apply(pos, f(j, b[0], b[1])); }
      for (j = 0; j < ns - 1; j++) { var q = s + 2 * j; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
    var fur = []; if (furo) for (i = 0; i < 48; i++) fur.push([furo, 2 * PI * i / 48]);
    function v2(l) { return l.map(function (p) { return new THREE.Vector2(p[0] * Math.cos(p[1]), p[0] * Math.sin(p[1])); }); }
    var tri = THREE.ShapeUtils.triangulateShape(v2(cont), furo ? [v2(fur)] : []), tudo = cont.concat(fur);
    [0, ns - 1].forEach(function (e) { var s = pos.length / 3; tudo.forEach(function (p) { pos.push.apply(pos, f(e, p[0], p[1])); }); tri.forEach(function (t) { ix.push(s + t[0], s + t[1], s + t[2]); }); });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
    return new THREE.Mesh(g, mat(cor, ENG));
  }
  /* cilíndrica no eixo X, centrada em x = 0. beta = ângulo de hélice com sinal; garganta = raio do sem-fim */
  function cilindrica(N, m, b, beta, cor, furo, garganta) {
    var r = N * m / 2, ns = beta || garganta ? 11 : 2, c = contornoEng(N, meioDente(N, r, r - 1.25 * m, r + m)), tg = Math.tan(beta || 0) / r;
    return varrer(c, ns, function (j, q, a) {
      var x = -b / 2 + b * j / (ns - 1), d = garganta && q > r * 0.85 ? garganta - Math.sqrt(garganta * garganta - x * x) : 0, t = a + tg * x;
      return [x, (q + d) * Math.cos(t), (q + d) * Math.sin(t)];
    }, cor, furo);
  }
  /* roda com aro dentado, alma rebaixada e cubo */
  function roda(N, m, b, beta, cor, re) {
    var r = N * m / 2, ra = r - 2.8 * m;
    return grupo(cilindrica(N, m, b, beta, cor, ra), cheio([[re, -b * 0.56], [re + 0.14, -b * 0.56], [re + 0.16, -b * 0.18], [ra + 0.01, -b * 0.18], [ra + 0.01, b * 0.18], [re + 0.16, b * 0.18], [re + 0.14, b * 0.56], [re, b * 0.56]], cor));
  }
  /* cônica: vértice na origem, corpo em +X; torção em rad por unidade de geratriz */
  function conica(N, delta, m, R, b, torcao, cor) {
    var r = N * m / 2, rv = r / Math.cos(delta), cd = Math.cos(delta), sd = Math.sin(delta), md = meioDente(N / cd, rv, rv - 1.25 * m, rv + m).map(function (p) { return [p[0], p[1] / cd]; });
    return varrer(contornoEng(N, md), 9, function (j, q, a) {
      var s = R - b + b * j / 8, h = q - rv, k = s / R, t = a + torcao * (s - R + b / 2), ro = (r + h * cd) * k;
      return [(R * cd - h * sd) * k, ro * Math.cos(t), ro * Math.sin(t)];
    }, cor);
  }
  /* filete helicoidal no eixo X: seção trapezoidal varrida */
  function filete(rf, ra, lf, la, avanco, x0, x1, fase, cor) {
    var voltas = (x1 - x0) / avanco, n = Math.round(voltas * 36), pf = [[rf, -lf / 2], [ra, -la / 2], [ra, la / 2], [rf, lf / 2]], pos = [], ix = [], e, i;
    for (e = 0; e < 3; e++) { var s = pos.length / 3; for (i = 0; i <= n; i++) { var a = fase + 2 * PI * x0 / avanco + 2 * PI * i / 36, x = x0 + avanco * i / 36; [pf[e], pf[e + 1]].forEach(function (p) { pos.push(x + p[1], p[0] * Math.cos(a), p[0] * Math.sin(a)); }); } for (i = 0; i < n; i++) { var q = s + 2 * i; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
    return new THREE.Mesh(g, mat(cor, ENG));
  }
  K.filete = filete;

  /* rolamento de rolos cônicos no eixo X; lado = sentido do cone */
  function rolCon(x, ri, re, w, lado) {
    var e = re - ri, g = grupo(cheio([[ri, -w / 2], [ri + e * 0.42, -w / 2], [ri + e * 0.25, w / 2], [ri, w / 2]], ACO, POL), cheio([[re, -w / 2], [re - e * 0.16, -w / 2], [re - e * 0.36, w / 2], [re, w / 2]], ACO, POL)), n = 14;
    for (var i = 0; i < n; i++) { var a = i * 2 * PI / n, h = new THREE.Group(), c = new THREE.Mesh(new THREE.CylinderGeometry(e * 0.17, e * 0.21, w * 0.85, 14), mat(0xf1f5f9, POL)); c.rotation.z = -PI / 2 - 0.12; c.position.y = ri + e * 0.54; h.add(c); h.rotation.x = a; g.add(h); }
    if (lado < 0) g.rotation.y = PI; g.position.x = x; return grupo(g);
  }
  function eixo(p, chavs) { var g = grupo(cheio(p, ACO, POL)); (chavs || []).forEach(function (c) { g.add(em(boxm(c[2], 0.09, 0.1, ESC), c[0], c[1], 0)); }); return g; }
  function tampaMancal(re, furo, e) {
    var g = grupo(cheio([[furo, 0], [re + 0.16, 0], [re + 0.16, e], [furo, e]], TAMPA));
    for (var i = 0; i < 6; i++) { var a = (i + 0.5) * PI / 3; g.add(em(alongX(cyl(0.04, 0.07, FERRO, {}, 6)), e + 0.03, (re + 0.08) * Math.cos(a), (re + 0.08) * Math.sin(a))); }
    return g;
  }
  /* carcaça bipartida no plano dos eixos (y = 0). topo = tampa */
  function bipartida(o, topo) {
    var e = 0.15, cx = (o.x0 + o.x1) / 2, hx = (o.x1 - o.x0) / 2, H = topo ? o.ht : o.hb;
    return function (x, y, z) {
      var s = Math.min(caixa(x, y, z, cx, 0, hx + e, H + e, o.hz + e, 0.16), caixa(x, y, z, cx, 0, hx + e + 0.2, 0.13, o.hz + e + 0.2, 0.05)), v = caixa(x, y, z, cx, 0, hx, H, o.hz, 0.1), n = 1e9;
      o.furos.forEach(function (f) { var d = Math.hypot(x - f[0], y); s = uniao(s, Math.max(d - f[1] - 0.16, Math.abs(z) - o.hz - 0.4), 0.1); n = Math.min(n, d - f[1]); });
      if (o.ent) { var q = Math.hypot(y, z - o.ent.z); s = uniao(s, Math.max(q - o.ent.r - 0.16, x - o.x0, o.ent.x - x), 0.1); n = Math.min(n, Math.max(q - o.ent.r, x - o.x0 - 0.1)); }
      if (!topo) { s = Math.min(s, caixa(x, y, z, cx, -H - e, hx + 0.42, 0.1, o.hz + 0.45, 0.04)); }
      else s = Math.min(s, Math.max(Math.abs(Math.abs(x - cx) - hx * 0.45) - 0.06, caixa(x, y, z, cx, H * 0.6, hx, H * 0.4 + e + 0.12, o.hz + e, 0.05)));
      return Math.max(s, -v, -n, topo ? -y : y);
    };
  }
  /* peça inteira: metade de trás mais metade da frente, sem a face do corte */
  function inteira(chave, L, f, cor) {
    var a = K.fundido(chave + 'T', L, f, cor), b = K.fundido(chave + 'F', [-L[1], -L[0], L[2], L[3], L[4]], function (x, y, z) { return f(-x, y, -z); }, cor);
    [a, b].forEach(function (g) { g.remove(g.children[1]); }); b.rotation.y = PI; return grupo(a, b);
  }
  function parafusosJunta(o) {
    var g = new THREE.Group(), cx = (o.x0 + o.x1) / 2, hx = (o.x1 - o.x0) / 2 + 0.25;
    [-1, -0.33, 0.33, 1].forEach(function (k) { [1, -1].forEach(function (l) { var x = cx + k * hx, z = l * (o.hz + 0.25); if (l > 0 || Math.abs(k) < 1) { if (o.furos.some(function (f) { return Math.abs(f[0] - x) < f[1] + 0.22; })) return; } g.add(em(cyl(0.05, 0.46, ACO, POL, 12), x, 0, z)); [0.17, -0.17].forEach(function (y) { g.add(em(cyl(0.095, 0.09, FERRO, {}, 6), x, y, z)); }); }); });
    return g;
  }
  function animar(P, giros) { return function (t) { var a = t * 1.6; giros.forEach(function (g) { g[0].rotation.x = g[1] + g[2] * a; }); }; }
  function pronto(d) { d.anim(0); return d; }

  /* ---------------- HELICOIDAL, 2 ESTÁGIOS ---------------- */
  function helicoidal() {
    var P = [], G = [], x1 = -1.7, x2 = -0.2, x3 = 1.62, B = 0.33;
    var o = { x0: -2.25, x1: 3.05, hb: 1.45, ht: 1.42, hz: 1.0, furos: [[x1, 0.36], [x2, 0.4], [x3, 0.52]] };
    function gira(x, obj, fase, vel) { G.push([obj, fase, vel]); return noZ(x, 0, 0, obj); }
    var w1 = 1, w2 = -16 / 44, w3 = -w2 * 16 / 40;
    P.push(part('Carcaça inferior', 'Ferro fundido. Mantém os eixos na posição e guarda o óleo. A junta fica no plano dos eixos, para abrir sem tirar o redutor da base.', inteira('rh', [-2.9, 3.7, -1.8, 0.1, 1.55], bipartida(o), AZUL), V(0, -0.9, 0)));
    P.push(part('Carcaça superior', 'Fecha o conjunto. Aqui só a metade de trás aparece, para mostrar as engrenagens. Limpe bem a junta e use o vedante indicado pelo fabricante.', K.fundido('rht', [-2.9, 3.7, -0.1, 1.85, 1.55], bipartida(o, true), TAMPA), V(0, 1.7, -0.5)));
    P.push(part('Pinhão de entrada com eixo', 'Gira rápido e com pouco torque. Tem 16 dentes neste modelo. Os dentes são usinados no próprio eixo.', gira(x1, grupo(eixo([[0, -1.3], [0.16, -1.3], [0.16, -1.02], [0.22, -1.02], [0.22, 1.02], [0.16, 1.02], [0.16, 2.35], [0, 2.35]], [[2.05, 0.15, 0.45]]), em(cilindrica(16, 0.05, 0.56, B, DENTE), -0.45, 0, 0)), -PI / 2, w1), V(-0.7, 0.8, 0.5)));
    P.push(part('Roda do 1º estágio', 'Engrena com o pinhão de entrada: 44 dentes contra 16, redução de 2,75 vezes.', gira(x2, em(roda(44, 0.05, 0.5, -B, DENTE2, 0.2), -0.45, 0, 0), PI / 2 + PI / 44, w2), V(0, 1.15, -0.5)));
    P.push(part('Eixo intermediário com pinhão', 'Leva o torque do primeiro para o segundo estágio. O pinhão tem 16 dentes.', gira(x2, grupo(eixo([[0, -1.3], [0.2, -1.3], [0.2, 1.3], [0, 1.3]]), em(cilindrica(16, 0.065, 0.86, B, DENTE), 0.45, 0, 0)), -PI / 2, w2), V(0, 0.75, 0.9)));
    P.push(part('Roda de saída', '40 dentes contra 16, redução de 2,5 vezes. No total, este modelo reduz 6,875 vezes.', gira(x3, em(roda(40, 0.065, 0.8, -B, DENTE2, 0.28), 0.45, 0, 0), PI / 2 + PI / 40, w3), V(0.9, 1.1, 0.3)));
    P.push(part('Eixo de saída', 'Gira devagar e com torque alto. É o mais grosso dos três.', gira(x3, eixo([[0, -1.3], [0.28, -1.3], [0.28, 2.6], [0, 2.6]], [[2.2, 0.27, 0.6], [0.45, 0.27, 0.6]]), 0, w3), V(0.9, 0.4, 1.2)));
    var rl = new THREE.Group(), tp = new THREE.Group(), vd = new THREE.Group();
    [[x1, 0.16, 0.36, 1], [x2, 0.2, 0.4, 0], [x3, 0.28, 0.52, 1]].forEach(function (q) {
      rl.add(noZ(q[0], 0, 0, grupo(rolCon(1.17, q[1], q[2], 0.24, 1), rolCon(-1.17, q[1], q[2], 0.24, -1))));
      var tras = tampaMancal(q[2], 0, 0.1); tras.rotation.y = PI; tras.position.x = -1.41;
      tp.add(noZ(q[0], 0, 0, grupo(em(tampaMancal(q[2], q[3] ? q[1] + 0.09 : 0, 0.1), 1.41, 0, 0), tras)));
      if (q[3]) vd.add(noZ(q[0], 0, 0, cheio(anel(q[1] + 0.004, q[1] + 0.088, 1.4, 1.53), VEDA)));
    });
    P.push(part('Rolamentos de rolos cônicos', 'Suportam carga radial e axial. O dente inclinado empurra o eixo para o lado, por isso o rolamento cônico. A folga axial é ajustada com calços.', rl, V(0, 0.2, 1.7)));
    P.push(part('Tampas dos mancais', 'Prendem os rolamentos. Os calços de ajuste ficam embaixo delas.', tp, V(0, -0.2, 2.2)));
    P.push(part('Retentores', 'Impedem o vazamento de óleo e a entrada de poeira. Risco no eixo faz o retentor novo vazar também.', vd, V(0, -0.2, 2.8)));
    P.push(part('Parafusos da junta', 'Aperte em cruz e com torque controlado.', parafusosJunta(o), V(0, 0.9, 1.2)));
    P.push(part('Óleo lubrificante', 'A roda mergulha no óleo e leva para os dentes. Óleo de menos queima os dentes; óleo demais aquece por agitação. Use a viscosidade da placa.', em(boxm(5.26, 0.6, 1.98, OLEO, { opacity: 0.5, metal: 0.1 }), 0.4, -1.13, 0), V(0, -0.35, 0)));
    P.push(part('Visor de nível, dreno magnético e respiro', 'Confira o nível com o redutor parado. O ímã do dreno segura limalha: olhe a cada troca. Respiro entupido cria pressão e faz os retentores vazarem.', grupo(em(noZ(0, 0, 0, grupo(cheio(anel(0.12, 0.19, 0, 0.09), BRONZE), alongX(cyl(0.12, 0.06, 0xfde68a, { opacity: 0.8, metal: 0.1 })))), 0.6, -0.95, 1.15), em(alongX(cyl(0.12, 0.16, BRONZE, {}, 6)), 3.28, -1.25, 0), em(cyl(0.08, 0.3, ACO, POL), 0.4, 1.7, -0.6), em(cyl(0.16, 0.2, ESC), 0.4, 1.9, -0.6)), V(0.4, 0.5, 1.0)));
    return pronto({ parts: P, vista: [0.35, 0.6], anim: animar(P, G), titulo: 'Redutor de engrenagens helicoidais (2 estágios)',
      resumo: 'Cada par reduz a rotação e aumenta o torque na mesma proporção, descontadas as perdas. A relação total é o produto dos estágios. O dente inclinado entra em contato aos poucos, por isso trabalha mais silencioso que o dente reto, mas cria força axial nos rolamentos.' });
  }

  /* ---------------- COROA E ROSCA SEM-FIM ---------------- */
  function semfim() {
    var P = [], G = [], m = 0.11, N = 30, Z1 = 2, rw = 0.42, r2 = N * m / 2, yw = -1.3, yc = yw + rw + r2, av = Z1 * PI * m, gam = Math.atan(Z1 * m / (2 * rw));
    function corpo(x, y, z) {
      var dc = Math.hypot(x, y - yc), dw = Math.hypot(y - yw, z);
      var s = uniao(Math.max(dc - 2.08, Math.abs(z) - 0.72), Math.max(dw - 0.72, Math.abs(x) - 2.02), 0.25);
      s = uniao(s, Math.max(dc - 0.85, Math.abs(z) - 1.02), 0.1);
      var rep = Math.abs(((x + 20.2) % 0.4) - 0.2); s = Math.min(s, Math.max(rep - 0.055, caixa(x, y, z, 0, yw - 0.65, 1.85, 0.35, 0.62, 0.05)));
      s = Math.min(s, Math.max(Math.abs(((Math.atan2(y - yc, x) + 20 * PI / 12) % (PI / 12)) - PI / 24) * dc - 0.05, dc - 2.26, yc - 0.2 - y, Math.abs(z) - 0.6));
      var v = Math.min(Math.max(dc - 1.92, Math.abs(z) - 0.56), Math.max(dw - 0.58, Math.abs(x) - 1.58), Math.max(dw - 0.5, Math.abs(x) - 3), Math.max(dc - 0.68, Math.abs(z) - 3));
      return Math.max(s, -v);
    }
    P.push(part('Carcaça com aletas', 'Este tipo aquece mais que os outros, por causa do deslizamento. As aletas dissipam o calor: mantenha limpas. Está em meio corte.', K.fundido('rsf', [-2.4, 2.4, yw - 1.15, yc + 2.4, 1.15], corpo, AZUL), V(0, 0, -1.3)));
    var wo = grupo(cheio([[0, -2.75], [0.2, -2.75], [0.2, -1.6], [0.27, -1.55], [0.28, -1.15], [0.28, 1.15], [0.27, 1.55], [0.2, 1.6], [0.2, 2.95], [0, 2.95]], ACO, POL), em(boxm(0.5, 0.09, 0.1, ESC), 2.65, 0.19, 0));
    for (var k = 0; k < Z1; k++) wo.add(filete(0.28, rw + 0.1, 0.245, 0.09, av, -1.1, 1.1, 2 * PI * k / Z1, DENTE));
    G.push([wo, 0, 1]);
    P.push(part('Rosca sem-fim', 'Aço endurecido e polido. Tem 2 entradas neste modelo. Faz o papel do pinhão e trabalha deslizando sobre a coroa.', em(grupo(wo), 0, yw, 0), V(0, -1.2, 1.2)));
    var co = grupo(cilindrica(N, m, 0.62, gam, BRONZE, r2 - 0.36, 0.62)); G.push([co, PI + PI / N, -Z1 / N]);
    P.push(part('Coroa de bronze', '30 dentes. Com 2 entradas na rosca, a relação é 30 ÷ 2 = 15. O bronze se desgasta no lugar do aço. Limalha dourada no óleo vem daqui.', noZ(0, yc, 0, co), V(0, 0.4, 1.9)));
    var cu = grupo(cheio([[0.36, -0.8], [0.44, -0.8], [0.44, -0.5], [0.62, -0.3], [0.66, -0.13], [r2 - 0.355, -0.13], [r2 - 0.355, 0.13], [0.66, 0.13], [0.62, 0.3], [0.44, 0.5], [0.44, 0.8], [0.36, 0.8]], FERRO), em(boxm(1.6, 0.06, 0.1, ESC), 0, 0.36, 0));
    for (k = 0; k < 6; k++) cu.add(em(alongX(cyl(0.055, 0.36, ACO, POL, 6)), 0, (r2 - 0.5) * Math.cos(k * PI / 3), (r2 - 0.5) * Math.sin(k * PI / 3)));
    G.push([cu, 0, -Z1 / N]);
    P.push(part('Cubo e eixo de saída oco', 'A coroa é parafusada ao cubo. O eixo oco encaixa direto no eixo da máquina, com chaveta.', noZ(0, yc, 0, cu), V(0, 0.4, 1.2)));
    P.push(part('Rolamentos da rosca sem-fim', 'Seguram o empuxo axial, que é forte neste tipo de redutor.', em(grupo(rolCon(1.78, 0.2, 0.5, 0.28, 1), rolCon(-1.78, 0.2, 0.5, 0.28, -1)), 0, yw, 0), V(0, -1.2, 1.9)));
    P.push(part('Rolamentos da saída', 'Apoiam o eixo oco dos dois lados da coroa.', noZ(0, yc, 0, grupo(rolCon(0.8, 0.44, 0.68, 0.22, 1), rolCon(-0.8, 0.44, 0.68, 0.22, -1))), V(0, 0.4, 2.6)));
    P.push(part('Tampas e retentores', 'Fecham os mancais. O retentor do lado da entrada trabalha em rotação alta e costuma vazar primeiro.', em(grupo(meio([[0.3, 2.02], [0.72, 2.02], [0.72, 2.14], [0.3, 2.14]], TAMPA), meio([[0.3, -2.14], [0.72, -2.14], [0.72, -2.02], [0.3, -2.02]], TAMPA), meio(anel(0.205, 0.3, 2.02, 2.14), VEDA), meio(anel(0.205, 0.3, -2.14, -2.02), VEDA)), 0, yw, 0), V(0, -1.9, 0.5)));
    var ve = grupo(alongX(cyl(0.28, 0.28, ESC)), em(alongX(cyl(0.62, 0.03, ESC, {}, 48)), 0.13, 0, 0)); for (k = 0; k < 8; k++) { var b = boxm(0.24, 0.4, 0.035, ESC), q = k * PI / 4; b.position.set(0, 0.46 * Math.cos(q), 0.46 * Math.sin(q)); b.rotation.x = q; ve.add(b); } G.push([ve, 0, 1]);
    P.push(part('Ventilador', 'Preso ao eixo da rosca, sopra ar nas aletas.', em(grupo(ve), -2.5, yw, 0), V(-1.0, -1.2, 0.6)));
    P.push(part('Óleo lubrificante', 'Use só o tipo indicado na placa. Óleo sintético de base PAG não pode ser misturado com mineral. Alguns aditivos de extrema pressão atacam o bronze.', em(boxm(3.1, 0.42, 0.55, OLEO, { opacity: 0.5, metal: 0.1 }), 0, yw - 0.3, -0.28), V(0, -2.4, 0)));
    P.push(part('Braço de reação', 'Impede que o redutor gire em volta do eixo. O coxim de borracha absorve os trancos.', grupo(em(boxm(0.32, 1.35, 0.12, 0xc0392b), 2.42, yc + 0.95, -0.4), em(boxm(0.75, 0.3, 0.12, 0xc0392b), 2.1, yc + 0.45, -0.4), em(noZ(0, 0, 0, alongX(cyl(0.2, 0.3, 0x111827, { metal: 0, rough: 0.9 }))), 2.42, yc + 1.5, -0.4)), V(1.4, 0.4, 0)));
    return pronto({ parts: P, vista: [0.45, 0.2], anim: animar(P, G), titulo: 'Redutor de coroa e rosca sem-fim',
      resumo: 'A rosca gira e empurra os dentes da coroa, com os eixos a 90 graus. Reduz muito em pouco espaço, mas perde mais energia em calor. Atenção: nem todo sem-fim trava sozinho. Depende do ângulo da rosca, do atrito e da vibração. Em içamento ou rampa, use freio; não confie só no redutor para segurar a carga.' });
  }

  /* ---------------- PLANETÁRIO ---------------- */
  function planetario() {
    var P = [], m = 0.055, Ns = 18, Np = 18, Nr = 54, ro = (Ns + Np) * m / 2, i, k, re = 1.86, W = 0.72;
    /* coroa interna: metade de trás */
    var r = Nr * m / 2, c = contornoEng(Nr, meioDente(Nr, r, r - m, r + 1.25 * m, -0.05)), dentro = [];
    c.concat(c.map(function (p) { return [p[0], p[1] + 2 * PI]; })).forEach(function (p) { if (p[1] > 0 && p[1] < PI) dentro.push(p); });
    dentro.sort(function (a, b) { return b[1] - a[1]; });
    var sh = new THREE.Shape(); for (i = 0; i <= 48; i++) { var t = PI * i / 48; if (i) sh.lineTo(re * Math.sin(t), re * Math.cos(t)); else sh.moveTo(0, re); }
    sh.lineTo(0, -r - 1.25 * m); dentro.forEach(function (p) { sh.lineTo(p[0] * Math.sin(p[1]), p[0] * Math.cos(p[1])); }); sh.lineTo(0, r + 1.25 * m);
    var ge = new THREE.ExtrudeGeometry(sh, { depth: W + 0.3, bevelEnabled: false }); ge.rotateY(PI / 2); ge.translate(-(W + 0.3) / 2, 0, 0);
    var cor = grupo(new THREE.Mesh(ge, mat(AZUL, { double: true, rough: 0.5 })));
    [1, -1].forEach(function (l) { cor.add(em(boxm(W + 0.3, re - r - 1.25 * m, 0.004, CORTE, { metal: 0.1, rough: 0.8 }), 0, l * (re + r + 1.25 * m) / 2, 0.003)); });
    P.push(part('Coroa interna fixa', '54 dentes por dentro. Fica parada, presa à carcaça, e serve de apoio para os satélites rolarem. Está em meio corte.', cor, V(0, 0, -1.4)));
    var sol = grupo(cilindrica(Ns, m, W + 0.06, 0, BRONZE), cheio([[0, -2.0], [0.26, -2.0], [0.26, -1.0], [0.36, -1.0], [0.36, -0.38], [0, -0.38]], ACO, POL), em(boxm(0.5, 0.09, 0.1, ESC), -1.7, 0.25, 0));
    P.push(part('Engrenagem solar com eixo de entrada', '18 dentes. Recebe a rotação do motor e toca os três satélites ao mesmo tempo.', sol, V(-1.9, 0, 0.6)));
    var sat = new THREE.Group(), gs = [], ag = new THREE.Group(), pi = new THREE.Group(), ar = new THREE.Group();
    for (k = 0; k < 3; k++) {
      var f = 2 * PI * k / 3, y = ro * Math.cos(f), z = ro * Math.sin(f), g = cilindrica(Np, m, W, 0, DENTE, 0.3), h = grupo(g); h.position.set(0, y, z); sat.add(h); gs.push([g, f]);
      for (i = 0; i < 16; i++) { var a = i * PI / 8; ag.add(em(alongX(cyl(0.036, W * 0.9, 0xf1f5f9, POL, 10)), 0, y + 0.262 * Math.cos(a), z + 0.262 * Math.sin(a))); }
      pi.add(em(alongX(cyl(0.224, W + 0.42, ACO, POL)), 0.1, y, z));
      [-1, 1].forEach(function (l) { ar.add(em(cheio(anel(0.226, 0.4, -0.02, 0.02), BRONZE), l * (W / 2 + 0.03), y, z)); });
    }
    P.push(part('Satélites', 'Três engrenagens de 18 dentes. Giram em volta de si mesmas e em volta da solar. Dividem o torque, por isso o redutor é pequeno e forte.', sat, V(-0.9, 0, 0.6)));
    P.push(part('Rolamentos de agulhas', 'Ficam dentro de cada satélite. Ocupam pouco espaço e suportam carga alta. Falta de óleo destrói estes primeiro.', ag, V(-0.2, 0, 0.6)));
    P.push(part('Arruelas de encosto', 'Bronze. Evitam que o satélite raspe no porta-satélites.', ar, V(-0.45, 0, 0.6)));
    P.push(part('Pinos dos satélites', 'Servem de eixo para os satélites. Choque de carga pode cisalhar um pino.', pi, V(0.4, 0, 0.6)));
    P.push(part('Porta-satélites com eixo de saída', 'Os satélites empurram esta peça. Ela gira devagar e entrega o torque. É a saída do redutor.', grupo(cheio([[0, 0.44], [1.3, 0.44], [1.3, 0.66], [0.62, 0.72], [0.42, 0.82], [0.42, 2.02], [0.34, 2.06], [0.34, 3.1], [0, 3.1]], DENTE2, POL), em(boxm(0.75, 0.1, 0.13, ESC), 2.65, 0.33, 0)), V(1.1, 0, 0.6)));
    P.push(part('Rolamentos da saída', 'Suportam a carga da máquina acionada.', grupo(rolCon(1.08, 0.42, 0.78, 0.3, -1), rolCon(1.82, 0.42, 0.78, 0.3, 1)), V(1.9, 0, 0.6)));
    P.push(part('Carcaça da saída', 'Aloja os rolamentos de saída e fixa o redutor à máquina.', meio([[1.42, 0.52], [re, 0.52], [re, 0.76], [1.25, 0.9], [0.98, 1.2], [0.98, 2.0], [0.94, 2.08], [0.5, 2.08], [0.5, 2.0], [0.78, 2.0], [0.78, 0.92], [1.42, 0.8]], TAMPA), V(2.0, 0, -1.0)));
    P.push(part('Flange de entrada', 'Recebe o motor. O centro precisa ficar concêntrico com a solar.', meio([[0.55, -0.52], [re, -0.52], [re, -0.72], [1.2, -0.85], [1.2, -1.3], [1.7, -1.3], [1.7, -1.46], [0.98, -1.46], [0.98, -0.8], [0.55, -0.8]], TAMPA), V(-1.6, 0, -1.0)));
    P.push(part('Retentores', 'Vedam a entrada e a saída.', grupo(meio(anel(0.342, 0.5, 2.0, 2.1), VEDA), meio(anel(0.362, 0.55, -0.8, -0.66), VEDA)), V(2.9, 0, 0)));
    P.push(part('Parafusos', 'Prendem flange, coroa e carcaça num só conjunto. O torque de aperto influi na precisão.', K.estojos(re - 0.13, 12, 0, 1.75, true, true), V(0, 0, -2.4)));
    var girantes = ['Satélites', 'Rolamentos de agulhas', 'Arruelas de encosto', 'Pinos dos satélites', 'Porta-satélites com eixo de saída'].map(function (n) { return P.filter(function (p) { return p.userData.name === n; })[0].children[0]; });
    return pronto({ parts: P, vista: [-0.6, 0.22], anim: function (t) { var C = t * 0.4; girantes.forEach(function (g) { g.rotation.x = C; }); sol.rotation.x = PI / Ns + 4 * C; gs.forEach(function (g) { g[0].rotation.x = g[1] - 3 * C; }); },
      titulo: 'Redutor planetário (epicicloidal)',
      resumo: 'A solar gira no centro e move os satélites. Como a coroa está parada, os satélites caminham por dentro dela e arrastam o porta-satélites. A relação é 1 + (dentes da coroa ÷ dentes da solar) = 1 + 54 ÷ 18 = 4. Entrada e saída ficam na mesma linha e giram no mesmo sentido.' });
  }

  /* ---------------- CÔNICO-HELICOIDAL ---------------- */
  function conicoHelicoidal() {
    var P = [], G = [], N1 = 14, N2 = 35, m = 0.07, d1 = Math.atan(N1 / N2), d2 = PI / 2 - d1, R = N1 * m / 2 / Math.sin(d1), z0 = 0.55, x3 = 1.89, B = 0.3, TO = 1.5;
    var o = { x0: -1.45, x1: 3.45, hb: 1.55, ht: 1.5, hz: 1.08, furos: [[0, 0.42], [x3, 0.54]], ent: { z: z0, r: 0.46, x: -2.85 } };
    var w1 = 1, w2l = -N1 / N2, W2 = -w2l, W3 = -W2 * 15 / 39; /* w2l no eixo local da coroa cônica (-Z); W no eixo +Z */
    P.push(part('Carcaça inferior', 'Ferro fundido com paredes rígidas. Qualquer deformação tira o par cônico da posição.', inteira('rc', [-3.05, 4.1, -1.9, 0.1, 1.6], bipartida(o), AZUL), V(0, -0.9, 0)));
    P.push(part('Carcaça superior', 'Só a metade de trás aparece, para mostrar as engrenagens.', K.fundido('rct', [-3.05, 4.1, -0.1, 1.9, 1.6], bipartida(o, true), TAMPA), V(0, 1.7, -0.5)));
    /* pinhão: eixo local +X aponta para -X do mundo */
    var pin = grupo(conica(N1, d1, m, R, 0.42, TO, DENTE), cheio([[0, 0.8], [0.24, 0.8], [0.36, 1.2], [0.36, 1.4], [0.2, 1.42], [0.2, 2.75], [0.17, 2.78], [0.17, 3.55], [0, 3.55]], ACO, POL), em(boxm(0.45, 0.08, 0.1, ESC), 3.25, 0.16, 0)); G.push([pin, PI / 2, w1]);
    var pw = grupo(pin); pw.rotation.y = PI; pw.position.set(0, 0, z0);
    P.push(part('Pinhão cônico espiral com eixo de entrada', '14 dentes curvos. Muda a direção da rotação em 90 graus. Pinhão e coroa cônica são casados: troque sempre o par.', pw, V(-1.2, 0.7, 0.4)));
    var cc = grupo(conica(N2, d2, m, R, 0.42, TO * w2l, BRONZE), cheio([[0.2, 0.4], [0.72, 0.4], [0.8, 0.44], [1.12, 0.6], [1.12, 0.66], [0.45, 0.72], [0.2, 0.72]], BRONZE)); G.push([cc, -PI / 2 + PI / N2, w2l]);
    var cw = grupo(cc); cw.rotation.y = PI / 2; cw.position.set(0, 0, z0);
    P.push(part('Coroa cônica', '35 dentes: redução de 2,5 vezes. A marca de contato no dente é conferida com pasta azul e ajustada com calços.', cw, V(-0.3, 1.2, 0.5)));
    var ei = grupo(eixo([[0, -1.38], [0.2, -1.38], [0.2, 1.38], [0, 1.38]]), em(cilindrica(15, 0.07, 0.56, B, DENTE), -0.6, 0, 0)); G.push([ei, -PI / 2, W2]);
    P.push(part('Eixo intermediário com pinhão helicoidal', 'Recebe o torque da coroa cônica e passa para o estágio helicoidal. O pinhão tem 15 dentes.', noZ(0, 0, 0, ei), V(0, 0.65, -0.3)));
    var rd = em(roda(39, 0.07, 0.5, -B, DENTE2, 0.3), -0.6, 0, 0), rg = grupo(rd); G.push([rg, PI / 2 + PI / 39, W3]);
    P.push(part('Roda helicoidal de saída', '39 dentes contra 15, redução de 2,6 vezes. No total, este modelo reduz 6,5 vezes.', noZ(x3, 0, 0, rg), V(1.0, 1.1, 0)));
    var es = eixo([[0, -1.38], [0.3, -1.38], [0.3, 2.7], [0, 2.7]], [[2.3, 0.29, 0.6]]); G.push([es, 0, W3]);
    P.push(part('Eixo de saída', 'Sai a 90 graus do eixo de entrada, com rotação baixa e torque alto.', noZ(x3, 0, 0, es), V(1.0, 0.4, 1.2)));
    P.push(part('Rolamentos do pinhão', 'Rolos cônicos montados em oposição. Seguram o pinhão na posição exata. Folga aqui muda o contato dos dentes.', em(grupo(rolCon(-1.72, 0.2, 0.46, 0.28, 1), rolCon(-2.55, 0.2, 0.46, 0.28, -1)), 0, 0, z0), V(-1.6, 0.1, 1.0)));
    var rl = new THREE.Group(), tp = new THREE.Group(), vd = new THREE.Group();
    [[0, 0.2, 0.42, 0], [x3, 0.3, 0.54, 1]].forEach(function (q) {
      rl.add(noZ(q[0], 0, 0, grupo(rolCon(1.25, q[1], q[2], 0.24, 1), rolCon(-1.25, q[1], q[2], 0.24, -1))));
      var tr = tampaMancal(q[2], 0, 0.1); tr.rotation.y = PI; tr.position.x = -1.49;
      tp.add(noZ(q[0], 0, 0, grupo(em(tampaMancal(q[2], q[3] ? q[1] + 0.09 : 0, 0.1), 1.49, 0, 0), tr)));
      if (q[3]) vd.add(noZ(q[0], 0, 0, cheio(anel(q[1] + 0.004, q[1] + 0.088, 1.48, 1.61), VEDA)));
    });
    var te = tampaMancal(0.46, 0.27, 0.1); te.rotation.y = PI; te.position.set(-2.86, 0, z0); tp.add(te); vd.add(em(cheio(anel(0.174, 0.268, -2.98, -2.85), VEDA), 0, 0, z0));
    P.push(part('Rolamentos dos outros eixos', 'Suportam carga radial e axial dos dentes inclinados.', rl, V(0, 0.2, 1.8)));
    P.push(part('Tampas dos mancais', 'Os calços sob as tampas ajustam folga e posição.', tp, V(0, -0.2, 2.3)));
    P.push(part('Retentores', 'Vedam as saídas de eixo. Em ambiente com muita poeira, use também labirinto com graxa.', vd, V(0, -0.2, 2.9)));
    P.push(part('Parafusos da junta', 'Aperte em cruz e com torque controlado.', parafusosJunta(o), V(0, 0.9, 1.2)));
    P.push(part('Óleo lubrificante', 'Nível conforme a posição de montagem. O mesmo redutor montado de outro jeito pede outra quantidade de óleo.', em(boxm(4.86, 0.65, 2.14, OLEO, { opacity: 0.5, metal: 0.1 }), 1.0, -1.2, 0), V(0, -0.35, 0)));
    return pronto({ parts: P, vista: [0.3, 0.62], anim: animar(P, G), titulo: 'Redutor cônico-helicoidal (eixos a 90 graus)',
      resumo: 'O par cônico muda a direção da rotação e o par helicoidal termina a redução. Tem rendimento bem maior que o sem-fim, por isso é usado em correias transportadoras e serviço pesado. O ponto crítico é a posição do pinhão cônico.' });
  }

  M41_3D.registrar('redutor', helicoidal);
  M41_3D.registrar('semfim', semfim);
  M41_3D.registrar('planetario', planetario);
  M41_3D.registrar('conico', conicoHelicoidal);
})();
