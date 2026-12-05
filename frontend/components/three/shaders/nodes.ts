export const nodesVertexShader = /* glsl */ `
  attribute vec3 aCenter;
  attribute vec2 aUvOffset;
  attribute float aIntensity;
  attribute vec3 aAccent;

  // Base billboard size in world units
  uniform float uSize;

  varying vec2 vUv;
  varying vec2 vUvOffset;
  varying float vIntensity;
  varying vec3 vAccent;
  varying float vDepth;

  void main() {
    vec4 mvCenter = modelViewMatrix * vec4(aCenter, 1.0);
    float scale = uSize * (0.85 + 0.15 * aIntensity);
    mvCenter.xy += position.xy * scale;

    vUv = uv;
    vUvOffset = aUvOffset;
    vIntensity = aIntensity;
    vAccent = aAccent;
    vDepth = -mvCenter.z;

    gl_Position = projectionMatrix * mvCenter;
  }
`;

export const nodesFragmentShader = /* glsl */ `
  // Rasterized icon atlas texture (4x4 grid)
  uniform sampler2D uAtlas;
  // Normalized cell dimension (0.25 for 4x4 grid)
  uniform float uCellSize;
  // 1.0 when canvas atlas is available, 0.0 for glow-dot fallback
  uniform float uHasAtlas;
  // Combined section intensity and entrance reveal (0..1)
  uniform float uIntensity;
  // Near depth distance for subtle falloff
  uniform float uFogNear;
  // Far depth distance for subtle falloff
  uniform float uFogFar;

  varying vec2 vUv;
  varying vec2 vUvOffset;
  varying float vIntensity;
  varying vec3 vAccent;
  varying float vDepth;

  void main() {
    float dist = length(vUv - 0.5);
    if (dist > 0.5) discard;

    float depthFade = mix(0.38, 1.0, 1.0 - smoothstep(uFogNear, uFogFar, vDepth));

    if (uHasAtlas > 0.5) {
      vec2 atlasUv = vUvOffset + vUv * uCellSize;
      vec4 texel = texture2D(uAtlas, atlasUv);
      float ringGlow = smoothstep(0.5, 0.36, dist) * smoothstep(0.28, 0.44, dist) * vIntensity * 0.45;
      vec3 color = texel.rgb + vAccent * ringGlow;
      float alpha = max(texel.a, ringGlow) * vIntensity * uIntensity * depthFade;
      if (alpha < 0.01) discard;
      gl_FragColor = vec4(color, alpha);
    } else {
      float dotAlpha = smoothstep(0.5, 0.08, dist);
      gl_FragColor = vec4(vAccent, dotAlpha * vIntensity * uIntensity * depthFade);
    }
  }
`;
