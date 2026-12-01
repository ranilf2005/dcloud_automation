---
title: Lab 2 · Part 3 — Ansible Automation with FMC
description: Automate Cisco Secure Firewall Management Center with Ansible playbooks and the cisco.fmcansible collection — read domains, network objects and zones, then create a network object.
---

# Lab 2 · Part 3 — Ansible Automation with FMC :simple-ansible:

!!! abstract "What you will do in this part (USE CASE 7)"
    You will do the same kind of work you did with Python in Part 1, but this time with **Ansible
    playbooks**. You will start with safe **read-only** playbooks and finish by **creating** one network
    object.

    **Time:** about 40 minutes · **Level:** beginner. No previous Ansible experience is needed.

!!! info "Where this fits"
    | Part | Tool | Style |
    |------|------|-------|
    | [Part 1 — Python](lab2-python.md) | :material-language-python: Python + REST API | *Imperative*: you code every API call |
    | [Part 2 — Terraform](lab2-terraform.md) | :simple-terraform: Terraform | *Declarative*: you describe the desired state |
    | **Part 3 — this page** | :simple-ansible: Ansible | *Task-based*: YAML playbooks call FMC operations |

---

## How it works

```mermaid
flowchart LR
  pb[/"Ansible playbook<br/>(YAML)"/] --> mod["cisco.fmcansible<br/>fmc_configuration module"]
  vars[/"group_vars/all.yml<br/>host, credentials, domain_uuid"/] --> mod
  mod <-->|"FMC REST API<br/>(HTTPS)"| fmc[("FMC<br/>198.18.1.10")]
  mod --> out["Read or create objects<br/>show result on screen"]
  out --> verify["Verify in the FMC GUI<br/>and Python inventory"]
```

Ansible runs **on your workstation** (`localhost`). It does not log in to the firewall over SSH.
Instead, the **`cisco.fmcansible`** collection sends REST API calls to FMC. Each task names an
**FMC API operation** (for example `getAllDomain` or `createMultipleNetworkObject`), and the module
makes the HTTPS request for you.

!!! tip "The safest order for beginners"
    1. :material-check: Read-only Ansible test (`ping`)
    2. :material-check: Get domains
    3. :material-check: Get network objects
    4. :material-check: Get security zones
    5. :material-pencil: Create **one** test object

    Read first and write last. If a read works, you know that the connection, credentials and domain
    are correct before you change anything.

!!! success "What USE CASE 7 proves"
    - Your Ansible environment is installed correctly.
    - The Cisco FMC Ansible collection works.
    - Your credentials and FMC connectivity work from Ansible.
    - You can automate FMC with **both Python and Ansible**.

---

## Before you start {: .step-heading }

You need the environment from Part 1 and the **domain UUID** from the inventory.

