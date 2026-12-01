---
title: Lab 2 · Part 1 — Secure Firewall Automation with Python (FMC REST API)
description: Connect to the lab, explore the starter project, and automate Cisco Secure Firewall (FMC/FTD) with Python — inventory, objects, services, access rules, deployment, and compliance reporting.
---

# Lab 2 · Part 1 — Secure Firewall Automation with Python :material-language-python:

!!! abstract "What you will do in this part"
    You will use a set of small **Python scripts** that talk to the **Cisco Secure Firewall
    Management Center (FMC) REST API**. Step by step, you will:

    1. **Read** the firewall inventory (domains, devices, policies, objects, zones).
    2. **Validate and create** network objects from a CSV file.
    3. **Validate and create** service (port) objects from a CSV file.
    4. **Validate and create** access control rules from a CSV file.
    5. **Deploy** the policy from FMC to the firewall (FTD).
    6. **Audit** the configuration with a read-only compliance report.

    **Time:** about 60 minutes · **Level:** beginner friendly: every command is given and explained.

!!! info "Lab 2 has three parts. Do them in order."
    | Part | Tool | What you learn |
    |------|------|----------------|
    | **Part 1 — this page** | :material-language-python: Python + FMC REST API | How automation talks to FMC; input validation; idempotency; reporting |
    | [Part 2 — Terraform](lab2-terraform.md) | :simple-terraform: Terraform | Declarative *infrastructure as code*: plan, apply, drift, destroy |
    | [Part 3 — Ansible](lab2-ansible.md) | :simple-ansible: Ansible | Playbook-driven automation with the `cisco.fmcansible` collection |

    Part 1 also produces the **domain UUID** and **access policy ID** that you need in Parts 2 and 3.

---

## How the automation works

Every script in this lab follows the same pattern. You describe **what you want** in a CSV file.
The script **validates** it, **authenticates** to FMC, **creates only what is missing**, and
**writes a result report**. The firewall (FTD) receives the change only when you **deploy** it.

```mermaid
flowchart LR
  csv[/"inputs/*.csv<br/>your intent"/] --> val["validate_*.py<br/>check the input"]
  val -->|PASSED| create["create_*.py<br/>build API payloads"]
  val -->|FAILED| fix["Fix the CSV<br/>and re-run"]
  fix --> val
  create --> client["common/fmc_client.py<br/>login + REST calls"]
  client <-->|HTTPS REST API| fmc[("FMC<br/>198.18.1.10")]
  create --> rep[/"outputs/reports/*_result.csv"/]
  fmc -->|Deploy| ftd["FTD firewall"]
```

!!! tip "Key ideas you will see again and again"
    - **REST API:** FMC exposes everything you can click in the GUI as HTTPS endpoints such as
      `/api/fmc_config/v1/domain/{domainUUID}/object/networks`.
    - **Authentication token:** the script logs in once and receives a token, which it then sends with every request.
    - **Domain UUID:** almost every FMC API call is scoped to a *domain*. In this lab there is one: **Global**.
    - **Idempotency:** running the same script twice must not create duplicates. The second run reports **SKIP**.
    - **Validation before change:** bad input is rejected *before* anything touches the firewall.

---

## Lab environment

### Topology

![dCloud topology for the Secure Firewall automation lab](images/lab2/common-01.png)
*Figure 1 — The dCloud topology. You work from **ubuntu2604 (Code Server & GitLab)**. FMC and FTD sit on the
`198.18.1.0/24` network, and the protected LAN is `198.18.2.0/24`.*

```mermaid
flowchart TB
  subgraph inet["Internet / management network · 198.18.1.0/24"]
    ws["ubuntu2604<br/>Code Server & GitLab<br/>198.18.1.18"]
    cws["ubuntu2504 (CWS)<br/>devbox · 198.18.1.4"]
    win["win11-1<br/>test client · 198.18.1.8"]
    cml["cml-2.9.0<br/>198.18.1.2"]
    fmc764["fmcv764<br/>FMC 7.6 · 198.18.1.10"]
    fmc100["fmcv100<br/>FMC · 198.18.1.11"]
  end
  subgraph lan["LAN · 198.18.2.0/24 (inside)"]
    lanhost["ubuntu2604-LAN<br/>198.18.2.10"]
  end
  ftd764["ftdv764<br/>FTD"]
  ftd100["ftdv100<br/>FTD"]
  ws -- "REST API (HTTPS)" --> fmc764
  fmc764 -- manages --> ftd764
  fmc100 -- manages --> ftd100
  inet --- ftd764 --- lan
  inet --- ftd100 --- lan
```

