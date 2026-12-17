<a href="https://www.linkedin.com/in/mtlh/" target="_blank"><img src="https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white"></a>
<a href="https://mtlh.vercel.app" target="_blank"><img src="https://img.shields.io/badge/Portfolio-0A0A0A?style=for-the-badge&logo=dev.to&logoColor=white"></a>

<br>

<div align="center">
  <a href="https://mtlh.vercel.app">
    <img src="src/assets/images/hero_dev_thumb.webp" alt="Logo" width="120" height="120">
  </a>
  <h1 align="center" style="font-size:2.5rem; font-weight:700; margin: 1rem 0; display:flex; align-items:center; justify-content:center; gap:0.5em;">
  <a href="https://mtlh.vercel.app" target="_blank" style="text-decoration:none;display:inline-flex; align-items:center;">
    Matthew Harvey - Portfolio
  </a>
</h1>
</div>

<br />

My Portfolio is made to highlight project work, made using both Astro + Tailwind CSS to make it shine.

## Technologies

<span title="Astro">
  <img 
    src="https://astro.build/assets/press/astro-icon-light-gradient.svg" 
    width="50" height="50" 
    alt="Astro"
    style="margin-right:10px;"/>
</span>
<span title="TailwindCSS">
  <img 
    src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg" 
    width="50" height="50" 
    alt="TailwindCSS"
    style="margin-right:10px;"/>
</span>
<span title="React">
  <img
    src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg"
    width="50" height="50" 
    alt="React"
    style="margin-right:10px;"/>
</span>
<span title="Typescript">
  <img
    src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg"
    width="50" height="50" 
    alt="Typescript"
    style="margin-right:10px;"/>
</span>

## Structure

- ✨ Hero
- 🛠️ Skills
- 💼 Employment/Education
- 🚀 Featured Projects
- 📣 Call To Action
- 🧩 Extras
- 📬 Contact

### Commands

All commands are run from the root of the project, from a terminal:

| Command               | Action                                                                                                       |
| :-------------------- | :----------------------------------------------------------------------------------------------------------- |
| `npm install`         | Installs dependencies                                                                                        |
| `npm run dev`         | Starts local dev server at `localhost:3000`                                                                  |
| `npm run build`       | Build your production site to `./dist/`                                                                      |
| `npm run preview`     | Preview your build locally, before deploying                                                                 |
| `npm run format`      | Format codes with Prettier                                                                                   |
| `npm run lint:eslint` | Run Eslint                                                                                                   |
| `npm run check`       | Run Eslint & Prettier checks                                                                                 |
| `npm run astro ...`   | Run CLI commands like `astro add`, `astro preview`                                                           |
| `npm run pulse`       | Smoke-check the deployed site against `.pulse.json` absolute budgets (redirects local targets to production) |
| `npm run pulse:local` | Audit the local production build against `.pulse.json` (starts/stops preview on port 4321)                   |

### Quality gates

Performance, accessibility and page weight are gated with
[`pulse-audit`](https://github.com/mtlh/pulse-audit). The budgets live in
[`.pulse.json`](./.pulse.json) with headroom for CI variance.

```shell
npm run build
npm run pulse:local    # starts/stops preview, writes .pulse/report.html
```

The committed [`.pulse.json`](./.pulse.json) targets the local preview origin at
`http://127.0.0.1:4321/`, so every audit line and report entry names the local stack.

Every pull request runs [`.github/workflows/pulse-pr.yml`](./.github/workflows/pulse-pr.yml):
it downloads the latest successful `pulse-baseline` artifact recorded on `main`, builds the PR
commit, serves the resulting production output locally on `http://127.0.0.1:4321/`, and audits
those local targets with `--require-baseline`. It never updates the baseline or audits
production from a PR. The result is posted as a sticky comment on the PR. The comment is updated
in place on each push, so there is one comment per pull request rather than one per commit. The
full HTML report is uploaded as the `pulse-report` artifact.

Pushes to `main` and manual runs of
[`.github/workflows/pulse-baseline.yml`](./.github/workflows/pulse-baseline.yml) build merged
`main`, serve it locally on the same origin and record `.pulse/baseline.json` as the
`pulse-baseline` workflow artifact with `--update-baseline --fail-on none`. Each run downloads
the previous main baseline first, so the step summary tracks the benchmark delta across merges;
it is a capture, never a gate. That workflow is the only baseline writer.

Production is not audited by CI: the PR gate and main baseline compare local production
builds in the same environment, on a pinned local port. `npm run pulse` remains available for
an ad-hoc production smoke check: it passes `--base-url https://mtlh.vercel.app` to redirect
the local `.pulse.json` targets at the deployed site against absolute budgets only, and it is
never compared with the CI baseline artifact.

### Deployments

#### Deploy to production (manual)

You can create an optimized production build with:

```shell
npm run build
```

Now, your website is ready to be deployed. All generated files are located at
`dist` folder, which you can deploy the folder to any hosting service you
prefer.

#### Deploy to Netlify

Clone this repository on your own GitHub account and deploy to Netlify:

[![Netlify Deploy button](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/mtlh/Portfolio)

#### Deploy to Vercel

Clone this repository on your own GitHub account and deploy to Vercel:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fmtlh%2FPortfolio)

## Contributing

If you have any ideas, suggestions or find any bugs, feel free to open a discussion, an issue or create a pull request.
That would be very useful and I would be happy to listen and take action.
