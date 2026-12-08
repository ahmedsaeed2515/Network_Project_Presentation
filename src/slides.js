/* Slide content. Every command, address and output here comes from
   notes/evidence-map.md. Edit META for names and course.                    */
(function () {
  const META = {
    course: 'Network Project',
    members: [
      'احمد سعيد',
      'عاصم عصام',
      'رمضان عبد الناصر',
      'عمر شريف',
      'كمال حجاج',
      'عمرو',
    ],
    date: 'December 2026',
  };

  const PARTS = [
    { key: 0, name: 'Introduction' },
    { key: 1, name: 'Part 1, Baseline' },
    { key: 2, name: 'Part 2, Attack' },
    { key: 3, name: 'Part 3, Protection A' },
    { key: 4, name: 'Part 4, Protection B' },
    { key: 5, name: 'Wireshark analysis' },
    { key: 6, name: 'Wrap-up' },
  ];

  const FULL = [1920, 1040];
  const SIZES = {
    'p3-01-rogue-shutdown': [1182, 216], 'p3-02-r2-passive': [1039, 243],
    'p3-03-pc1-restored': [742, 297], 'p3-04-rogue-noshut': [790, 168],
    'p4-01-r2-md5': [1048, 406], 'p4-02-r1-md5': [902, 222], 'p4-03-rogue-noshut': [858, 169],
    'p4-04-r1-verify': [686, 362], 'p4-05-r2-verify': [607, 364], 'p4-06-pc1-verify': [654, 302],
  };

  const src = (name) => (window.ASSETS && window.ASSETS[name]) || `../assets/${name}.png`;
  const b = (n) => (n ? ` data-b="${n}"` : '');
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function shot(name, cap, opts) {
    opts = opts || {};
    const size = SIZES[name] || FULL, w = size[0], h = size[1];
    const c = opts.crop || [0, 0, w, h];
    const tone = opts.tone || 'bad';
    const hl = opts.hl || [];
    const boxes = hl.map((r) => `<rect class="hl-box ${tone}" x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="3"/>`).join('');
    const ar = (c[2] / c[3]).toFixed(4);
    return `<figure class="shot"${b(opts.build)}>
      <button type="button" class="shot-view" style="aspect-ratio:${ar}" data-shot="${name}" data-w="${w}" data-h="${h}" data-crop="${c.join(',')}" data-cap="${esc(cap)}" aria-label="Zoom: ${esc(cap)}">
        <svg viewBox="${c.join(' ')}" preserveAspectRatio="xMinYMid meet">
          <image href="${src(name)}" width="${w}" height="${h}"/>${boxes}
        </svg>
      </button>
      <figcaption>${cap}</figcaption>
    </figure>`;
  }

  function term(device, rows, opts) {
    opts = opts || {};
    const delay = {};
    const body = rows.map((r) => {
      const type = r[0];
      const o = (type === 'c' ? r[3] : r[2]) || {};
      const hl = o.hl ? ` hl hl-${o.hl}` : '';
      if (type === 'c') {
        const key = o.b || opts.build || 0;
        const d = delay[key] || 200;
        const n = Math.max(r[2].length, 1);
        delay[key] = d + n * 14 + 120;
        return `<div class="row${hl}"${b(o.b)}><span class="prompt">${esc(r[1])}</span><span class="cmd" style="--n:${n};--d:${d}ms;--t:${n * 14}ms">${esc(r[2])}</span></div>`;
      }
      return `<div class="row out${hl}"${b(o.b)}>${esc(r[1]) || '&nbsp;'}</div>`;
    }).join('');
    return `<div class="term ${opts.tone || ''} ${opts.cls || ''}"${b(opts.build)}><div class="term-bar"><i></i><i></i><i></i><span>${device}</span></div><div class="term-body">${body}</div></div>`;
  }

  function steps(items, cls) {
    return `<ol class="steps ${cls || ''}">${items.map((s) => `<li${b(s.b)}><strong>${s.t}</strong>${s.d ? `<span>${s.d}</span>` : ''}</li>`).join('')}</ol>`;
  }

  function opener(goal, mode, extra) {
    return `<div class="opener">
      <div class="opener-text"><p class="goal">${goal}</p>${extra}</div>
      <div class="opener-topo">${topology(mode)}</div>
    </div>`;
  }

  const slides = [];
  function add(part, stage, title, html, notes) {
    slides.push({ part: part, stage: stage, title: title, html: html, notes: notes });
  }

  window.__SLIDE_HELPERS__ = { META, PARTS, shot, term, steps, opener, add, slides, esc, b };
})();