| Host | IP address | Role |
|------|-----------|------|
| **Ubuntu 26.04 (Code Server & GitLab)** | `198.18.1.18` | :star: **Your workstation.** Run every step from here (code-server and the lab GitLab). |
| FMC 7.6 (`fmcv764`) | `198.18.1.10` | Firewall Management Center. **The FMC used by this lab.** |
| FMC (`fmcv100`) | `198.18.1.11` | Second FMC/FTD pair (not used in the guided steps) |
| Ubuntu2604-LAN | `198.18.2.10` | Inside host. Change its gateway to FTD764 or FTD100 to send traffic through a firewall. |
| Ubuntu2504 (CWS) | `198.18.1.4` | Devbox |
| Windows11-1 | `198.18.1.8` | Test client |
| Cisco CML | `198.18.1.2` | Cisco Modeling Labs |

!!! note "Networks used by the automation"
    The objects and rules in this lab use the dCloud networks: **inside `198.18.2.0/24` → outside
    `198.18.1.0/24`**. To run the same code against the CML virtual lab instead, point the FMC URL at
    `198.18.1.22` and use inside `10.1.1.0/24`.

### Credentials

<div class="creds" markdown>

| System | Address | Username | Password |
|--------|---------|----------|----------|
| Ubuntu 26.04 workstation (VM console) | `198.18.1.18` | `cisco` | `C1sco12345` |
| code-server (browser VS Code) | `https://198.18.1.18:8080` | — | `C1sco12345` |
| GitLab | `http://198.18.1.18:8929` | `root` | `C1sco12345` |
| **Secure Firewall FMC and FTD** | `https://198.18.1.10` | `admin` | `Cisco@123` |
| Cisco CML | `https://198.18.1.2` | `admin` | `C1sco12345` |
| Routers (`csr1000v-0`, `iosv-1`, `iosv-0`) | — | `admin` | `C1sco12345` |

</div>


---

## Step 1 — Connect to your workstation {: .step-heading }

You run **every** step of Lab 2 from the **Ubuntu 26.04 (Code Server & GitLab)** machine.

1. In the dCloud topology, click the **ubuntu2604 (Code Server & GitLab)** node **(1)**. Open the
   **Remote Access** panel **(2)** and click **VM Console (3)**.

    ![Open the Ubuntu 26.04 VM console from the dCloud topology](images/lab2/common-02.png)
    *Figure 2 — Select the workstation (1), open **Remote Access** (2), and click **VM Console** (3).*

2. A new browser tab opens. Sign in with username **`cisco`** and password **`C1sco12345`**.

    ![Ubuntu login screen](images/lab2/common-03.png)
    *Figure 3 — Sign in to the Ubuntu desktop as `cisco` / `C1sco12345`.*

3. From the desktop you can open a **web browser** and a **terminal**.

    ![Ubuntu desktop with browser and terminal](images/lab2/common-04.png)
    *Figure 4 — The Ubuntu desktop: use the dock to open the browser and the terminal.*

4. In the browser, open **code-server** from the bookmark bar or go to `https://198.18.1.18:8080`.
   Enter the password **`C1sco12345`**.

    ![code-server login](images/lab2/common-05.png)
    *Figure 5 — Sign in to code-server (VS Code in the browser).*

5. In a second tab, open the **FMC GUI** from the bookmark bar or go to `https://198.18.1.10`.
   Sign in as **`admin`** / **`Cisco@123`**.

    ![FMC login page](images/lab2/common-06.jpg)
    *Figure 6 — Sign in to Firewall Management Center as `admin` / `Cisco@123`.*

!!! warning "Self-signed certificates"
    code-server and FMC use self-signed certificates, so the browser shows **Not secure**. In this lab that
    is expected. Click **Advanced ▸ Proceed** once.

??? tip "FMC says your account is already logged in? Click **End Existing Session**"
    FMC allows only one GUI session per user. If you see the screen below, click **End Existing Session**.

    ![FMC End Existing Session prompt](images/lab2/common-16.png)
    *Figure 7 — Click **End Existing Session** to continue.*

---

## Step 2 — Explore the starter project {: .step-heading }

The project has already been created for you in **`/home/cisco/secure-firewall-automation-starter`**,
including the Python virtual environment and the FMC credentials. Take a few minutes to understand
how it is organised. You will work in this folder for all three parts of Lab 2.

Open a terminal in code-server (**Terminal ▸ New Terminal**, or ++ctrl+grave++) and go to the project:

```bash
cd ~/secure-firewall-automation-starter
```

![Change into the starter project folder](images/lab2/common-07.png)
*Figure 8 — `pwd` shows `/home/cisco`; `ls` lists `secure-firewall-automation-starter`; `cd` into it.*

