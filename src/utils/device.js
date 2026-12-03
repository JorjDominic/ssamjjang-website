export function canLoadScene() {
  return !navigator.connection?.saveData;
}

export function supportsWebGL() {
  try {
    const context = document.createElement('canvas').getContext('webgl2', {
      powerPreference: 'low-power',
    });
    if (!context) return false;
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}
