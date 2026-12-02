# Secure Firewall FMC-FTD Automation — CTF Missions

Three Capture-the-Flag missions for **Lab 2 · Secure Firewall Automation**, one per lab part:

| # | Mission | Lab guide section | Flags | Total points |
|---|---------|-------------------|-------|--------------|
| 1 | Operation Inventory — Python & FMC REST API | [Part 1 · Python & REST API](https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/) | 16 + feedback | 320 |
| 2 | Operation Blueprint — Terraform | [Part 2 · Terraform](https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/) | 15 + feedback | 310 |
| 3 | Operation Playbook — Ansible | [Part 3 · Ansible](https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/) | 16 + feedback | 360 |

> **Confidential — instructor only.** This file contains every expected answer.
> It lives in `fmc_ftd_automation_word/`, which is git-ignored, so it is never
> published to the lab guide site. Do not copy it into `docs/`.

## How to use this file

Each flag block lists the CTF platform fields **in the same order as the platform form**, so you
can copy them field by field.

**Flag types used** (from the platform list): Static Flag · Regex Flag · Choice Flag – Single
Selection · Choice Flag – Multiple Selections · Feedback Collection Flag.

**Difficulty and points scheme** (the platform rates 1 star = very easy, 5 stars = very difficult):

| Difficulty | What it means | Points |
|------------|---------------|--------|
| ★☆☆☆☆ (1) | Very easy — the answer is printed directly in a command output or the guide step being performed | 10 |
| ★★☆☆☆ (2) | Easy — run a command or open a file/report and read one value | 20 |
| ★★★☆☆ (3) | Medium — combine two steps, compare outputs, or understand *why* something happened | 30 |
| ★★★★☆ (4) | Hard — needs careful reading of a detail that is easy to miss (warning text, a full string, a fix) | 40 |
| ★★★★★ (5) | Very hard — not used in these missions | 50 |

**Flag Type** is shown on its own line above each flag table — pick it from the platform's
drop-down list.

**Hints** (platform *Create Hint* form): each flag has a **Hint Text** (1–1024 characters,
Markdown supported), a **Hint Cost** deducted from the flag's points when a participant
unlocks it, and **Hint Authors**. Hints point the participant to the right command, file or
screen without giving the answer away. Hint cost scheme:

| Flag points | Hint cost |
|-------------|-----------|
| 10 | 2 |
| 20 | 5 |
| 30 | 7 |
| 40 | 10 |
| 0 (feedback) | 0 |

**Choice flags:** the correct options are marked ✅. Enter the options in the platform in the
order shown (or shuffle them, if the platform supports it).

**Regex flags:** patterns are anchored (`^…$`). Where the flag is not case-sensitive, enable the
platform's case-insensitive option, or keep the `(?i)` prefix if the platform supports inline flags.

---

# Mission 1 — Operation Inventory: Automate Secure Firewall with Python & the FMC REST API

## Mission details

| Field | Value |
|-------|-------|
| **Mission Name** | Operation Inventory — Secure Firewall Automation with Python & the FMC REST API |
| **Mission Description** | You have joined the network security team as the automation engineer. The firewall team still builds every object and rule by hand in the Cisco Secure Firewall Management Center (FMC) GUI, and nobody is sure what is really configured. Your mission: use a Python starter kit that talks to the FMC REST API to **discover** the current inventory, **validate and create** network objects, services and access rules from CSV files, **deploy** the policy to the FTD firewall, and finally **audit** the configuration with a read-only compliance report. Every answer you need is in your terminal output, the generated reports, or the FMC GUI. |
| **Overall Mission Difficulty Rating** | **Medium** |
| **Mission Key Takeaways** | • How automation authenticates to FMC and why every API call is scoped to a **domain UUID**<br>• Reading FMC inventory (domains, devices, policies, objects, zones) into JSON reports<br>• **Validate before you change**: rejecting bad input before it reaches the firewall<br>• **Idempotency**: re-running a script creates nothing twice (CREATED → SKIP)<br>• Building access rules from CSV that reference existing zones, objects and services<br>• Why changes are not live until they are **deployed** from FMC to FTD<br>• Read-only **compliance and audit** reporting (naming, duplicates, logging, comments) |
| **Estimated Time to Complete** | 60–75 minutes |
| **How to Connect to the Lab Environment** | 1. Open the dCloud session link provided by your instructor: `<dCloud session link>`.<br>2. In the dCloud topology, click **ubuntu2604 (Code Server & GitLab)** ▸ **Remote Access** ▸ **VM Console**, and sign in as `cisco` / `C1sco12345`.<br>3. In the Ubuntu browser, open **code-server** at `https://198.18.1.18:8080` (password `C1sco12345`) and the **FMC GUI** at `https://198.18.1.10` (`admin` / `Cisco@123`).<br>4. In a code-server terminal, run: `cd ~/secure-firewall-automation-starter && source fw/bin/activate && export PYTHONPATH=$PWD/python`<br>5. Follow the lab guide: https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/ |
| **Internal Notes for Tracking** | Lab 2 · Part 1 (use cases 1, 2, 3, 4, deploy and 6). FMC 7.6 `fmcv764` at 198.18.1.10. Flags 1–4 come from UC 1, 5–9 from UC 2/3, 10–14 from UC 4 and deploy, 15–16 from UC 6. Flag 11 needs the starter `inputs/rules.csv` with zone `server` on row 2. If the CSV is fixed in a future image, retire that flag. The domain UUID (flag 2) is the FMC built-in **Global** domain UUID, which is identical on every FMC. |

## Flags

### Flag 1.1 — The domain

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Know Your Domain |
| **Difficulty level** | ★☆☆☆☆ (1) |
| **Points** | 10 |
| **Flag/Task Description** | Run the USE CASE 1 inventory export (`python3 python/inventory/get_inventory.py`) and open `outputs/reports/domains.json`. What is the **name** of the FMC domain? |
| **Flag Format Information** | One word, e.g. `Example` |
| **What did I Learn here** | Almost every FMC REST API call is scoped to a domain. A standalone FMC has one domain, called Global. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#step-3-use-case-1-inventory-and-visibility |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `Global` |
| **Short note on How to Solve this Flag?** | `python3 -m json.tool outputs/reports/domains.json \| less`, then read the `name` field. |
| **Internal Notes** | — |
| **Hint Text** | Run the inventory export from the project root, then pretty-print `outputs/reports/domains.json` with `python3 -m json.tool`. Look at the `name` field. A standalone FMC has only one domain. |
| **Hint Cost** | 2 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.2 — Domain UUID

**Flag Type:** Regex Flag

| Field | Value |
|-------|-------|
| **Flag Name** | The Key to Every API Call |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | Every FMC API path contains `/domain/{domainUUID}/`. What is the **UUID** of the Global domain? You also need it in `python/.env` as `FMC_DOMAIN_UUID`. |
| **Flag Format Information** | 36-character UUID, e.g. `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx` |
| **What did I Learn here** | The domain UUID is required in the URL of almost every FMC configuration API call. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#step-3-use-case-1-inventory-and-visibility |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Regex: `^\s*e276abec-e0f2-11e3-8169-6d9ed49b625f\s*$` (value: `e276abec-e0f2-11e3-8169-6d9ed49b625f`) |
| **Short note on How to Solve this Flag?** | Read the `uuid` field in `outputs/reports/domains.json`. |
| **Internal Notes** | This is the built-in Global domain UUID, which is the same on every FMC. |
| **Hint Text** | The value sits next to the domain name in `outputs/reports/domains.json`, in the `uuid` field. It is 36 characters long with four dashes. Copy it exactly. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.3 — Inventory reports

