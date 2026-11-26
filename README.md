# One trip around the sun

Her first anniversary site. Same setup as the Monthsary one: put the files in a GitHub repository, turn on Pages, done.

```
index.html      the site
style.css       the look
app.js          the moving parts
content.js      every word and photo on the page
admin.html      the editor (only you use this)
images/         the photos (the 17 from the Monthsary site)
fonts/          the two typefaces, so it looks the same on every phone
```

---

## 1. Put it online (about five minutes)

1. github.com → **New repository**. Call it `Anniversary` (or anything). Set it **Public** and create it.
2. On the new repo page click **uploading an existing file**. Open the unzipped folder, select **everything inside it** (the files plus the `images` and `fonts` folders) and drag it all in. Then **Commit changes**.
3. **Settings** → **Pages** → Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)** → **Save**.
4. Give it a minute, then open `https://va-ward.github.io/Anniversary/`

The editor lives at `.../admin.html`. Bookmark that one.

Drag the *contents* of the folder, not the folder itself, or the site ends up one level too deep and the link shows a 404.

---

## 2. Let the editor publish

1. GitHub → avatar → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens**. Edit the token you made for the Monthsary site and add this repo to it (or generate a new one).
2. **Repository access** → *Only select repositories* → pick the new repo.
3. **Permissions** → **Contents** → **Read and write**. Save, and copy the token if it's a new one.
4. Open `admin.html`, fill in your username, the repo name and the token, tick **Remember on this device**.

The token stays in your browser. It is never written into the site.

---

## 3. Make it yours

Open the editor, change anything, then press **Publish to GitHub**. The live site updates in a minute or two.

Worth a look first:

- **Once around the sun.** Your twelve month notes from the Monthsary site, December to November. November is new.
- **The letter.** A full draft is in there. Change anything that doesn't sound like you.
- **52 reasons.** A whole deck. The last line is the Ace of Hearts and always comes out last.
- **Open when.** Six envelopes for the days she needs you.
- **The fine print.** Clause 2 has a little Tagalog in it. Swap it if it isn't your thing.

---

## The seal

It ships sealed until **midnight on 30 November**, on her clock. Before that, the link shows the sky before dawn and a countdown, nothing else. On the stroke of midnight the wrapped gift appears by itself, even if the page is already open.

Add `?preview` to the address to see everything early: `https://va-ward.github.io/Anniversary/?preview`

Like last time, this hides the page, it doesn't encrypt it. The words sit in `content.js` in a public repo.

Testing tip: everything she does is remembered on her phone (her bouquet, the cards she's drawn, the ticks on her list). To start fresh on your own phone, use `?preview&reset`, or the **Start the year again** link at the very bottom.

## Music

It plays your song straight from the Monthsary site, so there's nothing extra to upload. If you ever delete the Monthsary repo, drop the mp3 into the editor here and publish, or the song will stop.

It starts when she pulls the ribbon. She can switch the sound off on the gift before she opens it, and the little record in the corner pauses it any time.

## What's on the page

The whole page is one day of sky: sunrise at the top, fireworks at night at the bottom. Every part she finishes gives her a flower, and by the end she has a bouquet of twelve.

1. **The gift.** Wrapping paper and a gold bow. She pulls the ribbon and the sun comes up over the sea, with a live count of how long you've been together.
2. **Once around the sun.** She drags a little heart round the sun. Each month lights up in its own colour and shows its note. Sunflower.
3. **Say cheese.** A camera that prints your photos one at a time. They develop as they land, and tapping one opens it big. Daisy.
4. **How much do I love you?** A slider that zooms out every time she reaches the end, then breaks. Pink cosmos.
5. **52 reasons.** A deck of cards with a reason on each. Red rose.
6. **Year two, predicted.** Fortune cookies she taps until they crack. Tulip.
7. **Things to do in year two.** A notepad list she ticks and adds to, then sends to you. Forget-me-nots.
8. **The fine print.** A Year Two Agreement she signs with her finger, and a stamp seals it. Lavender.
9. **Open when…** Six coloured envelopes. Cherry blossoms.
10. **Our constellation.** She joins twelve stars and they make a heart. Sampaguita.
11. **A letter.** Folded in three under a wax seal. Peony.
12. **The question.** Will you spend year two with me? The No button shrinks and gives up. Gumamela.
13. **Light up our sky.** She taps the night and fireworks go up over the sea, ending in a big heart. Chrysanthemum.
14. **Your bouquet.** All twelve flowers, wrapped and tied. Any she skipped are buds she can tap to bloom. She can save it as a picture.

Works on phones, respects "reduce motion", works with a keyboard, and is marked noindex so it stays out of Google.
