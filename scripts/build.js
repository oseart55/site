// Build step run by the deploy workflow before the site is copied to the server.
//
//   1. Renders documents/resume.md into resume.html, so the resume is real HTML
//      (readable by search engines and link previews, no "Loading..." flash).
//   2. Turns every photo in public/photos/ into a small thumbnail and a web-sized
//      full image under public/gallery/, with location and camera metadata
//      stripped, and writes public/gallery/photos.json for the Photos page.
//   3. Turns the folders in projects/ into the Projects pages: an overview at
//      /projects/, a page per type and a page per project (see projects/README.md).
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

// ---------------------------------------------------------------- Projects

const SITE = "https://www.petagara.info";

const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Reads a Markdown file with simple "key: value" front matter between --- lines.
function readEntry(file) {
    const text = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
    const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) throw new Error(`${path.relative(root, file)}: missing front matter`);
    const meta = {};
    for (const line of m[1].split("\n")) {
        const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/);
        if (kv) meta[kv[1]] = kv[2].trim();
    }
    if (!meta.title) throw new Error(`${path.relative(root, file)}: front matter needs a title`);
    return { meta, body: m[2].trim() };
}

const byOrder = (a, b) =>
    (Number(a.meta.order) || 999) - (Number(b.meta.order) || 999) || a.meta.title.localeCompare(b.meta.title);

function page({ title, description, url, breadcrumbs, body }) {
    const crumbs = breadcrumbs
        .map(([label, href]) => (href ? `<a href="${href}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`))
        .join(' <span class="sep">/</span> ');
    return `<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)}</title>
    <link rel="stylesheet" href="/styles/navbar.css">
    <link rel="stylesheet" href="/styles/projects.css">
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${SITE}${url}">
    <link rel="icon" href="/public/favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/public/apple-touch-icon.png">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Matthew Petagara">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:url" content="${SITE}${url}">
    <meta property="og:image" content="${SITE}/public/og-image.jpg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-C8MW1F3TEN"></script>
    <script>
        window.dataLayer = window.dataLayer || [];
        function gtag() { dataLayer.push(arguments); }
        gtag('js', new Date());
        gtag('config', 'G-C8MW1F3TEN');
    </script>
</head>

<body>
    <!-- Generated by scripts/build.js from the projects/ folder. Edit the .md files, not this page. -->
    <div class="navbar-wrap">
        <header class="navbar">
            <nav class="links" aria-label="Main">
                <a href="/">Home</a>
                <a href="/resume">Resume</a>
                <a href="/photos">Photos</a>
                <a href="/projects/">Projects</a>
            </nav>
        </header>
    </div>

    <main class="projects">
        <nav class="breadcrumbs" aria-label="Breadcrumb">${crumbs}</nav>
${body}
    </main>
    <script src="/js/site.js"></script>
</body>

</html>
`;
}

function projectLinks(p, typeSlug) {
    const links = [];
    const repo = p.meta.repo;
    for (const file of (p.meta.downloads || "").split(",").map((s) => s.trim()).filter(Boolean)) {
        if (!repo) throw new Error(`projects/${typeSlug}/${p.slug}: downloads need a repo`);
        links.push(`<a class="button" href="https://github.com/${repo}/releases/latest/download/${encodeURIComponent(file)}">Download ${esc(file)}</a>`);
    }
    if (p.meta.link) links.push(`<a class="button" href="${esc(p.meta.link)}" rel="noopener">${esc(p.meta.link_label || "Visit")}</a>`);
    if (repo) {
        links.push(`<a href="https://github.com/${repo}/releases">Releases</a>`);
        links.push(`<a href="https://github.com/${repo}#readme">Full documentation on GitHub</a>`);
    }
    return links.length ? `<p class="actions">${links.join("\n")}</p>` : "";
}

function projectList(type, depth) {
    const prefix = depth === 0 ? `/projects/${type.slug}/` : "";
    return `<ul class="project-list">
${type.projects
    .map(
        (p) => `            <li><a href="${prefix}${p.slug}/">${esc(p.meta.title)}</a>${p.meta.summary ? `<span>${esc(p.meta.summary)}</span>` : ""}</li>`,
    )
    .join("\n")}
        </ul>`;
}

function buildProjects() {
    const dir = path.join(root, "projects");
    if (!fs.existsSync(dir)) return;

    const subdirs = (d) =>
        fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith(".")).map((e) => e.name);

    const types = subdirs(dir)
        .filter((slug) => fs.existsSync(path.join(dir, slug, "category.md")))
        .map((slug) => {
            const type = { slug, ...readEntry(path.join(dir, slug, "category.md")) };
            type.projects = subdirs(path.join(dir, slug))
                .filter((p) => fs.existsSync(path.join(dir, slug, p, "project.md")))
                .map((p) => ({ slug: p, ...readEntry(path.join(dir, slug, p, "project.md")) }))
                .sort(byOrder);
            return type;
        })
        .sort(byOrder);

    const write = (rel, html) => {
        fs.writeFileSync(path.join(dir, rel, "index.html"), html);
        console.log(`projects: /projects/${rel ? rel + "/" : ""}`);
    };

    // Overview: every type with its projects nested under it
    write(
        "",
        page({
            title: "Projects — Matthew Petagara",
            description: "Projects by Matthew Petagara: " + types.map((t) => t.meta.title).join(", ") + ".",
            url: "/projects/",
            breadcrumbs: [["Projects"]],
            body: `        <h1>Projects</h1>
${types
    .map(
        (t) => `        <section class="type">
            <h2><a href="/projects/${t.slug}/">${esc(t.meta.title)}</a></h2>
            ${t.meta.summary ? `<p class="summary">${esc(t.meta.summary)}</p>` : ""}
            ${projectList(t, 0)}
        </section>`,
    )
    .join("\n")}`,
        }),
    );

    for (const t of types) {
        write(
            t.slug,
            page({
                title: `${t.meta.title} — Projects — Matthew Petagara`,
                description: t.meta.summary || `${t.meta.title} projects by Matthew Petagara.`,
                url: `/projects/${t.slug}/`,
                breadcrumbs: [["Projects", "/projects/"], [t.meta.title]],
                body: `        <h1>${esc(t.meta.title)}</h1>
        ${t.meta.summary ? `<p class="summary">${esc(t.meta.summary)}</p>` : ""}
        ${t.body ? `<article class="prose type">\n${marked.parse(t.body)}\n        </article>` : ""}
        <section class="type">
            <h2>${t.projects.length === 1 ? "Project" : "Projects"}</h2>
            ${projectList(t, 1)}
        </section>`,
            }),
        );

        for (const p of t.projects) {
            write(
                `${t.slug}/${p.slug}`,
                page({
                    title: `${p.meta.title} — ${t.meta.title} — Matthew Petagara`,
                    description: p.meta.summary || p.meta.title,
                    url: `/projects/${t.slug}/${p.slug}/`,
                    breadcrumbs: [["Projects", "/projects/"], [t.meta.title, `/projects/${t.slug}/`], [p.meta.title]],
                    body: `        <article class="prose">
            <h1>${esc(p.meta.title)}</h1>
            ${p.meta.summary ? `<p class="summary">${esc(p.meta.summary)}</p>` : ""}
            ${projectLinks(p, t.slug)}
${marked.parse(p.body)}
        </article>`,
                }),
            );
        }
    }
}

(async () => {
    buildResume();
    buildProjects();
    await buildGallery();
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
