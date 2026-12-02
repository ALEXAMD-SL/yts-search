// ytsearch.js — YouTube search (CommonJS). npm i axios
// Order: 1) youtube.com/results page scrape  2) youtubei innertube API  3) davidcyril fallback API
const axios = require("axios");

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const text = (o) =>
  (o && (o.simpleText || (o.runs && o.runs.map((r) => r.text).join("")))) || "";

// ytInitialData JSON එක HTML එකෙන් ගන්නවා ({ } balance කරලා)
function extractInitialData(html) {
  const marks = ["var ytInitialData = ", "var ytInitialData=", 'window["ytInitialData"] = ', "ytInitialData = "];
  for (const m of marks) {
    const i = html.indexOf(m);
    if (i === -1) continue;
    const start = html.indexOf("{", i + m.length - 1);
    if (start === -1) continue;
    let depth = 0, inStr = false, esc = false;
    for (let j = start; j < html.length; j++) {
      const c = html[j];
      if (inStr) {
        if (esc) esc = false;
        else if (c === "\\") esc = true;
        else if (c === '"') inStr = false;
      } else if (c === '"') inStr = true;
      else if (c === "{") depth++;
      else if (c === "}" && --depth === 0) return JSON.parse(html.slice(start, j + 1));
    }
  }
  throw new Error("ytInitialData not found (consent page / page changed)");
}

function collectVideos(node, out, seen = new Set()) {
  if (!node || typeof node !== "object") return;
  if (node.videoRenderer && node.videoRenderer.videoId) {
    const v = node.videoRenderer;
    if (seen.has(v.videoId)) return;
    seen.add(v.videoId);
    const thumbs = (v.thumbnail && v.thumbnail.thumbnails) || [];
    const owner = v.ownerText && v.ownerText.runs && v.ownerText.runs[0];
    const chPath =
      owner && owner.navigationEndpoint && owner.navigationEndpoint.browseEndpoint &&
      owner.navigationEndpoint.browseEndpoint.canonicalBaseUrl;
    const snip = v.detailedMetadataSnippets && v.detailedMetadataSnippets[0];
    out.push({
      title: text(v.title),
      id: v.videoId,
      url: `https://www.youtube.com/watch?v=${v.videoId}`,
      thumbnail: thumbs.length
        ? thumbs[thumbs.length - 1].url.split("?")[0]
        : `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
      views: text(v.viewCountText),
      duration: text(v.lengthText), // live stream වලට නැහැ
      published: text(v.publishedTimeText),
      author: owner ? owner.text : "",
      channel: chPath ? "https://www.youtube.com" + chPath : "",
      description: (snip && text(snip.snippetText)) || "",
    });
    return;
  }
  for (const k of Object.keys(node)) collectVideos(node[k], out, seen);
}

async function viaYouTube(query) {
  const { data: html } = await axios.get("https://www.youtube.com/results", {
    params: { search_query: query, hl: "en", gl: "US" },
    headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", Cookie: "CONSENT=YES+1; SOCS=CAI" },
    timeout: 12000,
  });
  const out = [];
  collectVideos(extractInitialData(String(html)), out);
  if (!out.length) throw new Error("empty results");
  return out.slice(0, 20);
}

async function viaInnertube(query) {
  const { data } = await axios.post(
    "https://www.youtube.com/youtubei/v1/search?prettyPrint=false",
    {
      context: { client: { clientName: "WEB", clientVersion: "2.20250101.00.00", hl: "en", gl: "US" } },
      query,
      params: "EgIQAQ%3D%3D", // filter: videos only
    },
    { headers: { "User-Agent": UA, "Content-Type": "application/json", Cookie: "CONSENT=YES+1; SOCS=CAI" }, timeout: 12000 }
  );
  const out = [];
  collectVideos(data, out);
  if (!out.length) throw new Error("empty results");
  return out.slice(0, 20);
}

async function viaDavid(query) {
  const { data } = await axios.get("https://apis.davidcyriltech.my.id/youtube/search", {
    params: { query },
    timeout: 10000,
  });
  if (!data || !data.status || !Array.isArray(data.results) || !data.results.length)
    throw new Error("bad fallback response");
  return data.results.map((v) => ({
    title: v.title, id: v.videoId, url: v.url, thumbnail: v.thumbnail,
    views: v.views, duration: v.duration, published: v.published,
  }));
}

const searchYouTube = async (query) => {
  query = String(query || "").trim();
  if (!query) throw new Error("search text එකක් දෙන්න");
  const errs = [];
  for (const fn of [viaYouTube, viaInnertube, viaDavid]) {
    try {
      return await fn(query);
    } catch (e) {
      errs.push(`${fn.name}: ${e.message}`);
    }
  }
  throw new Error(`Failed to search YouTube — ${errs.join(" | ")}`);
};

module.exports = { searchYouTube };

// node ytsearch.js "lelena sinhala song"
if (require.main === module) {
  searchYouTube(process.argv.slice(2).join(" ") || "lelena")
    .then((r) => console.log(JSON.stringify(r.slice(0, 5), null, 2)))
    .catch((e) => console.error(e.message));
}

