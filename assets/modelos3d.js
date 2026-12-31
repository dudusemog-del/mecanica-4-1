/* Mecânica 4.1 — Modelos 3D didáticos (Three.js r128)
   Modelos esquemáticos ORIGINAIS, gerados por código. Não reproduzem imagens de editoras
   nem proporções de nenhum fabricante. Servem para entender função e nome das peças. */
(function () {
  'use strict';

  var TXT = {
    aviso: 'Modelo esquemático original, sem escala nem dimensões de fabricante. Consulte o manual do equipamento para medidas e tolerâncias.'
  };

  /* cartão do catálogo -> modelo 3D equivalente (só onde o modelo corresponde ao equipamento) */
  var CATALOGO = {
    'bombas/centrifuga-radial': 'bomba', 'bombas/multiestagio': 'multiestagio', 'bombas/engrenagens': 'engrenagens', 'bombas/parafusos': 'fusos',
    'motores/motor-gaiola': 'motor', 'valvulas/gaveta': 'valvula'
  };

  var state = { renderer: null, scene: null, camera: null, root: null, parts: [], key: null,
    explode: 0, spin: false, auto: true, sel: null, yaw: 0.6, pitch: 0.35, dist: 9,
    dragging: false, lx: 0, ly: 0, moved: 0, raf: 0, ready: false, spinners: [] };

  function mat(color, opts) {
    opts = opts || {};
    return new THREE.MeshStandardMaterial({
      color: color, metalness: opts.metal != null ? opts.metal : 0.45, roughness: opts.rough != null ? opts.rough : 0.45,
      transparent: opts.opacity != null && opts.opacity < 1, opacity: opts.opacity != null ? opts.opacity : 1,
      side: opts.double ? THREE.DoubleSide : THREE.FrontSide
    });
  }
  function cyl(r, h, color, opts, seg) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg || 40), mat(color, opts));
    return m;
  }
  function boxm(w, h, d, color, opts) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, opts)); }
  function alongX(m) { m.rotation.z = Math.PI / 2; return m; }
  function alongZ(m) { m.rotation.x = Math.PI / 2; return m; }

  /* uma peça = grupo + nome + explicação + direção de explosão */
  function part(name, desc, obj, dir) {
    var g = new THREE.Group();
    g.add(obj);
    g.userData = { name: name, desc: desc, dir: dir || new THREE.Vector3(0, 1, 0), base: new THREE.Vector3() };
    return g;
  }

  function gear(n, r, thick, color) {
    var g = new THREE.Group();
    var core = alongZ(cyl(r * 0.88, thick, color));
    g.add(core);
    var th = r * 0.24, tw = (2 * Math.PI * r * 0.88) / n * 0.5, rr = r * 0.88 + th / 2 - 0.01;
    for (var i = 0; i < n; i++) {
      var a = i * 2 * Math.PI / n;
      var t = boxm(th, tw, thick, color);
      t.position.set(rr * Math.cos(a), rr * Math.sin(a), 0);
      t.rotation.z = a;
      g.add(t);
    }
    return g;
  }

  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };

  /* ---------------- MOTOR ELÉTRICO ---------------- */
  function buildMotor() {
    var P = [];
    var carc = new THREE.Group();
    var shell = alongX(cyl(0.95, 2.6, 0x3b5f8a, { opacity: 0.45, double: true }, 56));
    carc.add(shell);
    for (var i = 0; i < 16; i++) {
      var a = i * 2 * Math.PI / 16;
      var fin = boxm(2.6, 0.12, 0.05, 0x3b5f8a);
      fin.position.set(0, 1.0 * Math.sin(a), 1.0 * Math.cos(a)); fin.rotation.x = -a + Math.PI / 2;
      carc.add(fin);
    }
    P.push(part('Carcaça com aletas', 'Protege e sustenta o conjunto. As aletas aumentam a área de troca de calor; o ar da ventoinha passa sobre elas para resfriar o motor (resfriamento externo).', carc, V(0, 0.2, 0)));

    var st = new THREE.Group();
    var ring = alongX(cyl(0.8, 1.9, 0xb87333, { double: true }, 48)); st.add(ring);
    P.push(part('Estator (enrolamentos)', 'Parte fixa com bobinas de cobre. A corrente trifásica nelas cria o campo magnético girante. Isolamento ruim ou aquecimento excessivo queimam o enrolamento (medir com megôhmetro).', st, V(0, 0.9, 0.9)));

    var rot = alongX(cyl(0.55, 1.9, 0x7a869a, { metal: 0.7 }));
    P.push(part('Rotor (gaiola)', 'Parte móvel. O campo girante induz corrente nas barras do rotor, que gera torque; o rotor gira um pouco abaixo da velocidade do campo (escorregamento).', rot, V(0, -0.9, -0.8)));

    var shaft = alongX(cyl(0.16, 4.2, 0xcfd6df, { metal: 0.85, rough: 0.2 }, 24)); shaft.position.x = 0.35;
    P.push(part('Eixo', 'Entrega o torque à carga. Possui rasgo de chaveta na ponta. Os rolamentos apoiam o eixo nas duas extremidades.', shaft, V(0, 0, 1.3)));

    var b1 = alongX(cyl(0.34, 0.35, 0x111827)); b1.position.x = 1.45;
    var b2 = alongX(cyl(0.34, 0.35, 0x111827)); b2.position.x = -1.35;
    var bg = new THREE.Group(); bg.add(b1); bg.add(b2);
    P.push(part('Rolamentos', 'Apoiam o eixo com baixo atrito. Falha de rolamento é causa frequente de ruído, vibração e aquecimento; relubrifique pela quantidade e graxa do fabricante.', bg, V(0, 0.6, -1.2)));

    var fan = new THREE.Group();
    var hubf = alongX(cyl(0.22, 0.25, 0x1f2937)); fan.add(hubf);
    for (var j = 0; j < 8; j++) {
      var ang = j * Math.PI / 4;
      var bl = boxm(0.12, 0.55, 0.06, 0x1f2937);
      bl.position.set(0, 0.42 * Math.cos(ang), 0.42 * Math.sin(ang)); bl.rotation.x = ang;
      fan.add(bl);
    }
    fan.position.x = -1.95;
    P.push(part('Ventoinha', 'Gera o fluxo de ar que resfria a carcaça. Presa ao eixo, gira junto com ele; ventoinha quebrada ou obstruída leva a superaquecimento.', fan, V(-1.2, 0.3, 0)));

    var hood = alongX(cyl(0.9, 0.7, 0x2b3a50, { opacity: 0.6, double: true }));
    hood.position.x = -2.25;
    P.push(part('Tampa defletora', 'Cobre a ventoinha, protege contra contato e direciona o ar para as aletas. Mantenha as entradas de ar limpas.', hood, V(-1.5, 0.2, 0)));

    var cx = boxm(0.9, 0.5, 0.8, 0x64748b); cx.position.set(0.1, 1.2, 0);
    P.push(part('Caixa de ligação', 'Onde os cabos de alimentação são conectados aos terminais. A ligação estrela ou triângulo é feita aqui, conforme a tensão da placa e a rede.', cx, V(0, 1.4, 0)));

    var feet = new THREE.Group();
    var f1 = boxm(2.2, 0.18, 1.8, 0x3b4a5e); f1.position.set(0, -1.05, 0); feet.add(f1);
    P.push(part('Pés de fixação', 'Fixam o motor à base. Calço mole (pé manco) deforma a carcaça e prejudica o alinhamento.', feet, V(0, -1, 0)));
    return { parts: P, rot: [{ obj: 'Rotor (gaiola)', axis: 'x', speed: 5 }, { obj: 'Eixo', axis: 'x', speed: 5 }, { obj: 'Ventoinha', axis: 'x', speed: 5 }],
      titulo: 'Motor de indução trifásico',
      resumo: 'A corrente nas três fases do estator cria um campo magnético que gira. Esse campo induz corrente no rotor e produz torque. A placa de identificação informa tensão, corrente, potência, rotação e ligação (estrela ou triângulo).' };
  }

  /* ---------------- VÁLVULA GAVETA ---------------- */
  function buildValvula() {
    var P = [];
    var corpo = new THREE.Group();
    var tube = alongX(cyl(0.75, 2.6, 0x4b5563, { opacity: 0.5, double: true }, 48)); corpo.add(tube);
    var bulge = cyl(1.0, 1.0, 0x4b5563, { opacity: 0.5, double: true }, 48); corpo.add(bulge);
    P.push(part('Corpo', 'Peça principal que contém o fluido e as sedes. O material (aço carbono, inox etc.) e a classe de pressão devem ser compatíveis com o fluido, a pressão e a temperatura.', corpo, V(0, -0.6, 0)));

    var fl = new THREE.Group();
    var f1 = alongX(cyl(1.15, 0.22, 0x64748b)); f1.position.x = -1.45;
    var f2 = alongX(cyl(1.15, 0.22, 0x64748b)); f2.position.x = 1.45;
    fl.add(f1); fl.add(f2);
    for (var i = 0; i < 6; i++) {
      var a = i * Math.PI / 3;
      var bolt = alongX(cyl(0.07, 0.3, 0x9aa5b4, {}, 10));
      bolt.position.set(-1.45, 0.92 * Math.cos(a), 0.92 * Math.sin(a)); fl.add(bolt);
      var bolt2 = bolt.clone(); bolt2.position.x = 1.45; fl.add(bolt2);
    }
    P.push(part('Flanges', 'Ligam a válvula à tubulação por parafusos e junta. Classe do flange (ex.: 150, 300) e face devem coincidir com as da linha (ASME B16.5).', fl, V(0, 0, 1.0)));

    var gate = boxm(0.18, 1.3, 1.25, 0xd9a441);
    gate.position.y = 0.3;
    P.push(part('Gaveta (cunha)', 'Elemento que desce e veda contra as sedes. Serve para bloqueio total: totalmente aberta ou totalmente fechada. Não use parcialmente aberta para regular vazão, pois vibra e erode.', gate, V(0, 0.3, 0.9)));

    var bonnet = cyl(0.55, 0.9, 0x374151, {}, 40); bonnet.position.y = 1.25;
    P.push(part('Castelo (bonnet)', 'Tampa superior aparafusada ao corpo. Abriga a haste e a gaxeta e permite acesso ao interior para manutenção.', bonnet, V(0, 0.9, 0)));

    var pack = cyl(0.32, 0.45, 0x22863a, {}, 30); pack.position.y = 1.95;
    P.push(part('Caixa de gaxeta', 'Contém a gaxeta que veda a haste contra vazamento para o ambiente. O aperto do preme-gaxeta deve ser uniforme; aperto excessivo trava a haste.', pack, V(0, 1.1, 0.7)));

    var stem = cyl(0.1, 3.0, 0xcfd6df, { metal: 0.85, rough: 0.2 }, 18); stem.position.y = 2.1;
    P.push(part('Haste', 'Liga o volante à gaveta e a movimenta para cima e para baixo (haste ascendente) por rosca. Mantenha a haste limpa e lubrificada.', stem, V(0, 1.2, -0.9)));

    var wheel = new THREE.Group();
    var rim = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.07, 14, 48), mat(0xc0392b)); rim.rotation.x = Math.PI / 2; wheel.add(rim);
    for (var s = 0; s < 4; s++) { var sp = boxm(1.6, 0.06, 0.06, 0xc0392b); sp.rotation.y = s * Math.PI / 4; wheel.add(sp); }
    var hubw = cyl(0.14, 0.2, 0xc0392b); wheel.add(hubw);
    wheel.position.y = 3.6;
    P.push(part('Volante', 'Aciona a haste manualmente. O sentido horário fecha (padrão). Em válvulas grandes usa-se atuador elétrico ou pneumático.', wheel, V(0, 1.8, 0)));
    return { parts: P, rot: [{ obj: 'Volante', axis: 'y', speed: 1.5 }],
      titulo: 'Válvula gaveta',
      resumo: 'Ao girar o volante, a haste sobe ou desce e move a gaveta, abrindo ou fechando totalmente a passagem. Tem baixa perda de carga quando aberta e é indicada para bloqueio. Para regular vazão, use válvula globo.' };
  }

  /* ---------------- REDUTOR (1 estágio, engrenagens cilíndricas) ---------------- */
  function buildRedutor() {
    var P = [];
    var N1 = 12, N2 = 36, r1 = 0.5, r2 = 1.5, th = 0.45;
    var casing = boxm(4.6, 3.6, 1.5, 0x374151, { opacity: 0.25, double: true });
    P.push(part('Carcaça', 'Contém as engrenagens e o óleo lubrificante, mantém os eixos nos centros corretos e dissipa calor. O nível e a viscosidade (ISO VG) corretos são essenciais.', casing, V(0, -0.8, 0)));

    var pin = gear(N1, r1, th, 0xd9a441); pin.position.set(-1.0, 0, 0);
    P.push(part('Pinhão (engrenagem motora)', 'Engrenagem menor, ligada ao motor. Tem N1 dentes. A relação de transmissão é i = N2 ÷ N1 (dentes da movida ÷ dentes da motora).', pin, V(-1.0, 0.6, 0.9)));

    var big = gear(N2, r2, th, 0x2f6fa8); big.position.set(1.0, 0, 0); big.rotation.z = Math.PI / N2;
    P.push(part('Engrenagem movida (coroa)', 'Engrenagem maior, ligada à saída. Tem N2 dentes. Na saída, a rotação diminui na proporção de i e o torque aumenta na mesma proporção (idealmente, descontando as perdas).', big, V(1.0, 0.6, 0.9)));

    var s1 = alongZ(cyl(0.14, 2.6, 0xcfd6df, { metal: 0.85 }, 20)); s1.position.set(-1.0, 0, 0);
    P.push(part('Eixo de entrada (rápido)', 'Recebe o torque do motor em alta rotação e baixo torque.', s1, V(-1.0, -0.6, 1.0)));
    var s2 = alongZ(cyl(0.22, 3.0, 0xcfd6df, { metal: 0.85 }, 24)); s2.position.set(1.0, 0, 0);
    P.push(part('Eixo de saída (lento)', 'Entrega o torque aumentado à máquina acionada em rotação reduzida. Dimensionado para maior torque.', s2, V(1.0, -0.6, 1.0)));

    var bg = new THREE.Group();
    [[-1.0, 0.6], [-1.0, -0.6], [1.0, 0.6], [1.0, -0.6]].forEach(function (p) {
      var b = alongZ(cyl(p[0] < 0 ? 0.3 : 0.38, 0.25, 0x111827)); b.position.set(p[0], 0, p[1]); bg.add(b);
    });
    P.push(part('Rolamentos', 'Quatro rolamentos apoiam os dois eixos. Ruído cíclico ou limalha no óleo indicam desgaste de rolamentos ou dentes.', bg, V(0, 0, 1.4)));
    return { parts: P, rot: [{ obj: 'Pinhão (engrenagem motora)', axis: 'z', speed: 3 }, { obj: 'Engrenagem movida (coroa)', axis: 'z', speed: -1 }, { obj: 'Eixo de entrada (rápido)', axis: 'z', speed: 3 }, { obj: 'Eixo de saída (lento)', axis: 'z', speed: -1 }],
      titulo: 'Redutor de engrenagens (1 estágio)',
      resumo: 'O pinhão (poucos dentes) aciona a coroa (muitos dentes). A coroa gira mais devagar e entrega mais torque. A relação é i = N2 ÷ N1. Neste modelo ilustrativo o pinhão tem 12 dentes e a coroa 36, apenas para mostrar o conceito.' };
  }

  /* os modelos de bombas ficam em modelos3d-bombas.js */
  var BUILDERS = { motor: buildMotor, valvula: buildValvula, redutor: buildRedutor };

  function $(id) { return document.getElementById(id); }

  function clearRoot() {
    if (!state.root) return;
    state.root.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) { if (Array.isArray(o.material)) o.material.forEach(function (m) { m.dispose(); }); else o.material.dispose(); }
    });
    state.scene.remove(state.root);
    state.root = null; state.parts = []; state.sel = null;
  }

  function load(key) {
    if (!BUILDERS[key]) return;
    clearRoot();
    state.key = key;
    var def = BUILDERS[key]();
    state.def = def;
    var root = new THREE.Group();
    def.parts.forEach(function (p) {
      p.userData.base.copy(p.position);
      root.add(p);
    });
    state.root = root; state.parts = def.parts;
    state.scene.add(root);
    // enquadrar
    root.position.set(0, 0, 0);
    state.explode = 1; posicionar(1); state.quadroAberto = quadro(root);
    state.explode = 0; posicionar(0); state.quadroFechado = quadro(root);
    state.zoomed = false;
    var vw = def.vista || { motor: [0.7, 0.3], valvula: [0.5, 0.2], redutor: [0.25, 0.15] }[key] || [0.6, 0.3];
    state.yaw = vw[0]; state.pitch = vw[1];
    state.explode = 0; var sl = $('m3d_explode'); if (sl) sl.value = 0;
    renderLista(); renderResumo(); applyExplode(); select(null);
    document.querySelectorAll('.m3d-tab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-k') === key); });
  }

  function renderResumo() {
    var el = $('m3d_resumo'); if (!el) return;
    el.innerHTML = '<h4 style="margin:0 0 6px 0;color:#e2e8f0;font-size:15px;">' + state.def.titulo + '</h4>' +
      '<p style="margin:0 0 6px 0;color:#cbd5e1;font-size:13px;line-height:1.55;">' + state.def.resumo + '</p>' +
      '<p style="margin:0;color:#64748b;font-size:11.5px;">' + TXT.aviso + '</p>';
  }

  function renderLista() {
    var el = $('m3d_lista'); if (!el) return;
    el.innerHTML = '';
    state.parts.forEach(function (p, i) {
      var d = document.createElement('button');
      d.type = 'button'; d.className = 'm3d-item'; d.setAttribute('data-i', i);
      d.innerHTML = '<span class="m3d-n">' + (i + 1) + '</span><span>' + p.userData.name + '</span>';
      d.onclick = function () { select(p); };
      el.appendChild(d);
    });
  }

  function select(p) {
    state.sel = p;
    state.parts.forEach(function (q) {
      q.traverse(function (o) {
        if (o.material && o.material.emissive) o.material.emissive.setHex(q === p ? 0x1e6fb0 : 0x000000);
      });
    });
    var items = document.querySelectorAll('.m3d-item');
    items.forEach(function (b) { b.classList.toggle('on', p && state.parts[+b.getAttribute('data-i')] === p); });
    var box = $('m3d_detalhe'); if (!box) return;
    box.innerHTML = p ? '<b style="color:#38bdf8;">' + p.userData.name + '</b><br><span style="color:#cbd5e1;">' + p.userData.desc + '</span>'
      : '<span style="color:#64748b;">Toque numa peça do desenho ou da lista para ver nome e função.</span>';
  }

  /* centro e distância da câmera para a peça inteira caber na tela */
  function quadro(root) {
    root.updateMatrixWorld(true);
    var box = new THREE.Box3().setFromObject(root);
    var s = box.getSize(new THREE.Vector3());
    return { c: box.getCenter(new THREE.Vector3()), d: Math.max(Math.max(s.x, s.y, s.z) * 1.9, s.y * 1.6 + Math.hypot(s.x, s.z) * 0.6) };
  }

  function applyExplode() {
    var e = state.explode, f = state.quadroFechado, a = state.quadroAberto;
    posicionar(e);
    if (!state.root || !f || !a) return;
    state.root.position.copy(f.c).lerp(a.c, e).negate();
    state.baseDist = f.d + (a.d - f.d) * e;
    ajustarDistancia();
  }

  function ajustarDistancia() {
    if (!state.zoomed && state.baseDist && state.camera) state.dist = state.baseDist * (state.camera.aspect < 1.2 ? Math.min(2.4, 1.2 / state.camera.aspect) : 1);
  }

  function posicionar(e) {
    var k = e * 1.6;
    state.parts.forEach(function (p) {
      var d = p.userData.dir;
      p.position.set(p.userData.base.x + d.x * k, p.userData.base.y + d.y * k, p.userData.base.z + d.z * k);
    });
  }

  function size() {
    var holder = $('m3d_canvas_box'); if (!holder || !state.renderer) return;
    var w = holder.clientWidth || 600, h = holder.clientHeight || 420;
    state.renderer.setSize(w, h, false);
    state.renderer.domElement.style.width = '100%'; state.renderer.domElement.style.height = '100%';
    state.camera.aspect = w / h; state.camera.updateProjectionMatrix();
    ajustarDistancia();
  }

  function updateCamera() {
    var cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    state.camera.position.set(state.dist * cp * Math.sin(state.yaw), state.dist * sp, state.dist * cp * Math.cos(state.yaw));
    state.camera.lookAt(0, 0, 0);
  }

  var clock = null;
  function loop() {
    var panel = $('painel-modelos3d');
    if (!panel || !panel.classList.contains('active')) { state.raf = 0; return; }
    state.raf = requestAnimationFrame(loop);
    var dt = clock.getDelta();
    if (state.auto && !state.dragging) state.yaw += dt * 0.25;
    if (state.spin && state.def && state.def.rot) {
      state.def.rot.forEach(function (r) {
        state.parts.forEach(function (p) {
          if (p.userData.name === r.obj) p.children[0].rotation[r.axis] += dt * r.speed;
        });
      });
    }
    updateCamera();
    state.renderer.render(state.scene, state.camera);
  }

  function pick(ev) {
    var rect = state.renderer.domElement.getBoundingClientRect();
    var m = new THREE.Vector2(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    var rc = new THREE.Raycaster(); rc.setFromCamera(m, state.camera);
    var hits = rc.intersectObjects(state.parts, true);
    if (!hits.length) { select(null); return; }
    var o = hits[0].object;
    while (o && state.parts.indexOf(o) < 0) o = o.parent;
    select(o || null);
  }

  function init() {
    if (state.ready) return true;
    if (typeof THREE === 'undefined') { var e = $('m3d_erro'); if (e) e.style.display = 'block'; return false; }
    var holder = $('m3d_canvas_box'); if (!holder) return false;
    try {
      state.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch (err) { var e2 = $('m3d_erro'); if (e2) e2.style.display = 'block'; return false; }
    state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    state.renderer.setClearColor(0x0b1626, 1);
    holder.appendChild(state.renderer.domElement);
    state.scene = new THREE.Scene();
    state.camera = new THREE.PerspectiveCamera(38, 1.4, 0.1, 100);
    luzes(state.scene);
    var grid = new THREE.GridHelper(14, 14, 0x1f3350, 0x14233a); grid.position.y = -2.6; state.scene.add(grid);
    clock = new THREE.Clock();

    var cv = state.renderer.domElement;
    cv.style.touchAction = 'none'; cv.style.cursor = 'grab';
    cv.addEventListener('pointerdown', function (e) { state.dragging = true; state.moved = 0; state.lx = e.clientX; state.ly = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
    cv.addEventListener('pointermove', function (e) {
      if (!state.dragging) return;
      var dx = e.clientX - state.lx, dy = e.clientY - state.ly; state.lx = e.clientX; state.ly = e.clientY; state.moved += Math.abs(dx) + Math.abs(dy);
      state.yaw -= dx * 0.008; state.pitch = Math.max(-1.2, Math.min(1.3, state.pitch + dy * 0.008));
    });
    cv.addEventListener('pointerup', function (e) { state.dragging = false; if (state.moved < 5) pick(e); });
    cv.addEventListener('pointercancel', function () { state.dragging = false; });
    cv.addEventListener('wheel', function (e) { e.preventDefault(); state.zoomed = true; state.dist = Math.max(3, Math.min(60, state.dist * (e.deltaY > 0 ? 1.08 : 0.92))); }, { passive: false });
    window.addEventListener('resize', size);
    state.ready = true; return true;
  }

  function luzes(cena) {
    cena.add(new THREE.AmbientLight(0xffffff, 0.65));
    var d1 = new THREE.DirectionalLight(0xffffff, 0.8); d1.position.set(5, 8, 6); cena.add(d1);
    var d2 = new THREE.DirectionalLight(0x88aaff, 0.35); d2.position.set(-6, -3, -5); cena.add(d2);
  }

  /* Miniaturas: troca o desenho plano do cartão por uma imagem do próprio modelo 3D. Se falhar, o desenho antigo fica. */
  function miniaturas(painel) {
    if (!painel || painel.__m3d || typeof THREE === 'undefined') return;
    var alvos = [];
    painel.querySelectorAll('.equip-tech-card').forEach(function (card) {
      var m = /abrirModalEquipamento\('([\w-]+)',\s*'([\w-]+)'/.exec(card.getAttribute('onclick') || '');
      var k = m && CATALOGO[m[1] + '/' + m[2]], cx = card.querySelector('.equip-tech-img-box');
      if (k && BUILDERS[k] && cx) alvos.push([k, cx, card]);
    });
    if (!alvos.length) return;
    painel.__m3d = true;
    var rd;
    try { rd = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true }); } catch (e) { return; }
    rd.setSize(560, 360, false); rd.setClearColor(0x0b1626, 1);
    alvos.forEach(function (a) {
      try {
        var cena = new THREE.Scene(), def = BUILDERS[a[0]](), g = new THREE.Group(), vw = def.vista || [0.6, 0.3];
        luzes(cena); def.parts.forEach(function (p) { g.add(p); }); cena.add(g);
        var esf = new THREE.Box3().setFromObject(g).getBoundingSphere(new THREE.Sphere());
        var cam = new THREE.PerspectiveCamera(30, 560 / 360, 0.1, 100), d = esf.radius / Math.sin(Math.PI / 12) * 0.86, cp = Math.cos(vw[1]);
        cam.position.set(d * cp * Math.sin(vw[0]), d * Math.sin(vw[1]), d * cp * Math.cos(vw[0])).add(esf.center); cam.lookAt(esf.center);
        rd.render(cena, cam);
        var img = document.createElement('img');
        img.src = rd.domElement.toDataURL('image/jpeg', 0.9); img.alt = 'Modelo 3D: ' + def.titulo;
        img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
        var svg = a[1].querySelector('svg'); if (svg) svg.replaceWith(img); else a[1].appendChild(img);
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'button m3d-abrir'; b.textContent = 'Abrir em 3D';
        b.style.cssText = 'width:100%;margin:8px 0 0 0;padding:9px 8px;font-size:12px;';
        b.addEventListener('click', function (ev) { ev.stopPropagation(); window.M41_3D.mostrar(a[0]); });
        a[2].appendChild(b);
        g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      } catch (e) { console.warn('Miniatura 3D ' + a[0] + ':', e); }
    });
    rd.dispose(); if (rd.forceContextLoss) rd.forceContextLoss();
  }

  window.M41_3D = {
    kit: { mat: mat, cyl: cyl, boxm: boxm, alongX: alongX, part: part, V: V },
    registrar: function (k, fn) { BUILDERS[k] = fn; },
    miniaturas: miniaturas,
    mostrar: function (k) { state.key = state.key || k; abrirModulo('modelos3d'); setTimeout(function () { window.M41_3D.carregar(k); }, 120); },
    abrir: function () {
      if (!init()) return;
      if (!state.root) load(state.key || 'bomba');
      setTimeout(function () { size(); if (!state.raf) { clock.getDelta(); loop(); } }, 30);
    },
    carregar: function (k) { if (init()) { load(k); size(); if (!state.raf) { clock.getDelta(); loop(); } } },
    explodir: function (v) { state.explode = parseFloat(v) || 0; applyExplode(); },
    girar: function (on) { state.spin = !!on; },
    auto: function (on) { state.auto = !!on; },
    _state: state
  };
})();
