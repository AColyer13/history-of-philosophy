# History of philosophy

A skeleton [Next.js](https://nextjs.org) site (App Router, TypeScript, Tailwind) for **the history of philosophy, and where we are today**.

The layout, navigation, and routes are in place. The writing is not. Each page is a TODO the owner can replace. There is no data layer, no search, and no finished essays.

## Topic

The site will eventually trace how philosophical questions have been asked across time, who asked them, which schools organized the answers, and which of those questions are still live. Nothing in the pages is that account yet. The copy on each route only marks what still needs to be written.

## Planned sections

| Route | Section | What to write |
| --- | --- | --- |
| `/` | Landing | Introduce the map of the site and link into the sections. |
| `/overview` | Overview | What the site is for, who it is for, and how the parts fit together. |
| `/timeline` | Timeline | How the four periods are cut, and what the timeline leaves out. |
| `/timeline/ancient` | Ancient | Dates, regions, traditions, and links onward. |
| `/timeline/medieval` | Medieval | Dates, regions, traditions, and links onward. |
| `/timeline/modern` | Modern | Dates, regions, traditions, and links onward. |
| `/timeline/contemporary` | Contemporary | Dates, regions, traditions, and how this differs from the present-day page. |
| `/thinkers` | Major thinkers | Who appears, and what a single entry contains. |
| `/schools` | Major schools and questions | Traditions, and the questions they keep returning to. |
| `/today` | Where we are today | The present conversation, and which older questions are still open. |
| `/sources` | Sources | Primary texts, editions, translations, and secondary surveys. |

A missing URL falls through to a simple not-found page that links back to these sections.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production build

```bash
npm run build
npm start
```
