/* Mecânica 4.1 — Modelos 3D do módulo Motores (Three.js r128).
   Geometria original gerada por código. Esquemática: mostra função e montagem, não medidas de fabricante.
   Partes fixas em meio corte (face laranja); rotor, eixo e ventilador inteiros. Eixo X; lado do acionamento em +X. */
(function () {
  'use strict';
  if (!window.M41_3D || !M41_3D.kit.torno) return;
  var K = M41_3D.kit, mat = K.mat, cyl = K.cyl, boxm = K.boxm, alongX = K.alongX, part = K.part, V = K.V, grupo = K.grupo, em = K.em,
    torno = K.torno, anel = K.anel, deitar = K.deitar, estojos = K.estojos, CORTE = K.CORTE;
  var AZUL = 0x3f73a8, ACO = 0xcfd6df, CHAPA = 0x7d8896, COBRE = 0xc77b3a, ALU = 0xdfe5ec, ESC = 0x2b3646, VEDA = 0x2e9e5b, VERM = 0xc0392b, FERRO = 0x7c8ba1, PI = Math.PI;
  var POL = { metal: 0.35, rough: 0.3 };

  function meio(perfil, cor, op) { return deitar(torno(perfil, cor, op, true)); }
  function cheio(perfil, cor, op) { return deitar(torno(perfil, cor, op)); }
  function espelha(p) { return p.map(function (q) { return [q[0], -q[1]]; }); }
  function tubo(pts, r, cor, op) { return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 5, r, 8), mat(cor, op)); }
  /* ponto na metade de trás: t = 0 no topo, t = PI embaixo */
  function pt(x, r, t) { return V(x, r * Math.cos(t), -r * Math.sin(t)); }

  /* pacote de chapas do estator com ranhuras, já em meio corte */
  function pacote(ri, re, x0, x1, nr) {
    var g = new THREE.Group(), s = new THREE.Shape(), p = [], i, k, passo = PI / nr, fundo = ri + (re - ri) * 0.55;
    for (i = 0; i <= 48; i++) p.push([re, PI * i / 48]);
    for (k = nr - 1; k >= 0; k--) { var c = (k + 0.5) * passo, m = passo * 0.27; p.push([ri, (k + 1) * passo], [ri, c + m], [fundo, c + m], [fundo, c - m], [ri, c - m]); }
    p.push([ri, 0]);
    p.forEach(function (q, n) { var u = q[0] * Math.sin(q[1]), v = q[0] * Math.cos(q[1]); if (n) s.lineTo(u, v); else s.moveTo(u, v); });
    var geo = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false }); geo.rotateY(PI / 2); geo.translate(x0, 0, 0);
    g.add(new THREE.Mesh(geo, mat(CHAPA, { metal: 0.4, rough: 0.6, double: true })));
    [1, -1].forEach(function (l) { g.add(em(boxm(x1 - x0, re - ri, 0.004, CORTE, { metal: 0.1, rough: 0.8 }), (x0 + x1) / 2, l * (ri + re) / 2, 0)); });
    return g;
  }
  /* condutores nas ranhuras e cabeças de bobina */
  function bobinas(ri, re, x0, x1, nr, passoBob, raio, alcance) {
    var g = new THREE.Group(), passo = PI / nr, rm = ri + (re - ri) * 0.32, tons = [0xc77b3a, 0xb5652a, 0xd8924f], k;
    for (k = 0; k < nr; k++) { var t = (k + 0.5) * passo, b = boxm(x1 - x0 + 0.1, (re - ri) * 0.42, rm * passo * 0.42, tons[Math.floor(k / 2) % 3]); b.position.copy(pt((x0 + x1) / 2, rm, t)); b.rotation.x = -t; g.add(b); }
    for (k = 0; k + passoBob < nr; k++) [[x1, 1], [x0, -1]].forEach(function (e) {
      var a = (k + 0.5) * passo, d = passoBob * passo, L = alcance, r0 = rm + raio * 0.7, r1 = rm - raio * 0.7;
      g.add(tubo([pt(e[0], r0, a), pt(e[0] + e[1] * L * 0.35, r0, a + d * 0.08), pt(e[0] + e[1] * L * 0.8, r0 + 0.02, a + d * 0.35), pt(e[0] + e[1] * L, rm, a + d * 0.5), pt(e[0] + e[1] * L * 0.8, r1, a + d * 0.65), pt(e[0] + e[1] * L * 0.35, r1, a + d * 0.92), pt(e[0], r1, a + d)], raio, tons[Math.floor(k / 2) % 3], { metal: 0.45, rough: 0.4 }));
    });
    return g;
  }
  function rotor(r, x0, x1, n, inclina, corBarra) {
    var g = new THREE.Group(), i, L = x1 - x0;
    g.add(em(alongX(cyl(r - 0.012, L, CHAPA, { metal: 0.4, rough: 0.6 }, 72)), (x0 + x1) / 2, 0, 0));
    for (i = 0; i < n; i++) { var a = i * 2 * PI / n, p = []; for (var k = 0; k <= 6; k++) { var b = a + inclina * k / 6; p.push(V(x0 + L * k / 6, (r - 0.03) * Math.cos(b), (r - 0.03) * Math.sin(b))); } g.add(tubo(p, 0.036, corBarra)); }
    [[x1, 1], [x0, -1]].forEach(function (e) {
      g.add(cheio(anel(r * 0.6, r - 0.01, Math.min(e[0], e[0] + e[1] * 0.14), Math.max(e[0], e[0] + e[1] * 0.14)), corBarra));
      for (i = 0; i < 9; i++) { var c = i * 2 * PI / 9, q = boxm(0.16, r * 0.26, 0.05, corBarra); q.position.set(e[0] + e[1] * 0.21, r * 0.82 * Math.cos(c), r * 0.82 * Math.sin(c)); q.rotation.x = c; g.add(q); }
    });
    return g;
  }
  function rolamento(x, ri, re, w) {
    var g = new THREE.Group(), e = re - ri, m = (ri + re) / 2, n = 9;
    g.add(cheio(anel(ri, ri + e * 0.27, x - w / 2, x + w / 2), ACO, POL)); g.add(cheio(anel(re - e * 0.27, re, x - w / 2, x + w / 2), ACO, POL));
    for (var i = 0; i < n; i++) { var a = i * 2 * PI / n, b = new THREE.Mesh(new THREE.SphereGeometry(e * 0.27, 18, 14), mat(0xf1f5f9, POL)); g.add(em(b, x, m * Math.cos(a), m * Math.sin(a))); }
    return g;
  }
  function ventilador(x, r, larg, cor) {
    var g = grupo(em(alongX(cyl(0.3, larg * 1.1, cor)), x, 0, 0), em(alongX(cyl(r * 0.96, 0.04, cor, {}, 56)), x + larg / 2, 0, 0));
    for (var i = 0; i < 8; i++) { var a = i * PI / 4, b = boxm(larg, r - 0.25, 0.045, cor); b.position.set(x, (r + 0.25) / 2 * Math.cos(a), (r + 0.25) / 2 * Math.sin(a)); b.rotation.x = a; g.add(b); }
    return g;
  }
  function defletora(x0, x1, r) {
    var g = grupo(meio([[r - 0.05, x0], [r, x0], [r, x1], [r - 0.12, x1 - 0.06], [r - 0.12, x1 - 0.02], [r - 0.05, x1 + 0.04]], 0x35507a));
    for (var q = 0.18; q < r - 0.15; q += 0.17) g.add(meio(anel(q, q + 0.035, x1 - 0.06, x1 - 0.02), 0x35507a));
    for (var i = 0; i < 5; i++) { var a = (i + 0.5) * PI / 5, b = cyl(0.022, r - 0.1, 0x35507a, {}, 8); b.position.copy(pt(x1 - 0.04, (r - 0.1) / 2, a)); b.rotation.x = -a; g.add(b); }
    return g;
  }
  function eixo(x0, x1, r, rp, xe) {
    var chav = em(boxm(0.55, 0.08, 0.1, ESC), x1 - 0.42, rp + 0.02, 0);
    return grupo(cheio([[0, x0], [rp, x0], [rp, -xe], [r, -xe], [r, xe], [rp, xe], [rp, x1 - 0.03], [rp - 0.03, x1], [0, x1]], ACO, POL), chav);
  }
  /* caixa aberta na frente, com as bordas do corte em laranja */
  function caixaCorte(x0, x1, y0, y1, prof, e, cor, semTopo) {
    var g = new THREE.Group(), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0, L = [[cx, y0 + e / 2, w, e], [x0 + e / 2, cy, e, h], [x1 - e / 2, cy, e, h]];
    if (!semTopo) L.push([cx, y1 - e / 2, w, e]);
    L.forEach(function (q) { g.add(em(boxm(q[2], q[3], prof, cor), q[0], q[1], -prof / 2)); g.add(em(boxm(q[2], q[3], 0.004, CORTE, { metal: 0.1, rough: 0.8 }), q[0], q[1], 0.002)); });
    g.add(em(boxm(w, h, e, cor), cx, cy, -prof + e / 2)); return g;
  }
  function bornes(cx, y, retif) {
    var g = grupo(em(boxm(0.8, 0.07, 0.42, 0x8b3a2b, { metal: 0, rough: 0.8 }), cx, y, -0.27));
    for (var i = 0; i < 3; i++) {
      [-0.15, -0.38].forEach(function (z) { g.add(em(cyl(0.028, 0.2, 0xd9a441, POL, 12), cx + (i - 1) * 0.25, y + 0.12, z)); g.add(em(cyl(0.06, 0.05, 0xd9a441, POL, 6), cx + (i - 1) * 0.25, y + 0.1, z)); });
      g.add(em(boxm(0.07, 0.02, 0.3, 0xd9a441, POL), cx + (i - 1) * 0.25, y + 0.065, -0.265)); /* pontes paralelas: ligação triângulo */
    }
    if (retif) g.add(em(boxm(0.24, 0.2, 0.3, 0x111827, { metal: 0, rough: 0.7 }), cx + 0.6, y + 0.07, -0.27));
    return g;
  }

  /* conjunto comum aos motores fechados com ventilação externa (TFVE) */
  function base(P, o) {
    var i, ex = o.exd, re = ex ? 1.42 : 1.3, rv = ex ? 1.72 : 1.6, xt = 1.55, rs = 0.24, rp = 0.19, w = 0.24, xb = 1.73;
    var carc = grupo(meio(anel(1.18, re, -xt, xt), AZUL));
    var nA = ex ? 12 : 19;
    for (i = 0; i < nA; i++) { var t = 0.5 + (PI - 1.02) * i / (nA - 1), al = boxm(2 * xt - 0.2, rv - re + 0.04, ex ? 0.075 : 0.045, AZUL); al.position.copy(pt(0, (rv + re) / 2 - 0.02, t)); al.rotation.x = -t; carc.add(al); }
    carc.add(em(boxm(2.2, 0.14, 0.55, AZUL), 0, -1.72, -1.05)); [-0.9, 0.9].forEach(function (x) { carc.add(em(boxm(0.16, 0.6, 0.45, AZUL), x, -1.4, -0.98)); carc.add(em(cyl(0.09, 0.1, FERRO, {}, 6), x * 0.75, -1.61, -1.15)); });
    var olh = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.045, 12, 30), mat(AZUL)); carc.add(em(olh, -1.0, re + 0.17, -0.06));
    P.push(part(ex ? 'Carcaça reforçada' : 'Carcaça aletada', ex ? 'Parede grossa para suportar uma explosão interna sem romper. Não pode ser furada, soldada nem usinada em campo.' : 'Sustenta o conjunto e troca calor pelas aletas. Mantenha as aletas limpas: sujeira faz o motor aquecer. Está em meio corte, por isso só o pé de trás aparece.', carc, V(0, 0, -1.1)));
    P.push(part('Estator (chapas de aço silício)', 'Pacote de chapas finas isoladas entre si, para reduzir perdas. As ranhuras alojam as bobinas.', pacote(0.8, 1.18, -1, 1, 18), V(0, 1.0, -0.4)));
    P.push(part('Bobinas do estator', 'Fios de cobre esmaltado. A corrente trifásica cria o campo girante. Umidade, sobrecarga e falta de fase queimam o isolamento.', bobinas(0.8, 1.18, -1, 1, 18, 5, 0.042, 0.33), V(0, 1.9, 0.5)));
    P.push(part('Rotor em gaiola de esquilo', 'Barras e anéis de alumínio em curto-circuito, dentro de chapas de aço. O campo girante induz corrente nas barras e gera o torque. Gira um pouco abaixo da rotação síncrona.', rotor(0.77, -1, 1, 26, 0.24, ALU), V(0, -0.3, 1.7)));
    P.push(part('Eixo com chaveta', 'Entrega o torque à carga. Confira batimento e estado do rasgo de chaveta.', eixo(o.xf || -2.55, 2.85, rs + 0.06, rp, 1.55), V(0, -1.2, 1.7)));
    P.push(part('Rolamento dianteiro (lado do acionamento)', 'Suporta a carga da polia ou do acoplamento. Graxa em falta ou em excesso encurta a vida.', rolamento(xb, rp, 0.47, w), V(0.8, 0, 1.0)));
    P.push(part('Rolamento traseiro', 'Apoia a outra ponta do eixo e acomoda a dilatação térmica.', rolamento(-xb, rp, 0.47, w), V(-0.8, 0, 1.0)));
    var esp = ex ? 0.34 : 0.17, tampa = [[0.47, xb - 0.14], [0.47, xb + 0.13], [0.64, xb + 0.13], [0.68, xt + esp * 0.75], [re - 0.1, xt + esp], [re, xt + esp], [re, xt], [1.175, xt], [1.175, xt - (ex ? 0.3 : 0.1)], [1.08, xt - (ex ? 0.3 : 0.1)], [1.05, xt + 0.02], [0.64, xt + 0.06], [0.6, xb - 0.14]];
    P.push(part('Tampa dianteira', 'Centra o rolamento e o rotor dentro do estator. O entreferro uniforme depende deste encaixe.', meio(tampa, 0x5b8fc4), V(1.3, 0, -0.4)));
    P.push(part('Tampa traseira', 'Fecha o lado do ventilador e aloja o rolamento traseiro.', meio(espelha(tampa), 0x5b8fc4), V(-1.2, 0, -0.4)));
    if (!ex) P.push(part('Vedação do eixo', 'Anel que impede entrada de água e poeira. Faz parte do grau de proteção IP.', grupo(meio(anel(rp + 0.005, 0.44, xb + 0.14, xb + 0.22), VEDA)), V(1.9, 0, 0.3)));
    var np = ex ? 12 : 6, pf = grupo(em(estojos(re - 0.06, np, 0, 0.36, true, true), xt + 0.12, 0, 0), em(estojos(re - 0.06, np, 0, 0.36, true, true), -xt - 0.12, 0, 0));
    P.push(part('Parafusos das tampas', ex ? 'Todos precisam estar presentes, na classe de resistência original e com o torque do fabricante. Faltar um só já anula a proteção Ex d.' : 'Aperto cruzado para a tampa assentar por igual.', pf, V(0, 0, -2.2)));
    var y0 = re - 0.05, cx = 0.25;
    var cxl = ex ? caixaCorte(cx - 0.72, cx + 0.72, y0, y0 + 0.85, 0.72, 0.16, AZUL, true) : caixaCorte(cx - 0.65, cx + 0.65 + (o.retif ? 0.25 : 0), y0, y0 + 0.68, 0.62, 0.07, AZUL, true);
    P.push(part('Caixa de ligação', ex ? 'Também é à prova de explosão. A entrada de cabo exige prensa-cabo Ex d certificado e, quando o projeto pedir, unidade seladora.' : 'Protege as conexões. Vede bem a entrada dos cabos.', cxl, V(0.4, 1.3, -0.4)));
    P.push(part(o.retif ? 'Placa de bornes e retificador do freio' : 'Placa de bornes', (o.retif ? 'O bloco preto é o retificador, que alimenta a bobina do freio com corrente contínua. ' : '') + 'Seis terminais. As pontes aparecem em triângulo; para estrela, unem-se três terminais de um lado só. Siga a placa do motor e a tensão da rede.', bornes(cx, y0 + (ex ? 0.24 : 0.16), o.retif), V(0.4, 1.9, 0.6)));
    var tl = ex ? 0.18 : 0.06, lg = ex ? 1.44 : 1.3 + (o.retif ? 0.25 : 0), lx = cx + (o.retif ? 0.125 : 0), ly = y0 + (ex ? 0.85 : 0.68) + tl / 2;
    var tam = grupo(em(boxm(lg, tl, ex ? 0.72 : 0.62, 0x5b8fc4), lx, ly, ex ? -0.36 : -0.31), em(boxm(lg, tl, 0.004, CORTE, { metal: 0.1, rough: 0.8 }), lx, ly, 0.002));
    for (i = 0; i < (ex ? 5 : 2); i++) tam.add(em(cyl(0.05, 0.08, FERRO, {}, 6), lx - lg / 2 + 0.1 + i * (lg - 0.2) / (ex ? 4 : 1), ly + tl / 2 + 0.03, ex ? -0.63 : -0.53));
    P.push(part('Tampa da caixa de ligação', 'Abra somente com o motor desenergizado, bloqueado e com ausência de tensão confirmada (NR-10).', tam, V(0.4, 2.5, -0.2)));
    if (!o.semVent) {
      P.push(part('Ventilador externo', 'Preso ao eixo, sopra ar sobre as aletas. As pás retas servem para os dois sentidos de giro.', ventilador(-2.3, 1.2, 0.36, ESC), V(-2.0, 0, 0.7)));
      P.push(part('Tampa defletora', 'Protege contra contato e direciona o ar. Não obstrua a grade de entrada.', defletora(-1.62, -2.85, ex ? 1.75 : 1.64), V(-2.6, 0, -0.5)));
    }
  }
  function giros(nomes, v) { return nomes.map(function (n) { return { obj: n, axis: 'x', speed: v }; }); }

  function gaiola() {
    var P = []; base(P, {});
    return { parts: P, vista: [0.55, 0.25], rot: giros(['Rotor em gaiola de esquilo', 'Eixo com chaveta', 'Ventilador externo'], 5),
      titulo: 'Motor trifásico de gaiola de esquilo',
      resumo: 'A corrente nas três fases cria um campo que gira no estator. Ele induz corrente nas barras do rotor e produz torque. Não tem escovas. O rotor gira um pouco mais devagar que o campo; essa diferença é o escorregamento.' };
  }

  /* ---------------- MOTOFREIO ---------------- */
  function motofreio() {
    var P = [], i, G = 0.07; base(P, { semVent: true, retif: true, xf: -3.75 });
    P.push(part('Flange de frenagem', 'Superfície fixa e usinada contra a qual o disco é prensado. Riscos ou óleo reduzem o torque do freio.', meio([[0.47, -1.99], [1.05, -1.99], [1.05, -2.09], [0.3, -2.09], [0.3, -2.0], [0.47, -2.0]], FERRO), V(-1.7, 0, -0.5)));
    var cubo = grupo(cheio(anel(0.19, 0.31, -2.32, -2.1), ACO, POL)); for (i = 0; i < 12; i++) { var a = i * PI / 6, d = boxm(0.22, 0.06, 0.08, ACO, POL); d.position.set(-2.21, 0.335 * Math.cos(a), 0.335 * Math.sin(a)); d.rotation.x = a; cubo.add(d); }
    P.push(part('Cubo estriado', 'Preso ao eixo. O disco desliza sobre as estrias e gira junto com ele.', cubo, V(-1.9, 0, 1.6)));
    P.push(part('Disco de freio', 'Tem lona de atrito dos dois lados. Meça a espessura e troque no limite do fabricante. Não pode ter óleo nem graxa.', grupo(cheio(anel(0.37, 0.95, -2.23, -2.19), ACO, POL), cheio(anel(0.55, 0.97, -2.19, -2.1), 0x5a4636, { metal: 0, rough: 0.95 }), cheio(anel(0.55, 0.97, -2.32, -2.23), 0x5a4636, { metal: 0, rough: 0.95 })), V(-2.3, 0, 1.1)));
    var arm = part('Armadura móvel', 'Placa de aço. As molas a empurram contra o disco; a bobina energizada a puxa de volta e libera o freio.', grupo(meio(anel(0.32, 1.0, -2.42, -2.32), 0x94a3b8, POL)), V(-2.6, 0, 0)); P.push(arm);
    P.push(part('Corpo do eletroímã', 'Aloja a bobina e as molas. A folga até a armadura é o entreferro: ajuste conforme o manual.', meio([[0.32, -2.42 - G], [0.55, -2.42 - G], [0.55, -2.75], [0.82, -2.75], [0.82, -2.42 - G], [1.0, -2.42 - G], [1.0, -2.95], [0.32, -2.95]], 0x5b6b80), V(-3.0, 0, -0.5)));
    P.push(part('Bobina do freio', 'Recebe corrente contínua do retificador. Sem energia, o freio fecha sozinho (segurança positiva).', meio(anel(0.56, 0.81, -2.74, -2.42 - G - 0.01), COBRE), V(-3.3, 0, 0.9)));
    var mol = new THREE.Group(), molas = [];
    for (i = 0; i < 5; i++) { var t = (i + 0.5) * PI / 5, ps = [], L = 0.36; for (var k = 0; k <= 60; k++) { var b = k / 60 * 5 * 2 * PI; ps.push(V(-L * k / 60, 0.05 * Math.cos(b), 0.05 * Math.sin(b))); } var m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps), 120, 0.014, 6), mat(0x3b82f6)); m.scale.x = -1; m.position.copy(pt(-2.78, 0.44, t)); mol.add(m); molas.push(m); }
    P.push(part('Molas de frenagem', 'Fazem a força de frenagem. Trabalham dentro do corpo do eletroímã. São trocadas em conjunto, nunca uma só.', mol, V(-3.6, 0, 1.6)));
    P.push(part('Anel guarda-pó', 'Borracha que protege o freio contra poeira e umidade.', meio(anel(1.06, 1.12, -2.92, -2.02), 0x111827, { metal: 0, rough: 0.9 }), V(-2.4, 0, -1.4)));
    P.push(part('Alavanca de destravamento manual', 'Solta o freio sem energia. Antes de usar, apoie ou bloqueie a carga: ela pode descer.', grupo(em(cyl(0.05, 1.05, VERM), -2.6, 1.6, -0.1), em(new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), mat(0x111827)), -2.6, 2.15, -0.1)), V(-2.6, 1.0, 0)));
    P.push(part('Ventilador externo', 'Preso ao eixo, resfria motor e freio.', ventilador(-3.4, 1.2, 0.36, ESC), V(-4.0, 0, 0.5)));
    P.push(part('Tampa defletora', 'Mais longa que a do motor comum, porque cobre também o freio. A alavanca passa por um rasgo.', defletora(-1.62, -3.95, 1.64), V(-4.6, 0, -0.6)));
    var gir = ['Rotor em gaiola de esquilo', 'Eixo com chaveta', 'Ventilador externo', 'Disco de freio', 'Cubo estriado'].map(function (n) { return P.filter(function (p) { return p.userData.name === n; })[0]; });
    /* ciclo: travado, bobina puxa a armadura, acelera, gira, desliga e freia */
    function ang(t) { var c = 9, n = Math.floor(t / c), u = t - n * c, W = 6, tot = W * (0.75 + 3.5 + 0.25); return n * tot + (u < 1.5 ? 0 : u < 3 ? W * Math.pow(u - 1.5, 2) / 3 : u < 6.5 ? W * (0.75 + u - 3) : u < 7 ? W * (4.25 + (u - 6.5) - Math.pow(u - 6.5, 2)) : tot); }
    return { parts: P, vista: [-0.5, 0.22],
      anim: function (t) { var u = t % 9, f = u < 1.2 ? 0 : u < 1.4 ? (u - 1.2) / 0.2 : u < 6.4 ? 1 : u < 6.5 ? (6.5 - u) / 0.1 : 0; arm.children[0].position.x = -G * f; molas.forEach(function (m) { m.scale.x = -(1 - G * f / 0.36); }); gir.forEach(function (p) { p.children[0].rotation.x = ang(t); }); },
      titulo: 'Motofreio (freio a disco por molas)',
      resumo: 'Sem energia, as molas prensam o disco e o eixo fica travado. Ao ligar, a bobina puxa a armadura, o disco fica livre e o motor gira. Se faltar energia, o freio fecha sozinho. Na animação, o entreferro foi ampliado para ficar visível.' };
  }

  /* ---------------- Ex d ---------------- */
  function exd() {
    var P = [], AM = 0xfacc15; base(P, { exd: true });
    P.push(part('Junta antichama do eixo', 'Luva longa com folga mínima em volta do eixo. O gás quente perde calor nesse caminho e sai sem inflamar a atmosfera externa.', grupo(meio(anel(0.2, 0.44, 1.87, 2.3), 0xd9a441), meio(anel(0.2, 0.44, -2.05, -1.87), 0xd9a441)), V(2.0, 0, 0.5)));
    P.push(part('Juntas antichama das tampas', 'As faixas amarelas mostram o encaixe longo entre tampa e carcaça. Não pinte, não lixe e não use vedante comum. Medidas só conforme o certificado.', grupo(meio(anel(1.172, 1.184, 1.25, 1.55), AM), meio(anel(1.172, 1.184, -1.55, -1.25), AM), meio(anel(1.184, 1.41, 1.546, 1.556), AM), meio(anel(1.184, 1.41, -1.556, -1.546), AM)), V(0, -1.6, 0.8)));
    P.push(part('Placa de marcação Ex', 'Informa grupo de gás, classe de temperatura e certificado. Sem placa legível, o motor não deve ir para área classificada.', em(boxm(0.02, 0.34, 0.5, 0xe5e7eb, { metal: 0.2 }), -0.485, 1.85, -0.36), V(-0.8, 1.4, 0.5)));
    return { parts: P, vista: [0.55, 0.25], rot: giros(['Rotor em gaiola de esquilo', 'Eixo com chaveta', 'Ventilador externo'], 5),
      titulo: 'Motor à prova de explosão (Ex d)',
      resumo: 'O gás pode entrar no motor. Se houver ignição, a carcaça resiste à explosão e as juntas resfriam os gases antes de saírem. Por isso a segurança depende das juntas, dos parafusos e da entrada de cabo. Reparo só em oficina habilitada para equipamento Ex.' };
  }

  /* ---------------- MÉDIA TENSÃO ---------------- */
  function mt() {
    var P = [], i, j, cx = K.caixa, cX = K.cilX;
    function quadro(X, Y, Z) {
      var s = Math.min(cx(X, Y, Z, 0, -0.1, 2.0, 1.55, 1.5, 0.08), cx(X, Y, Z, 0, -1.68, 2.25, 0.1, 1.7, 0.04));
      var v = Math.min(cx(X, Y, Z, 0, -0.05, 1.88, 1.4, 1.38, 0.06), cX(X, Y, Z, -3, 3, 0.42), cx(X, Y, Z, 0, 1.4, 0.75, 0.4, 1.2, 0.03), cx(X, Y, Z, -1.5, 1.4, 0.28, 0.4, 1.2, 0.03), cx(X, Y, Z, 1.5, 1.4, 0.28, 0.4, 1.2, 0.03));
      return Math.max(s, -v);
    }
    P.push(part('Carcaça', 'Estrutura de chapas soldadas. O ar interno circula fechado, sem contato com o ambiente.', K.fundido('mt', [-2.4, 2.4, -1.9, 1.6, 1.8], quadro, AZUL), V(0, 0, -1.2)));
    P.push(part('Estator', 'Pacote de chapas magnéticas preso à carcaça, com ranhuras abertas para bobinas pré-formadas.', pacote(0.82, 1.24, -1.05, 1.05, 15), V(0, -0.9, -0.5)));
    P.push(part('Bobinas pré-formadas', 'Barras de cobre isoladas com mica, moldadas antes da montagem. Suportam a média tensão. São acompanhadas por ensaios de isolamento e descargas parciais.', bobinas(0.82, 1.24, -1.05, 1.05, 15, 5, 0.055, 0.5), V(0, -0.2, 0.9)));
    P.push(part('Rotor', 'Gaiola com barras de cobre ou alumínio. Barra trincada aparece no espectro de corrente e de vibração.', rotor(0.79, -1.05, 1.05, 30, 0, 0xc98a4b), V(0, -0.2, 2.2)));
    P.push(part('Eixo', 'De grande diâmetro. Apoia em mancais de deslizamento.', eixo(-3.75, 3.6, 0.32, 0.26, 1.8), V(0, -1.3, 2.2)));
    P.push(part('Ventiladores internos', 'Giram com o eixo e fazem o ar interno subir até o trocador de calor.', grupo(ventilador(1.68, 0.72, 0.2, ESC), ventilador(-1.68, 0.72, 0.2, ESC)), V(0, 0.7, 2.0)));
    function mancal(x) {
      return grupo(em(meio([[0.33, -0.3], [0.4, -0.3], [0.4, -0.36], [0.27, -0.36], [0.27, -0.42], [0.62, -0.42], [0.62, 0.42], [0.27, 0.42], [0.27, 0.36], [0.4, 0.36], [0.4, 0.3], [0.33, 0.3]], 0x5b8fc4), x, 0, 0), em(caixaCorte(-0.42, 0.42, -1.05, -0.45, 0.6, 0.07, 0x5b8fc4, true), x, 0, 0), em(boxm(0.7, 0.28, 0.5, 0xd9a441, { opacity: 0.55, metal: 0.1 }), x, -0.83, -0.27), em(boxm(0.5, 0.75, 0.9, 0x5b8fc4), x, -1.4, -0.5));
    }
    P.push(part('Caixas dos mancais', 'Bipartidas, para abrir sem retirar o motor. Guardam o óleo. Confira nível, cor e temperatura do óleo.', grupo(mancal(2.55), mancal(-2.55)), V(0, -0.2, -1.6)));
    P.push(part('Casquilhos (metal patente)', 'O eixo gira apoiado em um filme de óleo, sem tocar o metal. Sem filme, o casquilho funde.', grupo(em(meio(anel(0.262, 0.33, -0.3, 0.3), 0xe5e7eb, POL), 2.55, 0, 0), em(meio(anel(0.262, 0.33, -0.3, 0.3), 0xe5e7eb, POL), -2.55, 0, 0)), V(0, -1.6, 1.2)));
    var an = new THREE.Group(); [2.55, -2.55].forEach(function (x) { var t = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.03, 10, 60), mat(0xd9a441, POL)); t.rotation.y = PI / 2; an.add(em(t, x, -0.22, 0)); });
    P.push(part('Anéis pescadores', 'Apoiados sobre o eixo, giram e levam óleo do reservatório até o casquilho.', an, V(0, -2.1, 1.6)));
    var pt100 = new THREE.Group(); [2.55, -2.55].forEach(function (x) { pt100.add(em(cyl(0.03, 0.75, ACO, POL, 12), x + 0.2, 0.7, -0.12)); pt100.add(em(cyl(0.1, 0.2, VERM), x + 0.2, 1.15, -0.12)); });
    P.push(part('Sensores PT100', 'Medem a temperatura dos mancais. Há outros dentro do enrolamento. Os valores de alarme e desligamento vêm do fabricante.', pt100, V(0, 1.0, 1.4)));
    function troc(X, Y, Z) { var v = Math.min(cx(X, Y, Z, 0, 2.12, 1.86, 0.5, 1.2, 0.04), cx(X, Y, Z, 0, 1.5, 0.75, 0.4, 1.2, 0.03), cx(X, Y, Z, -1.5, 1.5, 0.28, 0.4, 1.2, 0.03), cx(X, Y, Z, 1.5, 1.5, 0.28, 0.4, 1.2, 0.03)); return Math.max(cx(X, Y, Z, 0, 2.1, 2.0, 0.66, 1.34, 0.06), -v); }
    P.push(part('Trocador de calor (ar-ar)', 'Fica no topo. O ar interno passa por fora dos tubos e devolve o calor para o ar externo.', K.fundido('mttroc', [-2.2, 2.2, 1.35, 2.95, 1.5], troc, 0x5b8fc4), V(0, 1.2, -0.8)));
    var tb = new THREE.Group(); for (i = 0; i < 4; i++) for (j = 0; j < 5; j++) tb.add(em(alongX(cyl(0.065, 4.0, ALU, POL, 16)), 0, 1.78 + i * 0.23, -0.12 - j * 0.23 + (i % 2) * 0.05));
    P.push(part('Tubos do trocador', 'O ar externo passa por dentro. Tubo sujo reduz a troca e eleva a temperatura do enrolamento.', tb, V(0, 1.6, 0.9)));
    P.push(part('Ventilador externo', 'Empurra ar ambiente por dentro dos tubos do trocador.', ventilador(-3.42, 0.95, 0.3, ESC), V(-1.6, 0, 1.0)));
    function duto(X, Y, Z) { var s = Math.min(cx(X, Y, Z, -3.45, 0.75, 0.42, 2.0, 1.34, 0.05), cx(X, Y, Z, -2.8, 2.12, 0.79, 0.63, 1.34, 0.05)), v = Math.min(cx(X, Y, Z, -3.45, 0.75, 0.33, 1.9, 1.24, 0.03), cx(X, Y, Z, -2.7, 2.12, 0.95, 0.54, 1.24, 0.03), cX(X, Y, Z, -4.5, -3.5, 0.62), cX(X, Y, Z, -3.5, -2.9, 0.34)); return Math.max(s, -v); }
    P.push(part('Duto de ar externo', 'Leva o ar do ventilador até os tubos. A entrada deve ficar livre.', K.fundido('mtduto', [-4.05, -1.85, -1.45, 2.95, 1.5], duto, 0x35507a), V(-2.2, 0.3, -0.6)));
    var cxmt = grupo(em(caixaCorte(-0.6, 0.6, -0.6, 0.6, 0.8, 0.07, 0x5b8fc4), 0, 0, 0)), iso = new THREE.Group();
    for (i = 0; i < 3; i++) { var q = torno([[0, -0.3], [0.09, -0.3], [0.09, -0.24], [0.15, -0.2], [0.09, -0.16], [0.09, -0.1], [0.15, -0.06], [0.09, -0.02], [0.09, 0.04], [0.15, 0.08], [0.09, 0.12], [0.07, 0.2], [0, 0.2]], 0x8b4a2b, { metal: 0, rough: 0.35 }); iso.add(em(q, (i - 1) * 0.34, -0.15, -0.35)); iso.add(em(cyl(0.03, 0.3, 0xd9a441, POL, 12), (i - 1) * 0.34, 0.15, -0.35)); }
    var pc = part('Caixa de ligação de média tensão', 'Isoladores separam as três fases. Só pessoal autorizado trabalha aqui, com desenergização, teste de ausência de tensão e aterramento temporário (NR-10).', grupo(cxmt, iso), V(0.9, 0.2, 1.4)); pc.position.set(2.75, 1.75, -0.45); P.push(pc);
    P.push(part('Suporte da caixa', 'Fixa a caixa de ligação à carcaça.', em(boxm(0.3, 0.3, 0.6, AZUL), 2.1, 1.5, -0.9), V(0.6, 0.2, -0.6)));
    return { parts: P, vista: [0.45, 0.22], rot: giros(['Rotor', 'Eixo', 'Ventiladores internos', 'Ventilador externo'], 3.5),
      titulo: 'Motor de média tensão (trocador ar-ar)',
      resumo: 'O princípio é o mesmo do motor de gaiola, em escala maior. O calor sai por um trocador no topo e o eixo gira sobre filme de óleo. Exige acompanhar temperatura, óleo, vibração e isolamento.' };
  }

  M41_3D.registrar('motor', gaiola);
  M41_3D.registrar('motofreio', motofreio);
  M41_3D.registrar('motorexd', exd);
  M41_3D.registrar('motormt', mt);
})();
