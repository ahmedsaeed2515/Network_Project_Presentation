/* Arabic slide content, mirroring slides.js with identical commands, IPs, and evidence. */
(function () {
  const { META, shot, term, steps, opener } = window.__SLIDE_HELPERS__;

  const PARTS_AR = [
    { key: 0, name: 'المقدمة' },
    { key: 1, name: 'الجزء 1: الوضع السليم' },
    { key: 2, name: 'الجزء 2: الهجوم' },
    { key: 3, name: 'الجزء 3: الحماية الأولى' },
    { key: 4, name: 'الجزء 4: الحماية الثانية' },
    { key: 5, name: 'تحليل Wireshark' },
    { key: 6, name: 'الخلاصة' },
  ];

  const STAGES_AR = {
    goal: 'الهدف',
    steps: 'الخطوات',
    result: 'النتيجة',
    proof: 'الدليل',
    why: 'التفسير',
  };

  const slides = [];
  function add(part, stage, title, html, notes) {
    slides.push({ part: part, stage: stage, title: title, html: html, notes: notes });
  }

  /* ------------------------------ المقدمة ------------------------------ */
  add(0, null, '', `
    <div class="title-slide">
      <div class="title-topo">${topology('attack')}</div>
      <div class="title-text">
        <p class="title-eyebrow">معمل أمن الشبكات / محاكاة عملية</p>
        <h1>هجوم حقن مسارات OSPF عبر راوتر دخيل وطرق الحماية منه</h1>
        <p class="title-sub">تجربة عملية في GNS3: بناء الشبكة، اختراقها، وحمايتها.</p>
        <dl class="meta">
          <div><dt>المادة</dt><dd>${META.course}</dd></div>
          <div><dt>التاريخ</dt><dd>ديسمبر 2026</dd></div>
        </dl>
      </div>
    </div>`,
    `أهلاً بكم جميعاً. مشروعنا بيتكلم عن أمان بروتوكول OSPF. هنعرض إزاي راوتر واحد دخيل يقدر يسرق الترافيك، وبعدين طريقتين لوقفه. كل اللي هتشوفوه اتنفذ عملي في معمل GNS3 الخاص بينا.`);

  add(0, null, 'فريق العمل وفكرة المشروع', `
    <div class="team-slide">
      <div class="title-hero">
        <div class="task-card">
          <div class="task-head">
            <span class="task-tag">فكرة المشروع والمهمة</span>
            <span class="task-env">GNS3 &middot; Cisco IOS 12.4 &middot; Wireshark</span>
          </div>
          <p class="task-desc">محاكاة عملية لكيفية قيام راوتر دخيل (Rogue Router) على الشبكة المحلية باختطاف مسارات OSPF وإسقاط الترافيك، ثم تطبيق واختبار طريقتين للحماية والتحقق عبر Cisco IOS و Wireshark.</p>
          <div class="task-pillars">
            <div class="pillar p-ok"><b>01 &middot; البناء</b><span>شبكة OSPF Area 0 سليمة</span></div>
            <div class="pillar p-bad"><b>02 &middot; الهجوم</b><span>اختطاف المسار عبر Null0 و /32</span></div>
            <div class="pillar p-safe"><b>03 &middot; الحماية</b><span>passive-interface مقابل MD5</span></div>
          </div>
        </div>
        <aside class="team-card">
          <div class="team-meta">
            <div><dt>المادة</dt><dd>${META.course}</dd></div>
            <div><dt>التاريخ</dt><dd>ديسمبر 2026</dd></div>
          </div>
          <div class="team-roster">
            <h3>فريق المشروع <span>${META.members.length} أعضاء</span></h3>
            <ul class="member-grid" dir="rtl">
              ${META.members.map((m, i) => `<li><i>0${i + 1}</i><span>${m}</span></li>`).join('')}
            </ul>
          </div>
        </aside>
      </div>
    </div>`,
    `قبل ما نبدأ في التفاصيل، ده فريق العمل وفكرة التاسك بتاعتنا في المشروع.`);

  add(0, null, 'قصتنا في أربعة أجزاء', `
    <ol class="timeline">
      <li class="t1" data-b="1"><b>1</b><h3>الوضع السليم</h3><p>بناء الشبكة وإثبات أنها تعمل بنجاح</p></li>
      <li class="t2" data-b="2"><b>2</b><h3>الهجوم</h3><p>راوتر دخيل ينضم لـ OSPF ويختطف المسارات</p></li>
      <li class="t3" data-b="3"><b>3</b><h3>الحماية الأولى</h3><p>كتم رسائل OSPF على شبكة المستخدمين</p></li>
      <li class="t4" data-b="4"><b>4</b><h3>الحماية الثانية</h3><p>طلب مفتاح سري من كل جار OSPF</p></li>
    </ol>
    <div class="rhythm" data-b="5">
      <p>كل جزء يجيب عن نفس الأسئلة الخمسة، بنفس الترتيب.</p>
      <ul><li><b>الهدف</b>ماذا نريد؟</li><li><b>الخطوات</b>ماذا كتبنا؟</li><li><b>النتيجة</b>ماذا حدث؟</li><li><b>الدليل</b>أين الإثبات؟</li><li><b>التفسير</b>ما السبب العلمي؟</li></ul>
    </div>`,
    `دي خريطة العرض: 4 أجزاء بالترتيب. تابعوا الشريط فوق عشان تعرفوا إحنا في مرحلة الهدف ولا الخطوات ولا النتيجة ولا الدليل ولا التفسير.`);

  add(0, null, 'المشكلة: OSPF يثق في أي جار على نفس الشبكة', `
    <div class="cols c-55">
      <ul class="bullets">
        <li data-b="1">الراوترات تكتشف بعضها عبر رسائل <b>Hello</b> المرسلة إلى <code>224.0.0.5</code>.</li>
        <li data-b="2">إذا تطابقت إعدادات الـ Hello، تصبح جيراناً وتتبادل المسارات (<b>LSAs</b>).</li>
        <li data-b="3">بدون مصادقة (Authentication)، لا أحد يسأل: <b>من أنت؟</b></li>
        <li data-b="4">لذلك أي راوتر يُوصل بشبكة المستخدمين يمكنه تعديل جدول التوجيه.</li>
      </ul>
      <div class="checklist" data-b="2">
        <h3>ما يحتاجه الراوتر الدخيل فقط</h3>
        <ul>
          <li><span>Area</span><code>0</code></li>
          <li><span>Subnet mask</span><code>255.255.255.0</code></li>
          <li><span>Hello / dead timer</span><code>10 s / 40 s</code></li>
          <li data-b="3" class="warn"><span>كلمة المرور</span><code>none</code></li>
        </ul>
        <p class="verdict bad" data-b="4">النتيجة: "أهلاً بك كجار جديد!"</p>
      </div>
    </div>`,
    `الراوترات في OSPF بتسلم على بعض بـ Hello. لو الـ Area والـ Mask والتايمرز متطابقين ومفيش باسورد، أي جهاز يتوصل بالـ Switch يقدر يدخل الشبكة.`);

  add(0, null, 'شبكة المعمل (Lab Topology)', `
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
    <p class="footnote">راوترات Cisco 3725 بنظام IOS 12.4(15)T14، وأجهزة PC1 و SRV باستخدام VPCS في مشروع GNS3 "P5-OSPF-Security".</p>`,
    `على الشمال شبكة المستخدمين: PC1 و R1 و R2 متوصلين بـ Switch1. R3 متوصل بالسيرفر وبـ Loopback بيمثل الإنترنت. والراوتر الرمادي ROGUE هو المهاجم قبل ما يتوصل.`);

  /* ------------------------------ الجزء 1: الوضع السليم ------------------------------ */
  add(1, 'goal', 'الجزء 1: بناء شبكة سليمة', opener(
    'تجهيز الشبكة ببروتوكول OSPF، وإثبات وصول PC1 إلى السيرفر والإنترنت بنجاح.',
    'baseline',
    `<ul class="bullets">
       <li data-b="1">توزيع عناوين IP على كل المنافذ</li>
       <li data-b="2">تشغيل OSPF على الراوترات الثلاثة</li>
       <li data-b="3">إعلان المسار الافتراضي (Default Route) من R3</li>
     </ul>`),
    `قبل أي هجوم لازم نبدأ بشبكة سليمة عشان نقارن بيها. النقط الخضراء بتوضح المسار الطبيعي من PC1 لحد السيرفر والإنترنت.`);

  add(1, 'steps', 'الخطوة 1: عنونة كل المنافذ', `
    <div class="grid-2x2">
      <div data-b="1"><h4><i>1</i>PC1 والبوابة الافتراضية</h4>${term('PC1', [
        ['c', 'PC1> ', 'ip 10.0.0.10/24 10.0.0.1', { b: 1 }],
        ['o', 'PC1 : 10.0.0.10 255.255.255.0 gateway 10.0.0.1', { b: 1 }],
        ['c', 'PC1> ', 'save', { b: 1 }],
      ])}</div>
      <div data-b="2"><h4><i>2</i>راوتر R2 (المنفذين)</h4>${term('R2', [
        ['c', 'R2(config)#', 'int f0/0', { b: 2 }],
        ['c', 'R2(config-if)#', 'ip address 10.0.0.2 255.255.255.0', { b: 2 }],
        ['c', 'R2(config-if)#', 'no sh', { b: 2 }],
        ['c', 'R2(config-if)#', 'int f0/1', { b: 2 }],
        ['c', 'R2(config-if)#', 'ip address 10.0.23.1  255.255.255.252', { b: 2 }],
        ['c', 'R2(config-if)#', 'no sh', { b: 2 }],
      ])}</div>
      <div data-b="3"><h4><i>3</i>R3: شبكة السيرفر والإنترنت الافتراضي</h4>${term('R3', [
        ['c', 'R3(config-if)#', 'int f1/0', { b: 3 }],
        ['c', 'R3(config-if)#', 'ip address 10.3.3.1 255.255.255.0', { b: 3 }],
        ['c', 'R3(config-if)#', 'no sh', { b: 3 }],
        ['c', 'R3(config)#', 'int loopback 1', { b: 3 }],
        ['c', 'R3(config-if)#', 'ip address 203.0.113.1 255.255.255.255', { b: 3 }],
      ])}</div>
      <div data-b="4"><h4><i>4</i>التحقق من السيرفر</h4>${term('SRV (VPCS name PC2)', [
        ['c', 'PC2> ', 'show ip', { b: 4 }],
        ['o', 'IP/MASK     : 10.3.3.10/24', { b: 4, hl: 'ok' }],
        ['o', 'GATEWAY     : 10.3.3.1', { b: 4, hl: 'ok' }],
      ])}</div>
    </div>
    <p class="footnote">تمت عنونة R1 بنفس الطريقة (10.0.0.1 و 10.0.13.1)، وجدول التوجيه الخاص به يؤكد اتصال الشبكتين.</p>`,
    `هنا وزعنا الـ IPs على الأجهزة والراوترات، و R3 عنده Loopback 203.0.113.1 بيمثل الإنترنت.`);

  add(1, 'steps', 'الخطوة 2: تشغيل OSPF وإعلان المسار الافتراضي', `
    <div class="grid-2x2">
      <div data-b="1"><h4><i>1</i>انضمام R1 إلى Area 0</h4>${term('R1', [
        ['c', 'R1(config)#', 'router ospf 1', { b: 1 }],
        ['c', 'R1(config-router)#', 'network 10.0.0.0 0.0.0.255 area 0', { b: 1 }],
        ['c', 'R1(config-router)#', 'network 10.0.13.0 0.0.0.3 area 0', { b: 1 }],
      ])}</div>
      <div data-b="2"><h4><i>2</i>انضمام R2 إلى Area 0</h4>${term('R2', [
        ['c', 'R2(config)#', 'router ospf 1', { b: 2 }],
        ['c', 'R2(config-router)#', 'network 10.0.0.0 0.0.0.255 area 0', { b: 2 }],
        ['c', 'R2(config-router)#', 'network 10.0.23.0 0.0.0.3 area 0', { b: 2 }],
      ])}</div>
      <div data-b="3"><h4><i>3</i>انضمام R3 إلى Area 0</h4>${term('R3', [
        ['c', 'R3(config)#', 'router ospf 1', { b: 3 }],
        ['c', 'R3(config-router)#', 'network 10.0.13.0 0.0.0.3 area 0', { b: 3 }],
        ['c', 'R3(config-router)#', 'network 10.0.23.0 0.0.0.3 area 0', { b: 3 }],
        ['c', 'R3(config-router)#', 'network 10.3.3.0 0.0.0.255 area 0', { b: 3 }],
      ])}</div>
      <div data-b="4"><h4><i>4</i>R3 يعلن الطريق إلى الإنترنت</h4>${term('R3', [
        ['c', 'R3(config)#', 'ip route 0.0.0.0 0.0.0.0 loopback1', { b: 4 }],
        ['c', 'R3(config)#', 'router ospf 1', { b: 4 }],
        ['c', 'R3(config-router)#', 'default-information originate metric 100 metric-type 2', { b: 4, hl: 'ok' }],
      ])}</div>
    </div>`,
    `شغلنا OSPF Process 1 في Area 0 على الثلاثة راوترات، و R3 أعلن الـ Default Route بـ Metric 100.`);

  add(1, 'result', 'النتيجة: الجيران في حالة FULL و R1 يعرف الطريق', `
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
        <div class="fact ok"><b data-count="2">2</b><p>جيران في حالة FULL: راوتر R3 و R2</p></div>
        <div class="fact info" data-b="2"><b data-count="2">2</b><p>مساران متساويا التكلفة للشبكة 10.0.23.0/30 (ECMP)</p></div>
        <div class="fact ok" data-b="3"><b data-count="100">100</b><p>قيمة Metric للمسار الافتراضي القادم من R3</p></div>
      </div>
    </div>
    <p class="footnote">ملاحظة: تم اختصار أسطر الأعمار وجدول الرموز من المخرجات للوضوح.</p>`,
    `حالة FULL معناها تبادل كامل لقاعدة بيانات المسارات، و R1 اتعلم المسار الافتراضي O*E2 بـ Metric 100.`);

  add(1, 'result', 'النتيجة: PC1 يصل للسيرفر والإنترنت', `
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
        <div class="fact ok"><b data-count="62">62</b><p>TTL من السيرفر: 64 مطروحاً منها قفزتين (R1 ثم R3)</p></div>
        <div class="fact ok" data-b="1"><b data-count="254">254</b><p>TTL من 203.0.113.1: 255 مطروحاً منها قفزة واحدة (R1)</p></div>
        <div class="fact ok" data-b="2"><b data-count="2">2</b><p>تتبع المسار: R1 ثم R3 مباشرة بنجاح</p></div>
      </div>
    </div>
    <p class="footnote">كل أمر ping أرسل 5 حزم ووصلت جميعها. أول محاولة فقط فقدت حزمتين بسبب ARP.</p>`,
    `الاختبار من طرف المستخدم PC1 نجح بالكامل في الوصول للسيرفر وللإنترنت.`);

  add(1, 'proof', 'الدليل والتفسير: الوضع السليم', `
    <div class="cols c-proof">
      <div class="gallery g2">
        ${shot('p1-03-r1-ospf', 'R1: الجيران FULL والمسار الافتراضي [110/100]', { crop: [0, 395, 580, 620], tone: 'ok', hl: [[0, 1005, 480, 20]] })}
        ${shot('p1-01-pc1-baseline', 'PC1: نجاح ping و trace', { crop: [0, 495, 600, 275], tone: 'ok', hl: [[2, 719, 560, 46]] })}
        ${shot('p1-05-r3-config', 'R3: إعلان المسار الافتراضي بـ Metric 100', { crop: [0, 660, 580, 360], tone: 'ok', hl: [[0, 900, 460, 18]] })}
        ${shot('p1-04-r2-config', 'R2: إعدادات OSPF والجيران FULL', { crop: [0, 700, 580, 340], tone: 'ok', hl: [[0, 990, 480, 36]] })}
      </div>
      <div class="why" data-b="1" data-stage="why">
        <h3>لماذا يعمل بهذا الشكل؟</h3>
        <ul>
          <li>كل راوتر OSPF يبني نفس الخريطة، ثم يختار المسار الأقل تكلفة.</li>
          <li>المساران المتساويان في التكلفة يُثبتان معاً (ECMP).</li>
          <li>الأمر <code>default-information originate</code> ينشر المسار الافتراضي كمسار خارجي (E2).</li>
          <li>مسار E2 يحتفظ بقيمة الـ Metric الأساسية (100) في كل الشبكة.</li>
        </ul>
      </div>
    </div>`,
    `دي اللقطات الحقيقية من المعمل وتقدر تضغط على أي صورة للتكبير.`);

  /* ------------------------------ الجزء 2: الهجوم ------------------------------ */
  add(2, 'goal', 'الجزء 2: الراوتر الدخيل (Rogue Router)', opener(
    'من منفذ واحد على شبكة المستخدمين، السيطرة على مسارات R1 وعزل PC1 عن الشبكة.',
    'threat',
    `<ul class="bullets">
       <li data-b="1">المهاجم يمتلك منفذاً واحداً على Switch1</li>
       <li data-b="2">يوصل راوتر Cisco 3725 بعنوان <b>10.0.0.66</b></li>
       <li data-b="3">شبكة OSPF هنا <b>بدون مصادقة</b></li>
       <li data-b="4">لا يحتاج أي كلمة مرور لـ R1 أو R2</li>
     </ul>`),
    `المهاجم مش بيخترق R1 أو R2؛ هو فقط بيوصل كابل راوتره على الـ Switch وبيشغل OSPF بنفس الإعدادات.`);

  add(2, 'steps', 'خطوات الهجوم بالتفصيل', `
    <div class="cols c-attack">
      ${steps([
        { b: 1, t: 'الاتصال بشبكة المستخدمين', d: 'عنوان IP هو 10.0.0.66' },
        { b: 2, t: 'إنشاء ثقب أسود للسيرفر', d: 'مسار /32 إلى Null0 لرمي الحزم' },
        { b: 3, t: 'تحديد هذا المسار فقط', d: 'باستخدام Prefix-list و Route-map' },
        { b: 4, t: 'الانضمام لـ OSPF', d: 'نفس الشبكة ونفس Area 0' },
        { b: 5, t: 'تقديم مسار افتراضي "أفضل"', d: 'بـ Metric 1 بينما R3 يقدم 100' },
        { b: 6, t: 'نشر مسار السيرفر /32', d: 'إعادة توزيع الثقب الأسود داخل OSPF' },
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
    <p class="footnote">كان لدى ROGUE بالفعل مسار افتراضي إلى Null0 قبل هذه الأوامر ليتمكن من نشر المسار الافتراضي.</p>`,
    `ست خطوات بسيطة على الراوتر الدخيل، والفكرة كلها إنه يوجه الترافيك لـ Null0 يعني بيترمي في سلة المهملات.`);

  add(2, 'result', 'النتيجة 1: الراوترات الحقيقية تقبل الدخيل', `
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
        <h3>مجرد DROTHER، وهذا يكفي</h3>
        <p>انتخاب DR لا يقبل الاستحواذ المسبق: كان R1 هو DR و R2 هو BDR بالفعل، فأصبح الدخيل DROTHER.</p>
        <p>لكن الـ DROTHER يرسل تحديثات الـ LSA إلى الـ DR، الذي ينشرها للجميع. <b>لا يحتاج أي صلاحية خاصة لتسميم جدول التوجيه.</b></p>
      </div>
    </div>`,
    `رغم إن الدخيل بقى DROTHER مش DR، ده كافي جداً لنشر مساراته المزيفة لكل الشبكة.`);

  add(2, 'result', 'النتيجة 2: تسميم جدول التوجيه في R1', `
    <div class="cols c-diff">
      <div class="diff-col before">
        <h4>قبل الهجوم</h4>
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
        <h4>بعد الهجوم</h4>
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
    <p class="footnote">ناتج show ip route 0.0.0.0 و show ip route 10.3.3.10 على R1 بعد الهجوم.</p>`,
    `مقارنة واضحة قبل وبعد الهجوم: المسارين اتحولوا للراوتر الدخيل 10.0.0.66.`);

  add(2, 'why', 'لماذا انتصر الدخيل؟ سببان مختلفان', `
    <div class="cols c-55">
      <div class="reason" data-b="1">
        <h3>السبب 1: Metric أقل لنفس النوع</h3>
        <p>كلا المسارين الافتراضيين من نوع E2. في مقارنة E2 مع E2، يقارن OSPF قيمة الـ Metric المعلنة مباشرة.</p>
        <div class="vs"><span class="lose">100<small>R3's default</small></span><span class="arrow">&gt;</span><span class="win">1<small>ROGUE's default (lower wins)</small></span></div>
      </div>
      <div class="reason" data-b="2">
        <h3>السبب 2: أطول تطابق (Longest Prefix Match)</h3>
        <p>كان لدى R1 شبكة 10.3.3.0/24، فأعلن الدخيل 10.3.3.10/32. القناع /32 أكثر تحديداً فيفوز دائماً مهما كانت التكلفة.</p>
        <div class="vs"><span class="lose">/24<small>R3, whole subnet</small></span><span class="arrow">&lt;</span><span class="win">/32<small>ROGUE, one host</small></span></div>
      </div>
    </div>`,
    `المسار الافتراضي خسر بسبب الـ Metric (1 يكسب 100)، أما مسار السيرفر فكسب بسبب الـ Longest Prefix Match لأن /32 أدق من /24.`);

  add(2, 'result', 'التأثير: انقطاع الخدمة عن PC1', `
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
        <div class="fact bad"><p>كل حزمة متجهة للسيرفر أو الإنترنت تذهب إلى الدخيل ثم تُحذف في Null0.</p></div>
        <div class="fact bad" data-b="1"><p>بل ويرسل R1 رسالة <b>ICMP Redirect</b> ليُوجّه PC1 نحو 10.0.0.66 مباشرة!</p></div>
        <div class="fact bad" data-b="2"><p>هذا حجب خدمة (DoS) كامل عن طريق اختطاف التوجيه.</p></div>
      </div>
    </div>`,
    `المستخدم PC1 فقد الاتصال تماماً، و R1 نفسه بقى يحوله مباشرة على الراوتر الدخيل.`);

  add(2, 'proof', 'الدليل: لقطات الهجوم', `
    <div class="gallery g3">
      ${shot('p2-05-r1-neighbors', 'R1: الدخيل أصبح FULL/DROTHER', { crop: [0, 560, 620, 480], hl: [[0, 871, 520, 18]] })}
      ${shot('p2-07-r1-poisoned', 'R1: المسارات مسممة عبر 10.0.0.66', { crop: [0, 560, 620, 480], hl: [[0, 784, 560, 18], [0, 919, 560, 18]] })}
      ${shot('p2-08-pc1-attack', 'PC1: فشل الوصول وإعادة التوجيه', { crop: [0, 560, 480, 440], hl: [[0, 800, 420, 180]] })}
    </div>`,
    `تلات لقطات توثق الهجوم من البداية للنهاية: الجيرة، جدول التوجيه، وانقطاع الخدمة عند المستخدم.`);

  /* ------------------------------ الجزء 3: الحماية الأولى ------------------------------ */
  add(3, 'goal', 'الجزء 3: إيقاف OSPF على شبكة المستخدمين', opener(
    'الإبقاء على تشغيل OSPF في R1 و R2، مع كتمه على المنفذ المتصل بالمستخدمين.',
    'passive',
    `<ul class="bullets">
       <li data-b="1">الشبكة لا تزال تحتاج الإعلان عن 10.0.0.0/24</li>
       <li data-b="2">لكنها <b>لا تحتاج</b> إرسال رسائل Hello على هذا المنفذ</li>
       <li data-b="3">الأمر المستخدم: <code>passive-interface</code></li>
     </ul>`),
    `أول حل: نمنع تبادل رسائل Hello على المنفذ المواجه للـ Switch، وبكده مفيش أي راوتر دخيل يقدر يعمل جيرة هنا.`);

  add(3, 'steps', 'الخطوات: تنظيف الجيرة وتفعيل الوضع الصامت', `
    <div class="grid-2x2">
      <div data-b="1"><h4><i>1</i>إغلاق الدخيل لإعادة الاختبار</h4>${term('ROGUE', [
        ['c', 'ROGUE(config)#', 'int f0/0', { b: 1 }],
        ['c', 'ROGUE(config-if)#', 'shutdown', { b: 1 }],
        ['o', '%OSPF-5-ADJCHG: ... FULL to DOWN,', { b: 1 }],
        ['o', 'Neighbor Down: Interface down', { b: 1 }],
      ])}</div>
      <div data-b="2"><h4><i>2</i>جعل منفذ R2 صامتاً</h4>${term('R2', [
        ['c', 'R2(config)#', 'router ospf 1', { b: 2 }],
        ['c', 'R2(config-router)#', 'passive-interface fastEthernet 0/0', { b: 2, hl: 'ok' }],
      ])}</div>
      <div data-b="3"><h4><i>3</i>نفس الأمر على R1</h4>${term('R1', [
        ['c', 'R1(config)#', 'router ospf 1', { b: 3 }],
        ['c', 'R1(config-router)#', 'passive-interface fastEthernet 0/0', { b: 3, hl: 'ok' }],
      ])}</div>
      <div data-b="4"><h4><i>4</i>إعادة تشغيل الدخيل للاختبار</h4>${term('ROGUE', [
        ['c', 'ROGUE(config)#', 'int f0/0', { b: 4 }],
        ['c', 'ROGUE(config-if)#', 'no shutdown', { b: 4 }],
      ])}</div>
    </div>
    <p class="footnote">تطبيق الأمر على R1 مؤكد من سجل R2: "Dead timer expired" لجار R1 بعد توقف رسائل Hello.</p>`,
    `فعلنا passive-interface f0/0 على R1 و R2 ثم أعدنا تشغيل الراوتر الدخيل.`);

  add(3, 'result', 'النتيجة: عودة الخدمة بالكامل', `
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
        <div class="fact ok"><p>نتائج ping و trace عادت مطابقة تماماً للوضع السليم في الجزء 1.</p></div>
        <div class="fact warn" data-b="2"><p>ملاحظة أمانة علمية: هذا الاختبار التُقط والدخيل لا يزال <b>مغلقاً</b> (shutdown) ولا توجد لقطة لجدول الجيران بعد الخطوة 4.</p></div>
      </div>
    </div>`,
    `الخدمة رجعت تماماً، وبنوضح بكل أمانة إن اللقطة دي اتاخدت قبل إعادة تشغيل الدخيل.`);

  add(3, 'why', 'التكلفة الجانبية: فقدان التكرارية على الشبكة المحلية', `
    <div class="cols c-55">
      <div class="explain" data-stage="why">
        <h3>ماذا يفعل passive-interface فعلياً؟</h3>
        <p>يوقف إرسال واستقبال رسائل Hello على هذا المنفذ في الاتجاهين. يظل الراوتر يعلن عن الشبكة كـ Stub Network، لكنه لن يكوّن أي جيرة هناك، لا مع صديق ولا مع عدو.</p>
      </div>
      <div class="reason" data-b="1">
        <h3>الأثر الجانبي</h3>
        <p>كان R1 و R2 جارين أيضاً عبر الشبكة المحلية، وبجعل المنفذين صامتين سقطت هذه الجيرة (<code>Nbr 10.0.13.1 ... Dead timer expired</code>).</p>
        <p>الآن يعتمد R1 و R2 على المسار عبر R3 فقط للوصول لمسارات بعضهما.</p>
      </div>
    </div>`,
    `عيب الطريقة دي إنها لغت الجيرة الشرعية بين R1 و R2 على نفس الـ LAN، يعني ضحينا بجزء من الـ Redundancy.`);

  add(3, 'proof', 'الدليل: الحماية الأولى', `
    <div class="gallery g2">
      ${shot('p3-02-r2-passive', 'R2: تفعيل passive-interface وتبقي R3 فقط كجار', { tone: 'ok', hl: [[0, 55, 480, 15]] })}
      ${shot('p3-03-pc1-restored', 'PC1: عودة ping و trace للعمل', { tone: 'ok' })}
      ${shot('p3-01-rogue-shutdown', 'إغلاق ROGUE لعمل اختبار نظيف', {})}
      ${shot('p3-04-rogue-noshut', 'إعادة تشغيل ROGUE للاختبار', {})}
    </div>`,
    `لقطات التوثيق للجزء الثالث.`);

  /* ------------------------------ الجزء 4: الحماية الثانية ------------------------------ */
  add(4, 'goal', 'الجزء 4: طلب كلمة مرور من كل جار', opener(
    'تفعيل مصادقة MD5، فلا يُسمح بتكوين جيرة إلا للراوترات التي تمتلك المفتاح السري.',
    'md5',
    `<ul class="bullets">
       <li data-b="1">كل رسالة Hello تحمل الآن توقيع MD5 لمفتاح مشترك</li>
       <li data-b="2">مفتاح خاطئ أو مفقود = لا توجد جيرة أبداً</li>
       <li data-b="3">عكس الحماية الأولى: الجيران الشرعيون على الـ LAN يعملون بشكل طبيعي</li>
     </ul>`),
    `الحل التاني والأقوى: مصادقة MD5. كل رسالة Hello لازم تثبت إنها عارفة المفتاح السري.`);

  add(4, 'steps', 'الخطوات: تفعيل MD5 على الراوترين الشرعيين', `
    <div class="grid-2x2">
      <div data-b="1"><h4><i>1</i>R2: تفعيل MD5 وضبط المفتاح</h4>${term('R2', [
        ['c', 'R2(config-if)#', 'ip ospf authentication message-digest', { b: 1, hl: 'ok' }],
        ['c', 'R2(config-if)#', 'ip ospf message-digest-key 1 md5 Assem123', { b: 1, hl: 'ok' }],
        ['o', '%OSPF-5-ADJCHG: Nbr 10.0.13.1 ... Dead timer', { b: 1, hl: 'bad' }],
        ['o', 'expired', { b: 1, hl: 'bad' }],
      ])}</div>
      <div data-b="2"><h4><i>2</i>R1: نفس المفتاح فتعود الجيرة فوراً</h4>${term('R1', [
        ['c', 'R1(config-if)#', 'ip ospf authentication message-digest', { b: 2, hl: 'ok' }],
        ['c', 'R1(config-if)#', 'ip ospf message-digest-key 1 md5 Assem123', { b: 2, hl: 'ok' }],
        ['o', '%OSPF-5-ADJCHG: Nbr 10.0.23.1 ... LOADING to', { b: 2, hl: 'ok' }],
        ['o', 'FULL, Loading Done', { b: 2, hl: 'ok' }],
      ])}</div>
      <div data-b="3"><h4><i>3</i>إعادة توصيل الدخيل</h4>${term('ROGUE', [
        ['c', 'ROGUE(config-if)#', 'no shutdown', { b: 3 }],
        ['o', '%LINK-3-UPDOWN: ... changed state to up', { b: 3 }],
      ])}</div>
      <div data-b="4"><h4><i>4</i>الدخيل لا يملك المفتاح</h4>
        <p class="note bad">لم يُضبط أي مفتاح على الراوتر الدخيل. رسائل Hello القادمة منه بلا توقيع MD5، فيتجاهلها R1 و R2 بصمت.</p>
      </div>
    </div>
    <p class="footnote">عند تفعيل المفتاح على R2 فقط سقطت الجيرة لحظياً حتى تم ضبط نفس المفتاح على R1، ثم عادت فوراً.</p>`,
    `أمران على كل راوتر شرعي لتفعيل المصادقة وضبط المفتاح، وبعدها الدخيل يتم رفضه تماماً.`);

  add(4, 'result', 'النتيجة: رفض الدخيل ونظافة جدول التوجيه', `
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
        <div class="fact ok"><p>يظهر R2 و R3 فقط كجيران في R1، والدخيل غير موجود نهائياً.</p></div>
        <div class="fact ok" data-b="1"><p>المسار الافتراضي عاد إلى Metric 100 عبر R3.</p></div>
        <div class="fact ok" data-b="2"><p>عنوان السيرفر 10.3.3.10 عاد يطابق شبكة 10.3.3.0/24 الحقيقية.</p></div>
      </div>
    </div>`,
    `جدول الجيران وجدول التوجيه رجعوا نضاف تماماً والدخيل ملوش أي أثر.`);

  add(4, 'result', 'تأكيد: الخدمة كاملة لـ PC1 رغم تشغيل الدخيل', `
    ${term('PC1', [
      ['c', 'PC1> ', 'ping 10.3.3.10'],
      ['o', '84 bytes from 10.3.3.10 icmp_seq=3 ttl=62 time=65.550 ms', { hl: 'ok' }],
      ['c', 'PC1> ', 'ping 203.0.113.1', { b: 1 }],
      ['o', '84 bytes from 203.0.113.1 icmp_seq=1 ttl=254 time=47.254 ms', { b: 1, hl: 'ok' }],
      ['c', 'PC1> ', 'trace 203.0.113.1', { b: 2 }],
      ['o', ' 1  10.0.0.1    17.013 ms  15.850 ms  16.288 ms', { b: 2, hl: 'ok' }],
      ['o', ' 2  *10.0.13.2  48.798 ms (port unreachable)', { b: 2, hl: 'ok' }],
    ], { tone: 'ok', cls: 'small' })}
    <p class="banner ok" data-b="3">بعكس الحماية الأولى، تم هذا الاختبار والراوتر الدخيل متصل ويعمل فعلياً &mdash; وهو أقوى إثبات ممكن.</p>`,
    `أقوى إثبات في المشروع: الراوتر الدخيل شغال ومتوصل، ومع ذلك PC1 بيوصل للسيرفر والإنترنت بامتياز.`);

  add(4, 'proof', 'الدليل: الحماية الثانية', `
    <div class="gallery g3">
      ${shot('p4-01-r2-md5', 'R2: تفعيل مصادقة MD5 والمفتاح', { tone: 'ok', hl: [[0, 115, 480, 55]] })}
      ${shot('p4-04-r1-verify', 'R1: جيران ومسارات نظيفة بعد MD5', { tone: 'ok' })}
      ${shot('p4-06-pc1-verify', 'PC1: خدمة كاملة والدخيل متصل', { tone: 'ok' })}
    </div>`,
    `لقطات الإثبات للجزء الرابع.`);

  /* ------------------------------ Wireshark ------------------------------ */
  add(5, null, 'تحليل Wireshark: ماذا التقطنا؟', `
    <div class="cols c-55">
      <div class="gallery g2">
        ${shot('ws-01-capture-start', 'التقاط على منفذ R1 المتجه إلى Switch1 (البداية)', { crop: [460, 130, 980, 520] })}
        ${shot('ws-02-capture-later', 'نفس الالتقاط في وقت لاحق', { crop: [460, 130, 980, 520] })}
      </div>
      <div class="stats">
        <h3>ملف wireshark.pcapng (محلل بـ tshark)</h3>
        <ul>
          <li><b data-count="97">97</b>إطاراً خلال 204 ثوانٍ على منفذ R1</li>
          <li><b data-count="66">66</b>حزمة OSPF كلها من نوع <b>Hello</b> فقط</li>
          <li><b data-count="21">21</b>إطار Keepalive و <b data-count="10">10</b>إطارات CDP</li>
        </ul>
        <p class="note">تم هذا الالتقاط بعد تفعيل MD5 (الجزء 4)، لذا لا يحتوي على حزم الهجوم، لكنه يثبت شكل رسائل Hello المصادَق عليها.</p>
      </div>
    </div>`,
    `تحليل ملف wireshark.pcapng بيأكد إن كل حزم OSPF اللي اتلقطت بعد الحماية عبارة عن Hello فقط.`);

  add(5, null, 'Wireshark: رسالة Hello بمصادقة وبدون مصادقة', `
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
        <div class="fact ok"><b data-count="22">22</b><p>رسالة Hello من R1 و 22 من R2، كل واحدة تحمل توقيع MD5 بطول 16 بايت</p></div>
        <div class="fact ok" data-b="1"><p>رقم التسلسل (Sequence Number) يزداد باستمرار لمنع هجمات إعادة الإرسال (Replay)</p></div>
        <div class="fact bad" data-b="2"><b data-count="0">0</b><p>رسالة الدخيل بدون مصادقة يكون نوعها <b>0 (Null)</b> وحجمها 90 بايت بدل 134</p></div>
      </div>
    </div>`,
    `المقارنة الجوهرية في الحزمة: Auth Type 2 مع MD5 ورقم تسلسل متزايد مقابل Auth Type 0 الفارغ عند الدخيل.`);

  /* ------------------------------ الخلاصة ------------------------------ */
  add(6, null, 'مقارنة: قبل وأثناء وبعد الهجوم', `
    <table class="compare">
      <thead><tr><th>على راوتر R1</th><th class="c-ok">قبل (الوضع السليم)</th><th class="c-bad">أثناء الهجوم</th><th class="c-ok">بعد الحماية</th></tr></thead>
      <tbody>
        <tr><td>المسار الافتراضي 0.0.0.0/0</td><td class="c-ok">metric 100, via R3</td><td class="c-bad">metric 1, via ROGUE</td><td class="c-ok">metric 100, via R3</td></tr>
        <tr><td>مسار السيرفر</td><td class="c-ok">10.3.3.0/24, via R3</td><td class="c-bad">10.3.3.10/32, via ROGUE</td><td class="c-ok">10.3.3.0/24, via R3</td></tr>
        <tr><td>PC1 &rarr; 10.3.3.10</td><td class="c-ok">رد سليم، ttl=62</td><td class="c-bad">host unreachable</td><td class="c-ok">رد سليم، ttl=62</td></tr>
        <tr><td>PC1 &rarr; 203.0.113.1</td><td class="c-ok">رد سليم، ttl=254</td><td class="c-bad">unreachable + redirect</td><td class="c-ok">رد سليم، ttl=254</td></tr>
      </tbody>
    </table>`,
    `جدول واحد يلخص القصة كلها: قبل الهجوم، أثناء الهجوم، وبعد الحماية.`);

  add(6, null, 'الحماية الأولى مقابل الحماية الثانية', `
    <div class="cols c-vs2">
      <div class="protcard a">
        <h3>A: passive-interface</h3>
        <ul>
          <li class="ok">بسيطة، سطر واحد على كل راوتر</li>
          <li class="ok">تمنع أي جيرة نهائياً على المنفذ</li>
          <li class="bad">تعطل الجيرة الشرعية بين R1 و R2 على الـ LAN</li>
          <li class="bad">لا تحمي المنافذ غير الصامتة</li>
        </ul>
      </div>
      <div class="protcard b">
        <h3>B: مصادقة MD5</h3>
        <ul>
          <li class="ok">الجيران الشرعيون يعملون بشكل طبيعي</li>
          <li class="ok">تحمي حتى لو شارك المهاجم نفس المنفذ</li>
          <li class="bad">تتطلب توزيع ومزامنة المفاتيح على الراوترات</li>
          <li class="bad">خوارزمية MD5 قديمة؛ توجد بدائل SHA في IOS الأحدث</li>
        </ul>
      </div>
    </div>
    <div class="banner" data-b="1">أفضل ممارسة: استخدام الطريقتين معاً، مع تفعيل Port Security أو 802.1X على منافذ الـ Switch لمنع أي جهاز غريب من الاتصال أصلاً.</div>`,
    `أفضل حل عملي هو الدمج بين الطريقتين مع تأمين منافذ الـ Switch نفسه.`);

  add(6, null, 'الدروس المستفادة', `
    <ul class="bullets big">
      <li data-b="1">بروتوكول OSPF يثق افتراضياً؛ تطابق الإعدادات لا يعني التحقق من الهوية.</li>
      <li data-b="2">هجوم التوجيه لا يحتاج ثغرة برمجية، فقط كابل وإعدادات مطابقة.</li>
      <li data-b="3">قاعدة أطول تطابق (/32) تتغلب بصمت على الـ Metric والمسافة الإدارية.</li>
      <li data-b="4">كل إجراء أمني له ثمن: passive-interface ضحّى بالتكرارية على الـ LAN.</li>
      <li data-b="5">المصادقة (Authentication) هي الحل القابل للتوسع دون كسر تصميم الشبكة.</li>
    </ul>`,
    `أهم خمس نقاط خرجنا بيها كفريق من التجربة العملية دي.`);

  add(6, null, 'شكراً لكم', `
    <div class="closing">
      <h1>شكراً لحسن استماعكم</h1>
      <p>هل توجد أي أسئلة؟</p>
    </div>`,
    `شكراً لحضراتكم، وجاهزين لأي أسئلة أو عرض عملي مباشر لأي جزء في المعمل.`);

  window.SLIDES_AR = slides;
  window.SLIDE_PARTS_AR = PARTS_AR;
  window.STAGES_AR = STAGES_AR;
})();
