export const linesVertexShader = /* glsl */ `
  attribute float aIntensity;
  attribute float aT;

  varying float vIntensity;
  varying float vT;
  varying float vDepth;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vIntensity = aIntensity;
    vT = aT;
    vDepth = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const linesFragmentShader = /* glsl */ `
  // Primary accent color for core-to-node links
  uniform vec3 uColor;
  // Combined section intensity and entrance reveal (0..1)
  uniform float uIntensity;
  // Near depth fade distance
  uniform float uFogNear;
  // Far depth fade distance
  uniform float uFogFar;

  varying float vIntensity;
  varying float vT;
  varying float vDepth;

  void main() {
    float depthFade = mix(0.35, 1.0, 1.0 - smoothstep(uFogNear, uFogFar, vDepth));
    // Slightly softer near the core so central text stays crisp
    float radialFade = mix(0.45, 1.0, vT);
    float alpha = vIntensity * uIntensity * depthFade * radialFade;
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;
