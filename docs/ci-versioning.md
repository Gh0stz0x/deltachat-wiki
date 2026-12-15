# Wiki releases and deployment

The [CI workflow](../.github/workflows/ci.yml) uses Bun for dependencies, checks, the static build, Webxdc packaging and Wrangler. Python 3 handles stable version numbers using only the standard library. GitHub CLI publishes the release assets.

## Versioning

The version in `.version` must match `package.json` and have a corresponding Git tag such as `v1.6.0`. Fetch tags and full history before calculating a release.

- `python3 scripts/release.py --check` validates the manifests.
- `python3 scripts/release.py` prints the planned version without writing files.
- `python3 scripts/release.py --write` updates both manifests and prepends release notes to `CHANGELOG.md` when a bump is due.
- `python3 -m unittest discover -s scripts -p 'test_*.py'` checks version selection and release preparation in a temporary Git repository.

The largest change since the current tag determines the bump. Features and breaking changes produce a minor release. Fixes, performance improvements and reverts produce a patch release. A revert and its original commit cancel out within the same release. Other commits leave the version unchanged. The script supports explicit major bumps with `--allow-major`. CI never passes that option.

On a main push, CI prepares the version before running `bun --bun run build:xdc` so the offline manifest matches the tag. After checks pass, the release job pushes the version commit and tag atomically and attaches the Webxdc and static site archive to the GitHub release. The repository must allow GitHub Actions to write contents.

## Cloudflare Pages

Set the Actions secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` for the account owning the `deltachat-wiki` Pages project. Grant the token Cloudflare Pages Edit access for that account. The deployment checks project access before uploading. If authentication fails, verify the account, permissions and token expiration.

Main publishes production. Dev and same-repository pull requests publish previews. Fork pull requests only build and test. To redeploy after changing credentials, run **CI Pipeline** manually on main. Manual runs rebuild the selected revision without advancing the version.
