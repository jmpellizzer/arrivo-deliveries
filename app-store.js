// The Dutch storefront is Arrivo's launch market. The link leaves the
// storefront selection to the visitor's App Store.
async function showAppStoreDownload() {
  const appId = 6841669678;
  const response = await fetch(`https://itunes.apple.com/lookup?id=${appId}&country=nl`, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  });
  if (!response.ok) return;

  const catalog = await response.json();
  const released = catalog.results.some(app =>
    app.trackId === appId &&
    app.bundleId === 'com.jmpellizzer.arrivo' &&
    app.kind === 'software' &&
    !app.isPreorder &&
    Date.parse(app.releaseDate) <= Date.now()
  );
  if (!released) return;

  const badge = document.getElementById('app-store-download');
  badge.href = `https://apps.apple.com/app/id${appId}`;
  badge.hidden = false;
  document.querySelector('header .release').hidden = true;
}

// Keep the walkthrough available when Apple's catalog is unreachable.
showAppStoreDownload().catch(() => {});
