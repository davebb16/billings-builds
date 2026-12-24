// Tells Bing (and the other IndexNow engines: Yandex, Seznam, Naver) that pages changed, so they
// recrawl them right away instead of waiting. Google doesn't use IndexNow.
//
// Run it after a deploy is live on billingsbuilds.com (the key file must be reachable first):
//   npm run indexnow                          → every page in the live sitemap.xml
//   npm run indexnow -- /about /website-design   → only these pages
//
// Only submit pages that actually changed; resubmitting unchanged pages over and over can get
// the site's submissions ignored. The key is the public/<key>.txt file (it isn't a secret).

const KEY = 'c6c30f514bc5b13539734ac7ac488910'
const HOST = 'billingsbuilds.com'
const SITE = `https://${HOST}`

const args = process.argv.slice(2)

let urls
if (args.length > 0) {
  urls = args.map((path) => new URL(path, SITE).href)
} else {
  // The sitemap is generated at build time (scripts/prerender.mjs), so read the deployed one
  const sitemapResponse = await fetch(`${SITE}/sitemap.xml`)
  if (!sitemapResponse.ok) {
    console.error(`IndexNow: couldn't load ${SITE}/sitemap.xml (status ${sitemapResponse.status})`)
    process.exit(1)
  }
  const sitemap = await sitemapResponse.text()
  urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, loc]) => loc)
}

const keyLocation = `${SITE}/${KEY}.txt`
const keyCheck = await fetch(keyLocation)
if (!keyCheck.ok || (await keyCheck.text()).trim() !== KEY) {
  console.error(`IndexNow: ${keyLocation} isn't live yet (status ${keyCheck.status}). Deploy first, then rerun.`)
  process.exit(1)
}

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation, urlList: urls }),
})

// 200 = accepted, 202 = accepted while the key is being verified (normal the first time)
if (response.status === 200 || response.status === 202) {
  console.log(`IndexNow: submitted ${urls.length} URL(s) (status ${response.status})`)
  for (const url of urls) console.log(`  ${url}`)
} else {
  console.error(`IndexNow: failed with status ${response.status}: ${await response.text()}`)
  process.exit(1)
}