/* ------------------------------ Introduction ------------------------------ */
(function () {
  const { META, add, topology: _ } = window.__SLIDE_HELPERS__;
  add(0, null, '', `
    <div class="title-slide">
      <div class="title-topo">${topology('attack')}</div>
      <div class="title-text">
        <p class="title-eyebrow">Network Security Lab / Incident Walkthrough</p>
        <h1>OSPF Route Injection Attack by a Rogue Router &amp; Its Mitigation</h1>
        <p class="title-sub">A hands-on lab in GNS3: build it, break it, protect it.</p>
        <dl class="meta">
          <div><dt>Course</dt><dd>${META.course}</dd></div>
          <div><dt>Date</dt><dd>${META.date}</dd></div>
        </dl>
      </div>
    </div>`,
    `Hello everyone. Our project is about OSPF security. OSPF is the protocol routers use to share routes. We show how one extra router can steal traffic, and then two ways to stop it. Everything you will see was done in our own GNS3 lab.`);

  add(0, null, 'Team & Project Overview', `
    <div class="team-slide">
      <div class="title-hero">
        <div class="task-card">
          <div class="task-head">
            <span class="task-tag">Project Idea &amp; Task</span>
            <span class="task-env">GNS3 &middot; Cisco IOS 12.4 &middot; Wireshark</span>
          </div>
          <p class="task-desc">Simulate how a single rogue router plugged into a user LAN can hijack OSPF routing and blackhole traffic &mdash; then engineer, test, and verify two defenses.</p>
          <div class="task-pillars">
            <div class="pillar p-ok"><b>01 &middot; Build</b><span>Healthy OSPF Area 0 baseline</span></div>
            <div class="pillar p-bad"><b>02 &middot; Break</b><span>Rogue /32 &amp; Null0 hijack</span></div>
            <div class="pillar p-safe"><b>03 &middot; Defend</b><span>Passive port vs. MD5 auth</span></div>
          </div>
        </div>
        <aside class="team-card">
          <div class="team-meta">
            <div><dt>Course</dt><dd>${META.course}</dd></div>
            <div><dt>Date</dt><dd>${META.date}</dd></div>
          </div>
          <div class="team-roster">
            <h3>Project Team <span>${META.members.length} Members</span></h3>
            <ul class="member-grid" dir="rtl">
              ${META.members.map((m, i) => `<li><i>0${i + 1}</i><span>${m}</span></li>`).join('')}
            </ul>
          </div>
        </aside>
      </div>
    </div>`,
    `Before we dive in, here is our team and the core task of the project: build a healthy OSPF network, break it with a rogue router, and defend it with two mitigations.`);

  add(0, null, 'Our story in four parts', `
    <ol class="timeline">
      <li class="t1" data-b="1"><b>1</b><h3>Baseline</h3><p>Build the network and prove it works</p></li>
      <li class="t2" data-b="2"><b>2</b><h3>Attack</h3><p>A rogue router joins OSPF and hijacks routes</p></li>
      <li class="t3" data-b="3"><b>3</b><h3>Protection A</h3><p>Silence OSPF on the user LAN</p></li>
      <li class="t4" data-b="4"><b>4</b><h3>Protection B</h3><p>Require a secret key from every neighbor</p></li>
    </ol>
    <div class="rhythm" data-b="5">
      <p>Every part answers the same five questions, in the same order.</p>
      <ul><li><b>Goal</b>What do we want?</li><li><b>Steps</b>What did we type?</li><li><b>Result</b>What happened?</li><li><b>Proof</b>Where is the evidence?</li><li><b>Why</b>What is the theory?</li></ul>
    </div>`,
    `This is the road map. Four parts: first a healthy network, then the attack, then two protections. After that we look at Wireshark and compare. Watch the small bar at the top right: it shows if we are on the goal, the steps, the result, the proof, or the why.`);

  add(0, null, 'The problem: OSPF trusts any neighbor on a shared segment', `
    <div class="cols c-55">
      <ul class="bullets">
        <li data-b="1">Routers find each other with small <b>Hello</b> packets sent to 224.0.0.5.</li>
        <li data-b="2">If the Hello settings match, they become neighbors and swap routes (<b>LSAs</b>).</li>
        <li data-b="3">Without authentication, nobody asks: <b>who are you?</b></li>
        <li data-b="4">So any router plugged into the user LAN can rewrite the routing table.</li>
      </ul>
      <div class="checklist" data-b="2">
        <h3>What the rogue router has to match</h3>
        <ul>
          <li><span>Area</span><code>0</code></li>
          <li><span>Subnet mask</span><code>255.255.255.0</code></li>
          <li><span>Hello / dead timer</span><code>10 s / 40 s</code></li>
          <li data-b="3" class="warn"><span>Password</span><code>none</code></li>
        </ul>
        <p class="verdict bad" data-b="4">Result: "welcome, neighbor"</p>
      </div>
    </div>`,
    `OSPF routers say hello to each other. If area, mask and timers are the same, they become friends and share their maps. By default there is no password. So the question of our project is: if someone connects his own router to our LAN, what can he do?`);

  add(0, null, 'The lab network', `
    <div class="cols c-topo">
      <div class="topo-wrap">${topology('plain')}</div>
      <table class="addr">
        <thead><tr><th>Device</th><th>Port</th><th>Address</th></tr></thead>
        <tbody>
          <tr><td>PC1</td><td>e0</td><td>10.0.0.10/24, gw 10.0.0.1</td></tr>
          <tr class="g"><td>R1</td><td>f0/0</td><td>10.0.0.1/24</td></tr>
          <tr><td></td><td>f0/1</td><td>10.0.13.1/30</td></tr>
          <tr class="g"><td>R2</td><td>f0/0</td><td>10.0.0.2/24</td></tr>
          <tr><td></td><td>f0/1</td><td>10.0.23.1/30</td></tr>
          <tr class="g"><td>R3</td><td>f0/0</td><td>10.0.13.2/30</td></tr>
          <tr><td></td><td>f0/1</td><td>10.0.23.2/30</td></tr>
          <tr><td></td><td>f1/0</td><td>10.3.3.1/24</td></tr>
          <tr><td></td><td>Lo1</td><td>203.0.113.1/32</td></tr>
          <tr class="g"><td>SRV</td><td>e0</td><td>10.3.3.10/24, gw 10.3.3.1</td></tr>
          <tr class="g rogue"><td>ROGUE</td><td>f0/0</td><td>10.0.0.66/24</td></tr>
        </tbody>
      </table>
    </div>
    <p class="footnote">Cisco 3725 routers, IOS 12.4(15)T14. PC1 and SRV are VPCS. GNS3 project "P5-OSPF-Security".</p>`,
    `Left side is the user LAN: PC1, two routers R1 and R2, and a switch. R3 connects to the server and to a loopback that we use as a fake Internet. The grey router, ROGUE, is the attacker. It is not part of our network yet.`);
})();

