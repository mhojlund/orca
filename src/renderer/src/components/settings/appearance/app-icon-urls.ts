import classicIconUrl from '../../../../../../resources/icon.png?url'
import classicRsIconUrl from '../../../../../../resources/icon-rs.png?url'
import watercolorIconUrl from '../../../assets/app-icons/orca-watercolor-preview.webp?url'
import blueIconUrl from '../../../assets/app-icons/orca-blue-preview.webp?url'
import {
  CUSTOM_APP_ICON_ID,
  DEFAULT_APP_ICON_ID,
  normalizeAppIconId,
  type BuiltInAppIconId
} from '../../../../../shared/app-lifecycle/identity/app-icon'

const FLAVOR_CLASSIC_ICON_URLS: Readonly<Record<string, string>> = { rs: classicRsIconUrl }
const flavorId = typeof window === 'undefined' ? null : window.api?.platform?.get().appFlavorId

export const APP_ICON_URLS = {
  classic: (flavorId && FLAVOR_CLASSIC_ICON_URLS[flavorId]) || classicIconUrl,
  watercolor: watercolorIconUrl,
  blue: blueIconUrl
} satisfies Record<BuiltInAppIconId, string>

/** The built-in icon the app shows; a custom icon falls back to Classic, as main does when its file is gone. */
export function getBuiltInAppIconUrl(value: unknown): string {
  const id = normalizeAppIconId(value)
  return APP_ICON_URLS[id === CUSTOM_APP_ICON_ID ? DEFAULT_APP_ICON_ID : id]
}
