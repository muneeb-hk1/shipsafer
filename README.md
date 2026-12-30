# ShipSafer

**Verify what users can actually do before you merge.**

## What is ShipSafer?

ShipSafer is a developer tool being built to check whether a web application still works after a code change. It aims to test the running preview of a pull request, catch broken pages, APIs and user journeys, and help developers understand and verify fixes before merging.

For example, an application might build successfully while users can no longer complete checkout. ShipSafer's goal is to exercise that journey, show where it failed and check it again after a fix.

ShipSafer is currently in early development. Automated preview testing, browser evidence and AI investigation are planned capabilities.

## Why choose ShipSafer over other tools?

ShipSafer's intended advantage is bringing preview testing, failure evidence, investigation and fix verification into one workflow. It aims to help developers answer: **What broke for the user, why did it break, and does the fix work?**

| Tool or category | What it does well | ShipSafer's intended advantage |
|---|---|---|
| [GitHub](https://docs.github.com/en/pull-requests/get-started/about-pull-requests) | Hosts code and supports pull requests, reviews and collaboration | Connect each change to evidence of how the running application behaves |
| [CI/CD tools](https://docs.github.com/en/actions/get-started/understand-github-actions), such as GitHub Actions, Jenkins and GitLab CI/CD | Automate configured builds, tests and deployments | Provide a focused preview-verification workflow with findings and retesting in one place |
| [Playwright](https://playwright.dev/docs/ci-intro) and browser-test suites | Execute authored browser tests and provide reports and traces | Coordinate the matching preview, relevant journeys and PR-level investigation around test execution |
| [SonarQube Cloud](https://docs.sonarsource.com/sonarqube-cloud/standards/quality-gates) | Evaluates code-analysis results against quality gates | Add checks of runtime behavior, including complete user workflows |
| [Snyk Code](https://docs.snyk.io/scan-fix-and-prevent/scan-with-snyk/snyk-code) and [Snyk Open Source](https://docs.snyk.io/scan-fix-and-prevent/scan-with-snyk/snyk-open-source) | Find source-code vulnerabilities and dependency security or license risks | Add functional verification of pages, APIs and business behavior |

### What would make ShipSafer a better fit?

- **Checks tied to the change:** Test the preview belonging to the exact pull-request commit.
- **Focus on user outcomes:** Verify important tasks such as signing in, publishing or checking out.
- **Clear failure evidence:** Bring reproduction steps, screenshots, traces and failed requests together.
- **Help investigating failures:** Use evidence to explain likely causes and identify affected behavior.
- **Verification after fixes:** Repeat the failing scenario on the updated commit.
- **Visible coverage gaps:** Show which checks passed, failed or could not run.

GitHub and CI/CD can already run comprehensive tests when configured to do so. ShipSafer is designed to work alongside them, with the goal of reducing the effort needed to assemble and investigate preview checks. Its advantages are product goals under development; superiority over established tools has not yet been demonstrated.
