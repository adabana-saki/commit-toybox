<img src="gallery/card.svg" width="100%" alt="Three trading cards, each with its own creature">

# commit-toybox

**Every GitHub name hatches its own creature.** commit-toybox turns your real activity into trading cards, a pocket pet, a weather chart and a dozen more toys for your profile, and your visitors can play too.

**[Hatch yours →](https://adabana-saki.github.io/commit-toybox/)** No install, no sign-in.

[English](README.md) · [日本語](README.ja.md)

- **It is all real.** Every number comes from your public activity. Private repositories are never read.
- **No server, no JavaScript.** A GitHub Action draws animated SVGs in your own repository.
- **Visitors can play** right on GitHub, with nothing but a click and a green button.

## Play now

These are live on [the author's profile](https://github.com/adabana-saki/adabana-saki/blob/toybox/README.md).

<table>
<tr>
<td width="50%" valign="top"><a href="https://github.com/adabana-saki/adabana-saki/blob/toybox/reversi.md"><img src="gallery/reversi.svg" alt="Visitors vs machine"></a><br><b>Visitors vs machine</b><br>Anyone plays the next move. The machine answers.</td>
<td width="50%" valign="top"><a href="https://github.com/adabana-saki/adabana-saki/blob/toybox/canvas.md"><img src="gallery/canvas.svg" alt="Paint with us"></a><br><b>Paint with us</b><br>One square a day each.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://github.com/adabana-saki/adabana-saki/blob/toybox/maze.md"><img src="gallery/maze.svg" alt="Traps ahead"></a><br><b>Traps ahead</b><br>Three signs, one truth, five floors. A new maze every day.</td>
<td width="50%" valign="top"><a href="https://github.com/adabana-saki/adabana-saki/blob/toybox/letter.md"><img src="gallery/letter.svg" alt="Old letter of the day"></a><br><b>Old letter of the day</b><br>A kana from before 1900. Can you read it?</td>
</tr>
</table>

## What is in the box

<table>
<tr>
<td width="50%" valign="top"><img src="gallery/card.svg" alt="Trading cards"><br><b>Trading cards</b><br>You and your two latest projects. Attack, defence and moves come from your real year.</td>
<td width="50%" valign="top"><img src="gallery/pet.svg" alt="Pocket pet"><br><b>Pocket pet</b><br>It eats commits. It gets hungry when you rest, but it never dies.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="gallery/weather.svg" alt="Commit weather"><br><b>Commit weather</b><br>Highs, lows and fronts, with an outlook for tomorrow.</td>
<td width="50%" valign="top"><img src="gallery/city.svg" alt="Night city"><br><b>Night city</b><br>Repositories as buildings. Recent work lights the windows.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="gallery/strata.svg" alt="The dig"><br><b>The dig</b><br>Twelve months as layers of rock.</td>
<td width="50%" valign="top"><img src="gallery/receipt.svg" alt="Receipt"><br><b>Receipt</b><br>The whole year, itemised.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="gallery/lighthouse.svg" alt="Morse lighthouse"><br><b>Morse lighthouse</b><br>The lamp really blinks your latest commit.</td>
<td width="50%" valign="top"><img src="gallery/phone.svg" alt="Star hotline"><br><b>Star hotline</b><br>It rings for a week when someone stars your work.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="gallery/metro.svg" alt="Project metro"><br><b>Project metro</b><br>Drawn from your repositories, or from a file you write.</td>
<td width="50%" valign="top"><img src="gallery/sign.svg" alt="Name in the grass"><br><b>Name in the grass</b><br>Your name on your graph. The real graph is left alone.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="gallery/badges.svg" alt="Odd badges"><br><b>Odd badges</b><br>Bedtime, midnight work, wildest day. All real.</td>
<td width="50%" valign="top"><img src="gallery/graveyard.svg" alt="Repo cemetery"><br><b>Repo cemetery</b><br>Projects untouched for a year. One commit brings them back.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="gallery/fortune.svg" alt="Commit tarot"><br><b>Commit tarot</b><br>Your habits pick the card. New advice every week.</td>
<td width="50%" valign="top"><img src="gallery/wreath.svg" alt="Condolences"><br><b>Condolences</b><br>Sent when a check fails.</td>
</tr>
</table>

## Put it on your profile

The [try-it page](https://adabana-saki.github.io/commit-toybox/) fills in both of these for you. By hand:

1. In your profile repository (`your-name/your-name`), add `.github/workflows/toybox.yml`:

```yaml
name: toybox
on:
  schedule: [{ cron: "41 3 * * *" }]
  workflow_dispatch:
  push: { paths: [.github/workflows/toybox.yml] }
  issues: { types: [opened] }
concurrency: { group: toybox }
permissions:
  contents: write
  issues: write
jobs:
  play:
    if: github.event_name != 'issues' || startsWith(github.event.issue.title, 'toybox:')
    runs-on: ubuntu-latest
    steps:
      - uses: adabana-saki/commit-toybox@v1
        with:
          lang: en
          timezone: Europe/Paris
```

2. Add this to your `README.md`, with your login in place of each `YOU`:

```markdown
[![Open my toybox](https://raw.githubusercontent.com/YOU/YOU/toybox/card.svg)](https://github.com/YOU/YOU/blob/toybox/README.md)
```

Everything lives on a branch called `toybox`: the pictures, the game pages and the state of the games. Any picture in the box can go in your README by its name, such as `pet.svg` or `weather.svg`. `today.svg` is a different toy every day.

| Input | Default | What it does |
|---|---|---|
| `lang` | `en` | `en` or `ja` |
| `timezone` | `UTC` | Where you live, for late nights and the start of a new day |
| `user` | repository owner | Whose activity to draw |
| `metro` | `.github/metro.json` | Your own metro map (see below). Needs `actions/checkout` before this step |
| `hide` | | Repositories to leave out of every picture, separated by commas |
| `branch` | `toybox` | Where it all goes. **The branch is replaced on every run** |

### How the games work

A move is an issue with a title such as `toybox: reversi d3`. The link fills it in, the Action plays it, answers in a comment and closes the issue. Titles are matched against a fixed list of moves and are never run as code. You will get the usual notification for each issue; to stop the games, remove the `issues` line from the workflow.

### Your own metro map

```json
{
  "title": "My apps",
  "lines": [
    { "name": "Apps", "color": "#d8432e", "stations": [
      { "name": "Teapot", "status": "open" },
      { "name": "Kettle", "status": "review", "note": "In store review" },
      { "name": "Saucer", "status": "building" }
    ] }
  ]
}
```

`status` is `open`, `slow`, `building`, `review` or `closed`.

### In other repositories

**Reviews in character.** Each new pull request gets a court judgment, a haiku or live match commentary. It reads the title and the list of files, never the code, and decides nothing. On pull requests from forks, where GitHub allows no comments, the review appears on the page of the workflow run.

```yaml
name: toybox review
on:
  pull_request: { types: [opened, reopened] }
permissions:
  pull-requests: write
jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: adabana-saki/commit-toybox@v1
```

**Condolences.** To send flowers when a check fails, add this to the `on:` part of `toybox.yml`, with the names of your own workflows, and add `actions: read` to its permissions.

```yaml
  workflow_run: { workflows: [test, build], types: [completed] }
```

## Make a toy

A toy is one object with a `draw` function in [`src/toys/pictures.mjs`](src/toys/pictures.mjs). It gets the numbers and gives back an SVG, 1000 by 500. Run `npm test` and `npm run gallery` (Node 20 or newer, nothing to install). Ideas are welcome [as issues](../../issues/new) too.

If it made you smile, a ⭐ helps other people find it. Its sister project, [commitfolk](https://github.com/adabana-saki/commitfolk), knits and weaves your contribution graph.

## License

Code: [MIT](LICENSE). The lettering is outlined from Zen Kaku Gothic New, Dela Gothic One, DotGothic16, Shippori Mincho, IBM Plex Mono, Yuji Syuku and Yuji Hentaigana Akebono, under the [SIL Open Font License](licenses).
