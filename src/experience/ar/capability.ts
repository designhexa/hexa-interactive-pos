export interface ARSupport {
  /** iOS/iPadOS Safari: AR Quick Look (USDZ generated on-device by model-viewer). */
  quickLook: boolean;
  /** Android Chrome with ARCore: WebXR immersive-ar session. */
  webxr: boolean;
  /** Android without WebXR: Google Scene Viewer intent (needs a public GLB URL). */
  sceneViewer: boolean;
  supported: boolean;
}

type XRNavigator = Navigator & { xr?: { isSessionSupported(mode: string): Promise<boolean> } };

export async function detectARSupport(): Promise<ARSupport> {
  if (typeof navigator === 'undefined') return { quickLook: false, webxr: false, sceneViewer: false, supported: false };
  const a = document.createElement('a');
  const quickLook = !!a.relList?.supports?.('ar');
  let webxr = false;
  try {
    webxr = !!(await (navigator as XRNavigator).xr?.isSessionSupported('immersive-ar'));
  } catch {
    webxr = false;
  }
  const sceneViewer = /android/i.test(navigator.userAgent) && !webxr;
  return { quickLook, webxr, sceneViewer, supported: quickLook || webxr || sceneViewer };
}
