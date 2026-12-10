<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg">
  <img src="assets/banner-light.svg" width="100%" alt="I take the waste out of engineering orgs. Measure, optimise, automate. A timeline from 2003 to today: first clients, London, CTO, nginx-lua, Head of Platform.">
</picture>

I'm Fabio, Head of Platform Engineering, based in Rome. Over twenty-odd years I've been a developer, sysadmin, architect, CTO and founder, and the job has been the same in every seat: find what the organisation is wasting (money, lead time, toil, carbon), measure it, and automate it away. Most of what lives on this account is the tooling that came out of doing that.

[fabiocicerchia.it](https://fabiocicerchia.it) · [Kodebeat](https://kodebeat.com) · [Blog](https://blog.fabiocicerchia.it) · [LinkedIn](https://www.linkedin.com/in/fabiocicerchia/) · [Book 30 minutes](https://calendly.com/fabiocicerchia)

## Open source

Two projects have been running for years:

- **[nginx-lua](https://github.com/fabiocicerchia/nginx-lua)** is Nginx with LuaJIT and the modules you reach for, as one image, on AlmaLinux, Alpine, Amazon Linux, Debian, Fedora and Ubuntu. Maintained since 2020, with 3.7M+ pulls on [Docker Hub](https://hub.docker.com/r/fabiocicerchia/nginx-lua).
- **[go-proxy-cache](https://github.com/fabiocicerchia/go-proxy-cache)** is a caching reverse proxy written in Go on top of Redis, for when full-page caching shouldn't need Varnish.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/nginx-lua-commits-dark.svg">
  <img src="assets/nginx-lua-commits-light.svg" width="100%" alt="Commits to nginx-lua per month, June 2020 to November 2026: 1,148 commits, with at least one in 76 of the 78 months. By year: 2020, 172; 2021, 158; 2022, 164; 2023, 111; 2024, 143; 2025, 182; 2026, 218.">
</picture>

The rest is newer and smaller. I publish it under [Kodebeat](https://kodebeat.com), my personal label, sorted by the worry each tool takes off your mind.

| The worry | What I built for it |
| :-- | :-- |
| **Where did the money go?** | **[cost-diff](https://github.com/fabiocicerchia/cost-diff)** what moved between two AWS bills<br>**[aws-killswitch](https://github.com/fabiocicerchia/aws-killswitch)** an AWS account stopped from spending, reversibly<br>**[idle-hunter](https://github.com/fabiocicerchia/idle-hunter)** zombie AWS resources, scored for safe deletion<br>**[toil-audit](https://github.com/fabiocicerchia/toil-audit)** manual CI/CD toil, priced from the run history |
| **How much carbon<br>is this burning?** | **[greenlint](https://github.com/fabiocicerchia/greenlint)** a linter for carbon-inefficient code and CI<br>**[carbon-badge](https://github.com/fabiocicerchia/carbon-badge)** the CO₂ of a CI run, as a badge<br>**[sci-disclose](https://github.com/fabiocicerchia/sci-disclose)** Software Carbon Intensity of a command, repo or deployment<br>**[carbon-region-picker](https://github.com/fabiocicerchia/carbon-region-picker)** cloud regions ranked by live grid intensity<br>**[terraform-kubernetes-greenops](https://github.com/fabiocicerchia/terraform-kubernetes-greenops)** the measurement stack for a cluster |
| **Is anything about to expire,<br>lapse or get in?** | **[expiry-radar](https://github.com/fabiocicerchia/expiry-radar)** everything that expires, ranked by blast radius<br>**[gandalf](https://github.com/fabiocicerchia/gandalf)** secrets, misconfigurations and supply-chain risk in one pass<br>**[nginx-modsecurity](https://github.com/fabiocicerchia/nginx-modsecurity)** ModSecurity v3 as a module for your own nginx<br>**[nginx-lua-waf-kit](https://github.com/fabiocicerchia/nginx-lua-waf-kit)** rate limiting, bot scoring and JWT checks in Lua |
| **What did that dependency<br>bump just change?** | **[sbom-diff](https://github.com/fabiocicerchia/sbom-diff)** what changed between two SBOMs<br>**[depwatch](https://github.com/fabiocicerchia/depwatch)** dependency drift in libyears, read from lock files<br>**[dockerfile-hardener](https://github.com/fabiocicerchia/dockerfile-hardener)** the hardened Dockerfile, as a diff<br>**[security-scanner-toolbox](https://github.com/fabiocicerchia/security-scanner-toolbox)** trivy, grype, syft and cosign in one image<br>**[cosign-verify-init](https://github.com/fabiocicerchia/cosign-verify-init)** unsigned images blocked before the workload starts |
| **Would the restore<br>actually work?** | **[backup-verify](https://github.com/fabiocicerchia/backup-verify)** scheduled restore probes in isolated containers |
| **Is this codebase in the<br>shape we think it is?** | **[gradebook](https://github.com/fabiocicerchia/gradebook)** a repo graded against a rubric, and the best next fix<br>**[arch-map](https://github.com/fabiocicerchia/arch-map)** C4 diagrams from Terraform state and live Kubernetes |

## In the browser

Nothing to install.

- **[Infra Toolbox](https://kodebeat.com/tools)**: single-purpose tools for platform and infrastructure engineers. One input, one answer, shareable by URL, and nothing you paste leaves the machine.
- **[Well-Architected Navigator](https://well-architected.fabiocicerchia.it/)**: twelve vendor frameworks in one binder, with a crosswalk between them and a readiness checklist.
- **[Manager's Quick Reference](https://manager.fabiocicerchia.it/)**: 73 manager tools, de-duplicated and shelved by when you need them.

## Books and talks

- **[Code to Org](https://fabiocicerchia.it/code-to-org/)**: twenty years between the keyboard and the org chart. Free to read.
- **[GreenOps & GreenCoding](https://greenops.fabiocicerchia.it/)**: practical approaches for sustainable software. Free to read.
- [Save Yourself From a Disaster](https://leanpub.com/savefromdisaster), [IT Metrics in Real Life](https://leanpub.com/itmetricsinreallife) and [Web Performance Recipes](https://leanpub.com/webperformances), on Leanpub.

Those last three are also talks, given at PUG Roma: [disaster recovery on a budget](https://www.youtube.com/watch?v=oza_0_m0Nn0) (2021), [IT metrics](https://www.youtube.com/watch?v=sMyL0gNJiKA) (2019) and [performance optimisation](https://www.youtube.com/watch?v=91CSKPEhY0I) (2016). So is [Badge Poser v3.0: a DevOps journey](https://www.youtube.com/watch?v=OFOgsS-CBAc) (2020), the story of stabilising an open-source service I took over.

On the [blog](https://blog.fabiocicerchia.it), start with [The Artisan Who Stopped Carving: A Year of Vibe Coding](https://blog.fabiocicerchia.it/posts/a-year-of-vibe-coding/) or [Why I Stepped Down as CTO](https://blog.fabiocicerchia.it/posts/why-i-stepped-down-as-cto/). For people earlier in the path there are two reading lists: the [Developer's Learning Path](https://github.com/fabiocicerchia/dev-learning-path) and [TeachYourselfCS-IT](https://github.com/fabiocicerchia/TeachYourselfCS-IT), an Italian translation of Teach Yourself CS.

## Get in touch

I mentor engineers moving into DevOps, cloud and platform work through [MentorCruise](https://mentorcruise.com/mentor/fabiocicerchia/). If your infrastructure has become the bottleneck, bring one problem (cloud cost, delivery, a CVE backlog, architecture) and [book 30 minutes](https://calendly.com/fabiocicerchia): we'll talk through where I'd start. For anything else, I'm on [LinkedIn](https://www.linkedin.com/in/fabiocicerchia/).

If something here saved you an evening, you can [sponsor the work](https://github.com/sponsors/fabiocicerchia).
