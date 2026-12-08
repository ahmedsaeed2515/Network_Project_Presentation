/* Animated lab topology. topology(mode, options) returns an SVG string.
   modes: plain | baseline | threat | attack | passive | md5                */
(function () {
  const N = {
    PC1: [110, 235], ROGUE: [110, 545], SW: [395, 390], R1: [710, 165],
    R2: [710, 615], R3: [1110, 390], SRV: [1465, 215], NET: [1465, 565], NULL0: [385, 660],
  };
  const C = { ok: '#35d6a0', bad: '#ff5364', safe: '#35c9e8', warn: '#ffbe55', dim: '#4a5f74' };
  const path = (...names) => 'M' + names.map((n) => (N[n] || n).join(' ')).join(' L');

  function link(a, b, cls) {
    return `<line class="t-link ${cls || ''}" x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}"/>`;
  }
  function text(x, y, str, cls, anchor) {
    return `<text x="${x}" y="${y}" class="${cls || 't-ip'}" text-anchor="${anchor || 'middle'}">${str}</text>`;
  }
  function router(name, ip, cls, below) {
    const p = N[name], x = p[0], y = p[1];
    const by = below !== false;
    return `<g class="t-node ${cls || ''}">
      <circle class="t-halo" cx="${x}" cy="${y}" r="62"/>
      <circle class="t-body" cx="${x}" cy="${y}" r="50"/>
      <g class="t-glyph" transform="translate(${x} ${y})">
        <path d="M-28 -9H-6M-13 -17L-4 -9L-13 -1M28 9H6M13 1L4 9L13 17M9 -28V-8M1 -19L9 -28L17 -19M-9 28V8M-17 19L-9 28L-1 19"/>
      </g>
      ${text(x, by ? y + 90 : y - 100, name, 't-name')}
      ${ip ? text(x, by ? y + 122 : y - 68, ip) : ''}
    </g>`;
  }
  function pc(name, ip) {
    const p = N[name], x = p[0], y = p[1];
    return `<g class="t-node">
      <rect class="t-body" x="${x - 52}" y="${y - 42}" width="104" height="70" rx="8"/>
      <path class="t-glyph" d="M${x - 24} ${y + 46}H${x + 24}M${x} ${y + 28}V${y + 46}"/>
      ${text(x, y - 96, name, 't-name')}${text(x, y - 62, ip)}
    </g>`;
  }
  function server() {
    const p = N.SRV, x = p[0], y = p[1];
    return `<g class="t-node">
      <rect class="t-body" x="${x - 42}" y="${y - 55}" width="84" height="110" rx="8"/>
      <path class="t-glyph" d="M${x - 24} ${y - 28}H${x + 24}M${x - 24} ${y}H${x + 24}M${x - 24} ${y + 28}H${x + 24}"/>
      ${text(x, y - 106, 'SRV', 't-name')}${text(x, y - 72, '10.3.3.10')}
    </g>`;
  }
  function cloud() {
    const p = N.NET, x = p[0], y = p[1];
    return `<g class="t-node">
      <path class="t-body" d="M${x - 58} ${y + 30}a34 34 0 0 1 4-66a48 48 0 0 1 88-10a38 38 0 0 1 24 76z"/>
      ${text(x, y + 78, 'Internet (Lo1)', 't-name')}${text(x, y + 112, '203.0.113.1')}
    </g>`;
  }
  function sw() {
    const p = N.SW, x = p[0], y = p[1];
    return `<g class="t-node">
      <rect class="t-body" x="${x - 55}" y="${y - 32}" width="110" height="64" rx="10"/>
      <path class="t-glyph" d="M${x - 30} ${y - 10}H${x + 30}M${x + 20} ${y - 20}L${x + 30} ${y - 10}L${x + 20} ${y}M${x + 30} ${y + 12}H${x - 30}M${x - 20} ${y + 2}L${x - 30} ${y + 12}L${x - 20} ${y + 22}"/>
      ${text(x + 8, y + 70, 'Switch1')}
    </g>`;
  }
  function flow(d, color) {
    return `<path class="t-flow" d="${d}" stroke="${color}"/>`;
  }
  function packets(d, color, o) {
    o = o || {};
    const dur = o.dur || 4, count = o.count || 3, vanish = !!o.vanish, r = o.r || 11, offset = o.offset || 0;
    let out = '';
    for (let i = 0; i < count; i++) {
      const begin = `-${((dur / count) * i + offset).toFixed(2)}s`;
      out += `<circle class="pk" r="${r}" fill="${color}">
        <animateMotion dur="${dur}s" begin="${begin}" repeatCount="indefinite" path="${d}"/>
        ${vanish ? `<animate attributeName="r" values="${r};${r};0" keyTimes="0;0.86;1" dur="${dur}s" begin="${begin}" repeatCount="indefinite"/>` : ''}
      </circle>`;
    }
    return out;
  }
  function badge(x, y, kind, color) {
    const glyph = {
      x: 'M-9 -9L9 9M9 -9L-9 9',
      shield: 'M0 -13L12 -8V2C12 9 6 13 0 15C-6 13 -12 9 -12 2V-8Z',
      lock: 'M-10 -1H10V13H-10ZM-6 -1V-6a6 6 0 0 1 12 0V-1',
    }[kind];
    return `<g class="t-badge" transform="translate(${x} ${y})">
      <circle r="24" fill="#08101f" stroke="${color}" stroke-width="3"/>
      <path d="${glyph}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`;
  }
  function adjacency(d, color, label, lx, ly) {
    return `<path class="t-adj" d="${d}" stroke="${color}"/>
      ${label ? `<text x="${lx}" y="${ly}" class="t-tag" fill="${color}" text-anchor="middle">${label}</text>` : ''}`;
  }

  window.topology = function topology(mode, opts) {
    mode = mode || 'plain';
    opts = opts || {};
    const hasRogue = mode !== 'baseline';
    const rogueCls = { threat: 'is-bad', attack: 'is-bad', passive: 'is-blocked', md5: 'is-blocked', plain: 'is-ghost' }[mode] || '';
    let s = `<svg class="topo topo-${mode}" viewBox="0 0 1600 780" role="img" aria-label="Lab topology, ${mode} state">
      <rect class="t-zone" x="14" y="92" width="528" height="672" rx="18"/>
      <text class="t-zone-label" x="34" y="750">LAN 10.0.0.0/24</text>
      <text class="t-zone-label" x="1586" y="750" text-anchor="end">OSPF process 1, area 0</text>
      ${link('PC1', 'SW')}${hasRogue ? link('ROGUE', 'SW', rogueCls) : ''}${link('SW', 'R1')}${link('SW', 'R2')}
      ${link('R1', 'R3')}${link('R2', 'R3')}${link('R3', 'SRV')}${link('R3', 'NET')}
      ${text(528, 250, 'f0/0 .1', 't-port', 'end')}${text(528, 555, 'f0/0 .2', 't-port', 'end')}
      ${text(930, 245, '10.0.13.0/30', 't-ip', 'start')}${text(930, 555, '10.0.23.0/30', 't-ip', 'start')}
      ${text(798, 160, 'f0/1 .1', 't-port', 'start')}${text(798, 636, 'f0/1 .1', 't-port', 'start')}
      ${text(1040, 322, 'f0/0 .2', 't-port', 'end')}${text(1040, 478, 'f0/1 .2', 't-port', 'end')}
      ${text(1180, 300, 'f1/0 .1', 't-port', 'end')}${text(1300, 345, '10.3.3.0/24', 't-ip', 'start')}`;

    const toSrv = path('PC1', 'SW', 'R1', 'R3', 'SRV');
    const toNet = path('PC1', 'SW', 'R1', 'R3', 'NET');
    function good() {
      return flow(toSrv, C.ok) + flow(path('R3', 'NET'), C.ok)
        + packets(toSrv, C.ok, { dur: 4.2, count: 3 }) + packets(toNet, C.ok, { dur: 4.6, count: 2, r: 8, offset: 1.1 });
    }

    if (mode === 'baseline') s += good();
    if (mode === 'threat') {
      s += packets(path('ROGUE', 'SW', 'R1'), C.bad, { dur: 3, count: 2 })
        + packets(path('ROGUE', 'SW', 'R2'), C.bad, { dur: 3, count: 2, offset: 0.7 });
    }
    if (mode === 'attack') {
      const viaR1 = path('PC1', 'SW', 'R1', 'SW', 'ROGUE', 'NULL0');
      const direct = path('PC1', 'SW', 'ROGUE', 'NULL0');
      s += adjacency('M150 505 C 230 250, 480 120, 655 140', C.bad, 'FULL', 300, 190)
        + adjacency('M160 575 C 300 560, 460 720, 660 640', C.bad, 'FULL', 520, 710)
        + `<g class="t-hole"><ellipse cx="385" cy="660" rx="62" ry="26"/><ellipse cx="385" cy="660" rx="34" ry="13"/></g>
           ${text(385, 722, 'Null0', 't-null')}`
        + flow(viaR1, C.bad)
        + packets(viaR1, C.bad, { dur: 5, count: 3, vanish: true })
        + packets(direct, '#ffb0b8', { dur: 3.4, count: 2, vanish: true, r: 8 });
    }
    if (mode === 'passive') {
      s += good()
        + adjacency('M665 215 C 590 330, 590 450, 665 565', C.dim, '', 0, 0) + badge(609, 390, 'x', C.bad)
        + packets(path('ROGUE', 'SW', [532, 289]), C.bad, { dur: 2.6, count: 2, vanish: true })
        + badge(570, 262, 'shield', C.safe) + badge(570, 518, 'shield', C.safe)
        + text(300, 535, 'no Hellos back', 't-tag t-tag-bad', 'middle');
    }
    if (mode === 'md5') {
      s += good()
        + adjacency('M665 215 C 590 330, 590 450, 665 565', C.safe, 'MD5 FULL', 690, 400)
        + packets(path('ROGUE', 'SW', [488, 331]), C.bad, { dur: 2.4, count: 2, vanish: true })
        + badge(488, 331, 'x', C.bad)
        + badge(570, 262, 'lock', C.safe) + badge(570, 518, 'lock', C.safe)
        + text(255, 530, 'no key', 't-tag t-tag-bad', 'middle');
    }

    s += pc('PC1', '10.0.0.10') + sw()
      + router('R1', opts.ids === false ? '' : '10.0.0.1', /passive|md5/.test(mode) ? 'is-safe' : '', false)
      + router('R2', '10.0.0.2', /passive|md5/.test(mode) ? 'is-safe' : '', true)
      + router('R3', '', '', true) + server() + cloud()
      + (hasRogue ? router('ROGUE', '10.0.0.66', rogueCls, true) : '');
    return s + '</svg>';
  };
})();
