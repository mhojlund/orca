import { app } from 'electron'
import { join } from 'node:path'
import { readAppFlavorAtAppPath } from './app-flavor-reader'
import { setActiveAppFlavor } from './app-flavor-state'

export function activatePackagedAppFlavor(): void {
  const flavor = app.isPackaged ? readAppFlavorAtAppPath(app.getAppPath()) : null
  setActiveAppFlavor(flavor)
  // A CLI-pinned --user-data-dir must still win over the flavor's default profile.
  if (flavor && !app.commandLine.hasSwitch('user-data-dir')) {
    app.setPath('userData', join(app.getPath('appData'), flavor.userDataDirName))
  }
}
