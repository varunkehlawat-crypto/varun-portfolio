export const coreVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const coreFragmentShader = /* glsl */ `
  // Primary accent color for grazing-angle Fresnel rim
  uniform vec3 uColorA;
  // Secondary accent color for subtle interior fill
  uniform vec3 uColorB;
  // Rim exponent controlling edge tightness
  uniform float uFresnelPower;
  // Minimum alpha at the sphere center
  uniform float uInnerAlpha;
  // Maximum alpha at grazing rim angles
  uniform float uRimAlpha;
  // Combined section intensity and entrance reveal (0..1)
  uniform float uIntensity;

  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndotv = max(dot(normalize(vNormal), normalize(vViewDir)), 0.0);
    float fresnel = pow(1.0 - ndotv, uFresnelPower);
    vec3 color = mix(uColorB * 0.35, uColorA, fresnel);
    float alpha = mix(uInnerAlpha, uRimAlpha, fresnel) * uIntensity;
    gl_FragColor = vec4(color, alpha);
  }
`;
