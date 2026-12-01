---
title: Lab 2 · Part 2 — Managing FMC Objects with Terraform
description: Use Terraform and the CiscoDevNet/fmc provider to create, update, detect drift on, scale out and destroy FMC objects as code.
---

# Lab 2 · Part 2 — Managing FMC Objects with Terraform :simple-terraform:

!!! abstract "What you will do in this part"
    In Part 1 you wrote **step-by-step scripts** (*how* to create each object). In this part you
    **describe the end result** (*what* should exist), and **Terraform** works out the steps for you.

    You will build the FMC objects for a simple web application. Then you will **update** one,
    **detect and fix drift**, **scale out** with a loop, and finally **clean everything up**.

    **Time:** about 45 minutes · **Level:** beginner. No previous Terraform experience is needed.

!!! info "Where this fits"
    | Part | Tool | Style |
    |------|------|-------|
    | [Part 1 — Python](lab2-python.md) | :material-language-python: Python + REST API | *Imperative*: you code every API call |
    | **Part 2 — this page** | :simple-terraform: Terraform | *Declarative*: you describe the desired state |
    | [Part 3 — Ansible](lab2-ansible.md) | :simple-ansible: Ansible | *Task-based*: playbooks call FMC operations |

---

## Overview

**Terraform** is an *Infrastructure as Code (IaC)* tool. Instead of clicking through the FMC GUI or
writing scripts, you describe the objects you want in configuration files (`*.tf`). Terraform then
**compares** that description with what already exists, and **creates, updates or deletes** objects
until they match.

Terraform talks to FMC through the **Cisco FMC provider (`CiscoDevNet/fmc`)**, which uses the FMC
REST API. Terraform keeps a record of every object it manages in a **state file** (`terraform.tfstate`).

```mermaid
flowchart LR
  code[/"*.tf files<br/>desired state"/] --> tf{{"Terraform"}}
  state[("terraform.tfstate<br/>what Terraform created")] <--> tf
  tf -- "CiscoDevNet/fmc provider<br/>(REST API)" --> fmc[("FMC<br/>actual state")]
  fmc -. "refresh: read current values" .-> tf
```

### What you will build

| FMC object | Type | Value | Terraform resource |
|------------|------|-------|--------------------|
| `<PREFIX>_WEB01` | Host | `10.50.10.11` | `fmc_host.web01` |
| `<PREFIX>_APP_SUBNET` | Network | `10.50.10.0/24` | `fmc_network.app_subnet` |
| `<PREFIX>_HTTP` | Port | `TCP/80` | `fmc_port.http` |
| `<PREFIX>_WEB_SERVERS` | Network group | all web server hosts | `fmc_network_group.web_servers` |

`<PREFIX>` is the value of `name_prefix` in `terraform.tfvars`, for example `TF_LAB`. That gives you
names like `TF_LAB_WEB01`.

### Learning objectives

- [x] Understand the Terraform workflow: **`init` → `plan` → `apply` → `destroy`**
- [x] Read a Terraform plan: **`+` create**, **`~` update**, **`-` delete**
- [x] Understand how Terraform **orders** object creation based on dependencies
- [x] See how Terraform **detects and corrects manual changes ("drift")**
- [x] Create many objects from one block with **`for_each`**

```mermaid
flowchart LR
  init["terraform init<br/>download provider"] --> validate["terraform validate<br/>check syntax"]
  validate --> plan["terraform plan<br/>preview changes"]
  plan --> apply["terraform apply<br/>make changes"]
  apply -->|edit .tf / drift| plan
  apply --> destroy["terraform destroy<br/>remove everything"]
```

---

## Before you start {: .step-heading }

You need the same environment as Part 1. If you have already completed Part 1, skip to **Step 1**.