```text title="Project layout"
secure-firewall-automation-starter/
├── ansible/            # Part 3: Ansible inventory, variables and playbooks
├── docs/               # Project notes
├── fw/                 # Python virtual environment ("fw" = firewall)
├── inputs/             # YOUR INTENT: objects.csv, services.csv, rules.csv, nat.csv
├── outputs/
│   ├── backups/
│   ├── logs/
│   └── reports/        # Every script writes its JSON/CSV results here
├── postman/            # Postman collection for manual API exploration
├── python/             # Part 1: the Python automation (see table below)
│   ├── common/         # Shared code: config, FMC client, logger, utils
│   ├── inventory/  objects/  services/  policy/  nat/  reports/
│   ├── .env            # Your FMC connection settings (never commit this file)
│   ├── .env.example    # Template for .env
│   └── requirements.txt
├── terraform/          # Part 2: Terraform configuration
└── README.md
```

??? example "Every Python file explained (click to expand)"
    | File | Use case | What it does |
    |------|----------|--------------|
    | `common/config.py` | all | Loads settings from `python/.env` (FMC host, credentials, domain UUID, policy IDs, input file paths). |
    | `common/fmc_client.py` | all | Small REST client: logs in to FMC (`/api/fmc_platform/v1/auth/generatetoken`), keeps the token, and sends `GET`/`POST` requests. It logs **"Authenticated to FMC"**. |
    | `common/logger.py` | all | Sets up consistent log lines such as `2026-12-01 04:56:11,720 INFO common.fmc_client …`. |
    | `common/utils.py` | all | Helpers: read CSV files, write JSON/CSV reports, check IP addresses and subnets. |
    | `inventory/get_inventory.py` | **UC 1** | Reads domains, devices, access policies, host/network objects and security zones, and saves each as JSON in `outputs/reports/`. |
    | `objects/validate_objects.py` | **UC 2** | Checks `inputs/objects.csv` offline: required columns, valid IP/subnet, no duplicate names. |
    | `objects/create_objects.py` | **UC 2** | Creates the host/network objects that do not exist yet and writes `objects_result.csv`. |
    | `services/validate_services.py` | **UC 3** | Checks `inputs/services.csv`: protocol (TCP/UDP) and port range. |
    | `services/create_services.py` | **UC 3** | Creates protocol-port objects and writes `services_result.csv`. |
    | `policy/validate_rules.py` | **UC 4** | Checks `inputs/rules.csv` **against FMC**: zones, objects and services must already exist. |
    | `policy/create_rules.py` | **UC 4** | Adds access rules to the policy in `ACCESS_POLICY_ID` and writes `rules_result.csv`. |
    | `policy/get_rules.py` | UC 4 | Lists the rules currently in the access policy. |
    | `nat/validate_nat.py`, `nat/create_manual_nat.py` | UC 5 *(optional)* | Manual NAT automation. Included in the starter kit but not part of the guided steps. |
    | `reports/compliance_report.py` | **UC 6** | Read-only audit: naming policy, duplicate values, rule logging and comments. Writes `compliance_report.csv`. |

### Prepare the Python environment

!!! success "Already done for you"
    The virtual environment and packages are pre-installed. The steps below show **how** it was done,
    so you can repeat it on your own machine. You only need to run `source fw/bin/activate`.

=== "1. Check the system Python"

    Make sure no other virtual environment is active, then confirm which Python is used:

    ```bash
    deactivate      # "command not found" just means no venv was active, which is fine
    hash -r         # clear the shell's cached command paths
    which python3   # /usr/bin/python3 = the system Python
    ```

    ![Checking which python3 is used](images/lab2/common-08.png)
    *Figure 9 — Before activation, `python3` is the system interpreter in `/usr/bin`.*

=== "2. Create and activate the venv"

    ```bash
    python3 -m venv fw          # create a virtual environment in ./fw (already done)
    source fw/bin/activate      # ACTIVATE IT: your prompt now starts with (fw)
    which python3               # now points to .../secure-firewall-automation-starter/fw/bin/python3
    python3 --version           # Python 3.14.x
    ```

    ![Create and activate the fw virtual environment](images/lab2/common-09.png)
    *Figure 10 — After `source fw/bin/activate`, the prompt shows **(fw)** and `python3` comes from the venv.*

=== "3. Install the packages"

    ```bash
    pip install -r python/requirements.txt
    ```

    ![pip install -r requirements.txt](images/lab2/common-10.png)
    *Figure 11 — Installing the project requirements into the venv.*

    The key libraries are installed. The output says **Requirement already satisfied** because they are already present:

    ![Requirement already satisfied for requests, python-dotenv, pandas, openpyxl](images/lab2/common-11.png)
    *Figure 12 — `requests` (HTTP calls), `python-dotenv` (reads `.env`), `pandas` and `openpyxl` (CSV/Excel reports).*

