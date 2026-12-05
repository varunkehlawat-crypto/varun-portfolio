export const glowVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const glowFragmentShader = /* glsl */ `
  // Accent glow tint color
  uniform vec3 uColor;
  // Combined glow intensity (config glowIntensity * section intensity * entrance)
  uniform float uIntensity;

  varying vec2 vUv;

  void main() {
    float r = clamp(length(vUv - 0.5) * 2.0, 0.0, 1.0);
    float falloff = pow(1.0 - r, 2.2);
    gl_FragColor = vec4(uColor, falloff * uIntensity);
  }
`;
