/// <reference types="@rsbuild/core/types" />
/// <reference lib="es2024.promise" />

declare module '*.btsx' {
  import type { ComponentBody } from 'octane'

  const component: ComponentBody
  export default component
}