!!! danger "Always activate the venv first"
    Every time you open a **new terminal**, run:
    ```bash
    cd ~/secure-firewall-automation-starter && source fw/bin/activate
    ```
    If the prompt does not start with **(fw)**, the scripts fail with `ModuleNotFoundError`.

### Verify the project structure

```bash
find python -maxdepth 2 -type f | sort
```

![find python -maxdepth 2 -type f | sort](images/lab2/python-12.png)
*Figure 13 — All Python modules are present: `common/`, `inventory/`, `nat/`, `objects/`, `policy/`, `reports/`, `services/`.*

### Make Python find the `common` package

The scripts import shared code with `import common.fmc_client`. Python must know that `python/`
is a place to look for packages, and the `PYTHONPATH` variable tells it that. Run this **from the project root**:

```bash
export PYTHONPATH=$PWD/python
python3 -c "import common.fmc_client; print('IMPORT OK')"
```

![IMPORT OK](images/lab2/common-12.png)
*Figure 14 — `IMPORT OK` means Python can load the shared FMC client.*

!!! warning "`export` only lasts for the current terminal"
    If you open a new terminal, run `export PYTHONPATH=$PWD/python` again (from the project root).

---

## Step 3 — USE CASE 1: Inventory and visibility {: .step-heading }

**Goal:** read what is already configured on FMC and save it as JSON. This is **read-only**:
nothing on the firewall changes. It is also how you discover the **IDs** that later steps need.

Still in the project root, run:

```bash
export PYTHONPATH=$PWD/python
python3 python/inventory/get_inventory.py
```

!!! danger "Run scripts from the project root"
    Do **not** `cd` into `python/inventory` to run the script. The script uses paths such as
    `outputs/reports` and `python/.env` that are relative to the project root.

![Running get_inventory.py](images/lab2/common-13.png)
*Figure 15 — The inventory export completes successfully. The repeated yellow-ish lines are only warnings.*

**How to read the output**

| Log line | Meaning |
|----------|---------|
| `INFO common.fmc_client Authenticated to FMC` | :white_check_mark: Login worked and an API token was received. |
| `InsecureRequestWarning: Unverified HTTPS request …` | :warning: Only a warning (see below). Not an error. |
| `INFO __main__ Inventory export complete. Files written to outputs/reports` | :white_check_mark: All data was retrieved and saved. **USE CASE 1 passed.** |

So the script started correctly, imported its modules, connected to FMC, pulled the inventory data,
and wrote the output files.

??? question "What does `InsecureRequestWarning` mean?"
    The script is using **HTTPS** to talk to FMC, but **certificate verification is turned off**
    (`VERIFY_SSL=false` in `python/.env`). That is common in labs, where FMC has a self-signed certificate.

    - **Lab / testing:** OK.
    - **Production:** install a trusted certificate on FMC and set `VERIFY_SSL=true`.

??? failure "Got an authentication error instead?"
    The script is starting correctly but cannot log in. Check `python/.env`:

    - `FMC_HOST` (for example `https://198.18.1.10`)
    - `FMC_USERNAME` / `FMC_PASSWORD` (`admin` / `Cisco@123`)
    - `VERIFY_SSL=false`

### Verify USE CASE 1

#### 1 — List the output files

```bash
ls -l outputs/reports
```

![ls -l outputs/reports](images/lab2/common-14.png)
*Figure 16 — Six JSON files were written: access policies, devices, domains, host objects, network objects and security zones.*

#### 2 — Open a file and inspect it

```bash
python3 -m json.tool outputs/reports/domains.json | less
```

`python3 -m json.tool` pretty-prints JSON, and `less` lets you scroll. Press **`q`** to exit.

![domains.json](images/lab2/common-15.png)
*Figure 17 — `domains.json`: the **Global** domain and its `uuid`. **Write this UUID down**, because you need it later.*

Also look at the devices, access policies and zones:

```bash
python3 -m json.tool outputs/reports/devices.json | less
python3 -m json.tool outputs/reports/access_policies.json | less
python3 -m json.tool outputs/reports/security_zones.json | less
```

![Inspecting the JSON reports](images/lab2/common-17.png)
*Figure 18 — Inspect each report. You need the **access policy `id`** from `access_policies.json` and the zone names from `security_zones.json`.*

#### 3 — Compare with the FMC GUI (optional)

| Report file | Where to find it in FMC |
|-------------|------------------------|
| `devices.json` | **Devices ▸ Device Management** |
| `network_objects.json`, `host_objects.json` | **Objects ▸ Object Management ▸ Network** |
| `security_zones.json` | **Objects ▸ Object Management ▸ Interface** (security zones) |
| `access_policies.json` | **Policies ▸ Access Control** |

If they match, USE CASE 1 is fully verified. :tada:

### Update `python/.env` with the values you found