/* ------------------------------ Part 1: Baseline ------------------------------ */
(function () {
  const { shot, term, opener, add } = window.__SLIDE_HELPERS__;

  add(1, 'goal', 'Part 1: a healthy network', opener(
    'Build the network with OSPF, then prove PC1 can reach the server and the Internet.',
    'baseline',
    `<ul class="bullets">
       <li data-b="1">Address every interface</li>
       <li data-b="2">Run OSPF on all three routers</li>
       <li data-b="3">Let R3 announce the default route</li>
     </ul>`),
    `Before we attack anything we need a working network, so we have something to compare with. The green dots are the normal path: PC1, R1, R3, then the server.`);

  add(1, 'steps', 'Step 1: give every interface an address', `
    <div class="grid-2x2">
      <div data-b="1"><h4><i>1</i>PC1 and its gateway</h4>${term('PC1', [
        ['c', 'PC1> ', 'ip 10.0.0.10/24 10.0.0.1', { b: 1 }],
        ['o', 'PC1 : 10.0.0.10 255.255.255.0 gateway 10.0.0.1', { b: 1 }],
        ['c', 'PC1> ', 'save', { b: 1 }],
      ])}</div>
      <div data-b="2"><h4><i>2</i>R2, both ports</h4>${term('R2', [
        ['c', 'R2(config)#', 'int f0/0', { b: 2 }],
        ['c', 'R2(config-if)#', 'ip address 10.0.0.2 255.255.255.0', { b: 2 }],
        ['c', 'R2(config-if)#', 'no sh', { b: 2 }],
        ['c', 'R2(config-if)#', 'int f0/1', { b: 2 }],
        ['c', 'R2(config-if)#', 'ip address 10.0.23.1  255.255.255.252', { b: 2 }],
        ['c', 'R2(config-if)#', 'no sh', { b: 2 }],
      ])}</div>
      <div data-b="3"><h4><i>3</i>R3: server LAN and fake Internet</h4>${term('R3', [
        ['c', 'R3(config-if)#', 'int f1/0', { b: 3 }],
        ['c', 'R3(config-if)#', 'ip address 10.3.3.1 255.255.255.0', { b: 3 }],
        ['c', 'R3(config-if)#', 'no sh', { b: 3 }],
        ['c', 'R3(config)#', 'int loopback 1', { b: 3 }],
        ['c', 'R3(config-if)#', 'ip address 203.0.113.1 255.255.255.255', { b: 3 }],
      ])}</div>
      <div data-b="4"><h4><i>4</i>Check the server</h4>${term('SRV (VPCS name PC2)', [
        ['c', 'PC2> ', 'show ip', { b: 4 }],
        ['o', 'IP/MASK     : 10.3.3.10/24', { b: 4, hl: 'ok' }],
        ['o', 'GATEWAY     : 10.3.3.1', { b: 4, hl: 'ok' }],
      ])}</div>
    </div>
    <p class="footnote">R1 was addressed the same way (10.0.0.1 and 10.0.13.1). Its commands were not captured; its routing table shows both subnets connected.</p>`,
    `Here we set the IP addresses. PC1 uses R1 as its gateway. R3 has the server network and a loopback 203.0.113.1, which plays the role of the Internet.`);

  add(1, 'steps', 'Step 2: turn on OSPF and announce a default route', `
    <div class="grid-2x2">
      <div data-b="1"><h4><i>1</i>R1 joins area 0</h4>${term('R1', [
        ['c', 'R1(config)#', 'router ospf 1', { b: 1 }],
        ['c', 'R1(config-router)#', 'network 10.0.0.0 0.0.0.255 area 0', { b: 1 }],
        ['c', 'R1(config-router)#', 'network 10.0.13.0 0.0.0.3 area 0', { b: 1 }],
      ])}</div>
      <div data-b="2"><h4><i>2</i>R2 joins area 0</h4>${term('R2', [
        ['c', 'R2(config)#', 'router ospf 1', { b: 2 }],
        ['c', 'R2(config-router)#', 'network 10.0.0.0 0.0.0.255 area 0', { b: 2 }],
        ['c', 'R2(config-router)#', 'network 10.0.23.0 0.0.0.3 area 0', { b: 2 }],
      ])}</div>
      <div data-b="3"><h4><i>3</i>R3 joins area 0</h4>${term('R3', [
        ['c', 'R3(config)#', 'router ospf 1', { b: 3 }],
        ['c', 'R3(config-router)#', 'network 10.0.13.0 0.0.0.3 area 0', { b: 3 }],
        ['c', 'R3(config-router)#', 'network 10.0.23.0 0.0.0.3 area 0', { b: 3 }],
        ['c', 'R3(config-router)#', 'network 10.3.3.0 0.0.0.255 area 0', { b: 3 }],
      ])}</div>
      <div data-b="4"><h4><i>4</i>R3 offers "the way to the Internet"</h4>${term('R3', [
        ['c', 'R3(config)#', 'ip route 0.0.0.0 0.0.0.0 loopback1', { b: 4 }],
        ['c', 'R3(config)#', 'router ospf 1', { b: 4 }],
        ['c', 'R3(config-router)#', 'default-information originate metric 100 metric-type 2', { b: 4, hl: 'ok' }],
      ])}</div>
    </div>`,
    `We start OSPF process 1 on the three routers, all in area 0. Then R3 creates a default route and shares it with everyone, with metric 100. Please remember this number, 100. The attacker will use it against us.`);

  add(1, 'result', 'Result: everyone is FULL and R1 knows the way', `
    <div class="cols c-62">
      ${term('R1', [
        ['c', 'R1#', 'show ip ospf neighbor'],
        ['o', 'Neighbor ID     Pri  State      Dead Time  Address    Interface'],
        ['o', '203.0.113.1       1  FULL/BDR   00:00:34   10.0.13.2  FastEthernet0/1', { hl: 'ok' }],
        ['o', '10.0.23.1         1  FULL/BDR   00:00:39   10.0.0.2   FastEthernet0/0', { hl: 'ok' }],
        ['o', ''],
        ['c', 'R1#', 'sh ip route', { b: 1 }],
        ['o', 'Gateway of last resort is 10.0.13.2 to network 0.0.0.0', { b: 1 }],
        ['o', 'C     10.0.13.0/30 is directly connected, FastEthernet0/1', { b: 1 }],
        ['o', 'O     10.3.3.0/24 [110/11] via 10.0.13.2, FastEthernet0/1', { b: 1, hl: 'ok' }],
        ['o', 'C     10.0.0.0/24 is directly connected, FastEthernet0/0', { b: 1 }],
        ['o', 'O     10.0.23.0/30 [110/20] via 10.0.13.2, FastEthernet0/1', { b: 2, hl: 'info' }],
        ['o', '                   [110/20] via 10.0.0.2, FastEthernet0/0', { b: 2, hl: 'info' }],
        ['o', 'O*E2  0.0.0.0/0 [110/100] via 10.0.13.2, FastEthernet0/1', { b: 3, hl: 'ok' }],
      ], { cls: 'small' })}
      <div class="facts">
        <div class="fact ok"><b data-count="2">2</b><p>neighbors in FULL state: R3 and R2</p></div>
        <div class="fact info" data-b="2"><b data-count="2">2</b><p>equal-cost paths to 10.0.23.0/30 (ECMP)</p></div>
        <div class="fact ok" data-b="3"><b data-count="100">100</b><p>metric of the default route, learned from R3</p></div>
      </div>
    </div>
    <p class="footnote">Output trimmed: route ages and the code legend are removed.</p>`,
    `FULL means the two routers have the same database. In the routing table, O means learned by OSPF. O*E2 is the default route from R3, with metric 100. Also R1 has two equal paths to the R2-R3 link, this is called ECMP.`);

  add(1, 'result', 'Result: PC1 reaches the server and the Internet', `
    <div class="cols c-62">
      ${term('PC1', [
        ['c', 'PC1> ', 'ping 10.3.3.10'],
        ['o', '84 bytes from 10.3.3.10 icmp_seq=1 ttl=62 time=64.101 ms', { hl: 'ok' }],
        ['o', '84 bytes from 10.3.3.10 icmp_seq=2 ttl=62 time=63.244 ms'],
        ['o', '84 bytes from 10.3.3.10 icmp_seq=3 ttl=62 time=63.197 ms'],
        ['c', 'PC1> ', 'ping 203.0.113.1', { b: 1 }],
        ['o', '84 bytes from 203.0.113.1 icmp_seq=1 ttl=254 time=46.552 ms', { b: 1, hl: 'ok' }],
        ['o', '84 bytes from 203.0.113.1 icmp_seq=2 ttl=254 time=47.446 ms', { b: 1 }],
        ['c', 'PC1> ', 'trace 203.0.113.1', { b: 2 }],
        ['o', ' 1   10.0.0.1     16.089 ms  16.207 ms  16.325 ms', { b: 2, hl: 'ok' }],
        ['o', ' 2   *10.0.13.2   46.505 ms (ICMP type:3, code:3,', { b: 2, hl: 'ok' }],
        ['o', '     Destination port unreachable)', { b: 2 }],
      ], { cls: 'small' })}
      <div class="facts">
        <div class="fact ok"><b data-count="62">62</b><p>TTL from SRV: 64 minus 2 router hops (R3, R1)</p></div>
        <div class="fact ok" data-b="1"><b data-count="254">254</b><p>TTL from 203.0.113.1: 255 minus 1 hop (R1)</p></div>
        <div class="fact ok" data-b="2"><b data-count="2">2</b><p>trace hops: R1, then R3. "Port unreachable" means we arrived</p></div>
      </div>
    </div>
    <p class="footnote">Each ping sent 5 packets and all 5 replied. The very first ping to SRV lost packets 1 and 2 (usually ARP warming up).</p>`,
    `Now the real test from the user side. Ping to the server works, ping to the fake Internet works. The TTL numbers show how many routers we crossed. Trace shows the path goes through R1 then R3. This is our healthy picture.`);

  add(1, 'proof', 'Proof and why: the baseline', `
    <div class="cols c-proof">
      <div class="gallery g2">
        ${shot('p1-03-r1-ospf', 'R1: neighbors FULL, default route [110/100]', { crop: [0, 395, 580, 620], tone: 'ok', hl: [[0, 1005, 480, 20]] })}
        ${shot('p1-01-pc1-baseline', 'PC1: ping and trace succeed', { crop: [0, 495, 600, 275], tone: 'ok', hl: [[2, 719, 560, 46]] })}
        ${shot('p1-05-r3-config', 'R3: default route originated, metric 100', { crop: [0, 660, 580, 360], tone: 'ok', hl: [[0, 900, 460, 18]] })}
        ${shot('p1-04-r2-config', 'R2: OSPF config, adjacencies FULL', { crop: [0, 700, 580, 340], tone: 'ok', hl: [[0, 990, 480, 36]] })}
      </div>
      <div class="why" data-b="1" data-stage="why">
        <h3>Why it works</h3>
        <ul>
          <li>Each OSPF router builds the same map, then picks the lowest cost path.</li>
          <li>Two paths with equal cost are both installed (ECMP).</li>
          <li><code>default-information originate</code> shares R3's default as an external (E2) route.</li>
          <li>An E2 route keeps its seed metric, 100, everywhere in the area.</li>
        </ul>
      </div>
    </div>`,
    `These are the real screenshots, you can click any of them to zoom. The theory: every router has the same map and chooses the cheapest path. The default route is "external type 2", so its metric stays 100 on every router.`);
})();