**Flag Type:** Regex Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Count the Evidence |
| **Difficulty level** | ★☆☆☆☆ (1) |
| **Points** | 10 |
| **Flag/Task Description** | After the inventory export, how many **JSON report files** are in `outputs/reports`? |
| **Flag Format Information** | A number, e.g. `3` |
| **What did I Learn here** | The inventory script exports domains, devices, access policies, host objects, network objects and security zones, one JSON file each. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#verify-use-case-1 |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Regex: `^\s*(6|six)\s*$` |
| **Short note on How to Solve this Flag?** | `ls -l outputs/reports/*.json`. Run this **before** UC 2, because later use cases add CSV files to the folder. |
| **Internal Notes** | Files: access_policies, devices, domains, host_objects, network_objects, security_zones (.json). |
| **Hint Text** | Run `ls -l outputs/reports/*.json` straight after USE CASE 1, before you create any objects. Expect one file for each thing the inventory exports: domains, devices, access policies, host objects, network objects and security zones. |
| **Hint Cost** | 2 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.4 — Proof of login

**Flag Type:** Choice Flag – Single Selection

| Field | Value |
|-------|-------|
| **Flag Name** | Who Let You In? |
| **Difficulty level** | ★☆☆☆☆ (1) |
| **Points** | 10 |
| **Flag/Task Description** | Which log line from `get_inventory.py` proves that the script **successfully logged in** to FMC and received an API token? |
| **Flag Format Information** | Select one |
| **What did I Learn here** | The shared `common/fmc_client.py` logs in once, keeps the token, and reuses it for every request. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#step-3-use-case-1-inventory-and-visibility |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Options:<br>A. `InsecureRequestWarning: Unverified HTTPS request is being made`<br>B. ✅ `INFO common.fmc_client Authenticated to FMC`<br>C. `INFO __main__ Inventory export complete`<br>D. `IMPORT OK` |
| **Short note on How to Solve this Flag?** | The line from the `common.fmc_client` logger confirms authentication. "Inventory export complete" confirms that the files were written. |
| **Internal Notes** | — |
| **Hint Text** | Two lines look like success. One comes from the shared FMC client (`common.fmc_client`) as soon as the API token is received. The other is printed at the very end, when the report files are written. |
| **Hint Cost** | 2 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.5 — The yellow warning

**Flag Type:** Choice Flag – Single Selection

| Field | Value |
|-------|-------|
| **Flag Name** | Not an Error, Just a Warning |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | The scripts repeatedly print `InsecureRequestWarning: Unverified HTTPS request…`. What causes it? |
| **Flag Format Information** | Select one |
| **What did I Learn here** | Disabling certificate verification is acceptable in a lab with self-signed certificates. In production, install a trusted certificate and set `VERIFY_SSL=true`. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#step-3-use-case-1-inventory-and-visibility |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Options:<br>A. The FMC password is wrong<br>B. ✅ `VERIFY_SSL=false` in `python/.env`, so the self-signed FMC certificate is not verified<br>C. The script uses HTTP instead of HTTPS<br>D. The Python virtual environment is not activated |
| **Short note on How to Solve this Flag?** | Open `python/.env` and look at `VERIFY_SSL`. |
| **Internal Notes** | — |
| **Hint Text** | The warning is about the certificate, not the password. Open `python/.env` and look at the setting that controls SSL certificate verification. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.6 — Finding the shared code

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Teach Python Where to Look |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | The scripts fail with `ModuleNotFoundError: No module named 'common'` unless you `export` one environment variable from the project root. What is the **name** of that environment variable? |
| **Flag Format Information** | The variable name only, in capitals |
| **What did I Learn here** | `PYTHONPATH` adds folders to Python's import search path, so `import common.fmc_client` works from any script. |
| **Where can I Learn more about it** | https://docs.python.org/3/using/cmdline.html#envvar-PYTHONPATH |
| **Answer is Case-sensitive?** | Yes |
| **Expected Flag (Answer)** | `PYTHONPATH` |
| **Short note on How to Solve this Flag?** | `export PYTHONPATH=$PWD/python`, then `python3 -c "import common.fmc_client; print('IMPORT OK')"` |
| **Internal Notes** | — |
| **Hint Text** | It is a standard Python environment variable that adds folders to the module search path. The lab sets it with `export ...=$PWD/python` before running any script. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.7 — First object run

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Born on FMC |
| **Difficulty level** | ★☆☆☆☆ (1) |
| **Points** | 10 |
| **Flag/Task Description** | Run `create_objects.py inputs/objects.csv` for the first time and open `outputs/reports/objects_result.csv`. What **status** is shown for each new object? |
| **Flag Format Information** | One word, in capitals |
| **What did I Learn here** | Every write script produces a result report, so you have an audit trail of what changed. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#step-4-use-case-2-validate-and-create-network-objects |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `CREATED` |
| **Short note on How to Solve this Flag?** | `column -s, -t < outputs/reports/objects_result.csv` |
| **Internal Notes** | — |
| **Hint Text** | After the first run, open the result file with `column -s, -t < outputs/reports/objects_result.csv` and read the `status` column. |
| **Hint Cost** | 2 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.8 — Idempotency

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Run It Again, Sam |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | Run `create_objects.py inputs/objects.csv` a **second** time. Which status word now appears in the result file for objects that already exist? |
| **Flag Format Information** | One word, in capitals |
| **What did I Learn here** | Idempotent automation checks before it creates, so re-running it never creates duplicates. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#verify-use-case-2 |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `SKIP` |
| **Short note on How to Solve this Flag?** | Re-run the create script, then `column -s, -t < outputs/reports/objects_result.csv`. |
| **Internal Notes** | The detail column says "already exists". |
| **Hint Text** | Run `python3 python/objects/create_objects.py inputs/objects.csv` again, then re-open `objects_result.csv`. The status changes because the objects already exist on FMC. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.9 — The database host

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Where Does the Data Live? |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | What **IP address** does the host object `DB1_HOST` represent? |
| **Flag Format Information** | IPv4 address, e.g. `192.0.2.1` |
| **What did I Learn here** | The CSV file is the source of truth; the script turns each row into an FMC host or network object. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#step-4-use-case-2-validate-and-create-network-objects |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `10.10.30.10` |
| **Short note on How to Solve this Flag?** | `cat inputs/objects.csv`, or FMC ▸ Objects ▸ Object Management ▸ Network, filter `DB1`. |
| **Internal Notes** | Other objects: APP1_HOST 10.10.10.10, APP1_NET 10.10.20.0/24, DNS1 192.168.1.53. |
| **Hint Text** | `cat inputs/objects.csv` lists every object with its value. Or search for `DB1` in FMC under **Objects > Object Management > Network**. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.10 — Database service