??? note "Connect to the lab (click to expand)"
    1. In the dCloud topology, open **ubuntu2604 (Code Server & GitLab)** ▸ **Remote Access** ▸ **VM Console**
       and sign in as `cisco` / `C1sco12345`.

        ![Open the VM console](images/lab2/common-02.png)

    2. Open **code-server** at `https://198.18.1.18:8080` (password `C1sco12345`).
    3. Open the **FMC GUI** at `https://198.18.1.10` (`admin` / `Cisco@123`). If FMC says your account
       is already logged in, click **End Existing Session**.

    The full topology, host table and credentials are in
    [Part 1 › Lab environment](lab2-python.md#lab-environment).

??? note "Check FMC connectivity with the Python inventory (recommended)"
    This confirms that FMC is reachable before you start with Terraform:

    ```bash
    cd ~/secure-firewall-automation-starter
    source fw/bin/activate
    export PYTHONPATH=$PWD/python
    python3 python/inventory/get_inventory.py
    ```

    ![Inventory export complete](images/lab2/common-13.png)

    Look for `Authenticated to FMC` and `Inventory export complete`. Details are in
    [Part 1 › USE CASE 1](lab2-python.md#step-3-use-case-1-inventory-and-visibility).

!!! note "Do I need to deploy?"
    The objects in this part are **not referenced by any access rule**, so they do not change the
    traffic on the FTD and no deployment is required. If FMC shows pending changes from Part 1,
    deploy them as described in [Part 1 › Step 7](lab2-python.md#step-7-deploy-the-policy-to-the-firewall).

### The Terraform project files

```text title="~/secure-firewall-automation-starter/terraform/"
terraform/
├── .terraform/                # provider plugins downloaded by "terraform init"
├── .terraform.lock.hcl        # pins the exact provider version (ciscodevnet/fmc v2.8.0)
├── .gitignore                 # keeps state and tfvars out of Git
├── LAB.md                     # short task list for this lab
├── versions.tf                # required Terraform and provider versions
├── provider.tf                # how to connect to FMC
├── variables.tf               # input variable declarations
├── main.tf                    # THE OBJECTS YOU WANT (resources)
├── outputs.tf                 # values printed after apply (object IDs)
├── terraform.tfvars.example   # template for your values
├── terraform.tfvars           # your values (created in Step 1, never commit)
└── terraform.tfstate          # created by apply: what Terraform manages
```

??? example "What each file does (click to expand)"
    | File | Purpose |
    |------|---------|
    | `versions.tf` | Declares `required_providers { fmc = { source = "CiscoDevNet/fmc" } }` so that `terraform init` knows what to download. |
    | `provider.tf` | Configures the `fmc` provider with `url`, `username`, `password` and `insecure = true` (self-signed certificate). The values come from variables. |
    | `variables.tf` | Declares the inputs: `fmc_url`, `fmc_username`, `fmc_password` (marked sensitive), `name_prefix`, and the `web_servers` map (empty by default). |
    | `main.tf` | The resources: the host, network, port and network group, plus a `for_each` block that creates extra web servers. |
    | `outputs.tf` | Prints `web01_id`, `app_subnet_id`, `http_port_id`, `web_servers_group` and `extra_web_servers` after each apply. |
    | `terraform.tfvars` | **Your** values for the variables. Terraform loads this file automatically. |
    | `terraform.tfstate` | Terraform's memory: the mapping between each resource and its FMC object ID. **Do not edit it by hand.** |
    | `.terraform.lock.hcl` | Locks the provider version so that every run uses the same one. |

---

## Step 1 — Prepare your variables {: .step-heading }

Go to the Terraform folder and create your own variables file from the template:

```bash
cd ~/secure-firewall-automation-starter/terraform
cp terraform.tfvars.example terraform.tfvars
```

![cp terraform.tfvars.example terraform.tfvars](images/lab2/terraform-20.png)
*Figure 1 — Copy the example file to `terraform.tfvars`.*

Open **`terraform/terraform.tfvars`** in code-server and set your FMC URL, username, password and a
unique `name_prefix`:

```hcl title="terraform/terraform.tfvars"
# Copy to terraform.tfvars and fill in your values:
#   cp terraform.tfvars.example terraform.tfvars
# terraform.tfvars contains your password - never commit it.

fmc_url      = "https://198.18.1.10"
fmc_username = "admin"
fmc_password = "Cisco@123"      # replace "changeme" with the real password

# Use your initials so your objects don't clash with other students, e.g. "TF_JD"
name_prefix = "TF_LAB"

# Task 5: uncomment to add more web servers
# web_servers = {
#   WEB02 = "10.50.10.12"
#   WEB03 = "10.50.10.13"
# }
```

![terraform.tfvars in code-server](images/lab2/terraform-21.png)
*Figure 2 — `terraform.tfvars` with the FMC URL, credentials and `name_prefix` set.*

!!! danger "Replace `changeme` with the real FMC password"
    If you leave the placeholder, `terraform plan` fails with
    **`authentication failed, status code: 401`**.

!!! tip "Red squiggles in the editor?"
    code-server's Terraform extension may underline `name_prefix` with *"Unexpected attribute"* or
    *"No declaration found for var.name_prefix"*. These are **editor hints only**. If
    `terraform validate` reports success (Step 2), the configuration is correct.

??? question "Why use a `name_prefix`?"
    FMC object names must be unique. When many students share an FMC, a personal prefix (for example
    `TF_JD`) keeps everyone's objects separate. It also shows a key IaC idea: the **same code** can
    produce **different, isolated** environments when you change one variable.

---

## Step 2 — Initialize and validate {: .step-heading }

```bash
terraform init
```

`init` prepares the working folder and downloads the **FMC provider** plugin into `.terraform/`.

![terraform init](images/lab2/terraform-22.png)
*Figure 3 — `Terraform has been successfully initialized!` It uses `ciscodevnet/fmc v2.8.0` from the lock file.*

```bash
terraform validate
```

`validate` checks your configuration for syntax errors and wrong attribute names **without** contacting FMC.

![terraform validate](images/lab2/terraform-23.png)
*Figure 4 — `Success! The configuration is valid.`*

---

## Step 3 — Preview the changes {: .step-heading }

```bash
terraform plan
```

`plan` logs in to FMC, compares your code with what exists, and shows **what would change**. It does
**not** change anything.

![terraform plan](images/lab2/terraform-24.png)
*Figure 5 — Each resource is marked **`+` will be created**. Values such as `id` are `(known after apply)` because FMC assigns them.*

![Plan: 4 to add](images/lab2/terraform-25.png)
*Figure 6 — The summary: **`Plan: 4 to add, 0 to change, 0 to destroy.`***

!!! info "How to read a plan"
    | Symbol | Meaning |
    |--------|---------|
    | `+` | create a new object |
    | `~` | update an existing object **in place** |
    | `-` | delete an object |
    | `-/+` | delete and re-create (replacement) |

    Nothing has been created on FMC yet.

---

## Step 4 — Create the objects {: .step-heading }

```bash
terraform apply
```

Terraform shows the plan again and asks for confirmation. Type **`yes`** and press ++enter++.

![terraform apply plan](images/lab2/terraform-26.png)
*Figure 7 — `apply` shows the same plan first.*

![Confirm with yes](images/lab2/terraform-27.png)
*Figure 8 — Only `yes` is accepted to approve.*

![Apply complete: 4 added](images/lab2/terraform-28.png)
*Figure 9 — `Apply complete! Resources: 4 added, 0 changed, 0 destroyed.` The outputs show the new FMC object IDs.*

!!! tip "Dependencies: why the group is created last"
    Look at the order in Figure 9: `web01`, `http` and `app_subnet` are created **in parallel**.
    `fmc_network_group.web_servers` starts only **after** `fmc_host.web01` is complete. The group
    references the host's ID (`fmc_host.web01.id`), so Terraform builds a **dependency graph** and
    creates things in the right order automatically.

In FMC, go to **Objects ▸ Object Management ▸ Network** and check that your objects exist.

![TF_LAB objects in FMC](images/lab2/terraform-29.png)
*Figure 10 — `TF_LAB_APP_SUBNET`, `TF_LAB_WEB01` and `TF_LAB_WEB_SERVERS` in FMC. `TF_LAB_HTTP` is under **Objects ▸ Port**.*

!!! note "Can't see them?"
    The object list is paged. Check the **last page** (bottom right, *Page 2 of 2*), or type your
    prefix in the **Filter** box.

??? example "Inside `main.tf`: how the objects are described"
    ```hcl title="terraform/main.tf (excerpt)"
    # Terraform lab: build the objects needed for a simple "web app" on FMC.
    # See LAB.md for the step-by-step tasks.

    # --- Task 1: individual objects ------------------------------------------

    resource "fmc_host" "web01" {
      name        = "${var.name_prefix}_WEB01"
      ip          = "10.50.10.11"
      description = "Web server 01 - managed by Terraform"
    }

    resource "fmc_network" "app_subnet" {
      name        = "${var.name_prefix}_APP_SUBNET"
      prefix      = "10.50.10.0/24"
      description = "Application subnet - managed by Terraform"
    }

    resource "fmc_port" "http" {
      name        = "${var.name_prefix}_HTTP"
      protocol    = "TCP"
      port        = "80"
      description = "HTTP - managed by Terraform"
    }

    # --- Task 5: many objects from one block (for_each) ----------------------

    resource "fmc_host" "web_servers" {
      for_each = var.web_servers

      name = "${var.name_prefix}_${each.key}"
      ip   = each.value
      # ...
    }

    # The network group fmc_network_group.web_servers lists the IDs of
    # fmc_host.web01 and every fmc_host.web_servers[...] in its "objects".
    ```

    | Piece | Meaning |
    |-------|---------|
    | `resource "fmc_host" "web01"` | Resource **type** (`fmc_host`, from the provider) and a **local name** (`web01`) used inside Terraform |
    | `"${var.name_prefix}_WEB01"` | String interpolation: inserts the value of the variable `name_prefix` |
    | `for_each = var.web_servers` | Creates **one host per map entry**. `each.key` is the name (`WEB02`) and `each.value` is the IP. |

    Open the full file in code-server to read the network group definition.

---

## Step 5 — Update an object {: .step-heading }

In **`main.tf`**, change the HTTP port from `"80"` to `"8080"` and save:

```hcl hl_lines="4"
resource "fmc_port" "http" {
  name        = "${var.name_prefix}_HTTP"
  protocol    = "TCP"
  port        = "8080"
  description = "HTTP - managed by Terraform"
}
```

![Change port to 8080 in main.tf](images/lab2/terraform-30.png)
*Figure 11 — Edit line 21 of `main.tf`: `port = "8080"`.*

```bash
terraform apply
```

![Plan 1 to change](images/lab2/terraform-31.png)
*Figure 12 — `~ port = "80" -> "8080"` · `Plan: 0 to add, 1 to change, 0 to destroy.` After `yes`, the result is `1 changed`.*

The plan shows **1 to change (`~`)**. FMC updates the existing object **in place**: its ID stays
the same and nothing is re-created.

!!! warning "Put it back"
    Change the port back to **`"80"`** and run `terraform apply` again before you continue.

---

## Step 6 — Detect drift {: .step-heading }

**Drift** happens when someone changes an object outside of Terraform, for example in the GUI.

1. In the **FMC GUI**, open `<PREFIX>_WEB01` (for example `TF_LAB_WEB01`), change its
   **description**, and click **Save**.

    ![Edit the description in the FMC GUI](images/lab2/terraform-32.png)
    *Figure 13 — A manual change in the GUI: the description is edited.*

2. Back in the terminal, run:

    ```bash
    terraform plan
    ```

    ![Drift detected](images/lab2/terraform-33.png)
    *Figure 14 — Terraform reads the real value from FMC and plans to set the description back: `~ description = "… - Step 6 Detect drift" -> "Web server 01 - managed by Terraform"`.*

3. Run `terraform apply` and type `yes` to restore the value that is in the code.

!!! tip "Why this matters"
    With IaC, **the code is the source of truth**. Every `plan` doubles as an **audit**: it shows exactly
    what has been changed by hand. Many teams run `terraform plan` on a schedule to catch drift early.

---

## Step 7 — Add more servers with `for_each` {: .step-heading }

In **`terraform.tfvars`**, **uncomment** the `web_servers` block (remove the `#` characters) and save:

```hcl title="terraform/terraform.tfvars"
web_servers = {
  WEB02 = "10.50.10.12"
  WEB03 = "10.50.10.13"
}
```

![Uncomment web_servers](images/lab2/terraform-34.png)
*Figure 15 — Uncomment the `web_servers` map.*

```bash
terraform apply
```

![Plan for new servers](images/lab2/terraform-35.png)
*Figure 16 — Two new `fmc_host.web_servers["WEB02"]` and `["WEB03"]` resources are planned, and the group is updated to include them.*

![Apply complete: 2 added](images/lab2/terraform-36.png)
*Figure 17 — `Apply complete!` The output `extra_web_servers` now lists `TF_LAB_WEB02 = 10.50.10.12` and `TF_LAB_WEB03 = 10.50.10.13`.*

Terraform creates **2 new hosts** and adds them to the network group: **2 to add, 1 to change**.

!!! note "Seeing `2 to change` instead of `1`?"
    If you did not run `terraform apply` at the end of Step 6, the drifted description on `WEB01` is
    fixed in the same run. That is why the screenshot shows **2 added, 2 changed**.

!!! example "Try it"
    Add `WEB04 = "10.50.10.14"` to the map and apply again. One line of data gives you one more object
    and an updated group, with no new code.

---

## Step 8 — Clean up {: .step-heading }

```bash
terraform destroy
```

![terraform destroy plan](images/lab2/terraform-37.png)
*Figure 18 — `destroy` plans to delete every resource in the state (`-`).*

![Confirm destroy](images/lab2/terraform-38.png)
*Figure 19 — Type `yes` to confirm. There is no undo.*

![Destroy complete: 6 destroyed](images/lab2/terraform-39.png)
*Figure 20 — `Destroy complete! Resources: 6 destroyed.` The group is deleted **first**, before the hosts it contains.*

Every object created in this lab (4 original + 2 extra servers) is removed from FMC. Terraform deletes
**only** what is in its state file. Objects from Part 1 are untouched.

---

## Summary

!!! success "Part 2 complete :tada:"
    You used Terraform to **create, update, check and delete** FMC objects from code. Because the
    configuration is code, you can **review** it, **store it in version control**, and **run it again**
    to get the same result every time.

    | You learned | Command / concept |
    |-------------|-------------------|
    | Prepare a working folder | `terraform init` |
    | Catch mistakes early | `terraform validate` |
    | Preview before changing | `terraform plan` (`+`, `~`, `-`) |
    | Make reality match the code | `terraform apply` |
    | Automatic ordering | dependency graph (group after its hosts) |
    | Detect manual changes | drift shown by `plan` |
    | Scale with data, not code | `for_each` over a map |
    | Clean, complete removal | `terraform destroy` |

**Next:** automate FMC with playbooks in [Part 3 — Ansible](lab2-ansible.md) :material-arrow-right:

---

## Reference

??? abstract "All Part 2 commands in one place"
    ```bash
    cd ~/secure-firewall-automation-starter/terraform
    cp terraform.tfvars.example terraform.tfvars   # then edit the password and name_prefix
    terraform init
    terraform validate
    terraform plan
    terraform apply          # type: yes
    # edit main.tf (port 8080) -> terraform apply -> change back -> terraform apply
    # edit the description in the FMC GUI -> terraform plan -> terraform apply
    # uncomment web_servers in terraform.tfvars -> terraform apply
    terraform destroy        # type: yes
    ```

??? info "Useful extra commands"
    | Command | What it does |
    |---------|--------------|
    | `terraform state list` | Lists every resource Terraform manages |
    | `terraform state show fmc_host.web01` | Shows the stored attributes of one resource |
    | `terraform output` | Prints the outputs again (object IDs) |
    | `terraform fmt` | Formats `.tf` files consistently |
    | `terraform plan -out=tfplan` then `terraform apply tfplan` | Applies **exactly** the plan you reviewed |

??? failure "Troubleshooting"
    | Symptom | Likely cause | Fix |
    |---------|--------------|-----|
    | `authentication failed, status code: 401` | `fmc_password` still `changeme`, or wrong URL | Edit `terraform.tfvars`: `https://198.18.1.10`, `admin` / `Cisco@123` |
    | `Failed to query available provider packages` | No internet access to the Terraform registry | The provider is pre-installed. Run `terraform init` in the `terraform/` folder so it reuses `.terraform/` |
    | `Duplicate name` / object already exists | Another object already uses that name | Change `name_prefix` to something unique |
    | `Error: No configuration files` | Wrong folder | `cd ~/secure-firewall-automation-starter/terraform` |
    | Objects not visible in FMC | Paged list | Go to the last page or use **Filter** |
    | Plan shows unexpected changes | Drift (someone edited in the GUI) | Review, then `terraform apply` to restore the code values |