/* ------------------------------ Part 2: Attack ------------------------------ */
(function () {
  const { shot, term, steps, opener, add } = window.__SLIDE_HELPERS__;

  add(2, 'goal', 'Part 2: the rogue router', opener(
    'From one port on the user LAN, take over R1\'s routes and cut PC1 off.',
    'threat',
    `<ul class="bullets">
       <li data-b="1">Attacker has one port on Switch1</li>
       <li data-b="2">Brings a Cisco 3725 at <b>10.0.0.66</b></li>
       <li data-b="3">OSPF on the LAN has <b>no authentication</b></li>
       <li data-b="4">No password for R1 or R2 is needed</li>
     </ul>`),
    `This is the threat model. The attacker does not hack R1 or R2. He only needs a cable into the same LAN, and his own router. Because there is no OSPF password, the real routers will listen to him.`);

  add(2, 'steps', 'The attack, step by step', `
    <div class="cols c-attack">
      ${steps([
        { b: 1, t: 'Plug into the LAN', d: 'Address 10.0.0.66' },
        { b: 2, t: 'Make a black hole for the server', d: 'Static /32 to Null0: packets are thrown away' },
        { b: 3, t: 'Select only that route', d: 'Prefix-list and route-map' },
        { b: 4, t: 'Join OSPF', d: 'Same network, same area' },
        { b: 5, t: 'Offer a "better" default', d: 'Metric 1, while R3 offers 100' },
        { b: 6, t: 'Advertise the server /32', d: 'Redistribute the black hole into OSPF' },
      ])}
      ${term('ROGUE', [
        ['c', 'ROGUE(config)#', 'int f0/0', { b: 1 }],
        ['c', 'ROGUE(config-if)#', 'ip address 10.0.0.66 255.255.255.0', { b: 1 }],
        ['c', 'ROGUE(config-if)#', 'no sh', { b: 1 }],
        ['c', 'ROGUE(config)#', 'ip route 10.3.3.10 255.255.255.255 Null0', { b: 2, hl: 'bad' }],
        ['c', 'ROGUE(config)#', 'ip prefix-list SRV-HOST permit 10.3.3.10/32', { b: 3 }],
        ['c', 'ROGUE(config)#', 'route-map STATIC-HOST permit 10', { b: 3 }],
        ['c', 'ROGUE(config-route-map)#', 'match ip address prefix-list SRV-HOST', { b: 3 }],
        ['c', 'ROGUE(config-route-map)#', 'router ospf 1', { b: 4 }],
        ['c', 'ROGUE(config-router)#', 'network 10.0.0.0 0.0.0.255 area 0', { b: 4 }],
        ['c', 'ROGUE(config-router)#', 'default-information originate metric 1 metric-type 2', { b: 5, hl: 'bad' }],
        ['c', 'ROGUE(config-router)#', 'redistribute static subnets route-map STATIC-HOST', { b: 6, hl: 'bad' }],
      ], { tone: 'bad', cls: 'small' })}
    </div>
    <p class="footnote">ROGUE already had a default route to Null0 before these commands (<code>S* 0.0.0.0/0 is directly connected, Null0</code>), so its default could be advertised.</p>`,
    `Six steps. The key idea: the rogue creates routes that point to Null0, which is a trash can inside the router. Then it tells the others: send the traffic to me. One detail: the rogue already had a default route to Null0, and default-information originate needs that to work.`);

  add(2, 'result', 'Result 1: the real routers accept the rogue', `
    <div class="cols c-55">
      <div class="stack">
        ${term('R1', [
          ['o', '%OSPF-5-ADJCHG: Process 1, Nbr 10.0.0.66 on FastEthernet0/0'],
          ['o', 'from LOADING to FULL, Loading Done'],
          ['c', 'R1#', 'show ip ospf neighbor'],
          ['o', '203.0.113.1   1  FULL/BDR      10.0.13.2   FastEthernet0/1'],
          ['o', '10.0.0.66     1  FULL/DROTHER  10.0.0.66   FastEthernet0/0', { hl: 'bad' }],
          ['o', '10.0.23.1     1  FULL/BDR      10.0.0.2    FastEthernet0/0'],
        ], { tone: 'bad', cls: 'small' })}
        ${term('ROGUE', [
          ['c', 'ROGUE#', 'show ip ospf neighbor', { b: 1 }],
          ['o', '10.0.13.1     1  FULL/DR       10.0.0.1    FastEthernet0/0', { b: 1, hl: 'bad' }],
          ['o', '10.0.23.1     1  FULL/BDR      10.0.0.2    FastEthernet0/0', { b: 1, hl: 'bad' }],
        ], { tone: 'bad', cls: 'small' })}
      </div>
      <div class="explain" data-b="2" data-stage="why">
        <h3>Only DROTHER, and that is enough</h3>
        <p>DR election is non-preemptive: R1 was already DR and R2 already BDR before the rogue arrived, so the rogue can only become DROTHER.</p>
        <p>But a DROTHER still floods its LSAs to the DR, and the DR floods them to everyone. <b>No special role is needed to poison the routing table.</b></p>
      </div>
    </div>`,
    `Look at the neighbor table. 10.0.0.66 is FULL, which is the final good state. Its role is DROTHER, not DR, because R1 was already the DR before it arrived. But that does not matter: even a DROTHER's routes get flooded to everyone.`);

  add(2, 'result', 'Result 2: R1\'s routing table is poisoned', `
    <div class="cols c-diff">
      <div class="diff-col before">
        <h4>Before the attack</h4>
        ${term('R1', [
          ['o', '0.0.0.0/0'],
          ['o', 'distance 110, metric 100', { hl: 'ok' }],
          ['o', 'via 10.0.13.2 (R3)', { hl: 'ok' }],
          ['o', ''],
          ['o', '10.3.3.10/32'],
          ['o', 'matches 10.3.3.0/24'],
          ['o', 'distance 110, metric 11', { hl: 'ok' }],
          ['o', 'via 10.0.13.2 (R3)', { hl: 'ok' }],
        ], { tone: 'ok', cls: 'small' })}
      </div>
      <div class="diff-col after" data-b="1">
        <h4>After the attack</h4>
        ${term('R1', [
          ['o', '0.0.0.0/0'],
          ['o', 'distance 110, metric 1', { hl: 'bad' }],
          ['o', 'via 10.0.0.66 (ROGUE)', { hl: 'bad' }],
          ['o', ''],
          ['o', '10.3.3.10/32', { hl: 'bad' }],
          ['o', 'distance 110, metric 20'],
          ['o', 'via 10.0.0.66 (ROGUE)', { hl: 'bad' }],
        ], { tone: 'bad', cls: 'small' })}
      </div>
    </div>
    <p class="footnote">show ip route 0.0.0.0 and show ip route 10.3.3.10 on R1, after the attack.</p>`,
    `This is the before-and-after. Both routes now point to the rogue router. The default route switched because 1 beats 100. The server route switched for a different reason, which we explain next.`);

  add(2, 'why', 'Why the rogue wins: two separate reasons', `
    <div class="cols c-55">
      <div class="reason" data-b="1">
        <h3>Reason 1: lower metric, same type</h3>
        <p>Both default routes are external type 2 (E2). For E2 vs E2, OSPF does not add internal cost: it just compares the seed metric.</p>
        <div class="vs"><span class="lose">100<small>R3's default</small></span><span class="arrow">&gt;</span><span class="win">1<small>ROGUE's default (lower wins)</small></span></div>
      </div>
      <div class="reason" data-b="2">
        <h3>Reason 2: longest prefix match</h3>
        <p>R1 already had 10.3.3.0/24 from R3. The rogue advertised 10.3.3.10/32. A /32 is more specific, so it always wins, no matter the metric or distance.</p>
        <div class="vs"><span class="lose">/24<small>R3, whole subnet</small></span><span class="arrow">&lt;</span><span class="win">/32<small>ROGUE, one host</small></span></div>
      </div>
    </div>`,
    `Two different rules. For the default route, lower metric wins, 1 beats 100. For the server address, it is not about metric at all: a /32 route is more specific than a /24, so routers always prefer it. This is called longest prefix match.`);

  add(2, 'result', 'Impact: PC1 is cut off', `
    <div class="cols c-62">
      ${term('PC1', [
        ['c', 'PC1> ', 'ping 10.3.3.10'],
        ['o', '10.3.3.10 icmp_seq=1 timeout'],
        ['o', '*10.0.0.66 icmp_seq=2 ttl=255 time=81.116 ms (ICMP type:3, code:1,', { hl: 'bad' }],
        ['o', '  Destination host unreachable)', { hl: 'bad' }],
        ['c', 'PC1> ', 'ping 203.0.113.1', { b: 1 }],
        ['o', 'Redirect Network, gateway 10.0.0.1 -> 10.0.0.66', { b: 1, hl: 'bad' }],
        ['o', '*10.0.0.66 icmp_seq=1 ttl=255 time=17.376 ms (ICMP type:3, code:1,', { b: 1, hl: 'bad' }],
        ['o', '  Destination host unreachable)', { b: 1, hl: 'bad' }],
        ['c', 'PC1> ', 'trace 203.0.113.1', { b: 2 }],
        ['o', ' 1  10.0.0.66   16.603 ms  17.079 ms  16.431 ms', { b: 2, hl: 'bad' }],
        ['o', ' 2  *10.0.0.66  16.513 ms (ICMP type:3, code:1,', { b: 2, hl: 'bad' }],
        ['o', '    Destination host unreachable)', { b: 2 }],
      ], { tone: 'bad', cls: 'small' })}
      <div class="facts">
        <div class="fact bad"><p>Every packet to the server or the Internet lands on the rogue, then into Null0.</p></div>
        <div class="fact bad" data-b="1"><p>R1 even sends an ICMP <b>redirect</b>, telling PC1 to use 10.0.0.66 directly next time.</p></div>
        <div class="fact bad" data-b="2"><p>This is route hijacking used as denial of service.</p></div>
      </div>
    </div>`,
    `Now from the user's chair. Every ping fails with "destination host unreachable", coming from the rogue, not from the real destination. R1 even sends PC1 a redirect message to talk to the rogue directly. This is a denial of service built entirely out of routing.`);

  add(2, 'proof', 'Proof: the attack', `
    <div class="gallery g3">
      ${shot('p2-05-r1-neighbors', 'R1: rogue is FULL/DROTHER', { crop: [0, 560, 620, 480], hl: [[0, 871, 520, 18]] })}
      ${shot('p2-07-r1-poisoned', 'R1: poisoned routes via 10.0.0.66', { crop: [0, 560, 620, 480], hl: [[0, 784, 560, 18], [0, 919, 560, 18]] })}
      ${shot('p2-08-pc1-attack', 'PC1: unreachable and redirected', { crop: [0, 560, 480, 440], hl: [[0, 800, 420, 180]] })}
    </div>`,
    `These three screenshots are the evidence trail: the rogue becomes a neighbor, the routing table changes, and the user loses service.`);
})();

