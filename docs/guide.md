# simple.studio

A static, browser-based studio for creating mockups and campaign images. Edit a logo on a storefront, design a product label or compose a social post. All processing happens on the visitor’s device. No sign-in, API keys, paid assets, runtime package installation, database or server functions.

## Launch

Unzip the project and open a terminal in the folder containing this README. Run the following command with Python 3.9 or newer.

```sh
python3 -m http.server 8000 --directory dist
```

Open [the local studio](http://localhost:8000). Any static HTTP server can serve the contents of `dist`. To make a single HTML file with embedded photos, scripts, notices and fonts, run `python3 offline.py simple.studio.html`. Open that file directly in a modern browser. Persistence and clipboard access on local file URLs depend on browser settings.

## GitHub and Vercel

1. Commit the extracted files, including `dist`, to the root of your GitHub repository. Keep the license notices.
2. Import that repository into Vercel with the repository root as the project root. The included `vercel.json` selects static output in `dist` and skips the build. No environment variables are required.
3. Check the preview before publishing. Use the default platform URL or add a domain you control. The app itself has no authentication. Hosting access settings and bandwidth limits are separate.

## Create a campaign

- Upload a JPG, transparent PNG or WebP. The image limit is 40 MB and 64 megapixels. Drop multiple files to prepare a batch. Use a high-resolution source for best results.
- Browse 12 photographic scenes and four digital layouts. Search or filter by category. Use the heart to save favorites.
- Choose Edit to position the artwork, add image or text layers, change their stacking order, adjust opacity and lighting, or choose a custom aspect ratio. Drag the selected layer in the preview. Undo and redo keep up to 50 changes per scene. Fit covers the full artwork and Fill may crop it. All layers are clipped to the printable surface.
- Use Brand kits to save a palette, font, voice, hashtags and optional logo. Logos in saved kits are resized to a maximum of 1600 pixels. Use a kit from its card to apply the logo throughout the library. Inside a scene, applying a kit styles the surface and text while keeping the current artwork.
- Expand Caption & tags under any preview to customize suggestions. The three voices use local writing templates and topic tags. There is no live hashtag ranking or remote generation.
- Campaigns accepts up to 10 designs including the primary artwork. Each selected design replaces the base layer of each selected scene. Other layers remain. Optional batch style and ratio settings override their scene equivalents. Custom copy for the primary design is retained. Additional designs use generated suggestions.
- Export a single image or a ZIP containing the batch and captions.txt. Large batches split after about 85 MB of image data per part. Allow multiple downloads or use smaller batches. JPEG uses less memory and bandwidth than PNG for photographic scenes.

## Image quality and storage

PNG and high-quality JPEG exports have a 4096-pixel long edge, including 4096 × 4096 square and 2304 × 4096 story. The canvas draws original uploaded images at export time. Photo backgrounds are AI-generated at 1448 × 1086 or 1536 × 1024 and enlarged during rendering. These are visual simulations with flat clipped artwork, surface shading and blend modes. They do not simulate full 3D distortion or provide calibrated print proofs. Watermarks are never added.

Kits and favorites use localStorage on the current origin. Browser quotas apply. Uploads, edits and campaign choices stay in memory until reload. Replacing the main artwork resets scene edits and copy. Use smaller batches on low-memory devices. Hosting receives ordinary requests for static assets. The app does not send artwork, captions or kits to a server.

## Code and tests

- `dist/render.js` contains template rectangles, captions, image composition and output geometry. Surface coordinates use a reference width of 500 units.
- `dist/app.js` handles navigation, the editor, kits and batching. `dist/style.css` contains responsive styles.
- Run `python3 test.py` and open [the test copy](http://127.0.0.1:8040/). Wait for six PASS messages covering asset decoding, undo and redo, PNG dimensions, ZIP entries, captions and JPEG dimensions. The test intercepts downloads in memory. Stop with Ctrl-C.
- For a manual check, save a kit, reload, apply the kit, upload a transparent logo, inspect a portrait export and edit a caption before downloading a batch.

## License

The original application code uses the MIT license in LICENSE. The included generated scene backgrounds and sample graphics may be used and redistributed with this project and in exported designs under the same terms to the extent rights are held. Sample branding is illustrative. Users retain their own uploaded content. Third-party fonts, icons and ZIP code keep their original licenses in [licenses.txt](dist/licenses.txt). Bundled dependencies include Inter, Space Grotesk, Playfair Display, Bebas Neue, Lucide and fflate.
