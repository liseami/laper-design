# Security Policy

## Supported Versions

Security fixes are released for the latest minor version on the active release line:

| Version | Supported |
| ------- | --------- |
| `0.1.x` | Yes       |

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues, discussions, or pull requests.

Instead, report vulnerabilities privately using **GitHub Private Vulnerability Reporting** under the **Security → Advisories** tab of this repository.

Please include as much of the following information as possible:

- Affected package subpath and version (e.g., `laper-design/ai` `v0.1.0`)
- Component or utility involved (e.g., `CodeBlock`, `GlobalTooltipLayer`, `GlobalCaretLayer`)
- Clear reproduction steps or a minimal proof of concept
- Potential security impact (e.g., XSS, CSS injection, prototype pollution, ReDoS)
- Suggested mitigation or fix, if you have one

## Scope

Security-relevant surfaces in `laper-design` include:

- HTML/SVG rendering and syntax highlighting in `CodeBlock` or rich display primitives
- DOM event delegation and attribute reading in `GlobalTooltipLayer` and `GlobalCaretLayer`
- CSS custom property / inline style interpolation accepting user-provided strings
- Dependency supply-chain vulnerabilities in published package artifacts

## Response Timeline

- **Acknowledgment**: Within 48 hours of receipt
- **Triage & Assessment**: Within 5 business days
- **Fix & Coordinated Disclosure**: We will work with you to validate the fix and coordinate public release notes and credit (if desired) once a patched release is published.