/* ------------------------------ Part 3: Protection A ------------------------------ */
(function () {
  const { shot, term, steps, opener, add } = window.__SLIDE_HELPERS__;

  add(3, 'goal', 'Part 3: stop OSPF from talking on the user LAN', opener(
    'Keep R1 and R2 running OSPF, but make them silent on the port users plug into.',
    'passive',
    `<ul class="bullets">
       <li data-b="1">The LAN still needs the 10.0.0.0/24 route advertised</li>
       <li data-b="2">It does <b>not</b> need Hello packets sent on that port</li>
       <li data-b="3">Command: <code>passive-interface</code></li>
     </ul>`),
    `Our first fix. The idea is simple: R1 and R2 still need to tell the rest of the network about the 10.0.0.0/24 subnet, but they do not need to send Hello packets out onto that LAN. No Hellos means no new neighbor can ever form there.`);

  add(3, 'steps', 'Steps: clean up, then go passive', `
    <div class="grid-2x2">
      <div data-b="1"><h4><i>1</i>Remove the rogue (cleanup)</h4>${term('ROGUE', [
        ['c', 'ROGUE(config)#', 'int f0/0', { b: 1 }],
        ['c', 'ROGUE(config-if)#', 'shutdown', { b: 1 }],
        ['o', '%OSPF-5-ADJCHG: ... FULL to DOWN,', { b: 1 }],
        ['o', 'Neighbor Down: Interface down', { b: 1 }],
      ])}</div>
      <div data-b="2"><h4><i>2</i>Make R2's LAN port passive</h4>${term('R2', [
        ['c', 'R2(config)#', 'router ospf 1', { b: 2 }],
        ['c', 'R2(config-router)#', 'passive-interface fastEthernet 0/0', { b: 2, hl: 'ok' }],
      ])}</div>
      <div data-b="3"><h4><i>3</i>R1 gets the same command</h4>${term('R1', [
        ['c', 'R1(config)#', 'router ospf 1', { b: 3 }],
        ['c', 'R1(config-router)#', 'passive-interface fastEthernet 0/0', { b: 3, hl: 'ok' }],
      ])}</div>
      <div data-b="4"><h4><i>4</i>Bring the rogue back to re-test</h4>${term('ROGUE', [
        ['c', 'ROGUE(config)#', 'int f0/0', { b: 4 }],
        ['c', 'ROGUE(config-if)#', 'no shutdown', { b: 4 }],
      ])}</div>
    </div>
    <p class="footnote">R1's passive-interface command was not screenshotted; it is confirmed by R2's log line "Dead timer expired" for the R1 neighbor, which only happens when R1 stops sending Hellos.</p>`,
    `Four steps: shut the rogue down for a clean test, make both R1 and R2 passive on their LAN port, then plug the rogue back in to prove it can no longer get in.`);

  add(3, 'result', 'Result: service is restored', `
    <div class="cols c-62">
      ${term('PC1', [
        ['c', 'PC1> ', 'ping 10.3.3.10'],
        ['o', '10.3.3.10 icmp_seq=1 timeout'],
        ['o', '84 bytes from 10.3.3.10 icmp_seq=3 ttl=62 time=62.543 ms', { hl: 'ok' }],
        ['c', 'PC1> ', 'ping 203.0.113.1', { b: 1 }],
        ['o', '84 bytes from 203.0.113.1 icmp_seq=1 ttl=254 time=46.052 ms', { b: 1, hl: 'ok' }],
        ['c', 'PC1> ', 'trace 203.0.113.1', { b: 2 }],
        ['o', ' 1  10.0.0.1    16.473 ms  17.384 ms  20.045 ms', { b: 2, hl: 'ok' }],
        ['o', ' 2  *10.0.13.2  33.515 ms (port unreachable)', { b: 2, hl: 'ok' }],
      ], { tone: 'ok', cls: 'small' })}
      <div class="facts">
        <div class="fact ok"><p>Ping and trace behave exactly like the Part 1 baseline.</p></div>
        <div class="fact warn" data-b="2"><p>This test ran with the rogue router still <b>shut down</b>. No screenshot shows the rogue's neighbor attempt after step 4.</p></div>
      </div>
    </div>`,
    `This looks exactly like our healthy baseline from Part 1. One honest note for the class: this particular screenshot was taken while the rogue was still shut down, so it proves recovery, not that the rogue specifically failed to rejoin. We flag that as an open question.`);

  add(3, 'why', 'The trade-off: redundancy on the LAN is lost', `
    <div class="cols c-55">
      <div class="explain" data-stage="why">
        <h3>What passive-interface really does</h3>
        <p>It stops OSPF Hello packets on that one interface, in both directions. The router still advertises the subnet as a stub network, but it will never form an adjacency there, friend or foe.</p>
      </div>
      <div class="reason" data-b="1">
        <h3>Side effect</h3>
        <p>R1 and R2 used to be OSPF neighbors over the LAN too. With both ports passive, that adjacency is gone, confirmed by R2's log: <code>Nbr 10.0.13.1 ... Dead timer expired</code>.</p>
        <p>R1 and R2 now rely only on the path through R3 to reach each other's routes.</p>
      </div>
    </div>`,
    `Passive interface is not free. It also kills the legitimate R1-R2 adjacency that used to exist over the same LAN. We saw this in the logs: R1 was declared dead by R2 after the command. So we trade some redundancy for security.`);

  add(3, 'proof', 'Proof: Protection A', `
    <div class="gallery g2">
      ${shot('p3-02-r2-passive', 'R2: passive-interface applied, only R3 left as neighbor', { tone: 'ok', hl: [[0, 55, 480, 15]] })}
      ${shot('p3-03-pc1-restored', 'PC1: ping and trace succeed again', { tone: 'ok' })}
      ${shot('p3-01-rogue-shutdown', 'ROGUE shut down for a clean before/after test', {})}
      ${shot('p3-04-rogue-noshut', 'ROGUE brought back up to re-test', {})}
    </div>`,
    `The evidence for this part. We do flag in our notes that we do not have a screenshot of "show ip ospf neighbor" taken after the rogue was reconnected, so we recommend re-running that check live if asked.`);
})();

