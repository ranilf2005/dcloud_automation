# Lab topologies

## Lab 1 — NetDevOps CI/CD (Cisco CML)

```mermaid
flowchart LR
  ext[ext-conn-0] ---|G0/0| sw[iosvl2-0<br/>L2 switch]
  sw ---|G0/1| iosv1[iosv-1<br/>G0/0 198.18.1.7]
  sw ---|G0/2| csr[csr1000v-0<br/>G1 198.18.1.6]
  iosv1 ---|G0/1 10.2.2.1 → 10.2.2.2 G0/0| iosv0
  csr ---|G2 10.1.1.1 → 10.1.1.2 G0/1| iosv0[iosv-0 · middle router<br/>Loopback2 192.168.1.1<br/>shutdown by default]
```

## Lab 2 — Secure Firewall Automation (dCloud FMC/FTD)

![dCloud topology for Lab 2](images/lab2/common-01.png)

```mermaid
flowchart LR
  ws["ubuntu2604 · Code Server & GitLab<br/>198.18.1.18 (your workstation)"] -->|REST API| fmc["fmcv764 · FMC 7.6<br/>198.18.1.10"]
  fmc -->|manages / deploys| ftd["ftdv764 · FTD"]
  out["Internet / mgmt<br/>198.18.1.0/24"] --- ftd
  ftd --- lan["LAN (inside)<br/>198.18.2.0/24"]
  lan --- host["ubuntu2604-LAN<br/>198.18.2.10"]
```

See [Lab 2 · Part 1 › Lab environment](lab2-python.md#lab-environment) for the full host and credential tables.