import { DoubleSide, type WebGLProgramParametersWithUniforms } from "three";

function shadeGlass(shader: WebGLProgramParametersWithUniforms) {
  // The pane passes the scene behind it through alpha compositing. Its thin
  // dielectric surface reflects the filtered HDR environment at grazing angles.
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <opaque_fragment>",
    `
      float facing = clamp(abs(dot(normal, geometryViewDir)), 0.0, 1.0);
      float interfaceReflectance = (ior - 1.0) / (ior + 1.0);
      float f0 = interfaceReflectance * interfaceReflectance;
      float falloff = 1.0 - facing;
      float fresnel = mix(f0, 1.0, falloff * falloff * falloff * falloff * falloff);
      vec3 reflection = diffuse * 0.12;
      #ifdef USE_ENVMAP
        reflection += getIBLRadiance(geometryViewDir, normal, roughness) * diffuse;
      #endif
      gl_FragColor = vec4(reflection, min(fresnel, 0.7) * opacity);
    `,
  );
}

export function GlassMaterial({ railing = false }: { railing?: boolean }) {
  return (
    <meshPhysicalMaterial
      color={railing ? "#cfdfd9" : "#e7eeeb"}
      ior={1.52}
      roughness={railing ? 0.16 : 0.095}
      opacity={railing ? 0.64 : 0.87}
      onBeforeCompile={shadeGlass}
      side={DoubleSide}
      forceSinglePass
      transparent
      depthWrite={false}
    />
  );
}