!!! danger "Important: the next use cases depend on this"
    Open **`python/.env`** in code-server and fill in the values you just discovered:

    ```ini title="python/.env"
    FMC_HOST=https://198.18.1.10
    FMC_USERNAME=admin
    FMC_PASSWORD=Cisco@123
    FMC_DOMAIN_UUID=<uuid from domains.json>            # e.g. e276abec-e0f2-11e3-8169-6d9ed49b625f
    VERIFY_SSL=false
    ACCESS_POLICY_ID=<id from access_policies.json>     # e.g. 00505617-ED0C-0ed3-0000-004294968928
    NAT_POLICY_ID=<your-nat-policy-id>                   # optional (UC 5)
    OBJECTS_INPUT=inputs/objects.csv
    SERVICES_INPUT=inputs/services.csv
    RULES_INPUT=inputs/rules.csv
    NAT_INPUT=inputs/nat.csv
    ```

    Save with ++ctrl+s++. Your IDs may be different from the examples.

??? info "What each `.env` setting does"
    | Variable | Used by | Purpose |
    |----------|---------|---------|
    | `FMC_HOST` | all | Base URL of FMC |
    | `FMC_USERNAME` / `FMC_PASSWORD` | all | API login (in production, use a dedicated API user) |
    | `FMC_DOMAIN_UUID` | all | Domain that every API call is scoped to. If it is empty, the scripts look it up. |
    | `VERIFY_SSL` | all | `false` = accept self-signed certificates (lab only) |
    | `ACCESS_POLICY_ID` | UC 4, UC 6 | Access control policy that rules are added to and audited from |
    | `NAT_POLICY_ID` | UC 5 | NAT policy for the optional NAT use case |
    | `*_INPUT` | UC 2–5 | Default CSV input files |

    !!! warning "Never commit `.env`"
        It contains a password. The project ships `.env.example` as a safe template instead.

---

## Step 4 — USE CASE 2: Validate and create network objects {: .step-heading }

**Goal:** turn a CSV file into FMC **host** and **network** objects, safely and repeatably.

??? example "Look at the input first: `inputs/objects.csv`"
    ```bash
    cat inputs/objects.csv
    ```
    Each row is one object: a **name**, a **type** (`Host` or `Network`), a **value** (IP or subnet)
    and a **description**. These are the objects the lab creates:

    | Name | Type | Value |
    |------|------|-------|
    | `APP1_HOST` | Host | `10.10.10.10` |
    | `APP1_NET` | Network | `10.10.20.0/24` |
    | `DB1_HOST` | Host | `10.10.30.10` |
    | `DNS1` | Host | `192.168.1.53` |

#### 4.1 — Validate the CSV (offline)

```bash
python3 python/objects/validate_objects.py inputs/objects.csv
```

![Validation PASSED for objects.csv](images/lab2/python-19.png)
*Figure 19 — `Validation PASSED`: the CSV structure, IP/subnet formats and names are all valid.*

If the result is **Validation PASSED**, continue. If it fails, the script tells you the row and the problem.

#### 4.2 — Create the objects on FMC

```bash
python3 python/objects/create_objects.py inputs/objects.csv
```

![create_objects.py output](images/lab2/python-20.png)
*Figure 20 — `Authenticated to FMC` … `Object creation complete: …/outputs/reports/objects_result.csv`.*

![Object creation complete](images/lab2/python-21.png)
*Figure 21 — The key success line.*

The script authenticated to FMC, read the CSV, checked which objects already existed, created the
missing ones, and wrote the result file.

### Verify USE CASE 2

#### 1 — Open the result file

```bash
column -s, -t < outputs/reports/objects_result.csv
```

`column -s, -t` formats the comma-separated file as aligned columns. If `column` is not available, use `cat outputs/reports/objects_result.csv`.

![objects_result.csv in code-server](images/lab2/python-22.png)
*Figure 22 — `objects_result.csv`: all four objects show **CREATED**.*

#### 2 — Confirm in the FMC GUI

Go to **Objects ▸ Object Management ▸ Network** and find the objects from `inputs/objects.csv`.
Check the **name**, **type**, **IP or subnet** and **description**.

![Objects in FMC Object Management](images/lab2/python-23.png)
*Figure 23 — The new objects in FMC Object Management.*

#### 3 — Re-run the create script (idempotency test)

```bash
python3 python/objects/create_objects.py inputs/objects.csv
```

![Re-running create_objects.py](images/lab2/python-24.png)
*Figure 24 — The second run succeeds without errors. The result file now shows **SKIP / already exists** instead of creating duplicates.*

!!! tip "Why idempotency matters"
    Automation is often re-run, for example by a pipeline or after a partial failure. A script that
    **checks before it creates** can be run any number of times and always ends in the same state.

#### 4 — Compare against the API inventory

