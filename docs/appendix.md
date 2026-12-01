---
title: Appendix — Credentials, Cheat-sheet & Troubleshooting
description: Credentials, a copy-paste command cheat-sheet, and a troubleshooting table for both labs.
---

# Appendix

> Quick reference for both labs. See the [Lab Guide](lab-guide.md) for lab access,
> [Lab 1](lab1-netdevops.md), and Lab 2 ([Python](lab2-python.md) ·
> [Terraform](lab2-terraform.md) · [Ansible](lab2-ansible.md)).

## Appendix A — Credentials

<div class="creds" markdown>

| System | User | Password |
|--------|------|----------|
| code-server / GitLab / devbox / CML | see the [Lab Guide access table](lab-guide.md#lab-environment-access) | `C1sco12345` |
| Routers `csr1000v-0` / `iosv-1` | `admin` | `C1sco12345` |
| FMC (`https://198.18.1.10`) & FTD | `admin` | `Cisco@123` |
| Lab 2 workstation VM console (`198.18.1.18`) | `cisco` | `C1sco12345` |

</div>


> Secrets are **never** committed. Lab 2 keeps them in `python/.env`,
> `terraform/terraform.tfvars` and `ansible/group_vars/all.yml` — all local to the lab
> workstation (use `ansible-vault` or CI/CD secrets in production).

## Appendix B — Command cheat-sheet

```bash
# ---- Lab 1: NetDevOps ----
cd ~/automation_projects/clmel26_automation && source .venv/bin/activate
ansible-playbook ansible/playbooks/validate_vlans.yml        # offline intent check
pyats run job jobs/smoke_job.py --testbed-file testbed/testbed.yaml   # on devbox

# ---- Lab 2: Secure Firewall Automation ----
cd ~/secure-firewall-automation-starter && source fw/bin/activate
export PYTHONPATH=$PWD/python
python3 python/inventory/get_inventory.py                     # Part 1: inventory
python3 python/objects/create_objects.py inputs/objects.csv   # Part 1: objects
( cd terraform && terraform init && terraform plan )          # Part 2: Terraform
ansible-playbook -i ansible/inventory.yml ansible/playbooks/get_domain.yml   # Part 3: Ansible
```

## Appendix C — Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| Pipeline fails at ping `192.168.1.1` | **Intentional** — interface on `iosv-0` is shut | `no shutdown` it (Lab 1.7) |
| pyATS SSH fails to a router | Legacy KEX/host-key | Already handled in `testbed.yaml` `ssh_options` |
| `terraform plan` → `401` | `fmc_password` still `changeme` | Set it in `terraform/terraform.tfvars` |
| `ModuleNotFoundError: common` (Lab 2) | `PYTHONPATH` not set | `export PYTHONPATH=$PWD/python` from the project root |
| Ansible `'domain_uuid' is undefined` | UUID not in `group_vars/all.yml` | Add it from `get_domain.yml` output |
| FMC rules created but no traffic change | Not deployed | FMC ▸ **Deploy** ▸ select FTD ▸ **Deploy** |
| code-server hidden files showing | — | `files.exclude` hides dotfiles; reload the tab |