**Flag Type:** Regex Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Speak the Database's Language |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | After USE CASE 3, which **port number** does the service object `MYSQL_TCP` use? |
| **Flag Format Information** | A port number, e.g. `8080` (`TCP/8080` is also accepted) |
| **What did I Learn here** | Service (protocol-port) objects let rules refer to a named service instead of a raw port. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#step-5-use-case-3-validate-and-create-services |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Regex: `^\s*(tcp\s*/\s*)?3306\s*$` |
| **Short note on How to Solve this Flag?** | `column -s, -t < outputs/reports/services_result.csv`, or FMC ▸ Objects ▸ Port. |
| **Internal Notes** | Other services: DNS_UDP UDP/53, HTTPS_TCP TCP/443. |
| **Hint Text** | Open `outputs/reports/services_result.csv` with `column -s, -t`, or look in FMC under **Objects > Object Management > Port**, and find `MYSQL_TCP`. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.11 — The broken rule

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Zone Not Found |
| **Difficulty level** | ★★★☆☆ (3) |
| **Points** | 30 |
| **Flag/Task Description** | The first run of `validate_rules.py inputs/rules.csv` fails with `Validation FAILED — Row 2: unknown zone …`. What is the **name of the unknown zone** that FMC does not have? |
| **Flag Format Information** | One word, lower case |
| **What did I Learn here** | The rule validator checks the CSV **against the live FMC**, so references to zones, objects and services that do not exist are caught before any rule is created. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#step-6-use-case-4-validate-and-create-access-rules |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `server` |
| **Short note on How to Solve this Flag?** | Read the validation error. Fix it by using a zone from `security_zones.json` (`inside` or `outside`). |
| **Internal Notes** | Depends on the starter `rules.csv`. See the mission tracking note. |
| **Hint Text** | Run `python3 python/policy/validate_rules.py inputs/rules.csv` **before** fixing anything and read the error carefully: it names the row and the zone that FMC does not recognise. Compare it with `outputs/reports/security_zones.json`. |
| **Hint Cost** | 7 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.12 — Where rules go

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Point at the Policy |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | `create_rules.py` adds rules to one access control policy. What is the **name of the variable** in `python/.env` that holds that policy's ID? |
| **Flag Format Information** | Variable name, in capitals with underscores |
| **What did I Learn here** | Rules belong to a policy. Its ID comes from the inventory report `access_policies.json`. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#update-pythonenv-with-the-values-you-found |
| **Answer is Case-sensitive?** | Yes |
| **Expected Flag (Answer)** | `ACCESS_POLICY_ID` |
| **Short note on How to Solve this Flag?** | `cat python/.env` |
| **Internal Notes** | — |
| **Hint Text** | Open `python/.env`. The variable name describes what it stores: the ID of the access control policy that the rules are added to. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.13 — Rules created

**Flag Type:** Choice Flag – Multiple Selections

| Field | Value |
|-------|-------|
| **Flag Name** | Name the New Rules |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | Which access rules did `create_rules.py` add to `access_policy_1`? Select **all** that apply. |
| **Flag Format Information** | Select all correct answers |
| **What did I Learn here** | Rules are built from the CSV and reference the objects and services created earlier. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#verify-use-case-4 |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Options:<br>A. ✅ `ALLOW_APP1_DB`<br>B. `ALLOW_WEB_HTTPS`<br>C. ✅ `ALLOW_DNS`<br>D. `DENY_ANY_ANY`<br>E. `ALLOW_MYSQL_ALL` |
| **Short note on How to Solve this Flag?** | `column -s, -t < outputs/reports/rules_result.csv`, or FMC ▸ Policies ▸ Access Control ▸ `access_policy_1`. |
| **Internal Notes** | — |
| **Hint Text** | Open `outputs/reports/rules_result.csv` with `column -s, -t`, or open `access_policy_1` in FMC under **Policies > Access Control**. Exactly two of the options are correct. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.14 — Make it real

**Flag Type:** Choice Flag – Single Selection

| Field | Value |
|-------|-------|
| **Flag Name** | Nothing Happens Until You… |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | The new rules are visible in FMC, but the FTD firewall still behaves as before. What must you do in FMC? |
| **Flag Format Information** | Select one |
| **What did I Learn here** | FMC stores the configuration; the FTD only enforces what has been **deployed**. The starter scripts intentionally do not deploy automatically. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#step-7-deploy-the-policy-to-the-firewall |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Options:<br>A. Reboot the FTD<br>B. Re-run `get_inventory.py`<br>C. ✅ Click **Deploy**, select the FTD device, and deploy the configuration<br>D. Nothing: changes apply instantly |
| **Short note on How to Solve this Flag?** | FMC ▸ Deploy ▸ select the FTD ▸ Deploy, and wait for SUCCESS. |
| **Internal Notes** | — |
| **Hint Text** | FMC is the manager; the FTD only enforces what has been pushed to it. Look at the button at the top right of the FMC GUI, and at the reminder printed by `create_rules.py`. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.15 — Compliance checks

**Flag Type:** Choice Flag – Multiple Selections

| Field | Value |
|-------|-------|
| **Flag Name** | The Auditor's Checklist |
| **Difficulty level** | ★★★☆☆ (3) |
| **Points** | 30 |
| **Flag/Task Description** | Run `python3 python/reports/compliance_report.py` and open `outputs/reports/compliance_report.csv`. Which **finding types** can this report produce? Select **all** that apply. |
| **Flag Format Information** | Select all correct answers |
| **What did I Learn here** | Automation can audit as well as configure. Compliance logic is only as good as the rules you code. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#step-8-use-case-6-compliance-and-audit-reporting |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Options:<br>A. ✅ `NAMING`<br>B. ✅ `DUPLICATE_VALUE`<br>C. `EXPIRED_CERTIFICATE`<br>D. ✅ `RULE_LOGGING`<br>E. ✅ `RULE_COMMENT`<br>F. `UNUSED_INTERFACE` |
| **Short note on How to Solve this Flag?** | `column -s, -t < outputs/reports/compliance_report.csv` and look at the first column. |
| **Internal Notes** | The report is read-only; it changes nothing on FMC. |
| **Hint Text** | Run `python3 python/reports/compliance_report.py`, then `column -s, -t < outputs/reports/compliance_report.csv`. The first column holds the finding type. The table in USE CASE 6 of the lab guide lists them. |
| **Hint Cost** | 7 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.16 — Spot the typo

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | The Misspelled Gateway |
| **Difficulty level** | ★★★★☆ (4) |
| **Points** | 40 |
| **Flag/Task Description** | The compliance report flags a `NAMING` issue for a host object whose name is also **misspelled** (it should say "gateway"). Enter that object's exact name. |
| **Flag Format Information** | Exact object name, e.g. `name_198.51.100.1` |
| **What did I Learn here** | Naming policies catch inconsistent and mistyped names that make policies hard to search and read. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/#step-8-use-case-6-compliance-and-audit-reporting |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `gatway_198.18.1.1` |
| **Short note on How to Solve this Flag?** | `grep -i gatway outputs/reports/compliance_report.csv` |
| **Internal Notes** | Pre-existing object in the dCloud FMC image. |
| **Hint Text** | Search the report for something that looks like "gateway": `grep -i gat outputs/reports/compliance_report.csv`. The object name is missing one letter and also contains an IP address. |
| **Hint Cost** | 10 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 1.17 — Feedback

**Flag Type:** Feedback Collection Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Mission 1 Feedback |
| **Difficulty level** | ★☆☆☆☆ (1) |
| **Points** | 0 (or 10 if you want to reward feedback) |
| **Flag/Task Description** | What did you find most useful in automating FMC with Python? What would you improve in this mission? |
| **Flag Format Information** | Free text |
| **What did I Learn here** | — |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-python/ |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Any text |
| **Short note on How to Solve this Flag?** | — |
| **Internal Notes** | Not included in the 320-point total. |
| **Hint Text** | There is no wrong answer. Any honest feedback is accepted, and it helps us improve the lab. |
| **Hint Cost** | 0 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

