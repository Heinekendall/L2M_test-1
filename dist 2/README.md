# MindTap course migration prototype

This is a standalone static prototype. Its main flow is Select Title → Course Option → Course Details → Learning Path. It does not need to load the Cengage application.

## Open locally

Open `select-title.html` to start the flow. You can also open `index.html`, which redirects to Select Title. The Learning Path page is `migration-learning-path.html`; `/learning-path/` redirects to the same standalone page.

## Deploy to Vercel

- Set the project root to this folder (`dist 2`).
- Use the **Other** framework preset.
- Leave install and build commands blank.
- Set the output directory to `.`.
- Redeploy after changing these files so the hosted prototype receives the updates.

`vercel.json` maps `/learning-path` to the standalone Learning Path and sends the site root to Select Title.