/* ------------------------------ Part 4: Protection B ------------------------------ */
(function () {
  const { shot, term, opener, add } = window.__SLIDE_HELPERS__;

  add(4, 'goal', 'Part 4: require a password from every neighbor', opener(
    'Add MD5 authentication, so only routers that know the secret can become neighbors.',
    'md5',
    `<ul class="bullets">
       <li data-b="1">Every Hello now carries an MD5 hash of a shared key</li>
       <li data-b="2">Mismatched or missing key: adjacency never forms</li>
       <li data-b="3">Unlike Protection A, legitimate neighbors over the LAN are unaffected</li>
     </ul>`),
    `Our second fix is authentication. Instead of silence, we ask every Hello packet to prove it knows a secret key. If the key does not match, or is missing like on the rogue, the adjacency simply never happens.`);

  add(4, 'steps', 'Steps: turn on MD5 on both legitimate routers', `
    <div class="grid-2x2">
      <div data-b="1"><h4><i>1</i>R2: enable MD5, set the key</h4>${term('R2', [
        ['c', 'R2(config-if)#', 'ip ospf authentication message-digest', { b: 1, hl: 'ok' }],
        ['c', 'R2(config-if)#', 'ip ospf message-digest-key 1 md5 Assem123', { b: 1, hl: 'ok' }],
        ['o', '%OSPF-5-ADJCHG: Nbr 10.0.13.1 ... Dead timer', { b: 1, hl: 'bad' }],
        ['o', 'expired', { b: 1, hl: 'bad' }],
      ])}</div>
      <div data-b="2"><h4><i>2</i>R1: same key, adjacency returns</h4>${term('R1', [
        ['c', 'R1(config-if)#', 'ip ospf authentication message-digest', { b: 2, hl: 'ok' }],
        ['c', 'R1(config-if)#', 'ip ospf message-digest-key 1 md5 Assem123', { b: 2, hl: 'ok' }],
        ['o', '%OSPF-5-ADJCHG: Nbr 10.0.23.1 ... LOADING to', { b: 2, hl: 'ok' }],
        ['o', 'FULL, Loading Done', { b: 2, hl: 'ok' }],
      ])}</div>
      <div data-b="3"><h4><i>3</i>Bring the rogue back in</h4>${term('ROGUE', [
        ['c', 'ROGUE(config-if)#', 'no shutdown', { b: 3 }],
        ['o', '%LINK-3-UPDOWN: ... changed state to up', { b: 3 }],
      ])}</div>
      <div data-b="4"><h4><i>4</i>The rogue has no key</h4>
        <p class="note bad">The rogue router was never given <code>ip ospf authentication message-digest</code> or a key. Its Hellos carry no MD5 hash, so R1 and R2 silently drop them.</p>
      </div>
    </div>
    <p class="footnote">While R2 only has the key, the two routers briefly disagree (R2 drops R1's unauthenticated Hello); the adjacency returns the moment R1 is configured with the same key.</p>`,
    `Two commands on each real router: turn on message-digest authentication, then set a key. Notice there is a brief outage right after R2 gets the key, because R1 does not have it yet. Once R1 matches, they come back up. The rogue never gets a key, so it is simply ignored.`);

  add(4, 'result', 'Result: rogue rejected, legitimate routes clean', `
    <div class="cols c-55">
      ${term('R1', [
        ['c', 'R1#', 'show ip ospf neighbor'],
        ['o', '10.0.23.1    1  FULL/DR   10.0.0.2    FastEthernet0/0', { hl: 'ok' }],
        ['o', '203.0.113.1  1  FULL/BDR  10.0.13.2   FastEthernet0/1', { hl: 'ok' }],
        ['o', '(no entry for 10.0.0.66)', { hl: 'ok' }],
        ['c', 'R1#', 'show ip route 0.0.0.0', { b: 1 }],
        ['o', 'metric 100, via 10.0.13.2', { b: 1, hl: 'ok' }],
        ['c', 'R1#', 'show ip route 10.3.3.10', { b: 2 }],
        ['o', 'matches 10.3.3.0/24, metric 11, intra area', { b: 2, hl: 'ok' }],
      ], { tone: 'ok', cls: 'small' })}
      <div class="facts">
        <div class="fact ok"><p>Only R2 and R3 appear as neighbors on R1. The rogue is simply absent.</p></div>
        <div class="fact ok" data-b="1"><p>Default route is back to metric 100 via R3, the legitimate value.</p></div>
        <div class="fact ok" data-b="2"><p>10.3.3.10 again matches the whole 10.3.3.0/24 subnet from R3, not a fake /32.</p></div>
      </div>
    </div>`,
    `This is the clean result on both R1 and R2: only two neighbors each, both legitimate, and the routing table is back to its honest values, metric 100 and the real /24 network.`);

  add(4, 'result', 'Confirmed: PC1 has full service, with the rogue connected', `
    ${term('PC1', [
      ['c', 'PC1> ', 'ping 10.3.3.10'],
      ['o', '84 bytes from 10.3.3.10 icmp_seq=3 ttl=62 time=65.550 ms', { hl: 'ok' }],
      ['c', 'PC1> ', 'ping 203.0.113.1', { b: 1 }],
      ['o', '84 bytes from 203.0.113.1 icmp_seq=1 ttl=254 time=47.254 ms', { b: 1, hl: 'ok' }],
      ['c', 'PC1> ', 'trace 203.0.113.1', { b: 2 }],
      ['o', ' 1  10.0.0.1    17.013 ms  15.850 ms  16.288 ms', { b: 2, hl: 'ok' }],
      ['o', ' 2  *10.0.13.2  48.798 ms (port unreachable)', { b: 2, hl: 'ok' }],
    ], { tone: 'ok', cls: 'small' })}
    <p class="banner ok" data-b="3">Unlike Protection A, this test was taken with the rogue router physically connected and running &mdash; the strongest possible proof.</p>`,
    `And this is the strongest proof in the whole project: the rogue router is plugged in and powered on at this exact moment, and PC1 still reaches the server and the Internet perfectly. Authentication alone neutralizes it.`);

  add(4, 'proof', 'Proof: Protection B', `
    <div class="gallery g3">
      ${shot('p4-01-r2-md5', 'R2: enabling MD5 authentication and the key', { tone: 'ok', hl: [[0, 115, 480, 55]] })}
      ${shot('p4-04-r1-verify', 'R1: clean neighbors and routes after MD5', { tone: 'ok' })}
      ${shot('p4-06-pc1-verify', 'PC1: full service, rogue connected', { tone: 'ok' })}
    </div>`,
    `The screenshots for this part: enabling the key on R2, the clean verification on R1, and the final proof from PC1.`);
})();

