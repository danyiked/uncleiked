export const studioLight = /* glsl */ `
  float strip(float p, float center, float width, float blur) {
    return 1. - smoothstep(width, width + blur, abs(p - center));
  }

  // Studio soft boxes, horizon and flags. No external HDR file is needed.
  vec3 studio(vec3 r) {
    float h = r.y + .21 * r.x + .08 * r.z;
    float a = r.x - r.y * .2;
    vec3 color = mix(vec3(.38, .31, .32), vec3(1., .95, .93), smoothstep(-1., -.13, h));
    color *= 1. - .93 * strip(h, .055, .055, .125);
    color = mix(color, vec3(.74, .69, .68), smoothstep(.14, .5, h));
    color *= 1. - .84 * strip(a, -.70, .16, .16);
    color += 1.3 * strip(a, -.44, .065, .095) * smoothstep(-.38, .64, r.y);
    color += 1.25 * strip(h, .77, .06, .175);
    color += .38 * strip(h, -.32, .08, .14);
    color *= 1. - .91 * strip(a, .78, .05, .16);
    color += 1.6 * strip(a, .96, .05, .06);
    color += .85 * strip(a, .44, .085, .13) * smoothstep(-.7, .5, r.y);
    color += vec3(.28, .17, .19) * strip(h, -.62, .026, .09);
    return color;
  }
`;

// The parent transforms the whole puzzle. Each instance rotates with one row.
export const vertexShader = /* glsl */ `
  attribute vec4 cell;
  varying vec4 vCell;
  varying vec3 vLocal;
  varying vec3 vNormalView;
  varying vec3 vEye;

  void main() {
    vCell = cell;
    vLocal = position;
    vec4 view = modelViewMatrix * instanceMatrix * vec4(position, 1.);
    // A slight crown on the flat faces lets reflections travel across a tile.
    vNormalView = normalMatrix * mat3(instanceMatrix) * (normal + position * .24);
    vEye = -view.xyz;
    gl_Position = projectionMatrix * view;
  }
`;

export const fragmentShader = /* glsl */ `
  varying vec4 vCell;
  varying vec3 vLocal;
  varying vec3 vNormalView;
  varying vec3 vEye;

  ${studioLight}

  float segment(vec2 p, vec2 a, vec2 b) {
    vec2 line = b - a;
    return length(p - a - line * clamp(dot(p - a, line) / dot(line, line), 0., 1.));
  }

  float codeMark(vec2 p) {
    float bracket = segment(abs(p), vec2(.16, .125), vec2(.285, 0.));
    float slash = segment(p, vec2(-.064, -.185), vec2(.064, .185));
    float d = min(bracket, slash) - .035;
    return 1. - smoothstep(-fwidth(d), fwidth(d), d);
  }

  void main() {
    vec3 n = normalize(vNormalView);
    vec3 view = normalize(vEye);
    vec3 r = reflect(-view, n);
    vec3 env = studio(r);
    vec3 p = vLocal;
    vec3 cell = vCell.xyz;
    float kind = vCell.w;
    float key = dot(n, normalize(vec3(-.45, .86, .58))) * .5 + .5;
    float rim = pow(1. - max(0., dot(n, view)), 3.);
    vec3 color;
    if (kind < .5) {
      // Glazed porcelain
      color = mix(vec3(.55, .51, .52), vec3(.97, .965, .97), key);
      color += .065 * (env - .92) + .085 * rim;
    } else if (kind < 1.5) {
      // Red lacquer
      color = mix(vec3(.43, .008, .056), vec3(1.06, .057, .115), key * key);
      color += env * vec3(.17, .021, .034);
      color += max(vec3(0.), env - 1.20) * .19 + rim * env * .46;
    } else if (kind < 2.5) {
      // Black chrome
      color = vec3(.025) + .16 * env + .2 * env * env + .22 * rim;
    } else {
      // Burgundy enamel
      color = mix(vec3(.12, .005, .035), vec3(.48, .012, .12), key);
      color += env * vec3(.095, .023, .048) + max(vec3(0.), env - 1.) * .24 + rim * env * .42;
    }

    // Soft contact shadows around the seams, including the inner bevels.
    vec3 edge = smoothstep(vec3(.306), vec3(.50), abs(p));
    vec3 neighbour = 1. - step(vec3(.51), sign(p) * cell);
    vec3 contact = edge * neighbour;
    float ao = max(contact.x, max(contact.y, contact.z));
    color *= 1. - .7 * ao;
    color += vec3(.055, .005, .012) * ao;
    if (cell == vec3(0., 0., 1.) && p.z > .485) {
      color = mix(color, vec3(.98, .99, 1.), codeMark(p.xy));
    }
    if (cell == vec3(1., 0., 0.) && p.x > .485) {
      vec2 grid = p.zy * 8.;
      float d = length(grid - round(grid));
      float mask = 1. - smoothstep(.17, .17 + fwidth(d), d);
      if (max(abs(grid.x), abs(grid.y)) < 2.5) color *= 1. - .86 * mask;
    }
    // The finishes above are authored directly in display colour space.
    gl_FragColor = vec4(color, 1.);
  }
`;
