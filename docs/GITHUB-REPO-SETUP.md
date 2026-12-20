# GitHub Repository Settings Checklist

The repository files configure workflows and contribution templates. Some settings are account-level or repository-admin operations and must be enabled in GitHub Settings.

## Recommended repository settings

1. **Visibility:** the repository is currently public. Change it to private if the source is not intended for public distribution.
2. **Default branch:** keep `main`.
3. **Branch protection / ruleset for `main`:**
   - Require pull requests before merging.
   - Require the CI status check `Typecheck, tests, and build`.
   - Require conversation resolution.
   - Block force pushes and branch deletion.
   - Consider requiring linear history.
   - Do not require a second reviewer if the project has only one maintainer.
4. **Actions:** restrict workflow token permissions to read-only by default; the committed workflows declare their own minimum permissions.
5. **Security:** enable Dependabot alerts, Dependabot security updates, secret scanning, push protection, and code scanning where available.
6. **Secrets:** never place Sondo keys in repository files or Actions logs. Use environment-scoped secrets only after Sondo issues authorized credentials.
7. **Releases:** tag a release only after CI passes and the release checklist is complete.

## Deployment

No hosting vendor or paid cloud resource is provisioned by this repository setup. The Dockerfile and Compose configuration provide a portable private-container baseline. Choose a host, private network, TLS termination, and secret manager before production deployment.
