// Dive II: the home page's flight, made short. The block of strata already hangs far off behind the
// greeting, turning slowly. One scroll does it all: the letters pour down into the block while the camera
// flies to it and through it, and the work floats up out of it into place, one under another as on the live home. There is no
// stop on the way, and no empty stretch after the block. From the work on the page scrolls like a page.
// Dive III (lab/dive-3) is the same page with Depth's way in: window.DIVE = { through: true } keeps the letters whole,
// the camera flies up to the name and through it, and the block comes up out of the dark behind it.
// A copy of assets/js/dive.js (the live home), on the same shell (bkit.js); ?cols=2 hangs the work two to a row.
(function () {
  // the live projects' marks, the same as on the case pages' buttons
  var IC = {
    apple: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z"/></svg>',
    web: '<svg class="web" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.6 2.6 3.9 5.8 3.9 9.5s-1.3 6.9-3.9 9.5c-2.6-2.6-3.9-5.8-3.9-9.5S9.4 5.1 12 2.5z"/></svg>'
  };
  var CASES = [
    { img: '../../assets/images/halliburton/halliburton-hero.webp', name: 'Data Marketplace · Halliburton', short: 'Halliburton', line: 'Cut data search from weeks to minutes', href: '../../cases/halliburton/' },
    { img: '../../assets/images/rebalancer/rebalancer-poster-flow3.jpg', film: ['../../assets/images/rebalancer/rebalancer-flow3-960.mp4', '../../assets/images/rebalancer/rebalancer-flow3-1280.mp4', '../../assets/images/rebalancer/rebalancer-flow3-1600.mp4'], filmW: [960, 1280, 1600], aspect: 16 / 10, name: 'Rebalancer', line: 'Built solo, shipped to App Store', href: '../../cases/rebalancer/', links: [['App Store', 'https://apps.apple.com/app/id6767200669', IC.apple]] },
    { img: '../../assets/images/dobrodoc/dobrodoc-cover-v3.webp', name: 'DobroDoc+', line: 'Cut booking time 40% in usability tests', href: '../../cases/dobrodoc/', links: [['App Store', 'https://apps.apple.com/app/id1483029353', IC.apple], ['Google Play', 'https://play.google.com/store/apps/details?id=domus.dobrodoc', IC.play]] },
    { img: '../../assets/images/dopas/dopas-cover-v3.webp', name: 'dopas.dp.ua', line: 'Launched from zero, now generating revenue', href: '../../cases/dopas/', links: [['Website', 'https://www.dopas.dp.ua/', IC.web]] },
    // no case page yet: the film is the preview and the label goes to the live site.
    // section: a title over the column from this case on; aspect: the plane keeps the film's own frame
    { img: '../../assets/images/ertori/ertori-poster-light.jpg', film: ['../../assets/images/ertori/ertori-film-light-720.mp4', '../../assets/images/ertori/ertori-film-light-1080.mp4'], aspect: 16 / 9,
      section: 'Indie projects', name: 'Ertori', line: 'All your apps and sites. One screen.', href: 'https://ertori.com/', external: true, cta: IC.web + 'Visit website ↗' },
    // filmW: the cuts' widths, smallest first; the plane gets the first one as wide as it is seen
    { img: '../../assets/images/wobl/wobl-poster-keynote.jpg', film: ['../../assets/images/wobl/wobl-keynote-960.mp4', '../../assets/images/wobl/wobl-keynote-1280.mp4', '../../assets/images/wobl/wobl-keynote-1600.mp4'], filmW: [960, 1280, 1600], aspect: 16 / 10, name: 'Wobl: Party Games', short: 'Wobl', line: 'Fifteen party games for one phone.', href: 'https://apps.apple.com/app/id6792764513', external: true, cta: IC.apple + 'App Store ↗' }
  ];
  var N = CASES.length;
  var PALETTE = ['#F2D3A0', '#E7A96B', '#C96B4B', '#8E3B46', '#4B3A5C', '#2F5D7C', '#3E9C9C', '#9ED8C8'];
  // stages: 0 hello · 2 the top of the work · 3 its bottom · 4 contact. 1 is halfway along the flight, not a
  // place to stop: the shell counts stages whole, so its stop is pointed at whichever end the reader is
  // heading for (see heading()). Between 2 and 3 the work scrolls like a page: no stops, nothing settles there
  var TOP = 2, END = 3, LAST = 4;
  // the flight from the greeting to the work, in screens of scroll
  var THROUGH = !!(window.DIVE && window.DIVE.through);
  var FLIGHT = THROUGH ? 1.7 : 1.45;
  // past the last case the page keeps scrolling the same way, one to one, down to the planet below it
  var END_RUN = 1;
  // the block: how wide (from its middle), where its front and back faces are, and how far down it hangs;
  // and where the camera ends up, just behind it, with the work in front. Set for the screen by layout()
  var BLOCK = { x: 900, zf: 0, zb: 0, y: 0 }, Z_CAM = 0, Z_COL = 0;
  // how bright the block is while it is far off (a phone on its side has no room for it under the greeting)
  var FAR_LIT = 1;
  var TWO = /[?&]cols=2\b/.test(location.search);
  // The work's layout and the scroll track, for a screen size. It is worked out before the shell
  // measures the track (and again for a new size) so the scroll through the work can be one to one:
  // a screen of scroll moves it a screen. keys and stops are changed in place: the shell holds them
  var COL = {}, keys = [], stops = [], DUST_K = 1, laid = '';
  function layout(W, H, mob) {
    if (laid === W + 'x' + H + mob) return;
    laid = W + 'x' + H + mob;
    var F0 = H * 0.96, k = mob ? 1 : 0.8, gx = 28; // k: world to screen where the work is read
    // one under another, as wide as on the live home (a tablet has room for them wider); two to a row only when
    // asked for, and where each is still wide enough for its whole label
    var pw = Math.min(W * 0.82, W >= 1100 ? W - 340 : W, Math.max(1240, W * 0.6), H * 0.5 * 3.2 + gx), cols = 2;
    if (mob || !TWO || (pw - gx) / 2 < 440) { cols = 1; pw = mob ? W * 0.92 : Math.min(W < 1100 ? W - 270 : W * 0.46, H * 0.62 * 1.6); }
    COL.cols = cols; COL.gw = pw / k; COL.d = F0 / k;

    // the block is a phone's size on a phone, and hangs where the greeting leaves room for it, a little
    // below the middle of the screen
    BLOCK.x = mob ? 430 : 900; BLOCK.zf = mob ? -2000 : -2300; BLOCK.zb = BLOCK.zf - (mob ? 620 : 1000);
    BLOCK.y = -(H * (mob ? 0.088 : H < 800 ? 0.095 : 0.13)) * (F0 - BLOCK.zf) / F0 + 176;
    Z_CAM = BLOCK.zb - 140; Z_COL = Z_CAM - COL.d;
    // the first row's top stands at 22% of the screen (lower on a short one, clear of the title above it)
    var topAt = Math.max(0.22, 120 / H);
    COL.top = BLOCK.y - 150;
    // rows top to bottom. The pictures of a row share its height, whatever their shapes; under each row
    // there is room for its labels, and more above a row that opens a section, for the section's title
    var y = COL.top + (0.5 - topAt) * H / k, gap = (mob ? 120 : H < 500 ? 110 : 96) / k, row = [], g = gx / k;
    COL.xs = []; COL.ys = []; COL.ws = []; COL.hs = [];
    function hang() {
      var sum = 0, n = row.length, i;
      for (i = 0; i < n; i++) sum += row[i].a;
      var h = Math.min((COL.gw - g * (n - 1)) / sum, n < cols ? (COL.gw - g) / 3.2 : 1e9), x = -COL.gw / 2;
      for (i = 0; i < n; i++) {
        var w = h * row[i].a, c = row[i].k;
        COL.xs[c] = x + w / 2; COL.ys[c] = y - h / 2; COL.ws[c] = w; COL.hs[c] = h;
        x += w + g;
      }
      y -= h + gap; row = [];
    }
    for (var c = 0; c < N; c++) {
      if (row.length === cols || row.length && CASES[c].section) hang();
      if (c && CASES[c].section) y -= (mob ? 76 : cols > 1 ? 84 : 116) / k;
      row.push({ k: c, a: CASES[c].aspect || (mob ? 1.3 : 1.6) });
    }
    hang();
    // the camera's height with the last row's bottom at 74%
    COL.bottom = y + gap + 0.24 * H / k; COL.run = (COL.top - COL.bottom) * k / H;

    // the scroll track, in screens
    var pos = 0.06;
    keys.length = 0; stops.length = 0;
    // the first push answers at once: three notches of a wheel and the flight is on its way
    keys.push([0, 0], [pos, 0], [pos + FLIGHT * 0.19, 0.5]); stops.push(0, 0);
    [[FLIGHT, TOP], [COL.run, END], [END_RUN, LAST]].forEach(function (r) { pos += r[0]; keys.push([pos, r[1]]); stops.push(pos); });
    keys.forEach(function (kk) { kk[0] /= pos; });
    for (var i = 2; i < stops.length; i++) stops[i] /= pos;
    heading(false);
    // Matter's dust slides about a screen per screen of its own track; this one is longer
    DUST_K = pos / 3.8;
    // the track is as long as the flight
    document.querySelector('.track').style.height = ((pos + 1) * 100) + 'vh';
  }
  // let go of mid-flight, the page finishes the way it was going: on to the work, or (once the reader has
  // been there) back to the greeting. A quarter of the way is enough to be taken the rest of it
  function heading(home) { stops[1] = home ? 0 : stops[2]; }
  // a phone held upright gets the phone's layout; on its side it is laid out like a small screen
  function upright(W, H) { return W < 760 && H > W; }
  // the top of the closing words on the shortest viewport a phone's toolbar leaves: they stand on its bottom
  // (with the toolbar out), while the canvas, and the planet on it, is as tall as the viewport gets
  function capTop(H) {
    var cap = document.querySelector('.cap-end');
    if (!cap) return H;
    var p = document.createElement('div');
    p.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none';
    document.body.appendChild(p);
    var sv = Math.min(p.offsetHeight || innerHeight, innerHeight);
    p.remove();
    return sv - parseFloat(getComputedStyle(cap).bottom) - cap.offsetHeight;
  }
  layout(innerWidth, window.Perf ? Perf.vh() : innerHeight, upright(innerWidth, window.Perf ? Perf.vh() : innerHeight));

  var VS = [
    (THROUGH ? '#define THROUGH\n' : '') + 'precision highp float;',
    'attribute vec3 aPos; attribute vec3 aCol; attribute vec4 aInfo; attribute vec3 aAlt;',
    'uniform mat4 uView, uProj; uniform float uT, uDpr, uFocus, uF, uNear, uMaxSize, uIn, uStage, uFly, uScroll, uDim;',
    'uniform vec2 uRes, uMouse; uniform float uMouseOn; uniform vec3 uWave, uGlobe; uniform vec2 uGlobeRot; uniform vec4 uTurn;',
    'varying vec3 vC; varying float vA; varying float vSoft;',
    'vec3 turn(vec3 q){ q.z -= uTurn.z; return vec3(q.x * uTurn.x + q.z * uTurn.y, q.y, -q.x * uTurn.y + q.z * uTurn.x + uTurn.z); }',
    'void main(){',
    '  float kind = aInfo.x, grp = aInfo.y, rnd = aInfo.z, rnd2 = aInfo.w;',
    '  vec3 p = aPos; vec3 col = aCol; float lit = 1.0, base = 1.6 + rnd * 1.2, bk = 1.0, a0 = 1.0, intro = uIn, fog = 1300.0; vSoft = 0.0;',
    '  float near = smoothstep(0.15, 1.0, uStage);',
    // stars: the flight's, so they come in as it starts (the greeting stands on Matter's dust alone)
    '  if (kind < 0.5) { lit = 0.55 + 0.45 * sin(uT * (0.5 + rnd * 2.0) + rnd * 30.0); a0 = smoothstep(0.1, 0.5, uStage); }',
    '  else if (kind < 1.5) {',
    // the greeting: on load it condenses out of a scatter; the first scroll pours it into the strata
    '    float inn = clamp(uIn * 1.6 - rnd2 * 0.6, 0.0, 1.0); inn = 1.0 - pow(1.0 - inn, 3.0);',
    '    vec3 letter = aAlt + vec3(sin(uT * 0.8 + rnd * 6.28), cos(uT * 0.7 + rnd2 * 6.28), 0.0) * 1.4;',
    '    letter += vec3((rnd - 0.5) * uRes.x * 1.3, (rnd2 - 0.5) * uRes.y * 1.3, (rnd - rnd2) * 500.0) * (1.0 - inn);',
    // (Dive III: the name stays as it is; its grains grow and open into soft discs as the camera reaches it)
    '  #ifdef THROUGH',
    '    p = letter; col = vec3(0.82, 0.86, 0.95) * (0.55 + 0.45 * rnd) * uDim;',
    '    float open = smoothstep(0.4, 0.66, uStage); col *= mix(1.0, 1.25, open);',
    '    base = mix(1.7, 1.15, smoothstep(0.1, 0.5, uStage)); bk = open; intro = 1.0; vSoft = 1.0 - open;',
    '  #else',
    '    float t = clamp((clamp(uStage * 1.05, 0.0, 1.0) - rnd2 * 0.4) / 0.6, 0.0, 1.0); t = t * t * (3.0 - 2.0 * t);',
    '    vec3 strat = aPos; strat.y += sin(strat.x * 0.004 + uT * 0.5 + grp) * 5.0; strat = turn(strat);',
    '    p = mix(letter, strat, t);',
    '    float fly = sin(t * 3.14159) * uFly;',
    '    p.xy += (vec2(rnd, fract(rnd * 7.13 + rnd2)) - 0.5) * 320.0 * fly;',
    '    p.y -= fly * 300.0 * rnd2;',
    // Matter's letters: fine soft grains, their brightness spread wide
    // (dimmed by their number, as Matter does, so many overlapping grains stay grey rather than burn white)
    '    col = mix(vec3(0.82, 0.86, 0.95) * (0.55 + 0.45 * rnd) * uDim, aCol, t);',
    '    base = mix(1.7, base, t); bk = t; intro = 1.0; vSoft = 1.0 - t;',
    '  #endif',
    '  }',
    '  else if (kind < 2.5) {',
    // the rest of the block is there from the start, far off behind the greeting: small sharp grains, without
    // the bokeh or the dark that distance brings; it comes up to full light as the camera nears it
    '    p.y += sin(p.x * 0.004 + uT * 0.5 + grp) * 5.0; p = turn(p);',
    '    a0 = mix(uTurn.w * smoothstep(0.35, 1.0, uIn), 1.0, near); bk = near; fog = mix(9000.0, 1300.0, near);',
    '  #ifdef THROUGH',
    '    a0 = smoothstep(0.42, 0.95, uStage); bk = near * 0.3; fog = 2600.0;',
    '  #endif',
    '  }',
    '  else if (kind < 3.5) {',
    '    a0 = smoothstep(2.95, 3.35, uStage);',
    '    vec3 d = p - uGlobe; float ga = uGlobeRot.x;',
    '    d = vec3(d.x * cos(ga) + d.z * sin(ga), d.y, -d.x * sin(ga) + d.z * cos(ga));',
    '    float gb = uGlobeRot.y; d = vec3(d.x, d.y * cos(gb) - d.z * sin(gb), d.y * sin(gb) + d.z * cos(gb));',
    '    p = uGlobe + d;',
    '  }',
    '  vec4 clip; vec2 s; float size, alpha;',
    '  if (kind > 3.5) {',
    // dust, as in Matter: never part of the world, it drifts on the screen and slides with the scroll
    '    s = aPos.xy;',
    '    s.x += sin(uT * 0.07 + rnd2 * 6.28) * 24.0;',
    '    s.y = mod(s.y - uScroll * uRes.y * (0.4 + rnd * 1.2) - uT * (2.0 + fract(rnd * 13.7) * 6.0), uRes.y);',
    '    col *= 0.5 + 0.5 * sin(uT * (0.6 + rnd2) + rnd * 6.28);',
    '    size = 1.0 + fract(rnd2 * 7.9) * 1.6; alpha = uIn; vSoft = 1.0;',
    '    clip = vec4(0.0, 0.0, 0.0, 1.0);',
    '  } else {',
    '    vec4 v = uView * vec4(p, 1.0); float d = -v.z;',
    '    clip = uProj * v;',
    '    vec2 ndc = clip.xy / clip.w; s = (ndc * 0.5 + 0.5) * uRes; s.y = uRes.y - s.y;',
    // perspective size, plus a disc that opens away from the focus; the letters stay sharp
    '    float persp = uF / max(d, 1.0), blur = abs(d - uFocus) / uFocus;',
    '    size = base * persp + blur * blur * 14.0 * bk;',
    '    alpha = min(1.0, 7.0 / (size * size));',
    '    alpha *= exp(-max(d - uFocus, 0.0) / fog) * smoothstep(uNear * 0.25, uNear, d) * a0 * intro;',
    '    size = min(size, uMaxSize);',
    '  }',
    // the cursor parts the field and a click sends a ring through it, as in Matter
    '  vec2 dm = s - uMouse; float push = smoothstep(150.0, 0.0, length(dm)) * uMouseOn;',
    '  s += normalize(dm + 0.0001) * push * 46.0;',
    '  float age = uT - uWave.z; vec2 dw = s - uWave.xy;',
    '  float ring = exp(-pow((length(dw) - age * 900.0) / 60.0, 2.0)) * max(0.0, 1.0 - age / 1.3);',
    '  s += normalize(dw + 0.0001) * ring * 38.0;',
    '  clip.xy = (vec2(s.x / uRes.x, 1.0 - s.y / uRes.y) * 2.0 - 1.0) * clip.w;',
    '  vC = (col * lit + (push + ring) * 0.22) * alpha; vA = alpha;',
    '  gl_PointSize = size * uDpr * (1.0 + push * 0.8 + ring * 0.6);',
    '  gl_Position = clip;',
    // a point that can't be seen costs nothing: off the screen, no pixels drawn
    '  if (alpha < 0.003) { gl_PointSize = 0.0; gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }',
    '}'
  ].join('\n');
  var FS = [
    'precision mediump float;',
    'varying vec3 vC; varying float vA; varying float vSoft;',
    'void main(){',
    '  float r = length(gl_PointCoord - 0.5);',
    '  float m = mix(1.0 - smoothstep(0.36, 0.5, r), 1.0 - smoothstep(0.2, 0.5, r), vSoft);',
    '  gl_FragColor = vec4(vC * m, vA * m);',
    '}'
  ].join('\n');
  // each case is a real picture on a plane, sharp at the screen's own resolution, with rounded
  // corners; far off it is lost in the dark, and it fades as it slips past the camera
  var QVS = [
    'attribute vec3 aPos; attribute vec2 aUv;',
    'uniform mat4 uView, uProj; uniform float uLift, uNear, uFocus; uniform vec3 uAt; uniform vec2 uTilt;',
    'varying vec2 vUv; varying float vFog;',
    'void main(){',
    '  vec3 p = uAt + vec3(aPos.x, aPos.y * uTilt.x, uLift - aPos.y * uTilt.y);',
    '  vec4 v = uView * vec4(p, 1.0); float d = -v.z;',
    '  vFog = exp(-max(d - uFocus, 0.0) / 2600.0) * smoothstep(uNear * 0.3, uNear * 0.9, d);',
    '  vUv = aUv; gl_Position = uProj * v;',
    '}'
  ].join('\n');
  var QFS = [
    'precision mediump float;',
    'uniform sampler2D uTex; uniform float uAlpha, uLit, uRad; uniform vec2 uSize; uniform vec3 uTop;',
    'varying vec2 vUv; varying float vFog;',
    'void main(){',
    '  vec2 q = abs((vUv - 0.5) * uSize) - (uSize * 0.5 - uRad);',
    '  float sd = length(max(q, 0.0)) - uRad;',
    // scrolling up under the bar, a picture dissolves into the dark rather than show through it
    '  float fromTop = uTop.x - gl_FragCoord.y;',
    '  float a = uAlpha * vFog * (1.0 - smoothstep(-1.0, 1.0, sd)) * smoothstep(uTop.y, uTop.z, fromTop);',
    '  gl_FragColor = vec4(texture2D(uTex, vUv).rgb * uLit * a, a);',
    '}'
  ].join('\n');

  var gl, prog, qprog, U = {}, QU = {}, A = {}, buffers = {}, count = 0, F = 800, images = [], films = [], planes = [];
  var view = new Float32Array(16), proj = new Float32Array(16);
  var ATTRS = [['aPos', 3], ['aCol', 3], ['aInfo', 4], ['aAlt', 3]];
  var PAL = PALETTE.map(function (h) { return BKit.hex(h); });
  // what each frame works out, kept from frame to frame rather than made anew sixty times a second
  var E = [0, 0, 0], T = [0, 0, 0], PT = { x: 0, y: 0 };
  var rects = CASES.map(function () { return { ok: false, x: 0, y: 0, w: 0, h: 0 }; });
  var tags = CASES.map(function () { return { x: -1e4, y: -1e4, w: 0, top: 0, o: 0 }; });

  function perspective(fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
  }
  // the camera at e looking at t, written into m (world up is +y)
  function lookAt(m, e, t) {
    var zx = e[0] - t[0], zy = e[1] - t[1], zz = e[2] - t[2], zl = Math.hypot(zx, zy, zz);
    zx /= zl; zy /= zl; zz /= zl;
    var xx = zz, xz = -zx, xl = Math.hypot(xx, xz);
    xx /= xl; xz /= xl;
    var yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
    m[0] = xx; m[1] = yx; m[2] = zx; m[3] = 0;
    m[4] = 0; m[5] = yy; m[6] = zy; m[7] = 0;
    m[8] = xz; m[9] = yz; m[10] = zz; m[11] = 0;
    m[12] = -(xx * e[0] + xz * e[2]); m[13] = -(yx * e[0] + yy * e[1] + yz * e[2]); m[14] = -(zx * e[0] + zy * e[1] + zz * e[2]); m[15] = 1;
  }
  // a world point to the screen, into PT; false when it is behind the camera
  function project(x, y, z, W, H) {
    var v = view, q = proj;
    var vx = v[0] * x + v[4] * y + v[8] * z + v[12];
    var vy = v[1] * x + v[5] * y + v[9] * z + v[13];
    var cw = -(v[2] * x + v[6] * y + v[10] * z + v[14]);
    if (cw <= 1) return false;
    PT.x = (q[0] * vx / cw * 0.5 + 0.5) * W; PT.y = (1 - (q[5] * vy / cw * 0.5 + 0.5)) * H;
    return true;
  }
  // the strata's layer boundaries
  function yb(L, x, z) {
    return BLOCK.y - L * 44 + Math.sin(x * 0.004 + L * 0.7) * 16 + Math.sin(z * 0.005 + L) * 12 + Math.cos((x + z) * 0.002) * 9;
  }
  function catmull(out, p0, p1, p2, p3, t) {
    var t2 = t * t, t3 = t2 * t;
    for (var i = 0; i < 3; i++) out[i] = 0.5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3);
  }
  function lerp3(out, a, b, f) { for (var i = 0; i < 3; i++) out[i] = a[i] + (b[i] - a[i]) * f; }
  // a style written only when it changes
  function css(el, k, v) { var c = el._s || (el._s = {}); if (c[k] !== v) { c[k] = v; el.style[k] = v; } }
  function smooth(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  // how many points Matter (matter.html) draws its greeting with: one per pixel sampled from its four
  // covers, so it depends on the screen. Kept in step with Matter's build()
  function matterCount(W, H, mobile) {
    var gw = mobile ? W * 0.92 : Math.min(W * 0.82, W >= 1100 ? W - 340 : W, 1240);
    var gh = mobile ? Math.min(H * 0.6, gw * 1.3) : Math.min(H * 0.64, gw * 0.62);
    var gap = mobile ? 12 : 22, labelH = mobile ? 34 : 54;
    var cw = (gw - gap) / 2, chh = (gh - gap - labelH * 2) / 2;
    var sp = Math.max(2.2, Math.sqrt((cw * chh * 4) / (mobile ? 32000 : 120000)));
    return Math.floor(cw / sp) * Math.floor(chh / sp) * 4;
  }
  var hintAt = -1;

  // how far each picture has come up out of the block to its place: one after another, all of them there
  // as the flight ends. From then on they scroll away like a page
  var ups = CASES.map(function () { return 0; }), spot = { x: 0, y: 0, z: 0, c: 1, s: 0 };
  function rise(k, stage) { return Math.max(0, Math.min(1, (stage - 0.82 - k * 0.07) / 0.78)); }
  // where picture k is when it has come this far, into spot: it starts low in the block and far behind its place, lying back
  function placeOf(k, c, u, reduce) {
    var b = 1 - u; b = reduce ? 0 : b * b * b;
    spot.x = c.center[0]; spot.y = c.center[1] - b * 380; spot.z = c.center[2] - b * 900;
    spot.c = Math.cos(b * 0.9); spot.s = Math.sin(b * 0.9);
  }
  // the labels and the title come once the pictures have all but arrived
  function shown(stage) { return smooth((stage - 1.6) / 0.35); }
  // every case can be opened the whole time the work is up
  function openable(stage) { return shown(stage) > 0.9; }

  var renderer = {
    init: function () {
      if (!this.initGL()) return false;
      return true;
    },
    // after the GL context was lost and given back: everything on the GPU is made again
    restore: function (env) { if (this.initGL()) this.build(env); },
    initGL: function () {
      var canvas = document.getElementById('gl');
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' });
      if (!gl) return false;
      function sh(type, src) {
        var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      }
      function link(vs, fs) {
        var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
        gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
        return p;
      }
      prog = link(VS, FS); qprog = link(QVS, QFS);
      ['uView', 'uProj', 'uT', 'uDpr', 'uFocus', 'uF', 'uNear', 'uMaxSize', 'uIn', 'uStage', 'uFly', 'uScroll', 'uDim', 'uRes', 'uMouse', 'uMouseOn', 'uWave', 'uGlobe', 'uGlobeRot', 'uTurn']
        .forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
      ['aPos', 'aCol', 'aInfo', 'aAlt'].forEach(function (n) { buffers[n] = gl.createBuffer(); A[n] = gl.getAttribLocation(prog, n); });
      ['uView', 'uProj', 'uLift', 'uNear', 'uFocus', 'uTex', 'uAlpha', 'uLit', 'uRad', 'uSize', 'uTop', 'uAt', 'uTilt'].forEach(function (n) { QU[n] = gl.getUniformLocation(qprog, n); });
      QU.aPos = gl.getAttribLocation(qprog, 'aPos'); QU.aUv = gl.getAttribLocation(qprog, 'aUv');
      planes = [];
      for (var k = 0; k < N; k++) planes.push({ buf: gl.createBuffer(), tex: gl.createTexture() });
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND);
      return true;
    },
    // the greeting needs only its font; the pictures come in behind it, long before the column is reached
    load: function (tick) {
      var self = this;
      images = CASES.map(function (c, k) {
        var im = new Image();
        // decoded off the main thread first, so the upload doesn't stall the greeting
        im.onload = function () { (im.decode ? im.decode() : Promise.resolve()).catch(function () {}).then(function () { if (self.cases) self.picture(k); }); };
        im.src = c.img;
        return im;
      });
      // a film: its poster above stands in until it plays. The element sits in the page, unseen (a phone
      // may not decode a video that isn't in it); nothing loads before its plane is near
      films = CASES.map(function (c) {
        if (!c.film) return null;
        var v = document.createElement('video'), f = { el: v, fresh: false, want: false, blocked: false, loading: false };
        v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
        v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
        v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
        // the larger cut only where the plane is seen that large in device px
        var seen = innerWidth * Math.min(2, devicePixelRatio || 1) * (innerWidth < 760 ? 0.92 : COL.cols > 1 ? 0.4 : 0.5), cut = c.film.length - 1;
        if (c.filmW) { while (cut > 0 && c.filmW[cut - 1] >= seen * 0.95) cut--; } else cut = seen > 1300 ? 1 : 0;
        v.dataset.src = c.film[cut];
        // a new frame is uploaded only when the film has one (where the browser can say so)
        if (v.requestVideoFrameCallback) { var onFrame = function () { f.fresh = true; v.requestVideoFrameCallback(onFrame); }; v.requestVideoFrameCallback(onFrame); }
        document.body.appendChild(v);
        return f;
      });
      // with autoplay off (a phone in Low Power Mode) a film on the screen starts at the next touch,
      // inside the touch's own handler, as the browser requires
      function wake() {
        films.forEach(function (f) {
          if (f && f.blocked && f.want) { f.blocked = false; var pr = f.el.play(); if (pr && pr.catch) pr.catch(function () { f.blocked = true; }); }
        });
      }
      addEventListener('touchend', wake, { passive: true });
      addEventListener('click', wake);
      // a hidden tab draws nothing, so its films stop too (they start again with the frames)
      document.addEventListener('visibilitychange', function () { if (document.hidden) films.forEach(function (f) { if (f) f.el.pause(); }); });
      return (document.fonts ? document.fonts.load('700 100px Inter') : Promise.resolve()).then(function () { tick(1); });
    },
    // a case's picture, cropped to its plane at the size it is seen on the screen, onto the GPU
    picture: function (k) {
      var img = images[k];
      if (!img.complete || !img.naturalWidth) return;
      var cw = this.cases[k].w * this.texScale, ch = this.cases[k].h * this.texScale, dpr = this.texDpr;
      var ia = img.naturalWidth / img.naturalHeight, ra = cw / ch;
      var sw = ia > ra ? img.naturalHeight * ra : img.naturalWidth, shh = ia > ra ? img.naturalHeight : img.naturalWidth / ra;
      var tc = document.createElement('canvas'); tc.width = Math.round(cw * dpr); tc.height = Math.round(ch * dpr);
      tc.getContext('2d').drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - shh) / 2, sw, shh, 0, 0, tc.width, tc.height);
      gl.bindTexture(gl.TEXTURE_2D, planes[k].tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc);
      // not a power of two, so no mipmaps: linear is enough at the sizes the column is seen at
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      // (a film's next frame goes in whole again: the texture is the picture's size now)
      planes[k].ready = true; planes[k].fw = 0;
    },
    // a film's newest frame onto its plane's texture, straight from the video
    frameOf: function (k) {
      var v = films[k].el, p = planes[k];
      gl.bindTexture(gl.TEXTURE_2D, p.tex);
      if (p.fw === v.videoWidth) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, v);
      else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); p.fw = v.videoWidth; }
      p.ready = true;
    },
    // a film starts loading a few screens before its plane comes up, plays only while the plane is on
    // the screen (where this frame put it), and its frames go onto the plane as they come
    film: function (k, q, H) {
      var f = films[k], v = f.el, r = rects[k];
      if (q > 0.002 && r.ok && r.y < H * 3 && !f.loading) { f.loading = true; v.preload = 'auto'; v.src = v.dataset.src; }
      f.want = q > 0.002 && r.ok && r.y < H && r.y + r.h > 0;
      if (f.want && v.paused && !f.blocked && !f.asking) {
        f.asking = true;
        var pr = v.play();
        // (only a refusal waits for a touch; a start cut short by a pause is simply tried again)
        if (pr && pr.then) pr.then(function () { f.asking = false; }, function (e) { f.asking = false; f.blocked = e && e.name === 'NotAllowedError'; });
        else f.asking = false;
      } else if (!f.want && !v.paused) v.pause();
      if (!v.paused && v.readyState >= 2 && (f.fresh || !v.requestVideoFrameCallback)) { f.fresh = false; this.frameOf(k); }
    },
    build: function (env) {
      // mobile: a phone's point budget; up: a phone held upright, for the layout
      var W = env.W, H = env.H, mobile = env.mobile, up = upright(W, H), R = Math.random, i;
      F = H * 0.96;
      layout(W, H, up);
      this.up = up;
      // the greeting, each point with a place waiting for it in the strata; exactly as many grains
      // as Matter draws its greeting with on this screen, scattered as Matter scatters them
      var g = BKit.greeting(W, H, up), gn = g.length / 2, names = matterCount(W, H, up);
      // the planet's size; on a phone or a tablet, as many of its points as keep them as close together as
      // a desktop's (an upright iPhone's 7000 match it), or on a smaller planet they pile up into a white ball
      var touch = !!(window.Perf && Perf.touch), gr = Math.min(W, H) * (up ? 0.36 : H < 400 ? 0.22 : 0.27);
      // where it stands on the screen at the end (1.5F deep, a world unit is 1/1.5 px): its centre from the top and
      // its radius. It keeps clear of the closing words, wherever a toolbar or a zoomed page leaves them, and of the
      // bar: it rises first, and only gets smaller where there is no room left to rise
      var pc = H * (H < 500 ? 0.34 : 0.42), pr = gr / 1.5, lo = capTop(H) - (env.mobile ? 32 : 24), hi = env.mobile ? 104 : 120;
      if (pc + pr > lo) {
        pc = Math.max(hi + pr, lo - pr);
        if (pc + pr > lo) { pr = Math.max(H * 0.08, (lo - hi) / 2); pc = hi + pr; }
        gr = pr * 1.5;
      }
      var globe = touch ? Math.round(Math.min(mobile ? 7000 : 16000, 7000 * Math.pow(gr / 145, 2))) : mobile ? 7000 : 16000;
      var stars = mobile ? 3000 : 9000, extra = mobile ? 7000 : 26000, dust = mobile ? 700 : 2600;
      // without the letters pouring into it the block needs grains of its own
      if (THROUGH) extra += Math.round((mobile ? 20000 : 70000) * (H < 500 ? 0.1 : 1));
      count = stars + names + extra + dust + globe;
      // straight into the arrays the GPU takes, no lists growing on the way
      var P = new Float32Array(count * 3), C = new Float32Array(count * 3), I = new Float32Array(count * 4), L2 = new Float32Array(count * 3), n = 0;
      function put(x, y, z, r, gg, b, kind, grp) {
        var j = n * 3;
        P[j] = x; P[j + 1] = y; P[j + 2] = z; C[j] = r; C[j + 1] = gg; C[j + 2] = b;
        j = n * 4; I[j] = kind; I[j + 1] = grp; I[j + 2] = R(); I[j + 3] = R();
        return n++;
      }
      // a point somewhere on the block: its front face, the sides, the top, or a faint inner surface
      function strata(kind) {
        var u = R(), x, y, z, k, L = Math.floor(R() * PALETTE.length), zf = BLOCK.zf, zb = BLOCK.zb, BX = BLOCK.x;
        if (u < 0.62) {
          if (u < 0.46) { x = (R() - 0.5) * 2 * BX; z = zf; }
          else { x = R() < 0.5 ? -BX : BX; z = zf + (zb - zf) * R(); }
          var y0 = yb(L, x, z), y1 = yb(L + 1, x, z);
          y = y1 + (y0 - y1) * R(); k = 0.5 + R() * 0.45;
        } else {
          x = (R() - 0.5) * 2 * BX; z = zf + (zb - zf) * R();
          if (u < 0.8) { L = 0; k = 0.45 + R() * 0.4; }
          else { L = 2 + Math.floor(R() * 3) * 2; k = 0.4 + R() * 0.3; }
          y = yb(L, x, z);
        }
        var c = PAL[L];
        return put(x, y, z, c[0] * k, c[1] * k, c[2] * k, kind, L * 0.9);
      }

      // stars, the length of the flight
      for (i = 0; i < stars; i++) { var l = 0.25 + R() * 0.5; put((R() - 0.5) * 7000, (R() - 0.5) * 5200 - 700, 900 - R() * 11000, l * 0.8, l * 0.88, l, 0, 0); }
      for (i = 0; i < names; i++) {
        var j = Math.floor(R() * gn) * 2, m = strata(1) * 3;
        L2[m] = g[j] - W / 2 + (R() - 0.5) * 2.4; L2[m + 1] = H / 2 - g[j + 1] + (R() - 0.5) * 2.4;
      }
      // the rest of the strata, inner surfaces included: the dive passes between them
      for (i = 0; i < extra; i++) strata(2);

      this.nStars = stars; this.nBlock = names + extra;

      // world units to screen px where the work is read
      this.texScale = F / COL.d; this.texDpr = Math.min(2, env.dpr || 1);
      for (var p = 0; p < N; p++) planes[p].ready = false;
      this.cases = [];
      this.secH = null;
      for (var k = 0; k < N; k++) {
        var w = COL.ws[k], h = COL.hs[k], x1 = w / 2, y1 = h / 2;
        this.cases.push({ center: [COL.xs[k], COL.ys[k], Z_COL], w: w, h: h });
        this.picture(k);
        gl.bindBuffer(gl.ARRAY_BUFFER, planes[k].buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
          -x1, y1, 0, 0, 0, -x1, -y1, 0, 0, 1, x1, y1, 0, 1, 0,
          x1, y1, 0, 1, 0, -x1, -y1, 0, 0, 1, x1, -y1, 0, 1, 1
        ]), gl.STATIC_DRAW);
      }
      // Matter's dust, in screen px from the top left (Matter counts from the centre), across the whole width
      for (i = 0; i < dust; i++) { var dl = 0.12 + R() * 0.22; put(R() * W, R() * H, 0, 0.7 * dl, 0.8 * dl, 0.95 * dl, 4, 0); }
      // the planet at the end
      // the planet hangs below the column, as far down as a screen of scroll carries the camera,
      // a little deeper than the pictures, so it rises into view a little slower than they leave
      var zCam = Z_CAM, yEnd = COL.bottom - END_RUN * H * COL.d / F;
      var Z_GLOBE = zCam - F * 1.5, gc = [0, yEnd + (H / 2 - pc) * 1.5, Z_GLOBE];
      for (i = 0; i < globe; i++) {
        var yS = 1 - (i / (globe - 1)) * 2, rad = Math.sqrt(Math.max(0, 1 - yS * yS)), th = i * 2.39996323, qq = yS * 0.5 + 0.5;
        put(gc[0] + Math.cos(th) * rad * gr, gc[1] + yS * gr, gc[2] + Math.sin(th) * rad * gr, 1.0 - 0.55 * qq, 0.78 - 0.10 * qq, 0.36 + 0.64 * qq, 3, 0);
      }
      gl.useProgram(prog);
      [['aPos', P], ['aCol', C], ['aInfo', I], ['aAlt', L2]].forEach(function (bf) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[bf[0]]); gl.bufferData(gl.ARRAY_BUFFER, bf[1], gl.STATIC_DRAW);
      });

      var canvas = gl.canvas;
      canvas.width = Math.round(W * env.dpr); canvas.height = Math.round(H * env.dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      proj = perspective(2 * Math.atan(H / (2 * F)), W / H, 5, 16000);
      gl.uniformMatrix4fv(U.uProj, false, proj);
      gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uDpr, env.dpr); gl.uniform1f(U.uF, F);
      gl.uniform1f(U.uMaxSize, mobile ? 16 : 64);
      gl.uniform1f(U.uNear, F * 0.35);
      gl.uniform3f(U.uGlobe, gc[0], gc[1], gc[2]);
      gl.uniform1f(U.uFly, env.reduce ? 0 : 1);
      gl.uniform1f(U.uDim, Math.pow(Math.min(1, 40000 / names), 0.75));

      // the flight: up to the block from above and a little to the left, in through its front between the layers,
      // out of its back with the work straight ahead; then down the work. The stations of the flight are evenly
      // spaced in stages, so the spline through them has no jolt
      var by = BLOCK.y, zf = BLOCK.zf, zb = BLOCK.zb, side = up ? 90 : 280;
      var stations = [
        { s: 0, e: [0, 0, F], t: [0, 0, 0], f: F },
        { s: TOP / 3, e: [-side, by + 330, zf + 900], t: [0, by - 150, zf - 400], f: 1100 },
        { s: TOP * 2 / 3, e: [20, by - 110, zf - 120], t: [0, by - 130, Z_COL], f: 800 },
        { s: TOP, e: [0, COL.top, Z_CAM], t: [0, COL.top, Z_COL], f: COL.d },
        { s: END, e: [0, COL.bottom, Z_CAM], t: [0, COL.bottom, Z_COL], f: COL.d },
        // the focus stays on the work to the end; a phone reads it closer, so on a touch screen it
        // moves on to stand as far from the planet as a desktop's does (or the planet blurs into a glowing ball)
        { s: LAST, e: [0, yEnd, zCam], t: [0, yEnd, Z_GLOBE], f: touch ? F * 1.26 : COL.d }
      ];
      // Dive III: up to the name and through it first, then on to the block
      if (THROUGH) {
        // the middle of the name, whichever way it is set on this screen
        var top = 1e9, low = -1e9, ny;
        for (i = 1; i < g.length; i += 2) { if (g[i] < top) top = g[i]; if (g[i] > low) low = g[i]; }
        ny = H / 2 - (top + low) / 2;
        stations.splice(1, 2,
          { s: TOP / 4, e: [0, ny, 170], t: [0, ny * 0.7, -900], f: 1300 },
          { s: TOP / 2, e: [-side, by + 330, zf + 900], t: [0, by - 150, zf - 400], f: 1300 },
          { s: TOP * 3 / 4, e: [20, by - 110, zf - 120], t: [0, by - 130, Z_COL], f: 800 });
      }
      this.stations = stations;
      this.yEnd = yEnd;
      this.rot = this.rot || 0;
    },
    setDpr: function (env) {
      var c = gl.canvas;
      c.width = Math.round(env.W * env.dpr); c.height = Math.round(env.H * env.dpr);
      gl.useProgram(prog); gl.viewport(0, 0, c.width, c.height); gl.uniform1f(U.uDpr, env.dpr);
    },
    frame: function (env) {
      var W = env.W, H = env.H, S = this.stations, stage = Math.min(LAST, env.stage), k;
      // the flight is one move, eased in and out; from the work on the camera moves with the scroll
      var u = stage / TOP, sE = stage >= TOP ? stage : TOP * (0.25 * u + 0.75 * smooth(u));
      if (stage < 0.03) heading(false); else if (stage > TOP - 0.03) heading(true);
      tame();
      var i = 0; while (i < S.length - 2 && S[i + 1].s <= sE) i++;
      var f = Math.max(0, Math.min(1, (sE - S[i].s) / (S[i + 1].s - S[i].s)));
      // a spline through the dive, ending at the top of the column (no point past it, so no overshoot);
      // from there straight from station to station
      var iRow = THROUGH ? 4 : 3, e = E, t = T;
      var s0 = S[Math.max(0, i - 1)], s1 = S[Math.min(iRow, i)], s2 = S[Math.min(iRow, i + 1)], s3 = S[Math.min(iRow, i + 2)];
      if (i < iRow) { catmull(e, s0.e, s1.e, s2.e, s3.e, f); catmull(t, s0.t, s1.t, s2.t, s3.t, f); }
      else { lerp3(e, S[i].e, S[i + 1].e, f); lerp3(t, S[i].t, S[i + 1].t, f); }
      var focus = S[i].f + (S[i + 1].f - S[i].f) * f;
      var camY = e[1];
      // the greeting gathers by the clock, so a slow phone still gets it in time
      if (this.introAt == null) this.introAt = performance.now();
      var inn = env.reduce ? 1 : Math.min(1, (performance.now() - this.introAt) / 1800);
      // the cursor turns the head a little
      // (by the clock, not by the frame: a 120 Hz screen turns no faster than a 60 Hz one)
      var mx = env.mouse.x < -9000 ? 0 : (env.mouse.x / W - 0.5) * 2, my = env.mouse.y < -9000 ? 0 : (env.mouse.y / H - 0.5) * 2, kt = env.dt / 16.7;
      var ease = 1 - Math.pow(0.94, kt);
      this.mx = (this.mx || 0) + (mx * env.mouse.on - (this.mx || 0)) * ease;
      this.my = (this.my || 0) + (my * env.mouse.on - (this.my || 0)) * ease;
      if (!env.reduce && stage > 0.2) { var lk = Math.min(1, stage - 0.2); e[0] += this.mx * 50 * lk; e[1] -= this.my * 32 * lk; t[0] += this.mx * 12 * lk; t[1] -= this.my * 8 * lk; }
      // opening a case flies square into its picture, under the hand-off box
      if (env.go >= 0) {
        var cs = this.cases[env.go], gg = smooth(env.g), cc = cs.center;
        var dFill = F * Math.min(cs.w / W, cs.h / H) * 0.98;
        e[0] += (cc[0] - e[0]) * gg; e[1] += (cc[1] - e[1]) * gg; e[2] += (cc[2] + dFill - e[2]) * gg;
        lerp3(t, t, cc, gg);
        focus += (dFill - focus) * gg;
      }
      lookAt(view, e, t);
      this.rot += (0.0025 + this.mx * 0.01) * kt;

      gl.useProgram(prog);
      for (k = 0; k < ATTRS.length; k++) {
        var at = ATTRS[k];
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[at[0]]); gl.enableVertexAttribArray(A[at[0]]); gl.vertexAttribPointer(A[at[0]], at[1], gl.FLOAT, false, 0, 0);
      }
      gl.uniformMatrix4fv(U.uView, false, view);
      gl.uniform1f(U.uT, env.t); gl.uniform1f(U.uFocus, focus); gl.uniform1f(U.uIn, inn); gl.uniform1f(U.uStage, stage);
      gl.uniform1f(U.uScroll, env.s * DUST_K);
      gl.uniform2f(U.uMouse, env.reduce ? -9999 : env.mouse.x, env.mouse.y);
      gl.uniform1f(U.uMouseOn, env.reduce ? 0 : env.mouse.p);
      gl.uniform3f(U.uWave, env.wave.x, env.wave.y, env.wave.t);
      gl.uniform2f(U.uGlobeRot, this.rot, 0.35 + this.my * 0.4);
      // far off the block turns a little from side to side; it comes round square as the camera gets there
      var ya = (env.reduce ? 0.5 : 0.5 + Math.sin(env.t * 0.22) * 0.28) * (1 - smooth(stage / 0.85));
      gl.uniform4f(U.uTurn, Math.cos(ya), Math.sin(ya), (BLOCK.zf + BLOCK.zb) / 2, H < 500 ? 0 : FAR_LIT);
      gl.clearColor(0.027, 0.031, 0.043, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.blendFunc(gl.ONE, gl.ONE);
      // the sky first; the block's grains go over the pictures, which come up from inside it
      gl.drawArrays(gl.POINTS, 0, this.nStars);
      gl.drawArrays(gl.POINTS, this.nStars + this.nBlock, count - this.nStars - this.nBlock);

      // the pictures, laid over the light, all equally lit. Hovering lifts a picture and lets the
      // others fall back a little, rather than lighting it up
      var drew = false, vis = shown(stage);
      for (k = 0; k < N; k++) ups[k] = rise(k, stage);
      for (k = 0; k < N; k++) {
        var q = smooth(ups[k] * 2.6);
        // once the hand-off box above the canvas has crossed in, the plane under it goes
        if (env.go === k && env.g > 0.11 && window.Handoff) q = 0;
        if (q < 0.002 || !planes[k].ready) continue;
        if (!drew) {
          gl.useProgram(qprog); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          for (var a2 = 0; a2 < ATTRS.length; a2++) gl.disableVertexAttribArray(A[ATTRS[a2][0]]);
          gl.uniformMatrix4fv(QU.uView, false, view); gl.uniformMatrix4fv(QU.uProj, false, proj);
          gl.uniform1i(QU.uTex, 0); gl.activeTexture(gl.TEXTURE0);
          gl.uniform1f(QU.uNear, F * 0.35); gl.uniform1f(QU.uFocus, focus);
          gl.uniform1f(QU.uRad, env.mobile ? 12 : 18);
          // in device px: the canvas height, and the band under the bar where pictures fade out
          var dp = gl.canvas.height / H;
          gl.uniform3f(QU.uTop, gl.canvas.height, (env.mobile ? 58 : 64) * dp, (env.mobile ? 118 : 132) * dp);
          drew = true;
        }
        var h = env.hov[k];
        gl.uniform2f(QU.uSize, this.cases[k].w, this.cases[k].h);
        gl.uniform1f(QU.uLift, h * 22);
        placeOf(k, this.cases[k], ups[k], env.reduce);
        gl.uniform3f(QU.uAt, spot.x, spot.y, spot.z); gl.uniform2f(QU.uTilt, spot.c, spot.s);
        gl.uniform1f(QU.uLit, 1 - 0.28 * (env.any - h));
        gl.uniform1f(QU.uAlpha, q);
        gl.bindTexture(gl.TEXTURE_2D, planes[k].tex);
        gl.bindBuffer(gl.ARRAY_BUFFER, planes[k].buf);
        gl.enableVertexAttribArray(QU.aPos); gl.vertexAttribPointer(QU.aPos, 3, gl.FLOAT, false, 20, 0);
        gl.enableVertexAttribArray(QU.aUv); gl.vertexAttribPointer(QU.aUv, 2, gl.FLOAT, false, 20, 12);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      if (drew) { gl.disableVertexAttribArray(QU.aPos); gl.disableVertexAttribArray(QU.aUv); }

      // the block, once the camera is past it, has nothing left to draw
      if (stage < TOP) {
        gl.useProgram(prog); gl.blendFunc(gl.ONE, gl.ONE);
        for (k = 0; k < ATTRS.length; k++) {
          var ab = ATTRS[k];
          gl.bindBuffer(gl.ARRAY_BUFFER, buffers[ab[0]]); gl.enableVertexAttribArray(A[ab[0]]); gl.vertexAttribPointer(A[ab[0]], ab[1], gl.FLOAT, false, 0, 0);
        }
        gl.drawArrays(gl.POINTS, this.nStars, this.nBlock);
      }

      // where each case is on screen now, for the hit test, the hand-off and its label;
      // a label fades out under the bar, as its picture does
      var bar0 = env.mobile ? 58 : 64, bar1 = env.mobile ? 104 : 120;
      for (k = 0; k < N; k++) {
        var cs2 = this.cases[k], r = rects[k], tg = tags[k];
        placeOf(k, cs2, ups[k], env.reduce);
        var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, blx = 0, bly = 0, brx = 0, bry = 0;
        r.ok = true;
        for (var c = 0; c < 4 && r.ok; c++) {
          // corners: top left, top right, bottom left, bottom right
          var lx = (c % 2 ? 0.5 : -0.5) * cs2.w, ly = (c < 2 ? 0.5 : -0.5) * cs2.h;
          r.ok = project(spot.x + lx, spot.y + ly * spot.c, spot.z - ly * spot.s, W, H);
          x0 = Math.min(x0, PT.x); x1 = Math.max(x1, PT.x); y0 = Math.min(y0, PT.y); y1 = Math.max(y1, PT.y);
          if (c === 2) { blx = PT.x; bly = PT.y; } else if (c === 3) { brx = PT.x; bry = PT.y; }
        }
        if (!r.ok) { tg.x = tg.y = -1e4; tg.w = tg.top = tg.o = 0; continue; }
        r.x = x0; r.y = y0; r.w = x1 - x0; r.h = y1 - y0;
        // the label hangs from the picture's bottom edge
        var by = Math.max(bly, bry);
        tg.x = blx; tg.y = by; tg.w = brx - blx; tg.top = y0; tg.o = vis * smooth((by - bar0) / (bar1 - bar0));
      }
      env.tags = tags;
      for (k = 0; k < N; k++) if (films[k]) this.film(k, ups[k], H);
      // the closing words ride up with the planet, as one block of the page (translate: the shell owns transform)
      var capEnd = this.capEnd || (this.capEnd = document.querySelector('.cap-end'));
      if (capEnd) css(capEnd, 'translate', '0 ' + (stage > END ? Math.max(0, (camY - this.yEnd) / 1.5) : 0).toFixed(1) + 'px');
      // the scroll hint: at the top, on the way, at the bottom; on screen the whole way, but not over the
      // cases, where it would only pull the eye off them
      var hint = window.Hint;
      if (hint) {
        var at = stage < 0.05 ? 0 : stage > LAST - 0.02 ? 2 : 1;
        if (at !== hintAt) { hintAt = at; hint.say(at); hint.el.classList.toggle('is-back', at === 2); }
        // nor on a phone on its side at the end, where the closing words come down to the bottom edge
        var overCases = stage > 1.1 && stage < END + 0.4, overEnd = H < 500 && stage > END;
        css(hint.el, 'opacity', env.go < 0 && !overCases && !overEnd ? '1' : '0');
      }
      // the section title is the top of the column: it scrolls away with it, fading out under the bar
      var title = this.title || (this.title = document.querySelector('.work-title'));
      if (title) {
        if (this.titleY == null) this.titleY = title.offsetTop + title.offsetHeight; // its bottom edge
        var shift = stage > TOP ? Math.max(0, (COL.top - camY) * F / COL.d) : 0;
        var to = (vis * smooth((this.titleY - shift - bar0) / (bar1 - bar0))).toFixed(2), tt = 'translateY(' + (-shift).toFixed(1) + 'px)';
        css(title, 'opacity', to); css(title, 'transform', tt);
        // it starts where the pictures start: the column's left edge as it stands on the screen
        css(title, 'left', (W / 2 - COL.gw * F / COL.d / 2).toFixed(1) + 'px');
      }
      // a later section's title (the shell puts it before the section's first label) stands over that
      // section's first picture and rides with it, fading out under the bar the same way
      var secs = this.secs || (this.secs = [].slice.call(document.querySelectorAll('.sec-title')));
      if (secs.length && this.secH == null) this.secH = secs.map(function (el) { return el.offsetHeight; });
      for (var s = 0; s < secs.length; s++) {
        var se = secs[s], sr = rects[+se.dataset.k], sy = sr.y - this.secH[s] - (env.mobile ? 18 : 30);
        var so = sr.ok ? vis * smooth((sy + this.secH[s] - bar0) / (bar1 - bar0)) : 0;
        css(se, 'opacity', so.toFixed(3)); css(se, 'visibility', so > 0.01 ? '' : 'hidden');
        if (so > 0.01) css(se, 'transform', 'translate(' + sr.x.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)');
      }
    },
    workAt: function (stage) { return openable(stage); },
    // from the column to the end the scroll is a page's: nothing settles it and the picture keeps up with it
    free: function (stage) { return stage > TOP - 0.03; },
    coverRect: function (k) { var r = rects[k]; return { x: r.x, y: r.y, w: r.w, h: r.h }; },
    coverImage: function (k) { return images[k]; },
    coverAt: function (x, y) {
      for (var k = 0; k < N; k++) {
        var r = rects[k];
        if (r.ok && openable(env0.stage) && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return k;
      }
      return -1;
    }
  };

  // a move the page makes by itself (the Work link, a key, finishing a flight let go of midway) takes the
  // flight at a pace it can be watched at, easing both ways; the shell's own pace is for a short hop
  var tamed = null;
  function tame() {
    var l = window.__bkit && window.__bkit.lenis;
    if (!l || l === tamed) return;
    tamed = l;
    var own = l.scrollTo;
    l.scrollTo = function (y, o) {
      if (o && o.duration && !o.immediate && typeof y === 'number') {
        var work = window.__bkit.yAt(TOP), from = l.animatedScroll;
        var part = (Math.min(work, Math.max(from, y)) - Math.min(work, Math.min(from, y))) / work;
        if (part > 0.05) o = { duration: Math.max(o.duration, 0.8 + 1.5 * part), easing: function (x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(2 - 2 * x, 2) / 2; } };
      }
      return own.call(l, y, o);
    };
  }

  var env0 = BKit({ cases: CASES, renderer: renderer, keys: keys, stops: stops, last: LAST });
})();
