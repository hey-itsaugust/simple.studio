# simple.studio

A free, browser-first mockup and campaign studio for designers, creators and small businesses. Turn a single design into multiple visual mockups, edit the results and download high-resolution images without watermarks.

[Download ZIP](https://github.com/hey-itsaugust/simple.studio/archive/refs/heads/main.zip) · [Complete guide](docs/guide.md)

![simple.studio mockup library](docs/screenshots/studio.jpg)

## What's inside

- 16 mockup layouts: 12 photographic scenes and four digital layouts.
- Layer editor with artwork positioning, text, opacity, lighting, crop and aspect ratios.
- Brand kits, favorites, and editable local captions and hashtag suggestions.
- Batch campaigns and ZIP exports with caption text.
- PNG and JPEG downloads up to a 4096-pixel long edge, without watermarks.
- No login, database, server functions or mandatory API keys.

## Run locally

From the repository root:

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. For an offline single-file version, run `python3 offline.py simple.studio.html`. The included Vercel configuration serves the static `dist/` directory without a build.

## Notes

Mockups are visual simulations using AI-generated scene backgrounds, not full 3D models or calibrated print proofs. Captions and hashtags are local suggestions, not verified live trends. Projects and uploads remain in memory; kits and favorites are saved in browser storage.

Built with the assistance of AI. Released under the [MIT license](LICENSE); bundled fonts, icons and ZIP code retain their [third-party notices](dist/licenses.txt).

See the [guide](docs/guide.md) for export details, license information and testing.
