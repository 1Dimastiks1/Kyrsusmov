export const VERT = `#version 300 es
out vec2 v;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  v = p;
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;

export const BLEND = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
uniform sampler2D a, b;
uniform float k;
uniform vec2 fit, shift;
uniform sampler2D word, ma, mb;
uniform vec4 box;
uniform float ink, cover, veil;
uniform sampler2D ha, hb;
uniform vec4 pal;
uniform vec2 view;
uniform float worn, spin, roll;

vec4 paint(sampler2D t, vec2 q) {
  float y = clamp(q.y, .002, .998) * .5;
  return vec4(texture(t, vec2(q.x, y)).rgb, texture(t, vec2(q.x, y + .5)).r);
}

void main() {
  vec2 p = (vec2(v.x, 1. - v.y) - .5) * fit + .5 + shift;
  vec3 c = mix(texture(a, p).rgb, texture(b, p).rgb, k);
  if (ink > 0.) {
    vec2 q = (vec2(v.x, 1. - v.y) - box.xy) / box.zw;
    if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) {
      float front = mix(texture(ma, p).r, texture(mb, p).r, veil);
      vec4 w = texture(word, q) * ink * (1. - smoothstep(.08, .92, front) * cover);
      c = c * (1. - w.a) + w.rgb;
    }
  }
  if (worn > 0.) {
    vec2 d = vec2(v.x, 1. - v.y) * view - pal.xy;
    vec2 q = vec2(d.x * cos(roll) + d.y * sin(roll), d.y * cos(roll) - d.x * sin(roll)) / pal.zw + .5;
    if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) {
      vec4 h = mix(paint(ha, q), paint(hb, q), spin);
      c = mix(c, h.rgb, smoothstep(.1, .94, h.a) * worn);
    }
  }
  o = vec4(c, 1.);
}`;

export const BLUR = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
uniform sampler2D a;
uniform vec2 dir;
void main() {
  vec3 c = texture(a, v).rgb * .1499;
  float w[6] = float[6](.1404, .1153, .0831, .0525, .0291, .0147);
  for (int i = 0; i < 6; i++) {
    vec2 d = dir * (float(i) + 1.);
    c += (texture(a, v + d).rgb + texture(a, v - d).rgb) * w[i];
  }
  o = vec4(c / 1.0201, 1.);
}`;

export const GLASS = `#version 300 es
precision highp float;
#define N 16
in vec2 v;
out vec4 o;
uniform sampler2D scene, soft;
uniform vec2 size;
uniform vec4 box[N];
uniform vec4 look[N];
uniform int count;
uniform vec3 tint;

float sdf(vec2 p, vec2 h, float r) {
  vec2 q = abs(p) - h + r;
  return min(max(q.x, q.y), 0.) + length(max(q, 0.)) - r;
}

vec2 uv(vec2 p) { return vec2(p.x / size.x, 1. - p.y / size.y); }

vec2 seed(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(.1031, .103, .0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2. - 1.;
}

vec2 swell(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(seed(i), seed(i + vec2(1., 0.)), f.x), mix(seed(i + vec2(0., 1.)), seed(i + 1.), f.x), f.y);
}

vec3 clear(vec2 p, float r) {
  vec3 c = texture(scene, uv(p)).rgb * 2.;
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 1.0472;
    c += texture(scene, uv(p + vec2(cos(a), sin(a)) * r)).rgb;
  }
  return c / 8.;
}

