/* Mecânica 4.1: plano gratuito e premium.
   Quem é premium é decidido no servidor (mec_meu_plano). O texto premium não está neste site:
   vem do banco (mec_conteudo_premium) só para quem tem o plano. */
(function () {
  var CFG = {
    preco: null, // ex.: 'R$ 19,90 por mês'. Enquanto for null, a tela diz "preço em definição".
    equipGratis: ['bombas/centrifuga-radial', 'motores/motor-gaiola', 'redutores/redutor-helicoidal', 'valvulas/gaveta'],
    m3dGratis: ['bomba', 'motor', 'redutor', 'valvula'],
    abasChavesGratis: ['porcas_chaves', 'tabelas_fotos'],
    modulosTela: ['intervencoes', 'equipamentos', 'supervisor', 'empresa'],
    modulosSelo: ['torque', 'vibracao', 'alinhamento', 'hidraulica', 'intervencoes', 'supervisor', 'empresa']
  };
  var plano = { premium: false, premium_ate: null, pedido: false, limite_relatorios: 3, relatorios_mes: 0 };
  var falhaConteudo = false;
  var $ = function (id) { return document.getElementById(id); };
  var data = function (d) { return d ? new Date(d).toLocaleDateString('pt-BR') : ''; };

  var css = document.createElement('style');
  css.textContent =
    '.m41-trava{border:1px solid #b45309;border-left:4px solid #f59e0b;background:#1a1408;border-radius:12px;padding:18px;margin-bottom:18px;color:#e2e8f0;font-size:14px;line-height:1.55}' +
    '.m41-trava b{color:#fcd34d}.m41-trava .button{background:#b45309;border-color:#f59e0b;margin-top:12px;min-height:44px}' +
    '.m41-selo{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:6px;background:#b45309;color:#fff;font-size:11px;font-weight:800;vertical-align:middle}' +
    '.m41-exemplo{border:1px solid #475569;background:#111c2e;border-radius:10px;padding:12px 14px;margin-bottom:16px;color:#cbd5e1;font-size:13px;line-height:1.5}' +
    '#m41Planos{position:fixed;inset:0;z-index:100000;background:rgba(2,8,18,.86);display:none;overflow-y:auto;padding:16px}' +
    '#m41Planos .cx{max-width:760px;margin:24px auto;background:#0d1a2c;border:1px solid #29415f;border-radius:14px;padding:20px;color:#e2e8f0}' +
    '#m41Planos .gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;margin:16px 0}' +
    '#m41Planos .pl{border:1px solid #29415f;border-radius:12px;padding:16px}#m41Planos .pl.pr{border-color:#f59e0b}' +
    '#m41Planos ul{margin:10px 0 0 18px;padding:0;font-size:14px;line-height:1.6}#m41Planos h3{margin:0;font-size:18px}#m41Planos p{margin:6px 0;font-size:14px;line-height:1.5}' +
    '#m41Planos .button{min-height:44px}';
  document.head.appendChild(css);

  function trava(texto) {
    return '<div class="m41-trava"><b>Conteúdo Premium</b><br>' + texto + '<br><button type="button" class="button" onclick="M41_PLANO.abrir()">Ver os planos</button></div>';
  }

  function montarTravas() {
    document.querySelectorAll('[data-premium]').forEach(function (el) {
      var t = el.getAttribute('data-titulo') || 'Este conteúdo';
      el.innerHTML = plano.premium
        ? '<div class="m41-trava"><b>Conteúdo não carregado</b><br>Seu plano é Premium, mas este conteúdo não chegou. Saia e entre de novo com internet.</div>'
        : trava(t + ' faz parte do plano Premium.');
    });
  }

  function selos() {
    document.querySelectorAll('#vistaGrid .card').forEach(function (c) {
      var m = /abrirModulo\('([\w-]+)'/.exec(c.getAttribute('onclick') || (c.querySelector('[onclick*="abrirModulo"]') || c).getAttribute('onclick') || '');
      var h = c.querySelector('h3'), s = c.querySelector('.m41-selo');
      if (s) s.remove();
      if (!plano.premium && m && h && CFG.modulosSelo.indexOf(m[1]) >= 0) h.insertAdjacentHTML('beforeend', '<span class="m41-selo">Premium</span>');
    });
    document.querySelectorAll('.m3d-tab').forEach(function (b) {
      var s = b.querySelector('.m41-selo'); if (s) s.remove();
      if (!plano.premium && CFG.m3dGratis.indexOf(b.getAttribute('data-k')) < 0) b.insertAdjacentHTML('beforeend', '<span class="m41-selo">Premium</span>');
    });
    var bt = $('m41BtnPlano');
    if (bt) bt.textContent = plano.premium ? 'Plano Premium' : 'Plano Gratuito';
  }

  function avisosExemplo() {
    ['intervencoes', 'supervisor', 'empresa'].forEach(function (id) {
      var p = $('painel-' + id), h = p && p.querySelector('.panel-header');
      if (h && !p.querySelector('.m41-exemplo')) h.insertAdjacentHTML('afterend',
        '<div class="m41-exemplo"><b>Dados de exemplo:</b> esta tela traz equipamentos, pessoas ou valores fictícios para demonstração. Não use em decisão de manutenção.</div>');
    });
  }

  async function carregar() {
    plano = { premium: false, premium_ate: null, pedido: false, limite_relatorios: 3, relatorios_mes: 0 };
    falhaConteudo = false;
    try {
      var r = await db.rpc('mec_meu_plano');
      if (!r.error && r.data) plano = r.data;
      if (plano.premium) {
        var c = await db.from('mec_conteudo_premium').select('chave,conteudo');
        if (c.error || !c.data || !c.data.length) falhaConteudo = true;
        else c.data.forEach(function (l) {
          if (l.chave === 'equipamentos') {
            var eq = JSON.parse(l.conteudo);
            Object.keys(eq).forEach(function (k) { Object.assign(DADOS_EQUIPAMENTOS[k], eq[k]); });
            return;
          }
          var alvo = document.querySelector('[data-premium="' + l.chave + '"]');
          if (alvo) alvo.outerHTML = l.conteudo;
        });
      }
    } catch (e) { falhaConteudo = plano.premium; console.warn('Plano:', e); }
    montarTravas(); selos();
  }

  function abrir(aviso) {
    var m = $('m41Planos');
    if (!m) { m = document.createElement('div'); m.id = 'm41Planos'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Planos'); document.body.appendChild(m); }
    var acao = plano.premium
      ? '<p><b>Seu plano é Premium</b>' + (plano.premium_ate ? ' até ' + data(plano.premium_ate) : '') + '.</p>'
      : (plano.pedido ? '<p><b>Pedido recebido.</b> O acesso é liberado pelo criador do app.</p>'
        : '<button type="button" class="button" style="background:#b45309;border-color:#f59e0b" onclick="M41_PLANO.pedir()">Quero o Premium</button>');
    m.innerHTML = '<div class="cx"><h2 style="margin:0">Planos do Mecânica 4.0</h2>' +
      (aviso ? '<p style="color:#fcd34d">' + aviso + '</p>' : '') +
      '<div class="gr"><div class="pl"><h3>Gratuito</h3><p>Para consulta do dia a dia.</p><ul>' +
      '<li>Avisos de segurança e bloqueio (LOTO)</li><li>Fundamentos de bombas, motores, redutores, válvulas, lubrificação e metrologia</li>' +
      '<li>Calculadoras básicas: MTBF, NPSH, corrente, redução, graxa e tolerância</li><li>Chaves e porcas por rosca</li>' +
      '<li>4 modelos 3D</li><li>' + plano.limite_relatorios + ' relatórios por mês</li></ul></div>' +
      '<div class="pl pr"><h3>Premium</h3><p><b>' + (CFG.preco || 'Preço em definição') + '</b></p><ul>' +
      '<li>Tudo do gratuito</li><li>Torque, vibração, alinhamento e hidráulica completos</li><li>Estojos e flanges: calculadoras e tabelas</li>' +
      '<li>Ficha completa de todos os equipamentos: falhas, peças e procedimentos</li><li>Compressores e trocadores de calor</li>' +
      '<li>Todos os modelos 3D</li><li>Relatórios sem limite</li></ul>' + acao + '</div></div>' +
      '<div id="m41PlanoMsg" role="status" style="min-height:20px;color:#fca5a5;font-size:14px"></div>' +
      '<button type="button" class="button secondary" onclick="M41_PLANO.fechar()">Fechar</button></div>';
    m.style.display = 'block';
  }

  async function pedir() {
    try {
      var r = await db.rpc('mec_pedir_premium');
      if (r.error) throw r.error;
      plano.pedido = true; abrir();
    } catch (e) { var x = $('m41PlanoMsg'); if (x) x.textContent = 'O pedido não foi enviado. Confira a internet e tente de novo.'; }
  }

  function embrulhar(nome, fn) { var o = window[nome]; if (typeof o === 'function') window[nome] = fn(o); else console.warn('Plano: função ausente', nome); }

  embrulhar('carregarPapelUsuario', function (o) { return async function () { var r = await o.apply(this, arguments); await carregar(); return r; }; });

  embrulhar('abrirModulo', function (o) { return function (id) {
    if (!plano.premium && CFG.modulosTela.indexOf(id) >= 0) return abrir('Este módulo faz parte do plano Premium.');
    return o.apply(this, arguments);
  }; });

  embrulhar('abrirModalEquipamento', function (o) { return function (cat, id) {
    if (!plano.premium && CFG.equipGratis.indexOf(cat + '/' + id) < 0) return abrir('A ficha completa deste equipamento faz parte do plano Premium.');
    return o.apply(this, arguments);
  }; });

  embrulhar('alternarAbaPainelChaves', function (o) { return function (aba) {
    if (!plano.premium && CFG.abasChavesGratis.indexOf(aba) < 0) {
      // Entrada automática no módulo: abre na aba gratuita, sem interromper
      if (aba === '3d' && !(window.event && window.event.type === 'click')) return o.call(this, 'porcas_chaves');
      return abrir('Esta aba faz parte do plano Premium.');
    }
    return o.apply(this, arguments);
  }; });

  ['carregar', 'mostrar'].forEach(function (k) {
    var o = window.M41_3D && window.M41_3D[k]; if (!o) return;
    window.M41_3D[k] = function (m) {
      if (!plano.premium && CFG.m3dGratis.indexOf(m) < 0) return abrir('Este modelo 3D faz parte do plano Premium.');
      return o.apply(this, arguments);
    };
  });

  var salvando = false;
  embrulhar('salvarIntervencao', function (o) { return async function () {
    if (salvando) return;
    salvando = true;
    try {
      if (!plano.premium) {
        var usados = plano.relatorios_mes || 0;
        try { var r = await db.rpc('mec_meu_plano'); if (!r.error && r.data) { usados = r.data.relatorios_mes; plano.premium = r.data.premium; } } catch (e) {}
        try {
          var ini = new Date(); ini.setDate(1); ini.setHours(0, 0, 0, 0);
          var locais = await idbListarRelatoriosUsuario(getUsuarioAtualEmail());
          usados = Math.max(usados, locais.filter(function (x) { return new Date(x.criado_em) >= ini; }).length);
        } catch (e) {}
        if (!plano.premium && usados >= plano.limite_relatorios) {
          var el = $('rel_resultado');
          if (el) { el.className = 'resultado erro'; el.innerText = 'Relatório não salvo: o plano gratuito permite ' + plano.limite_relatorios + ' por mês. O que você digitou continua na tela.'; }
          return abrir('Você já usou os ' + plano.limite_relatorios + ' relatórios deste mês. O que você digitou continua na tela.');
        }
      }
      return await o.apply(this, arguments);
    } finally { salvando = false; }
  }; });

  /* Painel do Criador */
  var planosAdm = {};
  embrulhar('carregarDashboardAdmin', function (o) { return async function () {
    try { var r = await db.rpc('mec_admin_planos'); planosAdm = {}; (r.data || []).forEach(function (p) { planosAdm[p.id] = p; }); } catch (e) {}
    return o.apply(this, arguments);
  }; });
  embrulhar('renderizarPainelAdmin', function (o) { return function () {
    o.apply(this, arguments);
    var box = $('adm_conteudo_dinamico'); if (!box) return;
    var q = ($('busca_usuarios_admin') && $('busca_usuarios_admin').value || '').toLowerCase().trim();
    var lista = (window.__admCadastros || []).filter(function (u) { return !q || (u.email || '').toLowerCase().includes(q) || (u.nome || '').toLowerCase().includes(q); });
    var linhas = lista.map(function (u) {
      var p = planosAdm[u.id] || {}, ativo = p.premium_ate && new Date(p.premium_ate) > new Date();
      var st = ativo ? 'Premium até ' + data(p.premium_ate) : (p.pedido_em ? '<b style="color:#fcd34d">Pediu Premium em ' + data(p.pedido_em) + '</b>' : 'Gratuito');
      var b = function (d, t) { return '<button type="button" class="button secondary" style="margin:2px;min-height:40px" data-u="' + escHtml(u.id) + '" data-d="' + d + '">' + t + '</button>'; };
      return '<tr><td>' + escHtml(u.nome || '') + '<br>' + escHtml(u.email || '') + '</td><td>' + st + '</td><td>' + b(30, '+30 dias') + b(365, '+365 dias') + (ativo ? b(0, 'Encerrar') : '') + '</td></tr>';
    }).join('');
    box.insertAdjacentHTML('beforeend', '<h4 style="margin:22px 0 8px">Planos</h4><p style="font-size:13px;color:#aebbd0">Libere os dias depois de confirmar o pagamento.</p>' +
      '<div style="overflow-x:auto"><table class="adm-tabela" id="m41TabPlanos"><thead><tr><th>Conta</th><th>Plano</th><th>Liberar</th></tr></thead><tbody>' + linhas + '</tbody></table></div>' +
      '<h4 style="margin:22px 0 8px">Conteúdo Premium</h4><p style="font-size:13px;color:#aebbd0">' + (falhaConteudo ? 'O conteúdo ainda não foi enviado ao banco. ' : '') + 'Escolha o arquivo conteudo-premium.json para enviar ou atualizar.</p>' +
      '<input type="file" id="m41Arq" accept=".json,application/json"><div id="m41AdmMsg" role="status" style="margin-top:10px;font-size:14px"></div>');
    var msg = function (t) { var m = $('m41AdmMsg'); if (m) m.textContent = t; };
    $('m41TabPlanos').addEventListener('click', async function (ev) {
      var b = ev.target.closest('button[data-u]'); if (!b) return;
      var d = +b.dataset.d;
      if (d === 0 && b.textContent !== 'Confirmar fim') { b.textContent = 'Confirmar fim'; return; }
      b.disabled = true;
      var r = await db.rpc('mec_admin_definir_premium', { p_user: b.dataset.u, p_dias: d });
      if (r.error) { b.disabled = false; return msg('Não foi possível mudar o plano: ' + r.error.message); }
      await window.carregarDashboardAdmin();
    });
    $('m41Arq').addEventListener('change', async function () {
      var f = this.files[0]; if (!f) return;
      try {
        var j = JSON.parse(await f.text());
        if (!j || !j.equipamentos) throw new Error('este não é o conteudo-premium.json');
        msg('Enviando...');
        var r = await db.rpc('mec_admin_publicar_conteudo', { p: j });
        if (r.error) throw r.error;
        msg('Conteúdo enviado: ' + r.data + ' partes. Saia e entre de novo para ver.');
      } catch (e) { msg('Conteúdo não enviado: ' + (e.message || e)); }
    });
  }; });

  var sair = document.querySelector('#barraUsuario button[onclick="fazerLogout()"]');
  if (sair) sair.insertAdjacentHTML('beforebegin', '<button type="button" id="m41BtnPlano" class="button secondary" style="margin-top:0;font-size:12px;padding:6px 14px" onclick="M41_PLANO.abrir()">Plano Gratuito</button>');
  montarTravas(); selos(); avisosExemplo();
  window.M41_PLANO = { abrir: function () { abrir(); }, fechar: function () { $('m41Planos').style.display = 'none'; }, pedir: pedir };
})();