```bash
python3 python/inventory/get_inventory.py
python3 -m json.tool outputs/reports/host_objects.json | less
python3 -m json.tool outputs/reports/network_objects.json | less
```

The new objects now appear in the API inventory as well.

??? question "Why does validation still pass after the objects were created?"
    ```bash
    python3 python/objects/validate_objects.py inputs/objects.csv
    ```
    ![Validation PASSED again](images/lab2/python-25.png)

    `validate_objects.py` checks only the **CSV file**: its structure, the IP/subnet formats, and
    duplicate names *inside the file*. It does **not** create anything, so passing again is normal.

!!! success "USE CASE 2 status"
    | Check | Result |
    |-------|--------|
    | Object CSV validation | <span class="badge ok">PASS</span> |
    | FMC login | <span class="badge ok">PASS</span> |
    | Object creation via API | <span class="badge ok">PASS</span> |
    | Result CSV generated | <span class="badge ok">PASS</span> |

---

## Step 5 — USE CASE 3: Validate and create services {: .step-heading }

**Goal:** create FMC **protocol-port** objects (services) such as `TCP/443` from `inputs/services.csv`.

#### 5.1 — Validate

```bash
python3 python/services/validate_services.py inputs/services.csv
```

![validate_services.py](images/lab2/python-26.png)
*Figure 25 — `Validation PASSED`: every row has a valid protocol and port.*

#### 5.2 — Create

```bash
python3 python/services/create_services.py inputs/services.csv
```

![create_services.py output](images/lab2/python-27.png)
*Figure 26 — The services are created on FMC.*

![Service creation complete](images/lab2/python-28.png)
*Figure 27 — The success line points to `outputs/reports/services_result.csv`.*

### Verify USE CASE 3

#### 1 — Open the result file

```bash
column -s, -t < outputs/reports/services_result.csv
```

![services_result.csv](images/lab2/python-29.png)
*Figure 28 — `DNS_UDP` → `UDP/53`, `HTTPS_TCP` → `TCP/443`, `MYSQL_TCP` → `TCP/3306`, all **CREATED**.*

#### 2 — Verify in the FMC GUI

Go to **Objects ▸ Object Management ▸ Port** and confirm the **name**, **protocol**, **port** and **description**.

![Port objects in FMC](images/lab2/python-30.png)
*Figure 29 — The new port objects in FMC.*

#### 3 — Re-run the create script

```bash
python3 python/services/create_services.py inputs/services.csv
```

The services that already exist now show **SKIP** (or similar), and no duplicates are created.

---

## Step 6 — USE CASE 4: Validate and create access rules {: .step-heading }

**Goal:** add **access control rules** to your access policy from `inputs/rules.csv`. The rules
reference the zones, objects and services you created in the previous steps.

!!! warning "Before you start"
    - `ACCESS_POLICY_ID` **must** be set in `python/.env` (from `access_policies.json`, Step 3).
    - Every **source/destination network**, **service** and **security zone** in `inputs/rules.csv`
      must already exist on FMC.

    Review the CSV first:
    ```bash
    cat inputs/rules.csv
    ```

#### 6.1 — Validate the rules (checks against FMC)

```bash
python3 python/policy/validate_rules.py inputs/rules.csv
```

Unlike the object and service validators, this one **logs in to FMC** and checks that every referenced item exists.

??? failure "You may see `Validation FAILED`. Here is how to fix it."
    ![Validation FAILED: Row 2 unknown zone server](images/lab2/python-31.png)
    *Figure 30 — `Validation FAILED — Row 2: unknown zone server`.*

    This message means **row 2** of `inputs/rules.csv` refers to a security zone (here `server`) that
    FMC does not know about. Check these two things:

    1. **The policy ID.** Open `python/.env` and make sure `ACCESS_POLICY_ID` is the `id` from
       `outputs/reports/access_policies.json`. Your ID may differ from the screenshot.

        ![.env with ACCESS_POLICY_ID set](images/lab2/python-32.png)
        *Figure 31 — `python/.env` with `ACCESS_POLICY_ID` filled in.*

    2. **The zone names.** Compare the zones used in `inputs/rules.csv` with
       `outputs/reports/security_zones.json`. This lab has the zones **`inside`** and **`outside`**.
       Change any unknown zone in the CSV to an existing one, then save.

    Re-run the validation until it passes.

![Validation PASSED for rules](images/lab2/python-33.png)
*Figure 32 — `Validation PASSED`: every zone, object and service in the CSV exists on FMC.*

#### 6.2 — Create the rules

```bash
python3 python/policy/create_rules.py inputs/rules.csv
```

![create_rules.py](images/lab2/python-34.png)
*Figure 33 — `Rule creation complete: …/rules_result.csv` followed by a reminder to **deploy**.*

