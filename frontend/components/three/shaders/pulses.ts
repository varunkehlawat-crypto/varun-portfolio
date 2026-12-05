export const pulsesVertexShader = /* glsl */ `
  attribute float aIntensity;

  // Base point size in CSS pixels
  uniform float uSize;
  // Active renderer pixel ratio for consistent physical sizing
  uniform float uPixelRatio;

  varying float vIntensity;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vIntensity = aIntensity;
    gl_PointSize = clamp(uSize * uPixelRatio * (8.0 / max(1.0, -mvPosition.z)), 2.0, 24.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const pulsesFragmentShader = /* glsl */ `
  // Accent pulse color
  uniform vec3 uColor;
  // Peak pulse opacity from config
  uniform float uOpacity;
  // Combined section intensity and entrance reveal (0..1)
  uniform float uIntensity;

  varying float vIntensity;

  void main() {
    float dist = length(gl_PointCoord - 0.5);
    if (dist > 0.5) discard;
    float soft = smoothstep(0.5, 0.05, dist);
    float alpha = soft * vIntensity * uOpacity * uIntensity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;
