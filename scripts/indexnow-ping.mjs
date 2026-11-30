const batchSize = 10_000;

function locations(xml) {
  return [...xml.matchAll(/<loc\s*>([^<]+)<\/loc\s*>/gi)].map(([, value]) =>
    value.trim().replace(/&(amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi, (_, entity) => {
      if (entity.startsWith("#x")) return String.fromCodePoint(parseInt(entity.slice(2), 16));
      if (entity.startsWith("#")) return String.fromCodePoint(Number(entity.slice(1)));
      return { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }[entity];
    }),
  );
}

async function fetchText(url) {
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status !== 200) throw new Error(`${url.pathname}: HTTP ${response.status}`);
  return response.text();
}

async function sitemapURLs(origin) {
  const pending = [new URL("/sitemap.xml", origin)];
  const visited = new Set();
  const urls = new Set();

  while (pending.length) {
    const sitemap = pending.pop();
    if (visited.has(sitemap.href)) continue;
    visited.add(sitemap.href);
    const xml = await fetchText(sitemap);
    const isIndex = /<sitemapindex[\s>]/i.test(xml);
    if (!isIndex && !/<urlset[\s>]/i.test(xml)) {
      throw new Error(`${sitemap.pathname} returned invalid sitemap XML`);
    }
    const entryPattern = isIndex ? /<sitemap(?:\s[^>]*)?>[\s\S]*?<\/sitemap>/gi : /<url(?:\s[^>]*)?>[\s\S]*?<\/url>/gi;
    for (const entry of xml.match(entryPattern) ?? []) {
      const [location] = locations(entry);
      if (!location) continue;
      const url = URL.canParse(location) ? new URL(location) : null;
      if (url?.origin !== origin.origin || url.username || url.password || url.hash) continue;
      if (isIndex) pending.push(url);
      else urls.add(url.href);
    }
  }
  return [...urls];
}

async function main() {
  if (process.env.VERCEL_ENV !== "production") return;

  const key = process.env.INDEXNOW_KEY;
  if (!key || !/^[a-f0-9]{32}$/.test(key)) throw new Error("INDEXNOW_KEY must be 32 lowercase hex characters");
  const origin = new URL("https://www.frankmesa.com");
  const keyLocation = new URL(`/${key}.txt`, origin);
  // The production alias can take a moment to resolve to a newly promoted build.
  for (let attempt = 1; ; attempt++) {
    try {
      if ((await fetchText(keyLocation)) !== key) throw new Error("Hosted key file does not match INDEXNOW_KEY");
      break;
    } catch (error) {
      if (attempt === 6) throw new Error("Production key file was unavailable or did not match", { cause: error });
      await new Promise((resolve) => setTimeout(resolve, 5_000));
    }
  }

  const urls = await sitemapURLs(origin);
  if (!urls.length) throw new Error("No same-origin URLs found in the production sitemap");
  for (let offset = 0; offset < urls.length; offset += batchSize) {
    const urlList = urls.slice(offset, offset + batchSize);
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: origin.hostname, key, keyLocation: keyLocation.href, urlList }),
      signal: AbortSignal.timeout(15_000),
    });
    console.log(`[IndexNow] ${origin.hostname}: HTTP ${response.status} (${urlList.length} URLs)`);
    await response.body?.cancel();
  }
}

main().catch((error) => console.warn(`[IndexNow] ${error.message}`));
