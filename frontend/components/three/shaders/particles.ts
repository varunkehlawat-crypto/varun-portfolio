export const particlesVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;

  // Elapsed scene time in seconds
  uniform float uTime;
  // Active renderer pixel ratio
  uniform float uPixelRatio;
  // Base particle size scale
  uniform float uSize;

  varying float vSeed;
  varying float vDepth;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp((aSize * uSize * uPixelRatio) / max(1.0, -mvPosition.z), 1.0, 22.0);
    vSeed = aSeed;
    vDepth = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const particlesFragmentShader = /* glsl */ `
  // Elapsed scene time in seconds
  uniform float uTime;
  // Primary accent tint for accented stars
  uniform vec3 uColorA;
  // Secondary accent tint for accented stars
  uniform vec3 uColorB;
  // Near depth threshold before fog falloff
  uniform float uFogNear;
  // Far depth threshold where stars fade out
  uniform float uFogFar;
  // Twinkle cycle period in seconds
  uniform float uTwinklePeriod;
  // Twinkle opacity modulation depth
  uniform float uTwinkleAmount;
  // Combined section intensity and entrance reveal (0..1)
  uniform float uIntensity;

  varying float vSeed;
  varying float vDepth;

  void main() {
    float dist = length(gl_PointCoord - 0.5);
    if (dist > 0.5) discard;

    float soft = smoothstep(0.5, 0.08, dist);
    float depthFade = 1.0 - smoothstep(uFogNear, uFogFar, vDepth);
    float phase = 6.2831853 * (uTime / max(1.0, uTwinklePeriod) + vSeed);
    float twinkle = 1.0 - uTwinkleAmount * 0.5 * (1.0 + sin(phase));

    vec3 accent = mix(uColorA, uColorB, step(0.7, vSeed));
    vec3 color = mix(vec3(0.87, 0.91, 1.0), accent, step(0.55, vSeed) * 0.75);
    float alpha = soft * depthFade * twinkle * uIntensity * 0.65;
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;
