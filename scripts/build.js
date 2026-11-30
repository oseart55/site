// Build step run by the deploy workflow before the site is copied to the server.
//
//   1. Renders documents/resume.md into resume.html, so the resume is real HTML
//      (readable by search engines and link previews, no "Loading..." flash).
//   2. Turns every photo in public/photos/ into a small thumbnail and a web-sized
//      full image under public/gallery/, with location and camera metadata
//      stripped, and writes public/gallery/photos.json for the Photos page.
//
// Run locally with:  npm install && npm run build
// The generated files are git-ignored; the workflow builds them fresh each deploy.

const fs = require("fs");
const path = require("path");
const { marked } = require("marked");
const sharp = require("sharp");

const root = path.join(__dirname, "..");

function buildResume() {
    const md = fs.readFileSync(path.join(root, "documents/resume.md"), "utf8");
    const htmlFile = path.join(root, "resume.html");
    const page = fs.readFileSync(htmlFile, "utf8");

    const start = "<!-- resume:start -->";
    const end = "<!-- resume:end -->";
    const i = page.indexOf(start);
    const j = page.indexOf(end);
    if (i === -1 || j === -1) throw new Error("resume.html is missing the resume:start/resume:end markers");

    const rendered = `${start}\n  <div class="resume" id="resume-container">\n${marked.parse(md)}\n  </div>\n  `;
    fs.writeFileSync(htmlFile, page.slice(0, i) + rendered + page.slice(j));
    console.log("resume.html: rendered from documents/resume.md");
}

const PHOTO_TYPES = /\.(jpe?g|png|gif|webp|tiff?)$/i;
const THUMB_WIDTH = 480;
const FULL_MAX = 2048;

async function buildGallery() {
    const srcDir = path.join(root, "public/photos");
    const outDir = path.join(root, "public/gallery");
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.mkdirSync(path.join(outDir, "thumbs"), { recursive: true });
    fs.mkdirSync(path.join(outDir, "full"), { recursive: true });

    const files = fs.existsSync(srcDir)
        ? fs.readdirSync(srcDir).filter((f) => PHOTO_TYPES.test(f)).sort()
        : [];
    const skipped = fs.existsSync(srcDir)
        ? fs.readdirSync(srcDir).filter((f) => !PHOTO_TYPES.test(f) && !f.startsWith("."))
        : [];
    for (const f of skipped) console.warn(`photos: skipping ${f} (unsupported type; convert HEIC to JPEG)`);

    const photos = [];
    for (const file of files) {
        const base = path.parse(file).name;
        const out = `${base}.jpg`;
        const input = path.join(srcDir, file);

        // .rotate() applies the EXIF orientation; sharp drops all metadata
        // (including GPS) from the output unless asked to keep it.
        const thumb = await sharp(input)
            .rotate()
            .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
            .flatten({ background: "#ffffff" })
            .jpeg({ quality: 78, progressive: true, mozjpeg: true })
            .toFile(path.join(outDir, "thumbs", out));

        await sharp(input)
            .rotate()
            .resize({ width: FULL_MAX, height: FULL_MAX, fit: "inside", withoutEnlargement: true })
            .flatten({ background: "#ffffff" })
            .jpeg({ quality: 85, progressive: true, mozjpeg: true })
            .toFile(path.join(outDir, "full", out));

        photos.push({
            name: base,
            thumb: `/public/gallery/thumbs/${encodeURIComponent(out)}`,
            full: `/public/gallery/full/${encodeURIComponent(out)}`,
            thumbWidth: thumb.width,
            thumbHeight: thumb.height,
        });
        console.log(`photos: ${file}`);
    }

    fs.writeFileSync(path.join(outDir, "photos.json"), JSON.stringify(photos, null, 2));
    console.log(`photos.json: ${photos.length} photo(s)`);
}

(async () => {
    buildResume();
    await buildGallery();
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