---

# Mission 2 — Operation Blueprint: FMC Objects as Code with Terraform

## Mission details

| Field | Value |
|-------|-------|
| **Mission Name** | Operation Blueprint — Managing Cisco Secure Firewall Objects as Code with Terraform |
| **Mission Description** | A new web application is going live, and the firewall team needs its FMC objects ready: a web server host, the application subnet, an HTTP port and a group of web servers. This time you will not click or script each step. You will **describe the end state in Terraform code** and let Terraform work out the rest. You will plan and apply the change, update an object in place, catch someone's manual change (**drift**), scale out with a loop, and clean everything up with one command. |
| **Overall Mission Difficulty Rating** | **Easy** |
| **Mission Key Takeaways** | • The Terraform workflow: `init` → `validate` → `plan` → `apply` → `destroy`<br>• Reading a plan: `+` create, `~` update in place, `-` delete<br>• Terraform's **dependency graph** orders object creation (and deletion) automatically<br>• The **state file** records what Terraform manages; **drift** is detected on every plan<br>• Scaling with **data, not code** using `for_each`<br>• Keeping secrets out of Git (`terraform.tfvars`, state) |
| **Estimated Time to Complete** | 45 minutes |
| **How to Connect to the Lab Environment** | 1. Open the dCloud session link provided by your instructor: `<dCloud session link>`.<br>2. In the dCloud topology, click **ubuntu2604 (Code Server & GitLab)** ▸ **Remote Access** ▸ **VM Console**, and sign in as `cisco` / `C1sco12345`.<br>3. Open **code-server** at `https://198.18.1.18:8080` (password `C1sco12345`) and the **FMC GUI** at `https://198.18.1.10` (`admin` / `Cisco@123`).<br>4. In a code-server terminal, run: `cd ~/secure-firewall-automation-starter/terraform`<br>5. Follow the lab guide: https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/ |
| **Internal Notes for Tracking** | Lab 2 · Part 2, Steps 1–8. Provider `ciscodevnet/fmc` v2.8.0 is pinned in `.terraform.lock.hcl` and pre-downloaded, so `terraform init` works offline. Object names depend on each student's `name_prefix` (the guide uses `TF_LAB`), so the flags ask for values and counts, not names. Flag 2.13 assumes both extra web servers from Step 7 were applied before destroy (4 + 2 = 6). |

## Flags

### Flag 2.1 — The provider

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Who Speaks to FMC? |
| **Difficulty level** | ★☆☆☆☆ (1) |
| **Points** | 10 |
| **Flag/Task Description** | Terraform talks to FMC through a provider. What is the provider's **source address** (namespace/name)? |
| **Flag Format Information** | `namespace/name` |
| **What did I Learn here** | Providers are plugins that translate Terraform resources into API calls; the FMC provider is published by Cisco DevNet. |
| **Where can I Learn more about it** | https://registry.terraform.io/providers/CiscoDevNet/fmc/latest/docs |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `CiscoDevNet/fmc` (also accept `registry.terraform.io/ciscodevnet/fmc`; as a Regex Flag: `^\s*(registry\.terraform\.io/)?ciscodevnet/fmc\s*$`) |
| **Short note on How to Solve this Flag?** | `terraform init` prints "Installing ciscodevnet/fmc …", or read `versions.tf`. |
| **Internal Notes** | — |
| **Hint Text** | Run `terraform init` and read the *Installing* / *Using previously-installed* line, or open `versions.tf` and look at `source` inside `required_providers`. Format: namespace/name. |
| **Hint Cost** | 2 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.2 — Pinned version

**Flag Type:** Regex Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Locked and Loaded |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | Which **exact version** of the FMC provider does this lab use? |
| **Flag Format Information** | Version number, e.g. `1.2.3` |
| **What did I Learn here** | `.terraform.lock.hcl` pins the provider version, so every run and every teammate uses the same one. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/#step-2-initialize-and-validate |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Regex: `^\s*v?2\.8\.0\s*$` |
| **Short note on How to Solve this Flag?** | `terraform init` ("Using previously-installed ciscodevnet/fmc v2.8.0"), or `cat .terraform.lock.hcl`. |
| **Internal Notes** | — |
| **Hint Text** | The exact version is printed by `terraform init` and recorded in `.terraform.lock.hcl` (look for `version =`). |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.3 — The forgotten password

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Placeholder Pain |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | If you leave `fmc_password = "changeme"` in `terraform.tfvars`, `terraform plan` fails with "authentication failed". What **HTTP status code** is reported? |
| **Flag Format Information** | 3-digit number |
| **What did I Learn here** | HTTP 401 Unauthorized means the credentials were rejected. Plan contacts FMC, so bad credentials show up there. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/#step-1-prepare-your-variables |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `401` |
| **Short note on How to Solve this Flag?** | See the danger note in Step 1, or run `terraform plan` with the placeholder password. |
| **Internal Notes** | — |
| **Hint Text** | It is the standard HTTP status code for *Unauthorized*. The warning box in Step 1 of the lab guide shows the full error message. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.4 — Getting started

**Flag Type:** Choice Flag – Single Selection

| Field | Value |
|-------|-------|
| **Flag Name** | First Command |
| **Difficulty level** | ★☆☆☆☆ (1) |
| **Points** | 10 |
| **Flag/Task Description** | Which command prepares the working folder and downloads the FMC provider plugin? |
| **Flag Format Information** | Select one |
| **What did I Learn here** | `init` must run before any other Terraform command in a new folder. |
| **Where can I Learn more about it** | https://developer.hashicorp.com/terraform/cli/commands/init |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Options:<br>A. `terraform validate`<br>B. ✅ `terraform init`<br>C. `terraform plan`<br>D. `terraform apply` |
| **Short note on How to Solve this Flag?** | Step 2 of the lab. |
| **Internal Notes** | — |
| **Hint Text** | Before Terraform can plan or apply anything in a new folder, it must download the provider plugins into the `.terraform/` folder. |
| **Hint Cost** | 2 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.5 — First plan

**Flag Type:** Regex Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Read the Plan |
| **Difficulty level** | ★☆☆☆☆ (1) |
| **Points** | 10 |
| **Flag/Task Description** | Your first `terraform plan` ends with `Plan: X to add, 0 to change, 0 to destroy.` What is **X**? |
| **Flag Format Information** | A number |
| **What did I Learn here** | Plan previews every change without touching FMC. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/#step-3-preview-the-changes |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Regex: `^\s*(4|four)\s*$` |
| **Short note on How to Solve this Flag?** | `terraform plan`, then read the last line. |
| **Internal Notes** | host, network, port, network group. |
| **Hint Text** | Count the resources Task 1 builds in `main.tf`: a host, a network, a port and a network group. The last line of `terraform plan` confirms the number. |
| **Hint Cost** | 2 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.6 — Dependency order

**Flag Type:** Choice Flag – Single Selection

