---
title: dCloud Automation — Training Lab Guide
description: Overview, lab access, and the code-server IDE — begin here, then pick a lab.
---

# dCloud Automation — Training Lab Guide

> **Audience:** Network & security engineers attending the automation labs.
> **What you'll learn:** How to build, test, and deploy network **and** firewall
> configuration *as code*, with automated guardrails so a change only reaches a
> device when every test passes.
>
> This guide covers **two labs**:
>
> | # | Lab | Tech | Folder |
> |---|-----|------|--------|
> | 1 | **NetDevOps CI/CD** — routers as code | pyATS · Ansible · GitLab CI/CD | `clmel26_automation/` |
> | 2 | **Secure Firewall Automation** — FMC/FTD as code | Python REST API · Terraform · Ansible | `~/secure-firewall-automation-starter/` |

<div class="grid cards" markdown>

-   __Lab 1 · Concepts & pipeline__

    ---

    Routers as code — a GitLab pipeline (pyATS · Ansible) that only configures
    devices when tests pass.

    [:octicons-arrow-right-24: Open](lab1-netdevops.md)

-   __Lab 1 · Hands-on walkthrough__

    ---

    A fully illustrated, numbered walkthrough — build the GitLab project, run the
    pipeline, and troubleshoot it to a green run.

    [:octicons-arrow-right-24: Open](lab1-hands-on.md)

-   __Lab 2 · Part 1 — Python & REST API__

    ---

    Inventory, objects, services, access rules, deployment and a compliance
    report — Secure Firewall automation with Python.

    [:octicons-arrow-right-24: Open](lab2-python.md)

-   __Lab 2 · Part 2 — Terraform__

    ---

    FMC objects as code — plan, apply, update, detect drift, scale with
    `for_each`, and destroy.

    [:octicons-arrow-right-24: Open](lab2-terraform.md)

-   __Lab 2 · Part 3 — Ansible__

    ---

    Playbooks with the `cisco.fmcansible` collection — read domains, objects and
    zones, then create an object.

    [:octicons-arrow-right-24: Open](lab2-ansible.md)

-   __Reference · Cheat-sheet & creds__

    ---

    Credentials, a copy-paste command cheat-sheet, and a troubleshooting table for
    both labs.

    [:octicons-arrow-right-24: Open](appendix.md)

-   __Appendix · Lab 1 files__

    ---

    Every file in `clmel26_automation/`, in full, with a short note on what it does.

    [:octicons-arrow-right-24: Open](appendix-lab1-files.md)

</div>

---

## Before you begin

**Prerequisites**

- Basic familiarity with the CLI, Git, and Cisco IOS / firewall concepts.
- No prior Terraform/Ansible/pyATS experience required — every command is given.

**Golden rule of this training:** *infrastructure as code*. You never log in to a
device and type commands by hand (except for the one deliberate troubleshooting
step in Lab 1). Instead you **describe intent in a file**, a pipeline **tests** it,
and only a passing test is **applied** to the device.

```mermaid
flowchart LR
  A[Describe intent<br/>in a file] --> B[Automated test]
  B -->|pass| C[Apply to device]
  B -->|fail| D[Stop · fix · retry]
  D --> A
```

---

## Lab environment & access

Everything runs on a workstation you can reach in the browser — no local install.

<div class="creds" markdown>

| Service | URL / address | Credentials |
|---------|---------------|-------------|
| **code-server** (browser VS Code) | `https://198.18.1.18:8080` | password `C1sco12345` |
| **GitLab** (CI/CD + Pages) | `http://198.18.1.18:8929` | `root` / `C1sco12345` |
| Devbox (lab automation host) | `198.18.1.4` | `cisco` / `C1sco12345` |
| Cisco CML (virtual topology) | `https://198.18.1.2` | `admin` / `C1sco12345` |
| **Secure Firewall FMC** (Lab 2) | `https://198.18.1.10` | `admin` / `Cisco@123` |

</div>


> **Tip:** Open **code-server** first. It opens straight into `/home/cisco/` with a
> dark theme and all language extensions (Python, Ansible, Terraform, YAML, XML,
> Jinja, JSON, HTML …) pre-installed. Both lab folders live under
> `~/automation_projects/`.

Open a terminal in code-server (**Terminal ▸ New Terminal**) for every command below.

---

## The codebase server IDE (code-server)

**code-server is your IDE for this entire training** — a full **Visual Studio Code
running in your browser**. All editing, terminals, Git, and test runs for **both
labs** happen here; there is nothing to install on your laptop.

<div class="creds" markdown>

| Property | Value |
|----------|-------|
| URL | **https://198.18.1.18:8080** (self-signed TLS — accept the warning once) |
| Password | `C1sco12345` |
| Version | code-server 4.129.0 (VS Code 1.129) |
| Opens in | `/home/cisco/` with a dark theme |
| Projects | `~/automation_projects/clmel26_automation/` (Lab 1) and `~/secure-firewall-automation-starter/` (Lab 2) |

</div>


**Pre-installed language support:** Python (Ruff, Black, Flake8, Mypy, debugpy),
Ansible, Terraform / HCL, YAML, XML, JSON, Jinja2, HTML/CSS, Docker, GitLab
Workflow, Markdown, and shell — so every file in these labs is highlighted, linted,
and auto-completed out of the box.

### Sign in and get oriented

1. Open **https://198.18.1.18:8080** in your browser. It uses a **self-signed
   certificate**, so accept the browser warning once (**Advanced ▸ Proceed to
   198.18.1.18**). HTTPS is what makes **copy/paste and the clipboard** work in the
   IDE. Then enter the password `C1sco12345`.
2. The **Explorer** on the left opens on `/home/cisco/`. Hidden dot-files are
   hidden, so you only see your working folders — expand **`automation_projects/`**
   to find the two labs.
3. Open the integrated terminal with **Terminal ▸ New Terminal** (or press
   `` Ctrl+` ``). **Every command in this guide is run in this terminal.**

### Make every change here (the "as code" loop)

1. **Edit** an intent file — for example
   `clmel26_automation/ansible/vars/vlans.yml` or a file under
   `secure-firewall-automation-starter/` — and save with `Ctrl+S`.
2. **Test / validate** from the integrated terminal (pyATS, `ansible-playbook`,
   `terraform validate`, `pytest`, …).
3. **Commit and push** using the built-in **Source Control** panel or `git` in the
   terminal. In Lab 1 the push triggers the GitLab pipeline automatically.

> Throughout this guide, whenever you read *"open a terminal"* or *"edit the
> file"*, do it **in code-server**.

```mermaid
flowchart LR
  E[Edit file<br/>in code-server] --> S[Save]
  S --> T[Run tests in the<br/>integrated terminal]
  T --> G[Commit + push<br/>Source Control]
  G --> P[Pipeline runs]
```
