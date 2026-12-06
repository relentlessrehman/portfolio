declare module 'threejs-components/build/cursors/tubes1.min.js' {
  export interface TubesCursorInstance {
    tubes?: {
      setColors: (colors: Array<string>) => void
      setLightsColors: (colors: Array<string>) => void
      setLightsIntensity?: (intensity: number) => void
    }
    three?: {
      minPixelRatio: number
      maxPixelRatio: number
      resize: () => void
    }
    dispose: () => void
  }

  export interface TubesCursorOptions {
    bloom?:
      | false
      | {
          threshold?: number
          strength?: number
          radius?: number
        }
    tubes?: {
      colors?: Array<string>
      lights?: {
        intensity?: number
        colors?: Array<string>
      }
    }
    sleepRadiusX?: number
    sleepRadiusY?: number
  }

  export default function TubesCursor(
    canvas: HTMLCanvasElement,
    options?: TubesCursorOptions,
  ): TubesCursorInstance
}