| Field | Value |
|-------|-------|
| **Flag Name** | Last One In |
| **Difficulty level** | ★★★☆☆ (3) |
| **Points** | 30 |
| **Flag/Task Description** | During `terraform apply`, which object is created **last**, and why? |
| **Flag Format Information** | Select one |
| **What did I Learn here** | Terraform builds a dependency graph from references, such as `fmc_host.web01.id`, and creates independent objects in parallel. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/#step-4-create-the-objects |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Options:<br>A. The HTTP port, because ports are always created last<br>B. ✅ The network group `<PREFIX>_WEB_SERVERS`, because it references the web server host's ID<br>C. The application subnet, because it is the largest object<br>D. The objects are created in random order |
| **Short note on How to Solve this Flag?** | Watch the "Creating…/Creation complete" order in the apply output. |
| **Internal Notes** | — |
| **Hint Text** | Watch the *Creating...* lines during `terraform apply`. One resource waits for another because it references that resource's ID (`fmc_host.web01.id`). |
| **Hint Cost** | 7 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.7 — Web server address

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Home of WEB01 |
| **Difficulty level** | ★☆☆☆☆ (1) |
| **Points** | 10 |
| **Flag/Task Description** | What **IP address** does the host `<PREFIX>_WEB01` use? |
| **Flag Format Information** | IPv4 address |
| **What did I Learn here** | Resources declare the desired value; Terraform makes FMC match it. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/#what-you-will-build |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `10.50.10.11` |
| **Short note on How to Solve this Flag?** | `grep -A3 'fmc_host" "web01' main.tf`, or FMC ▸ Objects ▸ Network. |
| **Internal Notes** | — |
| **Hint Text** | Look at `resource "fmc_host" "web01"` in `main.tf`, or find `<PREFIX>_WEB01` in FMC under **Objects > Object Management > Network**. |
| **Hint Cost** | 2 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.8 — In-place update symbol

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | The Symbol of Change |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | Change the HTTP port from `80` to `8080` and run `terraform apply`. Which **single symbol** does the plan show in front of the resource that will be **updated in place**? |
| **Flag Format Information** | One character |
| **What did I Learn here** | `+` create, `~` update in place, `-` delete, `-/+` replace. An in-place update keeps the FMC object ID. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/#step-5-update-an-object |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `~` |
| **Short note on How to Solve this Flag?** | Look at the plan line `~ port = "80" -> "8080"`. |
| **Internal Notes** | — |
| **Hint Text** | A Terraform plan uses three main symbols: create, update in place and delete. Look at the character at the start of the `port` line in the plan. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.9 — Update count

**Flag Type:** Regex Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Just One Change |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | For the port change, the plan summary reads `Plan: 0 to add, X to change, 0 to destroy.` What is **X**? |
| **Flag Format Information** | A number |
| **What did I Learn here** | Terraform changes only what differs; nothing else is touched. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/#step-5-update-an-object |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Regex: `^\s*(1|one)\s*$` |
| **Short note on How to Solve this Flag?** | Read the plan summary. Remember to change the port back to 80 afterwards. |
| **Internal Notes** | — |
| **Hint Text** | Only one attribute of one resource changed. Read the `Plan:` summary line before you type `yes`. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.10 — Drift detected

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Someone Touched the GUI |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | In the drift step you edit `<PREFIX>_WEB01` by hand in the FMC GUI, then `terraform plan` wants to change it back. Which **attribute** did you change? |
| **Flag Format Information** | One lower-case word (the Terraform attribute name) |
| **What did I Learn here** | Every `plan` refreshes the real values from FMC, so manual changes ("drift") are always visible. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/#step-6-detect-drift |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `description` |
| **Short note on How to Solve this Flag?** | Read the `~` line in the drift plan. |
| **Internal Notes** | — |
| **Hint Text** | Read the line that starts with `~` in the drift plan. It shows the attribute name, the current (manual) value, and the value from the code. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.11 — Source of truth

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | The Code Always Wins |
| **Difficulty level** | ★★★★☆ (4) |
| **Points** | 40 |
| **Flag/Task Description** | When you fix the drift with `terraform apply`, Terraform restores `<PREFIX>_WEB01`'s description to the value in `main.tf`. Enter that **exact description text**. |
| **Flag Format Information** | The full description, without quotes |
| **What did I Learn here** | With IaC the code is the source of truth; applying it reverts unapproved manual changes. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/#step-6-detect-drift |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `Web server 01 - managed by Terraform` (as a Regex Flag: `^\s*web server 01 - managed by terraform\s*$`) |
| **Short note on How to Solve this Flag?** | The right-hand value of the `~ description` line in the plan, or `main.tf`. |
| **Internal Notes** | The dash is a normal hyphen. |
| **Hint Text** | Open `main.tf` and copy the `description` of `fmc_host.web01` exactly as written, without the quotes. The plan line after `->` shows the same text. |
| **Hint Cost** | 10 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.12 — Loops in IaC

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Many From One |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | Which Terraform **meta-argument** creates one host per entry of the `web_servers` map? |
| **Flag Format Information** | Keyword, lower case with underscore |
| **What did I Learn here** | Scale with data, not code: add a map entry to get another object. |
| **Where can I Learn more about it** | https://developer.hashicorp.com/terraform/language/meta-arguments/for_each |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `for_each` |
| **Short note on How to Solve this Flag?** | Look at `resource "fmc_host" "web_servers"` in `main.tf`. |
| **Internal Notes** | — |
| **Hint Text** | Open `main.tf` and look at the first line inside `resource "fmc_host" "web_servers"`. It iterates over `var.web_servers`. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.13 — Scale out

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Welcome WEB03 |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | After you uncomment `web_servers` in `terraform.tfvars` and apply, what **IP address** does `<PREFIX>_WEB03` get? |
| **Flag Format Information** | IPv4 address |
| **What did I Learn here** | Values in `terraform.tfvars` feed variables; outputs show what was built. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/#step-7-add-more-servers-with-for_each |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `10.50.10.13` |
| **Short note on How to Solve this Flag?** | `terraform output extra_web_servers` |
| **Internal Notes** | WEB02 = 10.50.10.12. |
| **Hint Text** | Run `terraform output extra_web_servers`, or look at the `web_servers` block you uncommented in `terraform.tfvars`. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.14 — Clean up

**Flag Type:** Regex Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Leave No Trace |
| **Difficulty level** | ★★★☆☆ (3) |
| **Points** | 30 |
| **Flag/Task Description** | After completing every step, run `terraform destroy`. How many resources does `Destroy complete! Resources: X destroyed.` report? |
| **Flag Format Information** | A number |
| **What did I Learn here** | Terraform deletes exactly what is in its state, in reverse dependency order (group first), and nothing else. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/#step-8-clean-up |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Regex: `^\s*(6|six)\s*$` |
| **Short note on How to Solve this Flag?** | 4 original objects + 2 extra web servers. |
| **Internal Notes** | Students who skipped Step 7 get 4. Consider accepting `^(4|6)$` if needed. |
| **Hint Text** | Before you destroy, count everything Terraform manages with `terraform state list \| wc -l`. That is the number `destroy` reports. |
| **Hint Cost** | 7 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.15 — Keep secrets out of Git

**Flag Type:** Choice Flag – Multiple Selections