??? note "Connect to the lab (click to expand)"
    1. In the dCloud topology, open **ubuntu2604 (Code Server & GitLab)** ▸ **Remote Access** ▸ **VM Console**
       and sign in as `cisco` / `C1sco12345`.

        ![Open the VM console](images/lab2/common-02.png)

    2. Open **code-server** at `https://198.18.1.18:8080` (password `C1sco12345`).
    3. Open the **FMC GUI** at `https://198.18.1.10` (`admin` / `Cisco@123`). If FMC says your account
       is already logged in, click **End Existing Session**.

    The full topology, host table and credentials are in
    [Part 1 › Lab environment](lab2-python.md#lab-environment).

??? note "Get the domain UUID from the Python inventory (if you skipped Part 1)"
    ```bash
    cd ~/secure-firewall-automation-starter
    source fw/bin/activate
    export PYTHONPATH=$PWD/python
    python3 python/inventory/get_inventory.py
    python3 -m json.tool outputs/reports/domains.json | less     # press q to exit
    ```

    ![domains.json](images/lab2/common-15.png)

    Copy the `uuid` of the **Global** domain. Details are in
    [Part 1 › USE CASE 1](lab2-python.md#step-3-use-case-1-inventory-and-visibility).

---

## Step 1 — Go to the project and activate the venv {: .step-heading }

Run **everything** in this part from the project root:

```bash
cd ~/secure-firewall-automation-starter
source fw/bin/activate
```

Your prompt must start with **(fw)**. Ansible is installed inside this virtual environment.

---

## Step 2 — Check that Ansible is installed {: .step-heading }

!!! success "Already done for you"
    Ansible and the collection are pre-installed. These checks show how to confirm that, or how to
    install them on your own machine.

```bash
ansible --version
```

![ansible --version](images/lab2/ansible-20.png)
*Figure 1 — Version details: `ansible [core …]`, the config file, the Python version and the collection paths.*

??? failure "`ansible: command not found`?"
    ![ansible not installed](images/lab2/ansible-21.png)

    Install Ansible inside your venv, then check again:

    ```bash
    pip install ansible
    ansible --version
    ```

---

## Step 3 — Install the Cisco FMC Ansible collection {: .step-heading }

```bash
ansible-galaxy collection install cisco.fmcansible
```

![ansible-galaxy collection install cisco.fmcansible](images/lab2/ansible-22.png)
*Figure 2 — The collection is installed. If it is already installed, the command says so, which is fine.*

!!! info "What is a collection?"
    A **collection** is a package of Ansible modules, plugins and docs from a vendor. `cisco.fmcansible`
    provides the module **`cisco.fmcansible.fmc_configuration`**, which can call **any** FMC REST API
    operation by its name.

---

## Step 4 — Check the Ansible file structure {: .step-heading }

![Ansible folder in code-server](images/lab2/ansible-23.png)
*Figure 3 — The `ansible/` folder in code-server.*

```bash
find ansible -maxdepth 3 -type f | sort
```

![find ansible -maxdepth 3 -type f | sort](images/lab2/ansible-24.png)
*Figure 4 — The inventory, the variables and four playbooks.*

```text title="~/secure-firewall-automation-starter/ansible/"
ansible/
├── inventory.yml                     # WHERE Ansible runs (localhost)
├── group_vars/
│   └── all.yml                       # FMC host, credentials, domain_uuid (applies to all hosts)
├── vars/
│   └── fmc_connection.yml            # connection settings loaded by the playbooks
├── templates/                        # Jinja2 templates (for extensions)
└── playbooks/
    ├── get_domain.yml                # 7A: read domains          (read-only)
    ├── get_network_objects.yml       # 7B: read network objects  (read-only)
    ├── get_security_zones.yml        # 7C: read security zones   (read-only)
    └── create_network_objects.yml    # 7D: create network object (WRITE)
```

---

## Step 5 — Verify the inventory file {: .step-heading }

```bash
cat ansible/inventory.yml
```

![cat ansible/inventory.yml](images/lab2/ansible-25.png)
*Figure 5 — The inventory has a single host, `localhost`.*

```yaml title="ansible/inventory.yml"
all:
  hosts:
    localhost:
      ansible_connection: local   # run tasks on this Ubuntu machine, no SSH
```

This means **Ansible runs locally on your Ubuntu machine**. The FMC module makes HTTPS calls from
here to FMC, so FMC does not need to be in the inventory.

---

## Step 6 — Verify the variables file {: .step-heading }

```bash
cat ansible/group_vars/all.yml
```

![all.yml with placeholder values](images/lab2/ansible-26.png)
*Figure 6 — The template values (`fmc.example.local`, `apiuser`, `changeme`) must be replaced.*

Open **`ansible/group_vars/all.yml`** in code-server and set the real values:

```yaml title="ansible/group_vars/all.yml"
fmc_hostname: "https://198.18.1.10"
fmc_username: "admin"
fmc_password: "Cisco@123"
fmc_verify_ssl: false
```

![all.yml with lab values](images/lab2/ansible-27.png)
*Figure 7 — `all.yml` with the lab FMC address and credentials.*

!!! danger "Important: check every value"
    | Variable | Must be |
    |----------|---------|
    | `fmc_hostname` | `https://198.18.1.10` |
    | `fmc_username` | `admin` |
    | `fmc_password` | `Cisco@123` |
    | `fmc_verify_ssl` | `false` (self-signed certificate in the lab) |
    | `domain_uuid` | your **real** domain UUID from USE CASE 1. You add this in Step 8. |

!!! warning "Secrets in production"
    A plain-text password is fine in a lab only. In production, encrypt it with **`ansible-vault`**
    or inject it from your CI/CD secret store.

??? info "What is `group_vars/all.yml`?"
    Ansible automatically loads variables from `group_vars/<group>.yml` for every host in that group.
    `all` is the built-in group that contains **every** host, so these variables are available to every
    playbook without being repeated.

---

## Step 7 — First test: Ansible ping {: .step-heading }

```bash
ansible all -i ansible/inventory.yml -m ping
```

| Part | Meaning |
|------|---------|
| `ansible all` | Run an ad-hoc command against **all** hosts |
| `-i ansible/inventory.yml` | Use this inventory |
| `-m ping` | Run the `ping` module, a test of Ansible itself (not an ICMP ping) |

![ansible ping SUCCESS](images/lab2/ansible-28.png)
*Figure 8 — `localhost | SUCCESS => { "changed": false, "ping": "pong" }`*

??? warning "Saw a pink `[WARNING]` about the Python interpreter? Click to read why."
    ![Interpreter discovery warning](images/lab2/ansible-29.png)

    This warning is **harmless**. You can ignore it and continue.

    **Why it appears:** the inventory does not say which Python Ansible should use on `localhost`. Ansible
    searched, found the `fw` venv's Python, and warned that its guess could change if another Python
    were installed later.

    **To silence it**, tell Ansible to use the same Python that runs Ansible:

    ```yaml title="ansible/inventory.yml" hl_lines="5"
    all:
      hosts:
        localhost:
          ansible_connection: local
          ansible_python_interpreter: "{{ ansible_playbook_python }}"
    ```

    Re-run the ping. It returns `SUCCESS` with no warning.

!!! note
    This step tests **Ansible only**. It does not contact FMC yet.

---

## Step 8 — USE CASE 7A: Get domains {: .step-heading }

```bash
ansible-playbook -i ansible/inventory.yml ansible/playbooks/get_domain.yml
```

![get_domain.yml output](images/lab2/ansible-30.png)
*Figure 9 — `PLAY [Get FMC domains]` → `TASK [Get domains]` → `TASK [Show result]` prints the **Global** domain and its `uuid`. The recap shows `ok=2 failed=0`.*

The playbook connects to FMC, retrieves the domain information, and prints it to the screen.

**Now add the domain UUID to `all.yml`.** Copy the `uuid` from the output and add a `domain_uuid` line:

```yaml title="ansible/group_vars/all.yml" hl_lines="5"
fmc_hostname: "https://198.18.1.10"
fmc_username: "admin"
fmc_password: "Cisco@123"
fmc_verify_ssl: false
domain_uuid: "e276abec-e0f2-11e3-8169-6d9ed49b625f"   # use YOUR value
```

![Add domain_uuid to all.yml](images/lab2/ansible-31.png)
*Figure 10 — `domain_uuid` added to `group_vars/all.yml`.*

!!! question "What to verify"
    Compare the result with `outputs/reports/domains.json` (from Part 1) or with the FMC **API Explorer**
    (`https://198.18.1.10/api/api-explorer`). The UUIDs must match.

??? info "About the pink `DEPRECATION WARNING`"
    `The 'ansible.module_utils.six' module is deprecated…` comes from the collection's code, not from
    your playbook. It is **harmless**: the task still shows `ok`. To hide it, add
    `deprecation_warnings = False` under `[defaults]` in an `ansible.cfg` file.

---

## Step 9 — USE CASE 7B: Get network objects {: .step-heading }

```bash
ansible-playbook -i ansible/inventory.yml ansible/playbooks/get_network_objects.yml
```

![get_network_objects.yml output](images/lab2/ansible-32.png)
*Figure 11 — Each network object is listed with its `id`, `name` (for example `any-ipv4`, `APP1_NET`), `type` and API `links`.*

The playbook connects to FMC, uses `domain_uuid` to scope the request, and retrieves **all network
objects**.

!!! question "What to verify"
    Compare the output with **Objects ▸ Object Management ▸ Network** in the FMC GUI, and with the Python
    export in `outputs/reports/network_objects.json`. You should find `APP1_NET`, which you created in Part 1.

---

## Step 10 — USE CASE 7C: Get security zones {: .step-heading }

```bash
ansible-playbook -i ansible/inventory.yml ansible/playbooks/get_security_zones.yml
```

![get_security_zones.yml output](images/lab2/ansible-33.png)
*Figure 12 — The security zones configured on FMC, such as `inside` and `outside`.*

!!! question "What to verify"
    The returned zones must match your FMC zones and `outputs/reports/security_zones.json`.

---

## Step 11 — USE CASE 7D: Create one test network object {: .step-heading }

This is your **first Ansible write test**. Look at the playbook before you run it:

```bash
cat ansible/playbooks/create_network_objects.yml
```

![Original create_network_objects.yml](images/lab2/ansible-34.png)
*Figure 13 — The original playbook creates a sample object `APP2_NET` (`10.20.20.0/24`).*

**Recommended:** change the payload to a **brand-new test object name** so that it cannot clash with
anything that exists. Edit the file in code-server:

![Edited create_network_objects.yml](images/lab2/ansible-35.png)
*Figure 14 — The payload is changed to `ANSIBLE_TEST_NET_02` / `10.99.98.0/24`.*

```yaml title="ansible/playbooks/create_network_objects.yml" hl_lines="9-12"
---
- name: Create multiple network objects
  hosts: localhost
  gather_facts: false
  vars_files:
    - ../vars/fmc_connection.yml
  vars:
    objects_payload:
      - name: ANSIBLE_TEST_NET_02
        value: 10.99.98.0/24
        type: Network
        description: Test object created by Ansible

  tasks:
    - name: Create objects
      cisco.fmcansible.fmc_configuration:
        operation: createMultipleNetworkObject
        path_params:
          domainUUID: "{{ domain_uuid }}"
        query_params:
          bulk: true
        data: "{{ objects_payload }}"
        register_as: result

    - name: Show result
      debug:
        var: ansible_facts["result"]
```

??? example "The playbook, line by line (click to expand)"
    | Line(s) | Meaning |
    |---------|---------|
    | `- name: Create multiple network objects` | The **play** name, shown as `PLAY [...]` in the output |
    | `hosts: localhost` | Run on the local machine (from the inventory) |
    | `gather_facts: false` | Skip collecting facts about localhost, which is faster and not needed |
    | `vars_files: ../vars/fmc_connection.yml` | Load the FMC connection settings |
    | `vars: objects_payload:` | A **list** of objects to create. Add more `- name: …` entries to create several at once. |
    | `cisco.fmcansible.fmc_configuration` | The generic FMC module from the collection |
    | `operation: createMultipleNetworkObject` | The FMC REST API operation to call (POST `/object/networks`) |
    | `path_params: domainUUID` | Fills `{domainUUID}` in the API URL from your `domain_uuid` variable |
    | `query_params: bulk: true` | Bulk mode: send a **list** of objects in one API call |
    | `data: "{{ objects_payload }}"` | The JSON body: your list of objects |
    | `register_as: result` | Save the API response as the fact `ansible_facts["result"]` |
    | `debug: var: …` | Print that response to the screen |

Save the file, then run:

```bash
ansible-playbook -i ansible/inventory.yml ansible/playbooks/create_network_objects.yml
```

![create_network_objects.yml output](images/lab2/ansible-36.png)
*Figure 15 — `TASK [Create objects]` shows **`changed: [localhost]`** (yellow). FMC returns the new object with its `id`, `name: ANSIBLE_TEST_NET_02` and `value: 10.99.98.0/24`. The recap shows `changed=1 failed=0`.*

!!! info "`ok` vs `changed`"
    - **`ok`** (green): the task ran and **nothing changed** (all the read-only playbooks).
    - **`changed`** (yellow): the task **modified** something. Here, a new object was created.

---

## Step 12 — Verify the Ansible object creation {: .step-heading }

=== "A. Ansible output"

    The `Create objects` task shows **`changed`**, and the recap shows **`changed=1 failed=0`** (Figure 15).

=== "B. FMC GUI"

    Go to **Objects ▸ Object Management ▸ Network** and look for **`ANSIBLE_TEST_NET_02`**.

    ![ANSIBLE_TEST_NET_02 in FMC](images/lab2/ansible-37.png)
    *Figure 16 — The object created by Ansible, visible in FMC.*

=== "C. Python inventory"

    ```bash
    export PYTHONPATH=$PWD/python
    python3 python/inventory/get_inventory.py
    python3 -m json.tool outputs/reports/network_objects.json | less
    ```

    Confirm that `ANSIBLE_TEST_NET_02` appears. One object, seen by **two different automation tools**.

!!! warning "Running the create playbook twice"
    Unlike the Python scripts in Part 1, this simple playbook does **not** check whether the object exists
    first. A second run with the same name fails with a *duplicate object* error. Change the name (for
    example `ANSIBLE_TEST_NET_03`) to run it again.

---

## Safe test sequence (all of USE CASE 7)

```bash
ansible --version
ansible-galaxy collection install cisco.fmcansible
ansible all -i ansible/inventory.yml -m ping
ansible-playbook -i ansible/inventory.yml ansible/playbooks/get_domain.yml
ansible-playbook -i ansible/inventory.yml ansible/playbooks/get_network_objects.yml
ansible-playbook -i ansible/inventory.yml ansible/playbooks/get_security_zones.yml
ansible-playbook -i ansible/inventory.yml ansible/playbooks/create_network_objects.yml
```

## What success looks like

USE CASE 7 is successful if:

- Ansible runs without module errors
- the FMC read-only playbooks work
- one Ansible object creation works
- the object appears in FMC
- the same object is visible through the Python inventory export

### Verification checklist

- [ ] `ansible` installed
- [ ] `cisco.fmcansible` installed
- [ ] `inventory.yml` correct
- [ ] `group_vars/all.yml` correct (including `domain_uuid`)
- [ ] ping to localhost works
- [ ] `get_domain.yml` works
- [ ] `get_network_objects.yml` works
- [ ] `get_security_zones.yml` works
- [ ] `create_network_objects.yml` works
- [ ] object visible in FMC

---

## Troubleshooting

??? failure "Common errors in USE CASE 7"
    | Error | Fix |
    |-------|-----|
    | **Collection not found** (`couldn't resolve module/action 'cisco.fmcansible.fmc_configuration'`) | `ansible-galaxy collection install cisco.fmcansible` |
    | **Authentication failure** | Check `fmc_username`, `fmc_password`, `fmc_hostname` and `fmc_verify_ssl` in `group_vars/all.yml` |
    | **Domain UUID missing** (`'domain_uuid' is undefined`) | Add `domain_uuid` to `ansible/group_vars/all.yml` (Step 8) |
    | **Duplicate object already exists** | Change the test object name to something unique |
    | **SSL certificate validation failure** | Set `fmc_verify_ssl: false` for lab testing |
    | `ansible: command not found` | `source fw/bin/activate`, or `pip install ansible` |

??? question "The read-only playbooks work, but `create_network_objects.yml` fails?"
    1. Copy the **full** Ansible error. The FMC API message is usually near the end.
    2. Check the **payload** in the playbook: the YAML indentation, and that `type` is `Network`.
    3. Make sure the object **name is unique**.
    4. Make sure the **subnet format** is correct, for example `10.99.98.0/24`.

---

## Lab 2 complete

!!! success "Congratulations! You automated Cisco Secure Firewall three ways :trophy:"
    | Part | Tool | You built |
    |------|------|-----------|
    | [Part 1](lab2-python.md) | Python + REST API | Inventory, objects, services, rules, deployment, compliance report |
    | [Part 2](lab2-terraform.md) | Terraform | Declarative objects with plan, drift detection, `for_each` and destroy |
    | **Part 3** | Ansible | Read-only playbooks and an object created through the FMC collection |

    **Which tool should you choose?**

    - **Python:** full control and custom logic such as validation and reporting.
    - **Terraform:** long-lived configuration that must always match the code (state and drift).
    - **Ansible:** task-oriented workflows, and teams that already use Ansible for the network.

    Many teams combine them: for example, Terraform for objects and policy, plus Python for audit reports.
