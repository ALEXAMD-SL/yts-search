<<<<<<< HEAD
# @malakaofc/yts-search

🚀 Easy YouTube video search for Node.js and WhatsApp bots. No API keys needed.

🇱🇰 API keys නැතුව ඉක්මනින් YouTube වීඩියෝ search කරන්න පුළුවන් සරල Node.js package එකක්. WhatsApp bots සහ apps වලට පහසුවෙන් සම්බන්ධ කරගන්න පුළුවන්.

## Features

- Search YouTube videos with a single function call
- No API key or login required
- Works great with WhatsApp bots (Baileys and others) and any Node.js project
- Falls back across 3 sources (YouTube results page, YouTube's internal search API, then a backup API), so one failure does not break your bot

## Installation

```bash
npm i @malakaofc/yts-search
```

🔗 https://www.npmjs.com/package/@malakaofc/yts-search

## Usage

```js
const { searchYouTube } = require('@malakaofc/yts-search');

async function run() {
  const query = 'lelena';
  const results = await searchYouTube(query);
  console.log('Search Results:', results);
}

run();
```

## Example: WhatsApp bot command

```js
case 'yts': {
  const { searchYouTube } = require('@malakaofc/yts-search');
  try {
    const results = await searchYouTube(q);
    const v = results[0];
    await socket.sendMessage(sender, { text: `🎵 ${v.title}\n⏱ ${v.duration}\n🔗 ${v.url}` }, { quoted: msg });
  } catch (e) {
    await socket.sendMessage(sender, { text: '❌ Search failed!' }, { quoted: msg });
  }
  break;
}
```

## API

### `searchYouTube(query)`

- **query** (string): the text you want to search on YouTube
- **returns**: a Promise that resolves to an array of up to 20 videos (see Result fields below)

Throws an error if the search text is empty or if all sources fail.

### Result fields

| Field | Description |
| --- | --- |
| title | Video title |
| id | YouTube video ID |
| url | Full watch link |
| thumbnail | Thumbnail image URL |
| views | View count text, for example "1,234,567 views" |
| duration | Length such as "3:45" (empty for live streams) |
| published | Upload time text, for example "2 years ago" |
| author | Channel name |
| channel | Channel URL |
| description | Short description snippet |

The backup API returns only title, id, url, thumbnail, views, duration and published.

```json
[
  {
    "title": "Lelena",
    "id": "abcdefghijk",
    "url": "https://www.youtube.com/watch?v=abcdefghijk",
    "thumbnail": "https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg",
    "views": "1,234,567 views",
    "duration": "3:45",
    "published": "2 years ago",
    "author": "Channel name",
    "channel": "https://www.youtube.com/@channel",
    "description": "..."
  }
]
```

## Notes

- Always wrap the call in `try/catch` in your bot so one failed search never crashes it.
- Needs axios installed (`npm i axios`) if it is not already in your project.

## Support

Found a bug or have an idea? Open an issue on the npm package page or contact the author.

## License

MIT
=======
# yts-search
@malakaofc/yts-search
>>>>>>> 65e120d5f02f787d6370e68bcb9a833c77183f6d