![Validation still passes after creation](images/lab2/python-35.png)
*Figure 34 — Running the validator again still passes.*

### Verify USE CASE 4

#### 1 — Check the result file

```bash
column -s, -t < outputs/reports/rules_result.csv
```

Expected output:

```text
rule_name         status   detail
ALLOW_APP1_DB     CREATED  Access rule created
ALLOW_DNS         CREATED  Access rule created
```

Run `create_rules.py` again and the result changes to `SKIP   Rule already exists`. :point_right: This
confirms **idempotency**, an important sign of mature automation.

#### 2 — Verify in the FMC GUI

Go to **Policies ▸ Access Control** and open your policy (the one in `ACCESS_POLICY_ID`, here `access_policy_1`).

![Rules created in access_policy_1](images/lab2/python-36.png)
*Figure 35 — The two new rules in the **Default** section of `access_policy_1`.*

| # | Rule | Action | Source zone → network | Destination zone → network |
|---|------|--------|-----------------------|----------------------------|
| 1 | `ALLOW_APP1_DB` | Allow | `inside` → `APP1_HOST` | `inside` → `DB1_HOST` |
| 2 | `ALLOW_DNS` | Allow | `inside` → `APP1_NET` | `outside` → `DNS1` |

For each rule, open it and check that these match `inputs/rules.csv`: source and destination zone,
source and destination object, service, action (Allow/Block), **logging enabled**, and **comment present**.

---

## Step 7 — Deploy the policy to the firewall {: .step-heading }

!!! danger "Critical step: changes are not live until you deploy"
    FMC stores the configuration, but the **FTD firewall** enforces only what has been **deployed**.
    The script told you so: *"If your environment requires explicit deployment, deploy the policy from
    FMC."* This starter script intentionally does **not** deploy automatically.

1. In the FMC GUI, click **Deploy** (top right) ▸ **Deployment**.
2. **Select your FTD device**.
3. Click **Deploy** and confirm.
4. Wait until the status shows **SUCCESS**.

![Deploy from FMC](images/lab2/common-18.png)
*Figure 36 — Select the FTD device and click **Deploy**.*

![Deployment successful](images/lab2/common-19.png)
*Figure 37 — The configuration was deployed to the firewall successfully.*

!!! info "Want to automate deployment too?"
    FMC has a deployment API (`/deployment/deployabledevices` and `/deployment/deploymentrequests`).
    A production pipeline usually calls it after the rules are verified. That is a good extension exercise.

---

## Step 8 — USE CASE 6: Compliance and audit reporting {: .step-heading }

**Goal:** a **read-only** audit of the firewall configuration. The script checks for:

- :material-content-duplicate: **duplicate object values** (two objects with the same IP/subnet)
- :material-format-letter-case: **object naming consistency** (names that do not follow the naming policy)
- :material-comment-off-outline: **missing rule comments**
- :material-file-document-alert-outline: **missing rule logging**

It **does not change FMC**. It only reads data and writes a report.

#### 8.1 — Check `python/.env`

`ACCESS_POLICY_ID` is required, because the script inspects the rules in that policy.

![.env for compliance](images/lab2/python-39.png)
*Figure 38 — `FMC_HOST`, credentials, `VERIFY_SSL=false` and `ACCESS_POLICY_ID` are set.*

#### 8.2 — Run the report

```bash
cd ~/secure-firewall-automation-starter
source fw/bin/activate
export PYTHONPATH=$PWD/python
python3 python/reports/compliance_report.py
```

The script connects to FMC, downloads the objects and the rules from the access policy, applies the
compliance checks, and writes a CSV report.

![compliance_report.py output](images/lab2/python-40.png)
*Figure 39 — `Compliance report written to …/outputs/reports/compliance_report.csv`.*

#### 8.3 — Open the report

```bash
column -s, -t < outputs/reports/compliance_report.csv
```

![compliance_report.csv](images/lab2/python-41.jpg)
*Figure 40 — Each finding has a **type**, the **object or rule name**, and a **detail**.*

| Finding type | Example | What it means |
|--------------|---------|---------------|
| `NAMING` | `gatway_198.18.1.1` | The name does not match the starter naming policy. (This one is also misspelled.) |
| `DUPLICATE_VALUE` | `APP1_HOST` | Another object already has the same value. Duplicates make policies hard to read. |
| `RULE_LOGGING` | `ALLOW_APP1_DB` | The rule does not have **log at end of connection** (`logEnd`) enabled. |
| `RULE_COMMENT` | — | The rule has no comment explaining *why* it exists. |

??? question "Why are built-in objects like `any-ipv4` or `IPv4-Private-10.0.0.0-8` flagged?"
    The starter rules are deliberately simple. They flag **every** object that breaks the naming policy,
    including FMC's **system-defined** objects. **A compliance check is only as good as the rules you
    code.** In real life you would exclude system objects or tune the comparison logic. That is an
    excellent improvement to try.

