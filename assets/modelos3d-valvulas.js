/* Mecânica 4.1 — Modelos 3D do módulo Válvulas (Three.js r128).
   Geometria original gerada por código. Esquemática: mostra função e montagem, não medidas de fabricante.
   Corpos em meio corte: a metade da frente é retirada e a face cortada aparece em laranja. */
(function () {
  'use strict';
  if (!window.M41_3D || typeof THREE === 'undefined') return;
  var K = window.M41_3D.kit, mat = K.mat, cyl = K.cyl, boxm = K.boxm, alongX = K.alongX, part = K.part, V = K.V;
  var ACO = 0xcfd6df, FERRO = 0x7c8ba1, FUND = 0x4d7ba6, CORTE = 0xe08a4f, BRONZE = 0xd9a441, VEDA = 0x2e9e5b, PTFE = 0xf1f5f9, VERM = 0xc0392b, ESC = 0x3b4a5e;
  var POL = { metal: 0.35, rough: 0.3 }, PI = Math.PI;

  function grupo() { var g = new THREE.Group(); for (var i = 0; i < arguments.length; i++) g.add(arguments[i]); return g; }
  function em(o, x, y, z) { o.position.set(x, y, z); return o; }

  /* peça de revolução em torno de Y a partir de um perfil fechado [raio, altura]; meio = só a metade de trás, com a face do corte */
  function torno(perfil, cor, op, meio) {
    var g = new THREE.Group(), n = perfil.length, i;
    op = Object.assign({ double: true }, op || {});
    for (i = 0; i < n; i++) {
      var a = perfil[i], b = perfil[(i + 1) % n];
      if (a[0] < 1e-6 && b[0] < 1e-6) continue;
      g.add(new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(a[0], a[1]), new THREE.Vector2(b[0], b[1])], meio ? 36 : 56, meio ? PI / 2 : 0, meio ? PI : 2 * PI), mat(cor, op)));
    }
    if (meio) [1, -1].forEach(function (s) {
      g.add(new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(perfil.map(function (p) { return new THREE.Vector2(s * p[0], p[1]); }))), mat(CORTE, { double: true, metal: 0.1, rough: 0.8 })));
    });
    return g;
  }
  function anel(ri, re, y0, y1) { return [[ri, y0], [re, y0], [re, y1], [ri, y1]]; }
  /* leva o eixo Y do torno para o eixo X, sem tirar o corte do plano da frente */
  function deitar(o) { o.rotation.z = -PI / 2; return grupo(o); }

  /* parafusos em círculo; só na metade de trás quando a peça está cortada */
  function estojos(r, n, y, comp, eixoX, meio) {
    var g = new THREE.Group();
    for (var i = 0; i < n; i++) {
      var a = (i + 0.5) * 2 * PI / n, z = r * Math.sin(a); if (meio && z > -0.05) continue;
      var x = r * Math.cos(a);
      g.add(em(cyl(0.05, comp, ACO, POL, 12), x, y, z));
      g.add(em(cyl(0.095, 0.09, FERRO, { metal: 0.7 }, 6), x, y + comp / 2 - 0.09, z));
      g.add(em(cyl(0.095, 0.09, FERRO, { metal: 0.7 }, 6), x, y - comp / 2 + 0.09, z));
    }
    if (eixoX) { g.rotation.z = -PI / 2; return grupo(g); }
    return g;
  }
  function volante(r) {
    var g = new THREE.Group(), aro = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 14, 56), mat(VERM)); aro.rotation.x = PI / 2; g.add(aro);
    for (var i = 0; i < 5; i++) { var b = cyl(0.04, r, VERM, {}, 10), h = new THREE.Group(); b.rotation.z = PI / 2; b.position.x = r / 2; h.add(b); h.rotation.y = i * 2 * PI / 5; g.add(h); }
    g.add(cyl(0.17, 0.2, VERM)); return g;
  }
  /* filete visual da rosca */
  function rosca(r, y0, y1) {
    var pts = [], voltas = Math.round((y1 - y0) / 0.09), n = voltas * 14;
    for (var i = 0; i <= n; i++) { var a = i / n * voltas * 2 * PI; pts.push(V(r * Math.cos(a), y0 + (y1 - y0) * i / n, r * Math.sin(a))); }
    return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, 0.018, 5), mat(0x9aa8b8, POL));
  }
  function seta(comp, eixoY) {
    var c = 0x22d3ee, g = grupo(alongX(cyl(0.05, comp, c, {}, 12))), p = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.32, 20), mat(c));
    p.rotation.z = -PI / 2; p.position.x = comp / 2 + 0.14; g.add(p); if (eixoY) g.rotation.z = PI / 2; return g;
  }

  /* ---- corpos fundidos: superfície gerada por função de distância (negativa = dentro do metal) ---- */
  function uniao(a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; }
  function capsula(x, y, z, ax, ay, bx, by, r) {
    var dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - ax - t * dx, y - ay - t * dy, z) - r;
  }
  function cilX(x, y, z, x0, x1, r) { return Math.max(Math.hypot(y, z) - r, x0 - x, x - x1); }
  function cilY(x, y, z, cx, y0, y1, r) { return Math.max(Math.hypot(x - cx, z) - r, y0 - y, y - y1); }
  function caixa(x, y, z, cx, cy, hx, hy, hz, r) {
    var a = Math.abs(x - cx) - hx + r, b = Math.abs(y - cy) - hy + r, c = Math.abs(z) - hz + r;
    return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - r;
  }
  var CACHE = {};
  function fundido(chave, lim, f, cor) {
    var c = CACHE[chave] || (CACHE[chave] = malha(lim, f)), g = new THREE.Group();
    [[c.fora, cor || FUND, {}], [c.corte, CORTE, { metal: 0.1, rough: 0.8 }]].forEach(function (q) {
      var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(c.pos, 3)); geo.setIndex(q[0]); geo.computeVertexNormals();
      g.add(new THREE.Mesh(geo, mat(q[1], Object.assign({ double: true, rough: 0.55 }, q[2]))));
    });
    return g;
  }
  /* "surface nets": um vértice por célula cortada pela superfície; o plano z = 0 é o plano do corte */
  function malha(L, f) {
    var h = 0.05, nx = Math.ceil((L[1] - L[0]) / h) + 1, ny = Math.ceil((L[3] - L[2]) / h) + 1, nz = Math.ceil(L[4] / h) + 3;
    var val = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), pos = [], fora = [], corte = [], i, j, k;
    var z0 = -h * (nz - 2) + h / 2; /* o corte cai no meio de uma célula */
    function n(a, b, c) { return a + nx * (b + ny * c); }
    for (k = 0; k < nz; k++) for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var z = z0 + k * h; val[n(i, j, k)] = Math.max(f(L[0] + i * h, L[2] + j * h, z), z) || 1e-6; }
    for (k = 0; k < nz - 1; k++) for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) {
      var s = [0, 0, 0], q = 0;
      for (var e = 0; e < 8; e++) for (var d = 0; d < 3; d++) {
        if (e >> d & 1) continue;
        var u = [e & 1, e >> 1 & 1, e >> 2 & 1], w = u.slice(); w[d] = 1;
        var a = val[n(i + u[0], j + u[1], k + u[2])], b = val[n(i + w[0], j + w[1], k + w[2])];
        if (a < 0 === b < 0) continue;
        var t = a / (a - b); q++; for (var m = 0; m < 3; m++) s[m] += u[m] + (m === d ? t : 0);
      }
      if (!q) continue;
      id[n(i, j, k)] = pos.length / 3; pos.push(L[0] + (i + s[0] / q) * h, L[2] + (j + s[1] / q) * h, k === nz - 3 ? 0 : z0 + (k + s[2] / q) * h); /* última camada: exatamente no plano do corte */
    }
    function quad(a, b, c, d, inv) {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      var alvo = pos[a * 3 + 2] > -1e-4 && pos[b * 3 + 2] > -1e-4 && pos[c * 3 + 2] > -1e-4 && pos[d * 3 + 2] > -1e-4 ? corte : fora;
      if (inv) alvo.push(a, c, b, a, d, c); else alvo.push(a, b, c, a, c, d);
    }
    for (k = 1; k < nz - 1; k++) for (j = 1; j < ny - 1; j++) for (i = 1; i < nx - 1; i++) {
      var o = val[n(i, j, k)] < 0;
      if (o !== val[n(i + 1, j, k)] < 0) quad(id[n(i, j - 1, k - 1)], id[n(i, j, k - 1)], id[n(i, j, k)], id[n(i, j - 1, k)], !o);
      if (o !== val[n(i, j + 1, k)] < 0) quad(id[n(i - 1, j, k - 1)], id[n(i - 1, j, k)], id[n(i, j, k)], id[n(i, j, k - 1)], !o);
      if (o !== val[n(i, j, k + 1)] < 0) quad(id[n(i - 1, j - 1, k)], id[n(i, j - 1, k)], id[n(i, j, k)], id[n(i - 1, j, k)], !o);
    }
    return { pos: pos, fora: fora, corte: corte };
  }

  /* 0 = fechada, 1 = aberta: ciclo com pausas nas duas posições */
  function abertura(t) { t = t % 9; var u = t < 1 ? 0 : t < 3.5 ? (t - 1) / 2.5 : t < 5.5 ? 1 : t < 8 ? (8 - t) / 2.5 : 0; return u * u * (3 - 2 * u); }

  /* conjunto superior de haste (castelo, gaxeta, sobreposta, forquilha) comum à gaveta e à globo */
  function topo(P, y, rf, rc, alt, topoY, nf) {
    var yb = y + 0.2, yc = yb + alt, yg = yc + 0.75;
    var bon = torno([[rc, y], [rf, y], [rf, yb], [rc + 0.2, yb], [rc + 0.2, yc - 0.12], [0.46, yc + 0.1], [0.46, yg], [0.24, yg], [0.24, yc + 0.15], [0.125, yc + 0.15], [0.125, yc], [rc, yc - 0.12]], FUND, {}, true);
    var fork = new THREE.Group();
    [-1, 1].forEach(function (s) { fork.add(em(boxm(0.14, topoY - yg + 0.35, 0.3, FUND), s * 0.55, (topoY + yg - 0.35) / 2, 0)); });
    fork.add(em(boxm(0.3, 0.14, 0.3, FUND), -0.42, topoY, 0)); fork.add(em(boxm(0.3, 0.14, 0.3, FUND), 0.42, topoY, 0));
    P.push(part('Castelo e forquilha', 'O castelo fecha o corpo e guia a haste. A forquilha sustenta a bucha roscada fora do fluido.', grupo(bon, fork), V(0, 1.1, -0.9)));
    P.push(part('Junta do castelo', 'Veda a união entre corpo e castelo. Troque sempre que abrir a válvula.', torno(anel(rc + 0.03, rf - 0.28, y - 0.03, y + 0.03), VEDA, {}, true), V(0, 0.5, -0.45)));
    P.push(part('Estojos e porcas', 'Prendem o castelo ao corpo. O aperto é cruzado e em etapas, com o torque do procedimento.', estojos(rf - 0.14, nf, y, 0.72, false, true), V(0, 0.8, -1.6)));
    var gx = new THREE.Group(); for (var i = 0; i < 4; i++) gx.add(torno(anel(0.115, 0.235, yc + 0.17 + i * 0.12, yc + 0.27 + i * 0.12), VEDA, {}, true));
    P.push(part('Gaxetas', 'Anéis que vedam a haste. Vazamento aqui pede reaperto uniforme da sobreposta ou troca dos anéis.', gx, V(0, 1.35, 0.9)));
    P.push(part('Sobreposta (preme-gaxeta)', 'Comprime as gaxetas. Aperto em excesso trava e desgasta a haste.', torno([[0.115, yg - 0.1], [0.23, yg - 0.1], [0.23, yg + 0.04], [0.42, yg + 0.04], [0.42, yg + 0.14], [0.115, yg + 0.14]], BRONZE, {}, true), V(0, 1.75, 0.9)));
    return { yg: yg };
  }

  /* ---------------- GAVETA ---------------- */
  function gaveta() {
    var P = [], CURSO = 1.22, y = 1.2;
    function f(X, Y, Z) {
      var s = uniao(cilX(X, Y, Z, -1.7, 1.7, 0.78), caixa(X, Y, Z, 0, 0.1, 0.62, 1.12, 0.95, 0.35), 0.35);
      s = Math.min(s, cilX(X, Y, Z, -1.9, -1.68, 1.15), cilX(X, Y, Z, 1.68, 1.9, 1.15), cilY(X, Y, Z, 0, 1.0, y, 1.12));
      var v = Math.min(cilX(X, Y, Z, -3, 3, 0.55), caixa(X, Y, Z, 0, 0.6, 0.4, 1.36, 0.75, 0.2));
      return Math.max(s, -v);
    }
    P.push(part('Corpo', 'Contém o fluido e aloja os anéis de sede. Está em meio corte: a face laranja é o metal cortado.', fundido('gaveta', [-2.05, 2.05, -1.2, 1.35, 1.25], f), V(0, 0, -0.7)));
    P.push(part('Anéis de sede', 'Duas superfícies usinadas, uma de cada lado, levemente inclinadas para casar com a cunha. Riscos aqui causam passagem.', grupo(sede(-1), sede(1)), V(0, -0.9, 0.5)));
    function sede(s) { var a = torno(anel(0.53, 0.69, -0.09, 0.09), BRONZE, {}, true); a.rotation.z = -PI / 2; var g = grupo(a); g.position.x = s * 0.33; g.rotation.z = -s * 0.07; return g; }
    var disco = new THREE.Group();
    [-1, 1].forEach(function (s) { var d = cyl(0.66, 0.1, ACO, POL, 56); d.rotation.z = -PI / 2; var g = grupo(d); g.position.x = s * 0.185; g.rotation.z = -s * 0.07; disco.add(g); });
    var nuc = cyl(0.34, 0.3, ACO, POL, 40); nuc.rotation.z = PI / 2; disco.add(nuc);
    disco.add(em(boxm(0.26, 0.24, 0.34, ACO, POL), 0, 0.62, 0));
    var pg = part('Cunha flexível (gaveta)', 'Dois discos unidos por um núcleo, com rasgo em volta que permite acompanhar as sedes. Trabalha toda aberta ou toda fechada. Parcialmente aberta, vibra e erode.', grupo(disco), V(0, -0.35, 1.7)); P.push(pg);
    var t = topo(P, y, 1.12, 0.78, 1.05, 3.95, 8);
    var hy0 = 0.68, hy1 = 4.45, h = grupo(em(cyl(0.11, hy1 - hy0, ACO, POL, 24), 0, (hy0 + hy1) / 2, 0), rosca(0.115, t.yg + 0.2, hy1 - 0.05), em(cyl(0.17, 0.1, ACO, POL, 24), 0, 0.78, 0));
    var ph = part('Haste ascendente', 'Sobe e desce sem girar, levando a cunha. A altura da rosca acima do volante mostra se a válvula está aberta.', grupo(h), V(0, 0.9, 1.3)); P.push(ph);
    P.push(part('Bucha roscada (porca da haste)', 'Gira com o volante, presa na forquilha, e transforma o giro em subida ou descida da haste.', em(torno(anel(0.12, 0.27, -0.17, 0.17), BRONZE), 0, 3.95, 0), V(0, 1.9, 0)));
    var vol = volante(0.85), pv = part('Volante', 'Gira sempre na mesma altura. No padrão usual, o sentido horário fecha. Não use alavanca para forçar.', grupo(vol), V(0, 2.4, 0)); pv.position.y = 4.18; P.push(pv);
    P.push(part('Parafusos dos flanges', 'Unem a válvula à tubulação. Classe de pressão e face do flange devem ser as mesmas da linha (ASME B16.5).', grupo(estojos(0.97, 8, -1.8, 0.5, true, true), estojos(0.97, 8, 1.8, 0.5, true, true)), V(0, 0, -1.9)));
    return { parts: P, vista: [0.55, 0.18], margem: 1.22, titulo: 'Válvula gaveta (haste ascendente)',
      anim: function (tp) { var a = abertura(tp); pg.children[0].position.y = a * CURSO; ph.children[0].position.y = a * CURSO; pv.children[0].rotation.y = a * 4 * 2 * PI; },
      resumo: 'O volante gira a bucha, a haste sobe e puxa a cunha para dentro do castelo. Aberta, deixa a passagem livre, com baixa perda de carga. Serve para bloqueio, não para regular vazão.' };
  }

  /* ---------------- GLOBO ---------------- */
  function globo() {
    var P = [], CURSO = 0.36, y = 1.25;
    function f(X, Y, Z) {
      var s = uniao(uniao(capsula(X, Y, Z, -1.7, 0, 1.7, 0, 0.72), Math.hypot(X, Y, Z) - 1.12, 0.4), cilY(X, Y, Z, 0, 0, y, 0.8), 0.2);
      s = Math.min(Math.max(s, Math.abs(X) - 1.9), cilX(X, Y, Z, -1.9, -1.68, 1.1), cilX(X, Y, Z, 1.68, 1.9, 1.1), cilY(X, Y, Z, 0, 1.05, y, 1.0));
      var v = Math.min(capsula(X, Y, Z, -3, 0, -1.0, 0, 0.45), capsula(X, Y, Z, -1.0, 0, -0.45, -0.45, 0.42), capsula(X, Y, Z, -0.45, -0.45, 0, -0.45, 0.42),
        capsula(X, Y, Z, 3, 0, 1.0, 0, 0.45), capsula(X, Y, Z, 1.0, 0, 0.5, 0.5, 0.42), capsula(X, Y, Z, 0.5, 0.5, 0, 0.55, 0.42), cilY(X, Y, Z, 0, -0.45, 0.4, 0.4), cilY(X, Y, Z, 0, 0.5, 3, 0.56));
      return Math.max(s, -v);
    }
    P.push(part('Corpo', 'A parede interna em "S" obriga o fluido a subir pela sede. Isso dá boa regulagem e maior perda de carga.', fundido('globo', [-2.05, 2.05, -1.3, 1.4, 1.3], f), V(0, 0, -0.7)));
    P.push(part('Anel de sede', 'Superfície onde o obturador assenta. Erosão ou depósito aqui causam passagem com a válvula fechada.', torno([[0.29, -0.06], [0.41, -0.06], [0.41, 0.16], [0.37, 0.16], [0.29, 0.06]], BRONZE, {}, true), V(0, -1.0, 0.7)));
    var pl = torno([[0, 0], [0.24, 0], [0.4, 0.2], [0.4, 0.36], [0.24, 0.42], [0.24, 0.62], [0, 0.62]], ACO, POL);
    var pp = part('Obturador', 'Sobe e desce sobre a sede e controla a área de passagem. O contato é cônico.', grupo(pl), V(0, -0.35, 1.5)); P.push(pp);
    var t = topo(P, y, 1.0, 0.56, 0.45, 3.05, 6);
    var y1 = 3.75, h = grupo(em(cyl(0.11, y1 - 0.6, ACO, POL, 24), 0, (y1 + 0.6) / 2, 0), rosca(0.115, t.yg + 0.2, y1 - 0.25));
    var ph = part('Haste', 'Neste modelo a haste gira e sobe junto com o volante. A rosca trabalha na bucha da forquilha.', grupo(h), V(0, 0.9, 1.3)); P.push(ph);
    P.push(part('Bucha roscada', 'Fixa na forquilha. Guia a rosca da haste.', em(torno(anel(0.12, 0.27, -0.15, 0.15), BRONZE), 0, 3.05, 0), V(0, 1.7, 0)));
    var pv = part('Volante', 'Preso à haste: sobe quando a válvula abre. No padrão usual, o sentido horário fecha.', grupo(volante(0.72)), V(0, 2.2, 0)); pv.position.y = 3.68; P.push(pv);
    P.push(part('Parafusos dos flanges', 'Unem a válvula à tubulação.', grupo(estojos(0.92, 8, -1.8, 0.5, true, true), estojos(0.92, 8, 1.8, 0.5, true, true)), V(0, 0, -1.9)));
    P.push(part('Sentido do fluxo', 'Na montagem mais comum o fluido entra por baixo do obturador. Siga sempre a seta gravada no corpo.', grupo(em(seta(0.7), -2.6, 0, 0), em(seta(0.7), 2.5, 0, 0)), V(0, 0, 0)));
    return { parts: P, vista: [0.45, 0.2], titulo: 'Válvula globo',
      anim: function (tp) { var a = abertura(tp), g = a * 4 * 2 * PI; pp.children[0].position.y = a * CURSO; [ph, pv].forEach(function (p) { p.children[0].position.y = a * CURSO; p.children[0].rotation.y = g; }); },
      resumo: 'O obturador se afasta da sede aos poucos, por isso a válvula regula bem a vazão. O caminho em "S" aumenta a perda de carga. Tem sentido de montagem definido.' };
  }

  /* ---------------- ESFERA ---------------- */
  function esfera() {
    var P = [], R = 0.86, b = 0.52, i, a0 = Math.asin(b / R), perfil = [];
    function lado(s) {
      return function (X, Y, Z) {
        var c = Math.max(uniao(cilX(X, Y, Z, -1.7, 1.7, 0.76), caixa(X, Y, Z, 0, 0, 0.95, 1.12, 1.12, 0.4), 0.3));
        c = Math.min(c, cilX(X, Y, Z, -1.95, -1.73, 1.12), cilX(X, Y, Z, 1.73, 1.95, 1.12), cilY(X, Y, Z, 0, 0.8, 1.55, 0.42), cilX(X, Y, Z, 0.72, 1.12, 1.32));
        var v = Math.min(cilX(X, Y, Z, -3, 3, b), Math.hypot(X, Y, Z) - 0.92, cilX(X, Y, Z, -0.86, 0.86, 0.72), cilY(X, Y, Z, 0, 0.5, 1.3, 0.13), cilY(X, Y, Z, 0, 1.2, 3, 0.25));
        return Math.max(c, -v, s < 0 ? X - 0.91 : 0.93 - X);
      };
    }
    P.push(part('Corpo', 'Aloja a esfera, a sede e a haste. O corpo bipartido permite trocar as peças internas.', fundido('esferaA', [-2.1, 1.05, -1.45, 1.7, 1.45], lado(-1)), V(-0.5, 0, -0.7)));
    P.push(part('Tampa do corpo', 'Segunda metade do corpo. Comprime as sedes contra a esfera quando os parafusos são apertados.', fundido('esferaB', [0.8, 2.1, -1.45, 1.45, 1.45], lado(1), 0x5f8fbb), V(1.5, 0, -0.7)));
    P.push(part('Junta do corpo', 'Veda a união das duas partes do corpo.', em(deitar(torno(anel(0.96, 1.08, -0.02, 0.02), VEDA, {}, true)), 0.92, 0, 0), V(0.9, 0, -0.7)));
    P.push(part('Parafusos do corpo', 'Unem corpo e tampa. Aperto cruzado, em etapas.', em(estojos(1.21, 8, 0, 0.62, true, true), 0.92, 0, 0), V(0.6, 0, -2.0)));
    for (i = 0; i <= 28; i++) { var a = a0 + (PI - 2 * a0) * i / 28; perfil.push([R * Math.sin(a), -R * Math.cos(a)]); }
    var bola = grupo(deitar(esferaFurada(perfil, b)), em(boxm(0.5, 0.05, 0.14, ESC), 0, R - 0.015, 0));
    var pb = part('Esfera com furo passante', 'Aberta, o furo fica alinhado com a tubulação. Um quarto de volta (90°) fecha. Risco na superfície polida causa passagem.', grupo(bola), V(0, 0, 1.9)); P.push(pb);
    var xs = Math.sqrt(R * R - 0.66 * 0.66);
    var sd = [[b, xs + 0.21], [0.71, xs + 0.21], [0.71, xs + 0.02], [0.66, xs + 0.005], [0.6, Math.sqrt(R * R - 0.36) + 0.005], [b, Math.sqrt(R * R - b * b) + 0.005]];
    var s1 = deitar(torno(sd, PTFE, { metal: 0, rough: 0.6 }, true)), s2 = deitar(torno(sd.map(function (p) { return [p[0], -p[1]]; }), PTFE, { metal: 0, rough: 0.6 }, true));
    P.push(part('Sedes (PTFE)', 'Anéis macios que vedam contra a esfera. Têm limite de temperatura: confira o catálogo antes de aplicar.', grupo(s1, s2), V(0, -1.1, 1.0)));
    var hs = grupo(em(cyl(0.12, 1.35, ACO, POL, 24), 0, 1.45, 0), em(cyl(0.17, 0.08, ACO, POL, 24), 0, 0.96, 0), em(boxm(0.16, 0.18, 0.16, ACO, POL), 0, 2.2, 0));
    hs.children[1].scale.set(0.74, 1, 0.74);
    var ph = part('Haste', 'Encaixa no rasgo da esfera e transmite o giro. Um ressalto interno impede que a pressão a expulse.', grupo(hs), V(0, 0.8, 1.2)); P.push(ph);
    var gx = new THREE.Group(); for (i = 0; i < 3; i++) gx.add(torno(anel(0.125, 0.245, 1.21 + i * 0.1, 1.3 + i * 0.1), PTFE, { metal: 0 }, true));
    P.push(part('Vedação da haste', 'Anéis que impedem o vazamento para fora.', gx, V(0, 1.1, 0.9)));
    P.push(part('Preme-gaxeta', 'Mantém a vedação da haste comprimida.', torno([[0.125, 1.52], [0.24, 1.52], [0.24, 1.6], [0.36, 1.6], [0.36, 1.72], [0.125, 1.72]], BRONZE, {}, true), V(0, 1.4, 0.9)));
    var alav = grupo(em(boxm(0.42, 0.12, 0.42, VERM), 0, 0, 0), em(boxm(2.1, 0.1, 0.24, VERM), 1.15, 0, 0), em(alongX(cyl(0.13, 0.95, 0x1f2937, { metal: 0.1, rough: 0.8 })), 1.95, 0, 0));
    var pa = part('Alavanca', 'Paralela ao tubo: aberta. Atravessada: fechada. Acione devagar para evitar golpe de aríete.', grupo(alav), V(0, 1.7, 0)); pa.position.y = 2.2; P.push(pa);
    P.push(part('Parafusos dos flanges', 'Unem a válvula à tubulação.', grupo(estojos(0.94, 8, -1.84, 0.5, true, true), estojos(0.94, 8, 1.84, 0.5, true, true)), V(0, 0, -1.9)));
    return { parts: P, vista: [0.5, 0.3], titulo: 'Válvula esfera (corpo bipartido)',
      anim: function (tp) { var g = -(1 - abertura(tp + 3.5)) * PI / 2; [pb, ph, pa].forEach(function (p) { p.children[0].rotation.y = g; }); },
      resumo: 'Um quarto de volta leva a esfera de aberta a fechada. Com passagem plena, a perda de carga é baixa. É usada para bloqueio rápido. Parcialmente aberta por muito tempo, o jato danifica as sedes macias.' };
  }
  function esferaFurada(arco, b) {
    var pts = arco.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), x = arco[arco.length - 1][1];
    return grupo(new THREE.Mesh(new THREE.LatheGeometry(pts, 64), mat(ACO, { metal: 0.35, rough: 0.2, double: true })), new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(b, x), new THREE.Vector2(b, -x)], 56), mat(0x94a3b8, { metal: 0.6, rough: 0.35, double: true })));
  }

  /* ---------------- BORBOLETA ---------------- */
  function borboleta() {
    var P = [], i;
    var corpo = grupo(deitar(torno(anel(1.08, 1.42, -0.26, 0.26), FUND, {}, true)), torno(anel(0.13, 0.26, 1.38, 2.0), FUND, {}, true), torno(anel(0.13, 0.5, 2.0, 2.12), FUND, {}, true), em(torno([[0, -0.32], [0.24, -0.32], [0.24, 0.02], [0, 0.02]], FUND, {}, true), 0, -1.4, 0));
    P.push(part('Corpo wafer', 'Anel estreito, sem flanges próprios. Fica preso entre os dois flanges da tubulação, por isso é leve e compacto.', corpo, V(0, 0, -0.8)));
    P.push(part('Sede de borracha (EPDM)', 'Reveste o corpo, veda o disco e também os flanges. O tipo de borracha depende do fluido e da temperatura.', deitar(torno([[0.98, -0.2], [1.02, -0.3], [1.26, -0.3], [1.26, -0.262], [1.075, -0.262], [1.075, 0.262], [1.26, 0.262], [1.26, 0.3], [1.02, 0.3], [0.98, 0.2]], 0x1f2937, { metal: 0, rough: 0.9 }, true)), V(0, 0, 0.9)));
    var lente = torno([[0, -0.13], [0.3, -0.12], [0.9, -0.05], [0.975, -0.03], [0.975, 0.03], [0.9, 0.05], [0.3, 0.12], [0, 0.13]], BRONZE, { metal: 0.65, rough: 0.35 });
    lente.rotation.z = -PI / 2;
    var cubo = grupo(lente, cyl(0.17, 1.7, BRONZE, { metal: 0.65, rough: 0.35 }, 28));
    [-0.45, 0.45].forEach(function (y) { var p = cyl(0.045, 0.42, ACO, POL, 14); p.rotation.z = PI / 2; cubo.add(em(p, 0, y, 0)); });
    var pd = part('Disco', 'Gira 90° dentro do corpo. Mesmo aberto permanece no meio do fluxo e causa alguma perda de carga. Pinos travam o disco no eixo.', grupo(cubo), V(0, 0, 1.8)); P.push(pd);
    var ex = grupo(em(cyl(0.11, 4.1, ACO, POL, 24), 0, 0.55, 0)), pe = part('Eixo', 'Transmite o giro ao disco. Folga nos pinos ou nas buchas impede o fechamento completo.', grupo(ex), V(0, 0.6, 1.0)); P.push(pe);
    P.push(part('Buchas e vedação do eixo', 'Guiam o eixo e impedem o vazamento para fora.', grupo(torno(anel(0.112, 0.128, 1.45, 1.95), BRONZE, {}, true), torno(anel(0.112, 0.24, 2.12, 2.2), VEDA, {}, true)), V(0, 1.0, 0.9)));
    var cx = grupo(em(torno([[0, 0], [0.62, 0], [0.62, 0.5], [0, 0.5]], ESC, { opacity: 0.4 }), 0, 0, 0), em(torno([[0, 0.5], [0.3, 0.5], [0.26, 0.58], [0, 0.58]], ESC), 0, 0, 0));
    var coroa = grupo(cyl(0.4, 0.2, BRONZE, {}, 48)); for (i = 0; i < 28; i++) { var d = boxm(0.07, 0.2, 0.04, BRONZE), an = i * 2 * PI / 28; d.position.set(0.42 * Math.cos(an), 0, 0.42 * Math.sin(an)); d.rotation.y = -an; coroa.add(d); }
    P.push(part('Caixa do redutor', 'Abriga a coroa e o sem-fim. Mantenha engraxada e vedada. Tem batentes nas posições aberta e fechada.', em(cx, 0, 2.22, 0), V(0, 1.4, -0.9)));
    var pc = part('Coroa', 'Presa ao eixo da válvula. Gira só um quarto de volta entre os batentes.', grupo(coroa), V(0, 1.4, 0.4)); pc.position.y = 2.47; P.push(pc);
    var sf = grupo(cyl(0.07, 1.7, ACO, POL, 20), rosca(0.1, -0.3, 0.3), em(volante(0.55), 0, 0.95, 0)), sg = grupo(sf); sg.rotation.x = PI / 2;
    var ps = part('Sem-fim e volante', 'O sem-fim multiplica a força e segura o disco na posição. Muitas voltas do volante movem o disco 90°.', sg, V(0.9, 1.4, 1.3)); ps.position.set(0.54, 2.47, 0.25); P.push(ps);
    var fl = [-1, 1].map(function (s) { return em(deitar(torno([[1.02, s * 0.0], [1.75, s * 0.0], [1.75, s * 0.24], [1.18, s * 0.24], [1.18, s * 1.0], [1.02, s * 1.0]], FERRO, { rough: 0.6 }, true)), s * 0.305, 0, 0); });
    P.push(part('Flanges da tubulação', 'Prendem a válvula por aperto. Monte com o disco levemente aberto para não danificar a borracha.', grupo(fl[0], fl[1]), V(0, 0, -1.6)));
    P.push(part('Tirantes', 'Atravessam de um flange ao outro por fora do corpo. Aperto cruzado, em etapas.', estojos(1.58, 12, 0, 1.45, true, true), V(0, 0, -2.6)));
    return { parts: P, vista: [0.6, 0.22], titulo: 'Válvula borboleta (wafer, com redutor)',
      anim: function (tp) { var g = abertura(tp) * PI / 2; [pd, pe, pc].forEach(function (p) { p.children[0].rotation.y = g; }); sf.rotation.y = -g * 28; },
      resumo: 'O disco gira 90° e abre a passagem. É leve, barata e ocupa pouco espaço, boa para diâmetros grandes. O desgaste da borracha é a causa mais comum de passagem.' };
  }

  /* ---------------- RETENÇÃO ---------------- */
  function retencao() {
    var P = [], y = 1.35, cx = 0.42, PX = -0.02, PY = 0.86;
    function f(X, Y, Z) {
      var s = uniao(cilX(X, Y, Z, -1.5, 2.1, 0.76), caixa(X, Y, Z, 0.42, 0.18, 1.0, 1.0, 0.98, 0.4), 0.3);
      s = Math.min(s, cilX(X, Y, Z, -1.7, -1.48, 1.12), cilX(X, Y, Z, 2.08, 2.3, 1.12), cilY(X, Y, Z, cx, 0.9, y, 1.02));
      var v = Math.min(cilX(X, Y, Z, -3, 3, 0.54), caixa(X, Y, Z, 0.52, 0.2, 0.76, 0.86, 0.78, 0.25), cilY(X, Y, Z, cx, 0.6, 3, 0.68));
      return Math.max(s, -v);
    }
    P.push(part('Corpo', 'Tem uma câmara ampla para a portinhola abrir sem bloquear o fluxo. A seta gravada mostra o sentido de montagem.', fundido('retencao', [-1.85, 2.45, -1.2, 1.5, 1.25], f), V(0, 0, -0.7)));
    P.push(part('Anel de sede', 'Onde a portinhola encosta. Sujeira presa aqui impede a vedação.', em(deitar(torno(anel(0.52, 0.7, -0.1, 0.1), BRONZE, {}, true)), -0.24, 0, 0), V(-0.4, -0.9, 0.7)));
    var disco = cyl(0.66, 0.12, ACO, POL, 56); disco.rotation.z = PI / 2;
    var haste = cyl(0.09, 0.42, ACO, POL, 18); haste.rotation.z = PI / 2;
    var porca = cyl(0.17, 0.1, FERRO, { metal: 0.7 }, 6); porca.rotation.z = PI / 2;
    var olhal = cyl(0.14, 0.34, BRONZE, {}, 24); olhal.rotation.x = PI / 2;
    /* origem no pino; portinhola fechada encosta na sede */
    var dx = -0.075 - PX, conj = grupo(em(disco, dx, -PY, 0), em(haste, dx + 0.2, -PY, 0), em(porca, dx + 0.36, -PY, 0), em(boxm(0.12, PY, 0.24, BRONZE), dx + 0.2, -PY / 2 - 0.05, 0), em(boxm(0.22, 0.12, 0.24, BRONZE), dx + 0.1, -0.02, 0), olhal);
    var pp = part('Portinhola com braço', 'Abre com a passagem do fluido e fecha pelo peso e pelo refluxo. Não precisa de operador.', grupo(conj), V(0, -0.1, 1.8)); pp.position.set(PX, PY, 0); P.push(pp);
    var pino = cyl(0.06, 1.5, ACO, POL, 18); pino.rotation.x = PI / 2;
    P.push(part('Pino de articulação', 'Apoia o braço. Folga ou desgaste desalinha a portinhola e causa batida.', em(pino, PX, PY, 0), V(-0.9, 0.7, 1.3)));
    P.push(part('Junta da tampa', 'Veda a tampa. Troque sempre que abrir.', em(torno(anel(0.7, 0.84, y, y + 0.05), VEDA, {}, true), cx, 0, 0), V(0, 0.6, 0)));
    P.push(part('Tampa de inspeção', 'Dá acesso à portinhola sem retirar a válvula da linha. Abra só com a linha bloqueada, drenada e sem pressão.', em(torno([[0, y + 0.05], [1.02, y + 0.05], [1.02, y + 0.25], [0.5, y + 0.32], [0, y + 0.36]], FUND, {}, true), cx, 0, 0), V(0, 1.1, 0)));
    P.push(part('Estojos e porcas da tampa', 'Aperto cruzado, em etapas.', em(estojos(0.92, 8, y, 0.75, false, true), cx, 0, 0), V(0, 1.6, 0)));
    P.push(part('Parafusos dos flanges', 'Unem a válvula à tubulação.', grupo(estojos(0.94, 8, -1.6, 0.5, true, true), estojos(0.94, 8, 2.2, 0.5, true, true)), V(0, 0, -1.8)));
    P.push(part('Sentido do fluxo', 'Montada ao contrário, a válvula bloqueia a linha.', grupo(em(seta(0.7), -2.4, 0, 0), em(seta(0.7), 2.9, 0, 0)), V(0, 0, 0)));
    return { parts: P, vista: [0.45, 0.2], titulo: 'Válvula de retenção (portinhola)',
      anim: function (tp) { pp.children[0].rotation.z = abertura(tp) * 1.12; },
      resumo: 'O fluxo empurra a portinhola e abre a passagem. Quando para ou tenta voltar, a portinhola fecha contra a sede. Protege bombas contra o giro reverso. Fechamento brusco causa golpe de aríete.' };
  }

  /* ---------------- PSV ---------------- */
  function psv() {
    var P = [], LIFT = 0.2, y = 1.05;
    function f(X, Y, Z) {
      var s = uniao(uniao(cilY(X, Y, Z, 0, -1.6, 0.4, 0.68), Math.hypot(X, Y, Z) - 1.05, 0.35), cilX(X, Y, Z, 0, 1.75, 0.78), 0.35);
      s = Math.min(uniao(s, cilY(X, Y, Z, 0, 0, y, 0.8), 0.15), cilY(X, Y, Z, 0, -1.75, -1.53, 1.0), cilX(X, Y, Z, 1.7, 1.92, 1.12), cilY(X, Y, Z, 0, 0.83, y, 1.02));
      var v = Math.min(Math.hypot(X, Y, Z) - 0.82, cilY(X, Y, Z, 0, -3, 0, 0.46), cilX(X, Y, Z, 0, 3, 0.57), cilY(X, Y, Z, 0, 0, 3, 0.58));
      return Math.max(s, -v);
    }
    P.push(part('Corpo angular', 'Entrada por baixo e saída lateral, maior que a entrada. O corpo recebe a descarga já aliviada.', fundido('psv', [-1.25, 2.1, -1.9, 1.2, 1.25], f), V(0, 0, -0.7)));
    P.push(part('Bocal (nozzle)', 'Leva a pressão do vaso até o disco. A borda superior é a sede, lapidada com precisão.', torno([[0.32, -1.8], [0.62, -1.8], [0.62, -1.75], [0.455, -1.75], [0.455, -0.3], [0.41, -0.3], [0.41, -0.12], [0.36, -0.08], [0.32, -0.12]], BRONZE, { metal: 0.65 }, true), V(0, -1.0, 0.4)));
    P.push(part('Anel de ajuste', 'Ajusta o diferencial de alívio (blowdown). Só a oficina habilitada deve mexer.', torno(anel(0.425, 0.56, -0.38, -0.2), VEDA, {}, true), V(-0.9, -0.5, 0.9)));
    var disc = torno([[0, -0.08], [0.41, -0.08], [0.41, 0], [0.52, -0.06], [0.52, 0.1], [0.3, 0.2], [0.3, 0.55], [0, 0.55]], ACO, POL);
    var pd = part('Disco e suporte', 'Fecha o bocal. Quando a pressão vence a mola, sobe rápido e abre a passagem.', grupo(disc), V(0, -0.1, 1.6)); P.push(pd);
    P.push(part('Guia', 'Mantém o disco centrado. Sujeira ou corrosão aqui pode travar a válvula.', torno([[0.31, 0.42], [0.42, 0.42], [0.42, 0.9], [0.78, 0.98], [0.78, y + 0.04], [0.31, y + 0.04]], BRONZE, {}, true), V(-0.9, 0.5, 0.9)));
    var ph = part('Haste', 'Transmite a força da mola ao disco.', grupo(grupo(em(cyl(0.08, 3.25, ACO, POL, 20), 0, 2.1, 0))), V(0, 0.7, 1.6)); P.push(ph);
    P.push(part('Castelo', 'Envolve e protege a mola.', torno([[0.6, y + 0.04], [1.02, y + 0.04], [1.02, y + 0.24], [0.76, y + 0.24], [0.76, 2.95], [0.45, 3.15], [0.45, 3.3], [0.17, 3.3], [0.17, 3.05], [0.6, 2.85]], FUND, {}, true), V(0, 0.9, -0.9)));
    P.push(part('Estojos e porcas', 'Unem o castelo ao corpo.', estojos(0.9, 8, y, 0.72, false, true), V(0, 0.6, -1.9)));
    var Y0 = 1.42, Y1 = 2.62, pts = [], vt = 6, n = vt * 28; for (var i = 0; i <= n; i++) { var a = i / n * vt * 2 * PI; pts.push(V(0.4 * Math.cos(a), -(Y1 - Y0) * i / n, 0.4 * Math.sin(a))); }
    var mola = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, 0.065, 10), mat(0x3b82f6, { metal: 0.5, rough: 0.35 }));
    var pm = part('Mola', 'Define a pressão de abertura. Mola corroída ou cansada muda o ajuste.', grupo(mola), V(0, 0.9, 1.5)); pm.position.y = Y1; P.push(pm);
    var pb = part('Prato inferior da mola', 'Apoia a mola na haste e sobe com o disco.', grupo(torno([[0.08, 1.24], [0.2, 1.24], [0.2, 1.3], [0.5, 1.3], [0.5, 1.36], [0.08, 1.36]], FERRO)), V(-0.9, 0.7, 1.2)); P.push(pb);
    P.push(part('Prato superior da mola', 'Recebe o aperto do parafuso de ajuste.', torno([[0.09, 2.68], [0.5, 2.68], [0.5, 2.74], [0.2, 2.74], [0.2, 2.8], [0.09, 2.8]], FERRO), V(-0.9, 1.1, 1.2)));
    P.push(part('Parafuso de ajuste e contraporca', 'Comprime a mola e define a pressão de abertura. Nunca ajuste com a linha pressurizada nem fora de bancada.', grupo(torno(anel(0.085, 0.165, 2.8, 3.62), BRONZE), rosca(0.165, 2.95, 3.6), em(torno(anel(0.165, 0.3, 0, 0.13), FERRO), 0, 3.31, 0)), V(0, 1.6, 0.9)));
    P.push(part('Capuz', 'Cobre o parafuso de ajuste.', torno([[0.36, 3.3], [0.45, 3.3], [0.45, 4.05], [0, 4.2], [0, 4.1], [0.36, 3.97]], FUND, {}, true), V(0, 2.1, -0.6)));
    var fio = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.014, 8, 28), mat(ACO, POL));
    P.push(part('Lacre', 'Prova que o ajuste não foi alterado depois da calibração. Sem lacre, a válvula deve voltar para a oficina.', em(grupo(fio, em(cyl(0.085, 0.05, VERM, {}, 20), 0, -0.2, 0)), -0.58, 3.4, 0.06), V(-1.0, 1.7, 0.6)));
    P.push(part('Sentido do alívio', 'A saída deve ir para local seguro. Não instale bloqueio que possa isolar a válvula sem controle.', grupo(em(seta(0.6, true), 0, -2.5, 0), em(seta(0.7), 2.5, 0, 0)), V(0, 0, 0)));
    return { parts: P, vista: [0.4, 0.15], titulo: 'Válvula de segurança com mola (PSV)',
      anim: function (tp) { tp = tp % 6; var a = tp < 2 ? 0 : tp < 2.15 ? (tp - 2) / 0.15 : tp < 4.2 ? 1 : tp < 4.5 ? (4.5 - tp) / 0.3 : 0, l = a * LIFT; [pd, ph, pb].forEach(function (p) { p.children[0].position.y = l; }); pm.children[0].scale.y = (Y1 - Y0 - l) / (Y1 - Y0); },
      resumo: 'A mola mantém o disco fechado. Quando a pressão chega ao valor ajustado, o disco abre rápido, alivia e fecha depois que a pressão cai. É proteção de caldeiras e vasos, sujeita à NR-13. Calibração só em oficina habilitada, com lacre e certificado.' };
  }

  /* ferramentas de meio corte reaproveitadas pelos outros módulos */
  Object.assign(K, { grupo: grupo, em: em, torno: torno, anel: anel, deitar: deitar, estojos: estojos, fundido: fundido, caixa: caixa, cilX: cilX, uniao: uniao, CORTE: CORTE });

  M41_3D.registrar('valvula', gaveta);
  M41_3D.registrar('globo', globo);
  M41_3D.registrar('esfera', esfera);
  M41_3D.registrar('borboleta', borboleta);
  M41_3D.registrar('retencao', retencao);
  M41_3D.registrar('psv', psv);
})();