/* ------------------------------ Wireshark ------------------------------ */
(function () {
  const { shot, term, add } = window.__SLIDE_HELPERS__;

  add(5, null, 'Wireshark: what we captured', `
    <div class="cols c-55">
      <div class="gallery g2">
        ${shot('ws-01-capture-start', 'Capture on Switch1 to R1 FastEthernet0/0, early', { crop: [460, 130, 980, 520] })}
        ${shot('ws-02-capture-later', 'Same capture, later in the run', { crop: [460, 130, 980, 520] })}
      </div>
      <div class="stats">
        <h3>wireshark.pcapng, analysed with tshark</h3>
        <ul>
          <li><b data-count="97">97</b>frames, 204 seconds, tapped on R1's LAN port</li>
          <li><b data-count="66">66</b>OSPF packets, all <b>Hello</b> (type 1) &mdash; no DBD, LSR, LSU or LSAck</li>
          <li><b data-count="21">21</b>Ethernet loopback keepalives, <b data-count="10">10</b>CDP frames</li>
        </ul>
        <p class="note">This capture was taken after MD5 was already enabled (Part 4), so it has no attack traffic. It confirms what authenticated vs. unauthenticated Hellos look like.</p>
      </div>
    </div>`,
    `This capture comes from the switch port facing R1. It has 97 frames over about three and a half minutes. Every OSPF packet in it is a Hello, nothing else. We ran it after Part 4, so it shows the authenticated state, which actually makes a very clean comparison.`);

  add(5, null, 'Wireshark: authenticated vs. unauthenticated Hello', `
    <div class="cols c-55">
      <div class="stack">
        ${term('R1 and R2, every Hello (134 B)', [
          ['o', 'Auth Type: Cryptographic (2)', { hl: 'ok' }],
          ['o', 'Auth Crypt Key id: 1', { hl: 'ok' }],
          ['o', 'Auth Crypt Data Length: 16', { hl: 'ok' }],
          ['o', 'Auth Crypt Sequence Number: 1014994430', { hl: 'ok' }],
          ['o', 'Auth Crypt Data: f33a9abb30b6ce67cf16811399b75314', { hl: 'ok' }],
        ], { tone: 'ok', cls: 'small' })}
        <div class="pkt-cmp" data-b="2">
          <div class="pkt-row bad">
            <span class="pkt-lbl">Part 2 Rogue &mdash; 90 B</span>
            <div class="pkt-bar"><span>OSPF Hello</span><span class="seg-null">Auth Type 0 (Null) &mdash; no digest</span></div>
          </div>
          <div class="pkt-row ok">
            <span class="pkt-lbl">Part 4 R1/R2 &mdash; 134 B</span>
            <div class="pkt-bar"><span>OSPF Hello</span><span class="seg-md5">Auth Type 2 + Key ID 1 + Seq + 16 B MD5</span></div>
          </div>
        </div>
      </div>
      <div class="facts">
        <div class="fact ok"><b data-count="22">22</b><p>Hellos each from R1 (as 10.0.13.1) and R2 (as 10.0.23.1), every one carrying a 16-byte MD5 digest, key ID 1</p></div>
        <div class="fact ok" data-b="1"><p>The sequence number only ever increases, frame after frame &mdash; this stops a captured Hello from being replayed later</p></div>
        <div class="fact bad" data-b="2"><b data-count="0">0</b><p>An unauthenticated Hello, like the rogue's from Part 2, has Auth Type <b>0 (Null)</b> and is 90 bytes instead of 134 &mdash; no key data to carry</p></div>
      </div>
    </div>`,
    `Zoom into one Hello packet. Auth type 2 means cryptographic, that's MD5. There is a key ID, a sequence number that always climbs, and a 16-byte digest. Compare that to the rogue's Hello back in Part 2, which was type 0, null, nothing to check. That difference in one field is the entire mitigation.`);
})();

