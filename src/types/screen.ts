import type { Ref } from 'react'

export type Screen = 'settings' | 'wheel'

/** Ref to a screen's heading, which gets focus when the screen changes. */
export type ScreenHeadingRef = Ref<HTMLHeadingElement>