### Verify USE CASE 6

1. Run the script: `python3 python/reports/compliance_report.py`
2. Open the report: `column -s, -t < outputs/reports/compliance_report.csv`
3. Compare the findings with the FMC GUI:
    - **Naming issues** → **Objects ▸ Object Management**
    - **Duplicate values** → open the matching host/network objects
    - **Missing comments** and **missing logging** → open the access rule ▸ **Logging** / **Comments** tabs
4. Decide whether each finding is **correct** or a **false positive**.

- [ ] `compliance_report.py` runs successfully
- [ ] the report file is generated
- [ ] the findings make sense
- [ ] the findings match the FMC GUI

---

## What you achieved

!!! success "Part 1 complete :rocket:"
    | Use case | What it proved | Status |
    |----------|----------------|--------|
    | **UC 1** Inventory | API login works; you can read anything from FMC | <span class="badge ok">DONE</span> |
    | **UC 2** Objects | CSV → validated → created, idempotently | <span class="badge ok">DONE</span> |
    | **UC 3** Services | Protocol-port objects from code | <span class="badge ok">DONE</span> |
    | **UC 4** Rules | Validation against live FMC, then rule creation | <span class="badge ok">DONE</span> |
    | **Deploy** | Configuration pushed to the FTD | <span class="badge ok">DONE</span> |
    | **UC 6** Compliance | Read-only audit reporting | <span class="badge ok">DONE</span> |

    Your automation can now do both **write operations** (objects, services, rules) and
    **read/report operations** (inventory, compliance, audit). That is a strong end-to-end automation foundation.

**Next:** do the same kind of work declaratively with [Part 2 — Terraform](lab2-terraform.md) :material-arrow-right:

---

## Reference

??? abstract "All Part 1 commands in one place"
    ```bash
    # --- Environment (run in every new terminal) ---
    cd ~/secure-firewall-automation-starter
    source fw/bin/activate
    export PYTHONPATH=$PWD/python

    # --- One-time setup (already done for you) ---
    python3 -m venv fw
    pip install -r python/requirements.txt
    find python -maxdepth 2 -type f | sort
    python3 -c "import common.fmc_client; print('IMPORT OK')"

    # --- UC 1: Inventory ---
    python3 python/inventory/get_inventory.py
    ls -l outputs/reports
    python3 -m json.tool outputs/reports/domains.json | less
    python3 -m json.tool outputs/reports/access_policies.json | less
    python3 -m json.tool outputs/reports/security_zones.json | less

    # --- UC 2: Objects ---
    python3 python/objects/validate_objects.py inputs/objects.csv
    python3 python/objects/create_objects.py inputs/objects.csv
    column -s, -t < outputs/reports/objects_result.csv

    # --- UC 3: Services ---
    python3 python/services/validate_services.py inputs/services.csv
    python3 python/services/create_services.py inputs/services.csv
    column -s, -t < outputs/reports/services_result.csv

    # --- UC 4: Rules ---
    cat inputs/rules.csv
    python3 python/policy/validate_rules.py inputs/rules.csv
    python3 python/policy/create_rules.py inputs/rules.csv
    column -s, -t < outputs/reports/rules_result.csv

    # --- UC 6: Compliance ---
    python3 python/reports/compliance_report.py
    column -s, -t < outputs/reports/compliance_report.csv
    ```

??? failure "Troubleshooting"
    | Symptom | Likely cause | Fix |
    |---------|--------------|-----|
    | `ModuleNotFoundError: No module named 'common'` | `PYTHONPATH` not set, or the script was run from a sub-folder | `cd ~/secure-firewall-automation-starter && export PYTHONPATH=$PWD/python` |
    | `ModuleNotFoundError: requests` / `dotenv` | Virtual environment not active | `source fw/bin/activate` (prompt shows **(fw)**) |
    | `401` / authentication failed | Wrong credentials or host in `python/.env` | `FMC_HOST=https://198.18.1.10`, `admin` / `Cisco@123` |
    | `InsecureRequestWarning` | `VERIFY_SSL=false` | Expected in the lab; ignore it |
    | `Validation FAILED — unknown zone …` | Zone in `rules.csv` does not exist on FMC | Use names from `security_zones.json` (`inside`, `outside`) |
    | Rules fail to create | `ACCESS_POLICY_ID` missing or wrong | Copy the `id` from `access_policies.json` into `python/.env` |
    | FMC GUI shows "already logged in" | One GUI session per user | Click **End Existing Session** |
    | Rules exist on FMC but traffic is unchanged | Not deployed | **Deploy** to the FTD (Step 7) |