void main() {
  vec2 p = vec2(v.x, 1. - v.y) * size;
  vec3 c = texture(scene, v).rgb;
  for (int i = 0; i < count; i++) {
    vec4 b = box[i];
    float r = min(look[i].x, min(b.z, b.w));
    float alpha = look[i].y;
    float bend = look[i].w;
    vec2 q = p - b.xy;
    float d = sdf(q, b.zw, r);
    if (bend < 0.) {
      float m = smoothstep(110., -70., sdf(q, b.zw, min(90., min(b.z, b.w)))) * alpha;
      if (m <= 0.) continue;
      vec3 haze = texture(soft, v).rgb;
      c = mix(c, mix(haze, bend < -1.5 ? vec3(.055, .1, .22) : tint, look[i].z), m);
      continue;
    }
    if (d > 60.) continue;
    float under = sdf(q - vec2(0., 18.), b.zw, r);
    c *= 1. - .2 * smoothstep(16., 110., b.w) * alpha * exp(-max(under, 0.) / 22.) * step(0., d);
    float inside = clamp(.5 - d, 0., 1.) * alpha;
    if (inside <= 0.) continue;
    vec2 e = vec2(1., 0.);
    vec2 n = vec2(sdf(q + e, b.zw, r) - d, sdf(q + e.yx, b.zw, r) - d);
    n /= max(length(n), .001);
    float t = clamp(1. + d / bend, 0., 1.);
    float lens = 1. - sqrt(max(0., 1. - t * t));
    float calm = smoothstep(40., 110., min(b.z, b.w));
    vec2 wave = swell(q / vec2(230., 118.) + b.zw * .013) * 17. * calm;
    vec2 push = -n * lens * bend * 2.3 + wave;
    vec3 body = clear(p + push, 3.4);
    vec3 split = vec3(texture(scene, uv(p + push * .9)).r, body.g, texture(scene, uv(p + push * 1.1)).b);
    vec3 fog = texture(soft, uv(p + push * .5)).rgb;
    float l = dot(fog, vec3(.2126, .7152, .0722));
    fog = mix(vec3(l), fog, 1.35);
    vec3 g = mix(mix(body, fog, .42), split, smoothstep(.2, .9, t));
    vec3 tone = look[i].z < 0. ? vec3(.055, .1, .22) : tint;
    float need = look[i].z < 0. ? smoothstep(.12, .6, l) : smoothstep(.82, .3, l);
    g = mix(clamp(g, 0., 1.), tone, mix(abs(look[i].z), .8, need) * (1. - .6 * smoothstep(.35, 1., t)));
    float lit = dot(n, normalize(vec2(-.6, -.8)));
    float line = smoothstep(-2.4, -.9, d);
    float inner = smoothstep(-7., -2.4, d) * (1. - line);
    float glow = smoothstep(-bend, 0., d);
    g += line * (.22 + .78 * pow(abs(lit), 1.6));
    g -= inner * (.05 + .09 * max(-lit, 0.));
    g += inner * .16 * max(lit, 0.) + glow * glow * .1;
    c = mix(c, g, inside);
  }
  o = vec4(c, 1.);
}`;

export const GATE = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
uniform sampler2D scene, soft;
uniform vec2 size, mid;
uniform vec3 tint, gate;
uniform float comb, cell;

vec2 uv(vec2 p) { return vec2(p.x / size.x, 1. - p.y / size.y); }

vec3 mist(vec2 q) {
  vec2 t = 1.15 / vec2(textureSize(soft, 0));
  vec3 c = texture(soft, q).rgb * 4.;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * .7854;
    c += texture(soft, q + vec2(cos(a), sin(a)) * t).rgb;
  }
  return c / 12.;
}

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}

float drop(vec2 q) {
  float a = atan(q.y, q.x);
  float grow = gate.y * gate.y;
  float R = cell * (.86 + .2 * gate.x) + grow * length(size) * .72;
  float wob = sin(a * 2. + gate.z * 1.7) * .022 + sin(a * 3. - gate.z * 2.3) * .014 + sin(a * 5. + gate.z * 1.3) * .006;
  float d = length(q) - R - cell * wob * (1. + 3. * gate.y * (1. - gate.y));
  for (int i = 0; i < 6; i++) {
    float k = float(i);
    float come = smoothstep(k * .14, k * .14 + .26, gate.x);
    float turn = k * 1.0472 + gate.z * .55 + come * .9;
    float far = mix(cell * (1.66 + .22 * mod(k, 3.)), cell * .74, come * come);
    float r = cell * mix(.15 + .055 * mod(k * 2., 3.), .2, come) * (1. + .05 * sin(gate.z * 3. + k));
    d = smin(d, length(q - vec2(cos(turn), sin(turn)) * far) - r, cell * .42);
  }
  return d;
}

vec4 lens(vec2 p) {
  vec2 q = p - mid;
  float d = drop(q);
  vec2 e = vec2(cell * .07, 0.);
  vec2 n = vec2(drop(q + e) - drop(q - e), drop(q + e.yx) - drop(q - e.yx)) / (2. * e.x);
  n /= max(length(n), 1.);
  float hold = 1. - smoothstep(0., .5, gate.y);
  vec3 haze = mix(mist(v), tint, .44);
  haze *= 1. - .2 * exp(-max(drop(q - vec2(0., cell * .1)), 0.) / (cell * .16)) * hold;
  haze += .05 * exp(-max(d, 0.) / 18.);
  float bend = cell * .5;
  float t = clamp(1. + d / bend, 0., 1.);
  float curve = 1. - sqrt(max(0., 1. - t * t));
  vec2 push = -n * curve * bend * 1.7 - q * .16 * hold;
  vec3 body = vec3(texture(scene, uv(p + push * .94)).r, texture(scene, uv(p + push)).g, texture(scene, uv(p + push * 1.06)).b);
  body = mix(body, tint, (.3 + .14 * (1. - t)) * hold);
  float lit = dot(n, normalize(vec2(-.55, -.83)));
  float line = smoothstep(-3.2, -1., d);
  float inner = smoothstep(-cell * .12, -2., d) * (1. - line);
  body += line * (.25 + .75 * pow(abs(lit), 1.5));
  body += inner * (.34 * max(lit, 0.) - .16 * max(-lit, 0.));
  float spot = smoothstep(.8, 1., lit) * smoothstep(.62, .78, t) * (1. - smoothstep(.84, .94, t));
  body += spot * .55;
  float inside = clamp(.5 - d, 0., 1.);
  float alpha = mix(1., max(hold, smoothstep(.02, .25, t)), inside);
  return vec4(mix(haze, body, inside), alpha);
}

float hexa(vec2 p) {
  p = abs(p);
  return max(dot(p, vec2(.5, .8660254)), p.x);
}

vec4 honey(vec2 p) {
  float u = cell * 1.7320508;
  vec2 s = vec2(1., 1.7320508);
  vec2 q = (p - mid) / u;
  vec2 a = mod(q + s * .5, s) - s * .5;
  vec2 b = mod(q, s) - s * .5;
  vec2 g = dot(a, a) < dot(b, b) ? a : b;
  vec2 id = floor((q - g) * 2. + .5);
  float rnd = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
  bool heart = dot(id, id) < .5;
  float away = length(q - g) * u / length(size * .5);
  float go = clamp((gate.y - .05 - away * .46 - rnd * .07) / .42, 0., 1.);
  go = go * go * (3. - 2. * go);
  float h = hexa(g);
  float edge = (.5 - h) * u;
  float hole = (mix(length(g) * .9, h, go) - go * .56) * u;
  float alpha = go <= 0. ? 1. : smoothstep(-.8, .8, hole);
  if (alpha <= 0.) return vec4(0.);

  vec2 e = vec2(.004, 0.);
  vec2 n = normalize(vec2(hexa(g + e) - hexa(g - e), hexa(g + e.yx) - hexa(g - e.yx)) + 1e-5);
  float bevel = cell * .13;
  float t = clamp(1. - edge / bevel, 0., 1.);
  float lit = dot(n, normalize(vec2(-.5, -.86)));
  vec2 push = -n * t * t * bevel * 1.8 - g * u * .12;
  vec3 fog = mist(uv(p + push));
  vec3 wax = mix(fog, tint, .62);
  float y = p.y / size.y;
  float level = mix(1.12, -.14, gate.x) + sin(p.x * .009 + gate.z * 1.6) * .012 + sin(p.x * .021 - gate.z * 2.1) * .006 + (rnd - .5) * .1;
  float full = heart ? 0. : smoothstep(-.0015, .0015, y - level);
  float depth = clamp((y - level) * 2.2, 0., 1.);
  float flow = sin(g.x * (3. + 4. * rnd) + g.y * (5. - 6. * rnd) + sin(g.y * 4. + gate.z * .8 + rnd * 6.) * 1.4 + rnd * 9.);
  vec3 gold = mix(vec3(1., .83, .42), vec3(.95, .59, .17), depth * .6 + rnd * .25);
  vec3 seen = texture(scene, uv(p + push * 2.2 + vec2(flow * 5., 0.))).rgb;
  gold = mix(gold, gold * (.55 + .85 * seen), .62);
  gold += vec3(.1, .085, .045) * smoothstep(.2, 1., flow) * (1. - t);
  gold = mix(gold, vec3(1., .9, .6), smoothstep(.34, 0., length(g - vec2(-.12, -.2))) * .42);
  vec3 c = mix(wax, gold, full);
  if (heart) c = mix(fog, tint, .78);
  c += full * .5 * smoothstep(.006, 0., abs(y - level)) * (1. - t * .6);
  c += t * t * (.3 * max(lit, 0.) - .2 * max(-lit, 0.));
  float wall = smoothstep(cell * .034, cell * .022, edge);
  vec3 rail = mix(vec3(1., .965, .87), vec3(.98, .8, .46), smoothstep(-.4, .9, -lit) * .75);
  c = mix(c, rail, wall);
  float lip = smoothstep(cell * .07, 0., hole) * step(.001, go);
  c = mix(c, vec3(1., .95, .78), lip * .85);
  return vec4(c, alpha);
}

void main() {
  vec2 p = vec2(v.x, 1. - v.y) * size;
  vec4 c = comb > .5 ? honey(p) : lens(p);
  o = vec4(clamp(c.rgb, 0., 1.), c.a);
}`;
