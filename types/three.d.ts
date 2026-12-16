// Minimal typings for the parts of Three.js this site uses (components/data-story-scene.ts).
// Kept local so the project needs no extra @types package. If you later install
// @types/three, delete this file.
declare module "three" {
  export const AdditiveBlending: 2;

  export interface Vector3Like {
    x: number;
    y: number;
    z: number;
    set(x: number, y: number, z: number): this;
    setScalar(scalar: number): this;
  }

  export class Vector2 {
    constructor(x?: number, y?: number);
    x: number;
    y: number;
    set(x: number, y: number): this;
  }

  export class Vector3 {
    constructor(x?: number, y?: number, z?: number);
    x: number;
    y: number;
    z: number;
    set(x: number, y: number, z: number): this;
  }

  export interface EulerLike {
    x: number;
    y: number;
    z: number;
  }

  export class Object3D {
    position: Vector3Like;
    rotation: EulerLike;
    scale: Vector3Like;
    frustumCulled: boolean;
    renderOrder: number;
    add(...objects: Object3D[]): this;
  }

  export class Scene extends Object3D {}

  export class Group extends Object3D {}

  export class PerspectiveCamera extends Object3D {
    constructor(fov?: number, aspect?: number, near?: number, far?: number);
    fov: number;
    aspect: number;
    lookAt(x: number, y: number, z: number): void;
    updateProjectionMatrix(): void;
  }

  export class BufferAttribute {
    constructor(array: Float32Array, itemSize: number, normalized?: boolean);
  }

  export class BufferGeometry {
    setAttribute(name: string, attribute: BufferAttribute): this;
    setDrawRange(start: number, count: number): void;
    dispose(): void;
  }

  export interface IUniform<T = any> {
    value: T;
  }

  export interface ShaderMaterialParameters {
    uniforms?: { [uniform: string]: IUniform };
    vertexShader?: string;
    fragmentShader?: string;
    transparent?: boolean;
    depthTest?: boolean;
    depthWrite?: boolean;
    blending?: number;
  }

  export class ShaderMaterial {
    constructor(parameters?: ShaderMaterialParameters);
    uniforms: { [uniform: string]: IUniform };
    dispose(): void;
  }

  export class Points extends Object3D {
    constructor(geometry?: BufferGeometry, material?: ShaderMaterial);
  }

  export class Mesh extends Object3D {
    constructor(geometry?: BufferGeometry, material?: ShaderMaterial);
  }

  export interface WebGLRendererParameters {
    canvas?: HTMLCanvasElement;
    antialias?: boolean;
    alpha?: boolean;
    depth?: boolean;
    stencil?: boolean;
    failIfMajorPerformanceCaveat?: boolean;
    powerPreference?: "high-performance" | "low-power" | "default";
  }

  export class WebGLRenderer {
    constructor(parameters?: WebGLRendererParameters);
    domElement: HTMLCanvasElement;
    setClearColor(color: number | string, alpha?: number): void;
    setPixelRatio(value: number): void;
    getPixelRatio(): number;
    setSize(width: number, height: number, updateStyle?: boolean): void;
    render(scene: Object3D, camera: PerspectiveCamera): void;
    compileAsync(scene: Object3D, camera: PerspectiveCamera): Promise<Object3D>;
    forceContextLoss(): void;
    dispose(): void;
  }
}