| Field | Value |
|-------|-------|
| **Flag Name** | Never Commit These |
| **Difficulty level** | ★★★☆☆ (3) |
| **Points** | 30 |
| **Flag/Task Description** | Which files in the `terraform/` folder must **never** be committed to Git, because they can contain the FMC password? Select **all** that apply. |
| **Flag Format Information** | Select all correct answers |
| **What did I Learn here** | `terraform.tfvars` holds your credentials, and the state file stores resource attributes, including sensitive values. The project's `.gitignore` excludes both. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/#the-terraform-project-files |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Options:<br>A. `main.tf`<br>B. ✅ `terraform.tfvars`<br>C. `terraform.tfvars.example`<br>D. ✅ `terraform.tfstate`<br>E. `versions.tf` |
| **Short note on How to Solve this Flag?** | `cat .gitignore` in the `terraform/` folder. |
| **Internal Notes** | — |
| **Hint Text** | Run `cat .gitignore` in the `terraform/` folder. Think about which file holds your password, and which file stores everything Terraform knows about your objects (including sensitive values). |
| **Hint Cost** | 7 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 2.16 — Feedback

**Flag Type:** Feedback Collection Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Mission 2 Feedback |
| **Difficulty level** | ★☆☆☆☆ (1) |
| **Points** | 0 (or 10 if you want to reward feedback) |
| **Flag/Task Description** | How does Terraform compare with the Python scripts for managing FMC objects? What would you improve in this mission? |
| **Flag Format Information** | Free text |
| **What did I Learn here** | — |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-terraform/ |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Any text |
| **Short note on How to Solve this Flag?** | — |
| **Internal Notes** | Not included in the 310-point total. |
| **Hint Text** | There is no wrong answer. Any honest feedback is accepted, and it helps us improve the lab. |
| **Hint Cost** | 0 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

---

# Mission 3 — Operation Playbook: Automate FMC with Ansible

## Mission details

| Field | Value |
|-------|-------|
| **Mission Name** | Operation Playbook — Automating Cisco Secure Firewall Management Center with Ansible |
| **Mission Description** | Your network team already uses Ansible, and now they want the firewall in the same workflow. Your mission: use the **`cisco.fmcansible`** collection to run Ansible playbooks against the FMC REST API. Start safely with **read-only** playbooks (domains, network objects, security zones), configure the variables the playbooks need, and finish with your first **write**: creating a network object, then proving it exists in the FMC GUI and through the Python inventory. |
| **Overall Mission Difficulty Rating** | **Medium** |
| **Mission Key Takeaways** | • How Ansible automates an API-driven platform from `localhost` (no SSH to the firewall)<br>• Collections and the generic `fmc_configuration` module that calls FMC operations by name<br>• Inventory and `group_vars` for connection settings, including the domain UUID<br>• **Read first, write last**: a safe order for automating production devices<br>• Reading playbook output: `ok` vs `changed`, the play recap, warnings vs errors<br>• Verifying one change through several tools (Ansible, FMC GUI, Python inventory) |
| **Estimated Time to Complete** | 40 minutes |
| **How to Connect to the Lab Environment** | 1. Open the dCloud session link provided by your instructor: `<dCloud session link>`.<br>2. In the dCloud topology, click **ubuntu2604 (Code Server & GitLab)** ▸ **Remote Access** ▸ **VM Console**, and sign in as `cisco` / `C1sco12345`.<br>3. Open **code-server** at `https://198.18.1.18:8080` (password `C1sco12345`) and the **FMC GUI** at `https://198.18.1.10` (`admin` / `Cisco@123`).<br>4. In a code-server terminal, run: `cd ~/secure-firewall-automation-starter && source fw/bin/activate`<br>5. Follow the lab guide: https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/ |
| **Internal Notes for Tracking** | Lab 2 · Part 3 (USE CASE 7A–7D). Ansible and `cisco.fmcansible` are pre-installed in the `fw` venv. Students must edit `ansible/group_vars/all.yml` (replacing the template values) and add `domain_uuid`. Flag 3.9 relies on the original `create_network_objects.yml` sample; flags 3.10/3.11 use the guide's suggested test object `ANSIBLE_TEST_NET_02`. If students choose another subnet, accept it manually, or turn 3.10 into a regex for any valid CIDR. |

## Flags

### Flag 3.1 — The collection

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Bring the Right Toolbox |
| **Difficulty level** | ★☆☆☆☆ (1) |
| **Points** | 10 |
| **Flag/Task Description** | Which Ansible **collection** provides the modules for Cisco Secure Firewall Management Center? |
| **Flag Format Information** | `namespace.collection` |
| **What did I Learn here** | Collections package vendor modules; install them with `ansible-galaxy collection install`. |
| **Where can I Learn more about it** | https://galaxy.ansible.com/ui/repo/published/cisco/fmcansible/ |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `cisco.fmcansible` |
| **Short note on How to Solve this Flag?** | `ansible-galaxy collection list \| grep -i fmc` |
| **Internal Notes** | — |
| **Hint Text** | Look at the install command in Step 3, or run `ansible-galaxy collection list \| grep -i fmc`. Format: namespace.collection. |
| **Hint Cost** | 2 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.2 — The module

**Flag Type:** Regex Flag

| Field | Value |
|-------|-------|
| **Flag Name** | One Module to Call Them All |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | Every task in the playbooks uses the same generic module, which can call any FMC REST operation by name. What is its **fully qualified name**? |
| **Flag Format Information** | `namespace.collection.module` |
| **What did I Learn here** | One generic module plus an `operation:` name gives access to the whole FMC API from Ansible. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-11-use-case-7d-create-one-test-network-object |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Regex: `^\s*(cisco\.fmcansible\.)?fmc_configuration\s*$` (full name: `cisco.fmcansible.fmc_configuration`) |
| **Short note on How to Solve this Flag?** | `cat ansible/playbooks/get_domain.yml` |
| **Internal Notes** | — |
| **Hint Text** | Open any playbook (for example `cat ansible/playbooks/get_domain.yml`) and look at the module name on the line below `- name:` inside `tasks`. Give the full name with the collection prefix. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.3 — Where Ansible runs

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | No SSH Required |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | In `ansible/inventory.yml`, what is the value of `ansible_connection` for `localhost`? |
| **Flag Format Information** | One lower-case word |
| **What did I Learn here** | Ansible runs the tasks on your own workstation; the module talks to FMC over HTTPS, so FMC does not need to be in the inventory. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-5-verify-the-inventory-file |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `local` |
| **Short note on How to Solve this Flag?** | `cat ansible/inventory.yml` |
| **Internal Notes** | — |
| **Hint Text** | Run `cat ansible/inventory.yml`. The value tells Ansible to run the tasks on this machine instead of connecting over SSH. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.4 — Ping

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Ping… |
| **Difficulty level** | ★☆☆☆☆ (1) |
| **Points** | 10 |
| **Flag/Task Description** | Run `ansible all -i ansible/inventory.yml -m ping`. What value does the `"ping"` key return? |
| **Flag Format Information** | One lower-case word |
| **What did I Learn here** | The `ping` module tests Ansible itself (not ICMP and not FMC). |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-7-first-test-ansible-ping |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `pong` |
| **Short note on How to Solve this Flag?** | Read the JSON after `localhost \| SUCCESS =>`. |
| **Internal Notes** | — |
| **Hint Text** | Run `ansible all -i ansible/inventory.yml -m ping` and read the JSON after `SUCCESS =>`. It is the classic reply to *ping*. |
| **Hint Cost** | 2 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.5 — Variables file

