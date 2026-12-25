// One picture, drawn on the graphics card.
// It is the film frame, with the name standing behind the head, and a round
// lens on top through which the same picture is seen in false colours.

export const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const FRAGMENT = `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uRes;              // canvas, in device pixels
uniform float uPx;              // device pixels in one CSS pixel
uniform float uTime;

uniform sampler2D uA, uB;       // two neighbouring frames of the film
uniform float uMix;             // how far we are between them
uniform sampler2D uMatteA, uMatteB;
uniform float uMatte;           // 1 when there is a cut-out for these frames
uniform vec3 uCam;              // film x, film y, screen pixels per film pixel
uniform vec2 uAnchor;           // the screen point where that film point is
uniform vec3 uCrop;             // left edge, width and height of the frame file, in film pixels
uniform vec2 uFade;             // film y where the picture runs out into the dark (phones)

uniform sampler2D uText;
uniform float uTextOn;
uniform float uBehind;          // 1 when the name stands behind the head
uniform vec3 uSay;              // the two big lines: how far each has arrived; where the second begins
uniform float uSecret;          // words that only the lens can see
uniform float uBand;            // film y of the falling metal ring: it wipes the name away

uniform vec4 uLens;             // x, y, radius, and 0 = round .. 1 = shape of the glasses
uniform vec2 uShape[3];
uniform float uGlow;            // how much of the drawn rim is visible
uniform vec3 uIris;             // x, y, radius of the opening to the first project
uniform sampler2D uHeat;
uniform float uVeil;            // darkens the glass behind the written aim
uniform float uHeatSize;        // screen size of the satellite picture

const vec3 DARK = vec3(0.027, 0.022, 0.035);

vec2 film(vec2 s) { return uCam.xy + (s - uAnchor) / uCam.z; }
vec2 uvOf(vec2 f) { return vec2((f.x - uCrop.x) / uCrop.y, f.y / uCrop.z); }

vec3 frame(vec2 uv, float lod) {
  if (uMix <= 0.0) return textureLod(uA, uv, lod).rgb;
  return mix(textureLod(uA, uv, lod).rgb, textureLod(uB, uv, lod).rgb, uMix);
}

float person(vec2 uv) {
  return uMatte * smoothstep(0.35, 0.65, mix(texture(uMatteA, uv).r, texture(uMatteB, uv).r, uMix));
}

float noise(float n) { return fract(sin(n * 91.345) * 47453.5453); }

// The big lines arrive in thin slices that slide into place.
// The first stands behind the head: across the face only its outline is drawn.
// The second steps in front.
float say(vec2 s, vec2 uv) {
  float here = s.y < uSay.z ? uSay.x : uSay.y;
  if (here <= 0.0) return 0.0;
  float slice = floor(s.y / (5.0 * uPx)), late = noise(slice) * 0.45;
  float t = clamp((here - late) / 0.55, 0.0, 1.0); t = 1.0 - pow(1.0 - t, 3.0);
  vec2 at = (s + vec2((noise(slice + 7.0) - 0.5) * 1.3 * uRes.x * (1.0 - t), 0.0)) / uRes, e = 1.6 * uPx / uRes;
  float a = texture(uText, at).g * step(0.001, t);
  if (a <= 0.0) return 0.0;
  float inner = min(min(texture(uText, at + vec2(e.x, 0.0)).g, texture(uText, at - vec2(e.x, 0.0)).g), min(texture(uText, at + vec2(0.0, e.y)).g, texture(uText, at - vec2(0.0, e.y)).g));
  return a * mix(1.0, max(1.0 - inner, 0.0), person(uv) * step(s.y, uSay.z));
}

float letters(vec2 s, vec2 f, vec2 uv) {
  if (uTextOn <= 0.0) return 0.0;
  float a = texture(uText, s / uRes).r;
  float edge = uBand + 90.0 * pow((f.x - 640.0) / 640.0, 2.0);
  return a * (1.0 - person(uv) * uBehind) * uTextOn * smoothstep(edge - 14.0, edge + 26.0, f.y);
}

float dim(vec2 f) { return 1.0 - smoothstep(uFade.x, uFade.y, f.y); }

vec3 natural(vec2 s) {
  vec2 f = film(s), uv = uvOf(f);
  vec3 c = mix(DARK, frame(uv, 0.0), dim(f));
  // The letters stand in the same two lights as the face.
  vec3 ink = mix(vec3(0.80, 0.91, 1.0), vec3(1.0, 0.87, 0.76), smoothstep(0.25, 0.75, s.x / uRes.x));
  return mix(c, ink, max(letters(s, f, uv), say(s, uv)));
}

// False colours: brightness only. The coloured light on the face disappears.
float warmth(vec2 s) {
  vec2 f = film(s), uv = uvOf(f);
  vec3 soft = frame(uv, 3.2), sharp = frame(uv, 0.6);
  float a = max(soft.r, max(soft.g, soft.b * 1.04)), b = max(sharp.r, max(sharp.g, sharp.b * 1.04));
  float v = pow(clamp(a * 0.62 + b * 0.46 - 0.03, 0.0, 1.0), 0.86) * dim(f);
  float secret = uSecret * texture(uText, s / uRes).b * (1.0 - person(uv));
  return max(max(v, secret * 0.94), max(letters(s, f, uv), say(s, uv)) * 0.97);
}

// From dark to light in one direction (the "inferno" scale, as on real heat maps),
// so that no step looks bigger than it is.
vec3 palette(float v) {
  v = clamp(v, 0.0, 1.0);
  const vec3 c0 = vec3(0.0002189403691192265, 0.001651004631001012, -0.01948089843709184);
  const vec3 c1 = vec3(0.1065134194856116, 0.5639564367884091, 3.932712388889277);
  const vec3 c2 = vec3(11.60249308247187, -3.972853965665698, -15.9423941062914);
  const vec3 c3 = vec3(-41.70399613139459, 17.43639888205313, 44.35414519872813);
  const vec3 c4 = vec3(77.162935699427, -33.40235894210092, -81.80730925738993);
  const vec3 c5 = vec3(-71.31942824499214, 32.62606426397723, 73.20951985803202);
  const vec3 c6 = vec3(25.13112622477341, -12.24266895238567, -23.07032500287172);
  return c0 + v * (c1 + v * (c2 + v * (c3 + v * (c4 + v * (c5 + v * c6)))));
}

vec3 seen(vec2 s) {
  float v = warmth(s);
  vec3 c = palette(v);
  float steps = v * 11.0, w = fwidth(steps) * 1.1 + 0.0001;
  float line = 1.0 - smoothstep(0.0, w, abs(fract(steps) - 0.5) - 0.0);
  return c + line * 0.16 * step(w, 0.5);
}

float radiusAt(float a) {
  float r = 1.0;
  for (int k = 0; k < 3; k++) { float n = float(k + 1) * a; r += dot(uShape[k], vec2(cos(n), sin(n))); }
  return mix(1.0, r, uLens.w);
}

void main() {
  vec2 s = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 p = s - uLens.xy;
  float r = uLens.z * radiusAt(atan(p.y, p.x)), d = length(p) - r, q = length(p) / max(r, 1.0);
  float round_ = 1.0 - uLens.w;
  // Behind the glass nothing else can be seen, so it is not worked out there.
  vec3 c = uLens.z > 1.0 && d < -1.0 ? DARK : natural(s);

  if (uLens.z > 1.0) {
    // The lens throws a soft shadow.
    c *= 1.0 - 0.5 * round_ * uGlow * exp(-max(d, 0.0) / (uLens.z * 0.14)) * step(0.0, d);

    float inside = smoothstep(0.75, -0.75, d);
    if (inside > 0.0) {
      // Thick glass: a little larger in the middle, bent hard at the rim, where colours part.
      float bend = mix(1.0, 0.86 + 0.10 * q * q - 0.42 * pow(q, 9.0), round_ * uGlow);
      vec2 at = uLens.xy + p * bend;
      float open = smoothstep(uIris.z, uIris.z - max(3.0 * uPx, uIris.z * 0.10), length(s - uIris.xy));
      vec3 g = open < 1.0 ? seen(at) : DARK;
      float part = max(0.058 * pow(q, 5.0) - 0.008, 0.0) * round_ * uGlow;
      if (part > 0.0) { g.r = seen(uLens.xy + p * (bend + part)).r; g.b = seen(uLens.xy + p * (bend - part)).b; }

      g = mix(g, vec3(0.03, 0.016, 0.07), uVeil);

      // The opening: real satellite data, seen as if through a window.
      if (open > 0.0) {
        vec3 land = texture(uHeat, 0.5 + (s - uLens.xy) / uHeatSize).rgb;
        g = mix(g, land, open);
      }
      float shade = 1.0 - 0.38 * smoothstep(0.80, 1.0, q) * mix(0.75, uGlow, round_);
      c = mix(c, g * shade, inside);
    }

    // The rim takes the light of the room: blue from the left, orange from the right.
    vec2 n = p / max(length(p), 0.001);
    float rim = smoothstep(1.7 * uPx, 0.4 * uPx, abs(d + 1.2 * uPx)) * uGlow;
    vec3 light = mix(vec3(0.45, 0.80, 1.0), vec3(1.0, 0.66, 0.40), n.x * 0.5 + 0.5);
    c = mix(c, light * (0.72 + 0.5 * pow(max(dot(n, normalize(vec2(-0.6, -0.8))), 0.0), 3.0)), rim);
    float arc = pow(max(dot(n, normalize(vec2(-0.55, -0.83))), 0.0), 14.0) + 0.5 * pow(max(dot(n, normalize(vec2(0.6, 0.8))), 0.0), 22.0);
    c += arc * smoothstep(0.075, 0.0, abs(q - 0.925)) * 0.42 * uGlow * round_;
  }

  // Fine grain, so that dark areas do not show steps.
  float grain = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61.0, vec2(12.9898, 78.233))) * 43758.5453);
  outColor = vec4(c + (grain - 0.5) * 0.022, 1.0);
}`;
