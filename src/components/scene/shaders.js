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