**Flag Type:** Regex Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Variables for Everyone |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | Which file (path from the `ansible/` folder) holds `fmc_hostname`, `fmc_username`, `fmc_password` and `fmc_verify_ssl` for **all** hosts? |
| **Flag Format Information** | Relative path, e.g. `folder/file.yml` |
| **What did I Learn here** | Ansible automatically loads `group_vars/<group>.yml` for every host in that group; `all` contains every host. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-6-verify-the-variables-file |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Regex: `^\s*(\./)?(ansible/)?group_vars/all\.ya?ml\s*$` (value: `group_vars/all.yml`) |
| **Short note on How to Solve this Flag?** | `find ansible -maxdepth 3 -type f \| sort` |
| **Internal Notes** | — |
| **Hint Text** | List the files with `find ansible -maxdepth 3 -type f \| sort`. Ansible automatically loads variables from a folder named after host groups, and the built-in group that contains every host is called `all`. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.6 — Template values

**Flag Type:** Choice Flag – Multiple Selections

| Field | Value |
|-------|-------|
| **Flag Name** | Replace the Placeholders |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | `group_vars/all.yml` starts with template values. Which of these **placeholder values** must you replace before the playbooks can work? Select **all** that apply. |
| **Flag Format Information** | Select all correct answers |
| **What did I Learn here** | Templates ship with safe placeholders; real credentials are added locally and never committed. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-6-verify-the-variables-file |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Options:<br>A. ✅ `fmc.example.local`<br>B. ✅ `apiuser`<br>C. ✅ `changeme`<br>D. `localhost`<br>E. `198.18.1.10` |
| **Short note on How to Solve this Flag?** | `cat ansible/group_vars/all.yml` before you edit it. |
| **Internal Notes** | Lab values: `https://198.18.1.10`, `admin`, `Cisco@123`. |
| **Hint Text** | Run `cat ansible/group_vars/all.yml` before you edit it. Every value that is not the real lab FMC address, username or password must be replaced. More than one option is correct. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.7 — The missing variable

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Scope It to the Domain |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | After running `get_domain.yml`, you add one **new variable** to `group_vars/all.yml` so that the other playbooks can build their API paths. What is the variable's **name**? |
| **Flag Format Information** | Variable name, lower case with underscore |
| **What did I Learn here** | The playbooks pass this value as `path_params: domainUUID`. Without it you get `'domain_uuid' is undefined`. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-8-use-case-7a-get-domains |
| **Answer is Case-sensitive?** | Yes |
| **Expected Flag (Answer)** | `domain_uuid` |
| **Short note on How to Solve this Flag?** | Step 8, or read `path_params` in any playbook. |
| **Internal Notes** | — |
| **Hint Text** | Every playbook passes `domainUUID: "{{ ... }}"` under `path_params`. The answer is the variable name inside the curly braces. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.8 — Play name

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | What's Playing? |
| **Difficulty level** | ★★★☆☆ (3) |
| **Points** | 30 |
| **Flag/Task Description** | Run `ansible-playbook -i ansible/inventory.yml ansible/playbooks/get_domain.yml`. What is the **play name** shown inside `PLAY [ … ]`? |
| **Flag Format Information** | The text inside the brackets |
| **What did I Learn here** | Clear play and task names make playbook output easy to follow and troubleshoot. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-8-use-case-7a-get-domains |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `Get FMC domains` |
| **Short note on How to Solve this Flag?** | First line of the playbook output. |
| **Internal Notes** | — |
| **Hint Text** | Run `get_domain.yml` and read the very first line of output, which starts with `PLAY [`. Or open the playbook and read the play's `name:`. |
| **Hint Cost** | 7 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.9 — Security zones

**Flag Type:** Choice Flag – Multiple Selections

