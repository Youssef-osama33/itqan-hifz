/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_QURANLAB_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}


declare module '@quran-lab/tajweedformer' {
  export const TajweedClient: {
    create(options: { key: string }): Promise<{
      model(): Promise<{
        listen(options: { endOnSilenceMs: number }): Promise<{
          chunks: AsyncIterable<unknown>
        }>
      }>
    }>
  }
}
