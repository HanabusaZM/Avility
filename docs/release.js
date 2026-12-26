// GitHub's "latest" endpoint excludes our public beta releases.
// All links in the HTML also work if the API is unavailable.
(() => {
  'use strict';
  const page = 'https://github.com/HanabusaZM/Avility/releases';
  const api = 'https://api.github.com/repos/HanabusaZM/Avility/releases?per_page=10';
  const macZip = /^Avility-macOS-(\d+\.\d+\.\d+)\.zip$/;

  function macRelease(entries) {
    const releases = entries.filter(r => r && r.draft === false && r.published_at &&
      /^v\d+\.\d+\.\d+(?:-beta\.\d+(?:\.\d+)?)?$/.test(r.tag_name) &&
      (!r.prerelease || r.tag_name.includes('-beta.')) && Array.isArray(r.assets));
    releases.sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at));
    for (const release of releases) {
      const tag = release.tag_name;
      const files = release.assets.filter(file => file && file.state === 'uploaded' &&
        file.size > 0 && file.browser_download_url === page + '/download/' + tag + '/' + file.name);
      const mac = files.filter(file => macZip.test(file.name));
      if (mac.length !== 1) continue;
      const sums = files.find(file => file.name === 'SHA256SUMS.txt');
      return {
        version: macZip.exec(mac[0].name)[1],
        url: page + '/tag/' + tag,
        zip: mac[0].browser_download_url,
        checksum: sums && sums.browser_download_url
      };
    }
  }

  async function refresh() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(api, {
        credentials: 'omit', referrerPolicy: 'no-referrer', signal: controller.signal
      });
      if (!response.ok) return;
      const release = macRelease(await response.json());
      if (!release) return;
      document.querySelectorAll('[data-mac-version]').forEach(el => {
        el.textContent = 'Mac版 ' + release.version;
      });
      document.querySelectorAll('[data-mac-page]').forEach(el => { el.href = release.url; });
      document.querySelectorAll('[data-mac-zip]').forEach(el => { el.href = release.zip; });
      document.querySelectorAll('[data-checksum]').forEach(el => {
        el.hidden = !release.checksum;
        if (release.checksum) el.querySelector('a').href = release.checksum;
      });
    } catch {
      // Keep the links to the public release list on offline or rate-limited visits.
    } finally {
      clearTimeout(timeout);
    }
  }

  if (location.protocol === 'https:' || location.protocol === 'http:') {
    refresh();
    window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
  }
})();