/* ------------------------------ Wrap-up ------------------------------ */
(function () {
  const { add } = window.__SLIDE_HELPERS__;

  add(6, null, 'Before, during, and after the attack', `
    <table class="compare">
      <thead><tr><th>On R1</th><th class="c-ok">Before (baseline)</th><th class="c-bad">During (attack)</th><th class="c-ok">After (either fix)</th></tr></thead>
      <tbody>
        <tr><td>Default route 0.0.0.0/0</td><td class="c-ok">metric 100, via R3</td><td class="c-bad">metric 1, via ROGUE</td><td class="c-ok">metric 100, via R3</td></tr>
        <tr><td>Route to the server</td><td class="c-ok">10.3.3.0/24, via R3</td><td class="c-bad">10.3.3.10/32, via ROGUE</td><td class="c-ok">10.3.3.0/24, via R3</td></tr>
        <tr><td>PC1 &rarr; 10.3.3.10</td><td class="c-ok">replies, ttl=62</td><td class="c-bad">host unreachable</td><td class="c-ok">replies, ttl=62</td></tr>
        <tr><td>PC1 &rarr; 203.0.113.1</td><td class="c-ok">replies, ttl=254</td><td class="c-bad">unreachable + redirect</td><td class="c-ok">replies, ttl=254</td></tr>
      </tbody>
    </table>`,
    `One table to summarize everything we have shown. Same two routes, same two pings, three moments in time. The attack row is the only row that is ever wrong.`);

  add(6, null, 'Protection A vs. Protection B', `
    <div class="cols c-vs2">
      <div class="protcard a">
        <h3>A: passive-interface</h3>
        <ul>
          <li class="ok">Simple, one line per router</li>
          <li class="ok">Zero chance of any neighbor on that port</li>
          <li class="bad">Also kills legitimate R1&ndash;R2 adjacency over the LAN</li>
          <li class="bad">No defense on a port that is not passive</li>
        </ul>
      </div>
      <div class="protcard b">
        <h3>B: MD5 authentication</h3>
        <ul>
          <li class="ok">Legitimate neighbors keep working normally</li>
          <li class="ok">Works even if the attacker shares the same port as a real router</li>
          <li class="bad">Needs a key distributed and kept in sync on every router</li>
          <li class="bad">MD5 itself is an older hash; SHA-based options exist on newer IOS</li>
        </ul>
      </div>
    </div>
    <div class="banner" data-b="1">Best practice: use both, plus port security or 802.1X on user-facing switch ports so an unknown device cannot get a link in the first place.</div>`,
    `Neither fix is perfect alone. Passive interface is simple but blunt. Authentication is more surgical but needs key management. In real networks you use both, and you also lock down the switch ports themselves with port security or 802.1X so a rogue device cannot even get a link light.`);

  add(6, null, 'Lessons learned', `
    <ul class="bullets big">
      <li data-b="1">OSPF trusts by default. Area, mask and timers matching is not the same as identity.</li>
      <li data-b="2">A routing protocol attack needs no exploit, only a cable and matching settings.</li>
      <li data-b="3">Longest prefix match can silently beat administrative distance and metric.</li>
      <li data-b="4">Every security control has a cost: passive-interface traded away redundancy.</li>
      <li data-b="5">Authentication is the control that scales without breaking the legitimate topology.</li>
    </ul>`,
    `Five takeaways for us as a team. The biggest one: this was not a hack in the usual sense, it was just a protocol doing exactly what it was designed to do, for a neighbor it should never have trusted.`);

  add(6, null, 'Thank you', `
    <div class="closing">
      <h1>Thank you</h1>
      <p>Questions?</p>
    </div>`,
    `Thank you for watching. We are happy to take questions, including live demos of any part of the lab.`);
})();

window.SLIDES = window.__SLIDE_HELPERS__.slides;
window.SLIDE_PARTS = window.__SLIDE_HELPERS__.PARTS;
