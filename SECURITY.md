# Security Policy

## Reporting a vulnerability

Do not publish exploit details, credentials, or personal data in a public issue. Use GitHub's private vulnerability reporting for this repository when enabled, or contact the repository owner privately through the verified contact channel on the owner's GitHub profile. Include the affected URL/file, impact, and reproducible steps. Never attach camera footage or other people's personal data.

## Important limits

- Camera frames and landmark processing are intended to run locally in the browser. Use the site only on a trusted HTTPS origin and grant camera permission deliberately.
- This is a public client-side web app. HTML, JavaScript, shaders, models and media sent to a browser can be downloaded, inspected, modified and copied. Obfuscation/minification only raises effort; it cannot make browser code secret or stop someone rehosting it.
- Never place API keys, passwords, private tokens, signing keys or privileged credentials in client files, Git history, or public build artifacts. If a secret was committed, revoke/rotate it immediately; deleting it from the latest version is not enough.
- A desktop `.exe` cannot secure a website or prevent source copying. No `.exe` is included for this purpose.
- Security headers reduce browser attack surface; they do not replace server-side authorization, dependency review, secure account settings or an independent security assessment.

## Maintainer checklist

1. Protect GitHub and Vercel accounts with passkeys/security keys and MFA; store recovery codes safely.
2. Enable GitHub secret scanning, push protection, Dependabot alerts and private vulnerability reporting where available.
3. Require review and passing checks before production merges; restrict who can push to the production branch or change deployment settings.
4. Review dependency and GitHub Actions updates before merging.
5. Keep deployment secrets in Vercel/GitHub secret stores only. Rotate credentials that may have appeared in source, logs or screenshots.
6. Review Vercel deployment permissions, domains, environment variables and production branch configuration.
7. Re-test camera permissions, face/hand processing, media loading and mobile browsers after CSP/dependency changes.