| Field | Value |
|-------|-------|
| **Flag Name** | Inside and Out |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | Run `get_security_zones.yml`. Which security zones are configured on FMC? Select **all** that apply. |
| **Flag Format Information** | Select all correct answers |
| **What did I Learn here** | Read-only playbooks are a safe way to confirm connectivity and data before making changes. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-10-use-case-7c-get-security-zones |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Options:<br>A. ✅ `inside`<br>B. `dmz`<br>C. ✅ `outside`<br>D. `server`<br>E. `management` |
| **Short note on How to Solve this Flag?** | Look at the `name` fields in the output, or `outputs/reports/security_zones.json`. |
| **Internal Notes** | `server` is a deliberate distractor (it appears in Mission 1's failing rules.csv). |
| **Hint Text** | Run `ansible-playbook -i ansible/inventory.yml ansible/playbooks/get_security_zones.yml` and look at the `name` fields, or check `outputs/reports/security_zones.json`. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.10 — The API operation

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Call It by Name |
| **Difficulty level** | ★★★☆☆ (3) |
| **Points** | 30 |
| **Flag/Task Description** | In `create_network_objects.yml`, what is the value of `operation:`, the FMC API operation used to create network objects in bulk? |
| **Flag Format Information** | Exact operation name (camelCase) |
| **What did I Learn here** | FMC API operations have names; with `query_params: bulk: true`, one call creates a whole list of objects. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-11-use-case-7d-create-one-test-network-object |
| **Answer is Case-sensitive?** | Yes |
| **Expected Flag (Answer)** | `createMultipleNetworkObject` |
| **Short note on How to Solve this Flag?** | `grep operation ansible/playbooks/create_network_objects.yml` |
| **Internal Notes** | — |
| **Hint Text** | Run `grep operation ansible/playbooks/create_network_objects.yml` and copy the value exactly, including the capital letters. |
| **Hint Cost** | 7 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.11 — The sample object

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Before You Edit |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | Before you edit it, `create_network_objects.yml` contains a sample network object. What is that sample object's **name**? |
| **Flag Format Information** | Object name, in capitals |
| **What did I Learn here** | Always read a write playbook before you run it. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-11-use-case-7d-create-one-test-network-object |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `APP2_NET` |
| **Short note on How to Solve this Flag?** | `cat ansible/playbooks/create_network_objects.yml` (before editing). |
| **Internal Notes** | Sample value: 10.20.20.0/24. |
| **Hint Text** | Read the playbook before you edit it (`cat ansible/playbooks/create_network_objects.yml`) and look at `name:` under `objects_payload`. Already edited it? Figure 13 in the lab guide shows the original. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.12 — Your new object

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Written by Ansible |
| **Difficulty level** | ★★☆☆☆ (2) |
| **Points** | 20 |
| **Flag/Task Description** | The guide asks you to create `ANSIBLE_TEST_NET_02`. Which **subnet** does FMC return as its `value`? |
| **Flag Format Information** | CIDR, e.g. `192.0.2.0/24` |
| **What did I Learn here** | FMC returns the created object, including its new ID, in the API response. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-12-verify-the-ansible-object-creation |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | `10.99.98.0/24` |
| **Short note on How to Solve this Flag?** | Read the `Show result` task output, or FMC ▸ Objects ▸ Network, filter `ANSIBLE`. |
| **Internal Notes** | See the mission tracking note if students use their own subnet. |
| **Hint Text** | Look at `value:` in the *Show result* task output after running the create playbook, or open `ANSIBLE_TEST_NET_02` in FMC under **Objects > Object Management > Network**. |
| **Hint Cost** | 5 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.13 — ok vs changed

**Flag Type:** Choice Flag – Single Selection

| Field | Value |
|-------|-------|
| **Flag Name** | Green or Yellow? |
| **Difficulty level** | ★☆☆☆☆ (1) |
| **Points** | 10 |
| **Flag/Task Description** | The read-only playbooks report `ok`, but the create task reports `changed`. What does `changed` mean? |
| **Flag Format Information** | Select one |
| **What did I Learn here** | Ansible tells you whether a task modified the target; the play recap counts `ok`, `changed` and `failed` tasks. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-11-use-case-7d-create-one-test-network-object |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Options:<br>A. The task failed but was ignored<br>B. ✅ The task modified something on the target (here, it created a new object on FMC)<br>C. The playbook file was edited<br>D. The FMC password changed |
| **Short note on How to Solve this Flag?** | Compare the recap of `get_domain.yml` with the recap of `create_network_objects.yml` (`changed=1`). |
| **Internal Notes** | — |
| **Hint Text** | Compare the play recap of a read-only playbook (`changed=0`) with the recap of the create playbook (`changed=1`). What did the create task do on FMC? |
| **Hint Cost** | 2 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.14 — Run it twice

**Flag Type:** Choice Flag – Single Selection

| Field | Value |
|-------|-------|
| **Flag Name** | Not So Idempotent |
| **Difficulty level** | ★★★☆☆ (3) |
| **Points** | 30 |
| **Flag/Task Description** | You run `create_network_objects.yml` a **second time** without changing the object name. What happens? |
| **Flag Format Information** | Select one |
| **What did I Learn here** | Unlike the Python scripts in Mission 1, which check first and report SKIP, this simple playbook posts blindly, so FMC rejects the duplicate name. Idempotency must be designed in. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-12-verify-the-ansible-object-creation |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Options:<br>A. It reports `ok` and skips the object<br>B. It creates a second object with the same name<br>C. ✅ The task fails with a duplicate-object error from FMC<br>D. It deletes and recreates the object |
| **Short note on How to Solve this Flag?** | Re-run the playbook and read the error. Change the name (e.g. `ANSIBLE_TEST_NET_03`) to run it again. |
| **Internal Notes** | — |
| **Hint Text** | This simple playbook sends the object to FMC without checking whether it already exists. Run it again with the same name and read the error that FMC returns. |
| **Hint Cost** | 7 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.15 — Deprecation warning

**Flag Type:** Regex Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Read the Pink Text |
| **Difficulty level** | ★★★★☆ (4) |
| **Points** | 40 |
| **Flag/Task Description** | The FMC playbooks print a pink `[DEPRECATION WARNING]` about `ansible.module_utils.six`. From which **ansible-core version** will that feature be removed? |
| **Flag Format Information** | Version number, e.g. `2.99` |
| **What did I Learn here** | Warnings are not errors (the task still shows `ok`), but they tell you what will break after a future upgrade. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-8-use-case-7a-get-domains |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Regex: `^\s*(ansible-core\s*)?v?2\.24\s*$` |
| **Short note on How to Solve this Flag?** | Read the full deprecation warning in the `get_network_objects.yml` output. |
| **Internal Notes** | The text depends on the installed ansible-core/collection versions. Re-check if the image is updated. |
| **Hint Text** | Run `get_network_objects.yml` and read the whole pink `[DEPRECATION WARNING]` line. The version number is near the end of the sentence. |
| **Hint Cost** | 10 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.16 — Silence the interpreter warning

**Flag Type:** Static Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Tell Ansible Which Python |
| **Difficulty level** | ★★★★☆ (4) |
| **Points** | 40 |
| **Flag/Task Description** | The ping test may print a harmless warning about Python interpreter discovery. Which **inventory variable** do you set on `localhost` to tell Ansible exactly which Python to use, so the warning disappears? |
| **Flag Format Information** | Variable name, lower case with underscores |
| **What did I Learn here** | Pinning the interpreter (for example to `{{ ansible_playbook_python }}`) makes runs predictable if another Python is installed later. |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/#step-7-first-test-ansible-ping |
| **Answer is Case-sensitive?** | Yes |
| **Expected Flag (Answer)** | `ansible_python_interpreter` |
| **Short note on How to Solve this Flag?** | Expand the warning note in Step 7 of the guide. |
| **Internal Notes** | — |
| **Hint Text** | Expand the warning note under Step 7 in the lab guide. It shows the line to add under `localhost` in `inventory.yml` to choose the Python interpreter. |
| **Hint Cost** | 10 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

### Flag 3.17 — Feedback

**Flag Type:** Feedback Collection Flag

| Field | Value |
|-------|-------|
| **Flag Name** | Mission 3 Feedback |
| **Difficulty level** | ★☆☆☆☆ (1) |
| **Points** | 0 (or 10 if you want to reward feedback) |
| **Flag/Task Description** | Which tool would you choose for FMC automation in your organisation (Python, Terraform or Ansible), and why? What would you improve in this mission? |
| **Flag Format Information** | Free text |
| **What did I Learn here** | — |
| **Where can I Learn more about it** | https://cl-ltr.ciscolabs.com/9329fcc3f4/lab2-ansible/ |
| **Answer is Case-sensitive?** | No |
| **Expected Flag (Answer)** | Any text |
| **Short note on How to Solve this Flag?** | — |
| **Internal Notes** | Not included in the 360-point total. |
| **Hint Text** | There is no wrong answer. Any honest feedback is accepted, and it helps us improve the lab. |
| **Hint Cost** | 0 |
| **Hint Authors** | Ranil Fernando (ranifern@cisco.com) |

---

## Answer key — quick reference

| Mission 1 (Python) | Answer | Mission 2 (Terraform) | Answer | Mission 3 (Ansible) | Answer |
|---|---|---|---|---|---|
| 1.1 | `Global` | 2.1 | `CiscoDevNet/fmc` | 3.1 | `cisco.fmcansible` |
| 1.2 | `e276abec-e0f2-11e3-8169-6d9ed49b625f` | 2.2 | `2.8.0` | 3.2 | `cisco.fmcansible.fmc_configuration` |
| 1.3 | `6` | 2.3 | `401` | 3.3 | `local` |
| 1.4 | B — `Authenticated to FMC` | 2.4 | B — `terraform init` | 3.4 | `pong` |
| 1.5 | B — `VERIFY_SSL=false` | 2.5 | `4` | 3.5 | `group_vars/all.yml` |
| 1.6 | `PYTHONPATH` | 2.6 | B — network group | 3.6 | A, B, C |
| 1.7 | `CREATED` | 2.7 | `10.50.10.11` | 3.7 | `domain_uuid` |
| 1.8 | `SKIP` | 2.8 | `~` | 3.8 | `Get FMC domains` |
| 1.9 | `10.10.30.10` | 2.9 | `1` | 3.9 | A, C — `inside`, `outside` |
| 1.10 | `3306` | 2.10 | `description` | 3.10 | `createMultipleNetworkObject` |
| 1.11 | `server` | 2.11 | `Web server 01 - managed by Terraform` | 3.11 | `APP2_NET` |
| 1.12 | `ACCESS_POLICY_ID` | 2.12 | `for_each` | 3.12 | `10.99.98.0/24` |
| 1.13 | A, C — `ALLOW_APP1_DB`, `ALLOW_DNS` | 2.13 | `10.50.10.13` | 3.13 | B |
| 1.14 | C — Deploy | 2.14 | `6` | 3.14 | C — duplicate error |
| 1.15 | A, B, D, E | 2.15 | B, D | 3.15 | `2.24` |
| 1.16 | `gatway_198.18.1.1` | — | — | 3.16 | `ansible_python_interpreter` |
| **Total** | **320** | **Total** | **310** | **Total** | **360** |
