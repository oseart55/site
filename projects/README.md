# Projects

Each folder here is a project type, and each folder inside it is one project.
`scripts/build.js` turns them into pages at deploy time:

    projects/<type>/category.md            ->  /projects/<type>/
    projects/<type>/<project>/project.md   ->  /projects/<type>/<project>/

and lists everything on /projects/.

To add a project, copy any `project.md` into a new folder and edit it.
To add a type, make a folder with a `category.md`.

Front matter (between the `---` lines):

| Key         | Used for                                                           |
|-------------|--------------------------------------------------------------------|
| `title`     | Page heading and list entry (required)                             |
| `summary`   | One line under the title in lists, and the page description       |
| `order`     | Sort position (lower first); otherwise sorted by title             |
| `repo`      | `owner/name` on GitHub: adds Source and Releases links             |
| `downloads` | Comma-separated file names from the repo's latest release          |
| `link`      | Any other link (e.g. a live demo), with `link_label` as its text   |

Everything after the front matter is Markdown, shown on the project's page.
