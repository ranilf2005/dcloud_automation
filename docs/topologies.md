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

## Lab 2 — Cisco Security IaC (FMC/FTD)

```mermaid
flowchart LR
  ext[ext-conn-0] --- sw[iosvl2-0<br/>L2 switch]
  sw -->|G0/1 · Mgmt0/0| ftd[ftdv-0<br/>FTD firewall]
  sw -->|G0/2 · G0/0| ftd
  sw -->|G0/3| fmc[fmcv-0<br/>FMC manager]
  ftd -->|G0/1 · 10.1.1.1/24| usw[unmanaged-switch-0]
  usw --- ubuntu[ubuntu-0<br/>10.1.1.4]
  usw --- chrome[chrome-0<br/>10.1.1.2]
```
