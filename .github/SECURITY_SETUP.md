# Repository security settings checklist

The files in `.github/` configure CI, CodeQL and Dependabot workflows. They cannot switch every GitHub repository security setting on by themselves. After creating `darshseraphic/specri`, an owner/admin should review **Settings → Security** / **Code security and analysis** and enable the features available for the repository and GitHub plan.

Recommended checklist:

- [ ] Enable the dependency graph.
- [ ] Enable Dependabot alerts.
- [ ] Enable Dependabot security updates.
- [ ] Confirm `.github/dependabot.yml` is detected and version updates create pull requests.
- [ ] Enable secret scanning where available.
- [ ] Enable secret scanning push protection where available.
- [ ] Enable code scanning / CodeQL if available, and confirm `.github/workflows/codeql.yml` uploads results.
- [ ] Enable private vulnerability reporting so users can report security issues without publishing exploit details.
- [ ] Protect `main`: require pull requests, require the `CI` check to pass, dismiss stale approvals where appropriate, restrict force pushes and prevent branch deletion.
- [ ] Require at least one review for outside contributions if the repository has additional maintainers.
- [ ] Review repository Actions permissions and allow only the actions needed by the workflows.

Availability of GitHub Advanced Security features can depend on repository visibility and plan. Consult GitHub's current documentation before assuming a feature is enabled. See [Managing security and analysis settings](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-security-and-analysis-settings-for-your-repository) and [Quickstart for securing a repository](https://docs.github.com/en/code-security/getting-started/quickstart-for-securing-your-repository).
