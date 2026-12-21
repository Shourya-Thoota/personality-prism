# Security Policy

## Supported versions

Only the **latest `main` branch** is supported. Fixes go to `main` and are
deployed from there. Older commits, forks, and self-hosted copies get no
security fixes.

## How to report a vulnerability

Do not open a public issue, pull request, or discussion for a security problem.

Send a private email to **security@vibhavgpt.com** with:

- a short description of the problem,
- the steps to reproduce it, or a small proof of concept,
- the page or API route affected,
- the impact you think it has,
- how you would like to be credited, if you want credit.

If you think the problem is actively being exploited, say so in the subject line
so it gets handled first.

## What to expect

- We aim to confirm we received your report within 3 business days.
- We aim to send an initial assessment, including whether we accept it and a
  rough fix timeline, within 10 business days.
- We will tell you when a fix is deployed.
- We may ask you for more details or to test a fix before release.

Please give us a reasonable window to fix the problem before you publish it.

## Scope

In scope:

- `https://personalityprism.org` and its `/api` routes
- the code in this repository

Out of scope:

- reports from automated scanners with no working proof of concept,
- missing security headers with no demonstrated impact,
- social engineering, spam, or denial-of-service tests against the live site,
- vulnerabilities in third-party services (report those to the vendor),
- issues that need a rooted device or a modified browser.

Do not test against other people's accounts or data. Use your own account. Do
not access, change, or delete data that is not yours. Do not run load tests
against production.

## Handling of secrets

Never include real credentials, tokens, database URLs, or personal data in a
report, issue, commit, or pull request. Use placeholders and redact the middle of
any value you must show.
