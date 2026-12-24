# Glassify v1.0.1

Developed by [BRKE](https://github.com/BRKE123)

![Glassify logo and wordmark](preview.png)

Glassify brings the current track’s Spotify Canvas into the center of Spotify Desktop. The Library, search bar, player and Now Playing panel pick up colors from the video. Each has its own transparency and blur controls.

## Install from Marketplace

Search for **Glassify** under **Marketplace → Extensions** and select **Install** once listed. Use only one installation method. If you previously installed the development build manually, disable it with `spicetify config extensions brke-glass.js-` and run `spicetify apply` before installing.

## Manual installation with Spicetify

Install [Spicetify](https://spicetify.app/docs/getting-started/) and confirm that it works with Spotify Desktop. Download `glassify.js` to Downloads and close Spotify.

### Linux and macOS

```sh
dir="$(dirname "$(spicetify -c)")/Extensions"
mkdir -p "$dir"
cp "$HOME/Downloads/glassify.js" "$dir/glassify.js"
spicetify config extensions glassify.js
spicetify apply
```

### Windows PowerShell

```powershell
$dir = Join-Path (Split-Path -Parent (spicetify -c)) 'Extensions'
New-Item -ItemType Directory -Force -Path $dir
Copy-Item "$HOME\Downloads\glassify.js" $dir
spicetify config extensions glassify.js
spicetify apply
```

## Personalize

Open **Glassify** from Spotify’s profile menu or press **Ctrl + Alt + G**. Keep Now Playing open on a song with a visible Canvas. Glassify mirrors that video without playing extra audio. When no suitable video is visible, it uses available album artwork.

- **Fit full video** preserves the portrait frame. Turn it off to fill the panel with a cropped view.
- **Keep video inside the center panel** leaves the search and playback bars outside the video.
- Expand each panel’s settings to adjust its appearance. Changes are saved locally.

## Remove

```sh
spicetify config extensions glassify.js-
spicetify apply
```

Glassify is an unofficial desktop extension. Spotify updates and other themes can change how it looks. The extension loads cover art from the image URL supplied by Spotify. It has no analytics or account setup.
