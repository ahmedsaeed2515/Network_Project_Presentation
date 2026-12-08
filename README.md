# OSPF Route Injection Attack by a Rogue Router & Its Mitigation

An interactive, self-contained HTML presentation and hands-on **GNS3** network security lab demonstrating how an unauthorized router on a shared LAN segment can hijack OSPF routing tables and blackhole traffic — and how to mitigate it using `passive-interface` and OSPF MD5 authentication.

**[▶ Open Live Presentation](https://ahmedsaeed2515.github.io/Network_Project_Presentation/)**

---

## Project Overview

OSPF trusts neighbors on a shared segment by default: if Area, subnet mask, and Hello/Dead timers match and no authentication is configured, any router plugged into the user LAN can form an adjacency and inject routes.

This walkthrough covers four lab phases plus packet-level verification:

1. **Part 1 — Baseline**: Build a healthy OSPF Area 0 topology (`R1`, `R2`, `R3`) with `R3` originating a default route (`metric 100`, E2) and verify `PC1` reachability to `SRV` (`10.3.3.10`) and the simulated Internet (`203.0.113.1`).
2. **Part 2 — Attack**: Connect a rogue Cisco 3725 router (`10.0.0.66/24`) to `Switch1`, advertise a lower-metric default route (`metric 1`, E2) and a more-specific host route (`10.3.3.10/32`) pointing to `Null0`, causing a complete Denial of Service.
3. **Part 3 — Protection A (`passive-interface`)**: Silence OSPF Hellos on user-facing `FastEthernet0/0` interfaces on `R1` and `R2`, and analyze the redundancy trade-off (loss of the direct `R1`–`R2` LAN adjacency).
4. **Part 4 — Protection B (MD5 Authentication)**: Enable `ip ospf authentication message-digest` with a shared key (`key 1`) so legitimate neighbors remain `FULL` while the unauthenticated rogue is rejected even while connected.
5. **Wireshark Analysis**: Inspect `wireshark.pcapng` comparing authenticated `Auth Type: 2 (Cryptographic)` Hellos (`134 B`) against unauthenticated `Auth Type: 0 (Null)` Hellos (`90 B`).

---

## Lab Topology & Addressing

- **Routers**: Cisco 3725 (`IOS 12.4(15)T14`)
- **Hosts**: VPCS (`PC1`, `SRV`)
- **OSPF**: Process `1`, Area `0`

| Device | Interface | IP Address | Role |
| :--- | :--- | :--- | :--- |
| `PC1` | `e0` | `10.0.0.10/24` (gw `10.0.0.1`) | User workstation |
| `R1` | `f0/0`, `f0/1` | `10.0.0.1/24`, `10.0.13.1/30` | LAN gateway / DR |
| `R2` | `f0/0`, `f0/1` | `10.0.0.2/24`, `10.0.23.1/30` | Backup LAN router / BDR |
| `R3` | `f0/0`, `f0/1`, `f1/0`, `Lo1` | `10.0.13.2/30`, `10.0.23.2/30`, `10.3.3.1/24`, `203.0.113.1/32` | Core / Internet & server edge |
| `SRV` | `e0` | `10.3.3.10/24` (gw `10.3.3.1`) | Target server |
| `ROGUE` | `f0/0` | `10.0.0.66/24` | Attacker router |

---

## Presentation Features & Controls

- **Bilingual**: Full **English (LTR)** and **Arabic (RTL)** support (`L` key or `عربي / EN` button).
- **Light & Dark Mode**: Instant theme switching (`T` key or Sun/Moon button).
- **Animated SVG Topologies**: Live packet flows, `Null0` blackhole, and defense indicators per phase.
- **Evidence Lightbox**: Click any GNS3 / Wireshark screenshot to zoom into highlighted evidence lines or view the full capture.
- **Fullscreen Mode**: Automatically hides on-screen controls for distraction-free presenting.

| Key | Action |
| :--- | :--- |
| `→` / `←` | Jump to next / previous slide |
| `Space` / `Enter` | Advance step-by-step animations & builds |
| `PageUp` / `Backspace` | Step backward through animations |
| `F` | Toggle Fullscreen (hides control bar) |
| `T` | Toggle Light / Dark mode |
| `L` | Switch English / Arabic |
| `O` | Open Slide Overview |
| `N` | Toggle Speaker Notes |
| `0–9` + `Enter` | Jump directly to slide number |

---

## Building Locally

All CSS, JS, screenshots, and fonts are bundled into a single offline HTML file (`Network_Project_Presentation.html`):

```bash
python build.py
```

Then open `Network_Project_Presentation.html` (or `index.html`) in any modern browser.

---

## Team & Course

- **Course**: Network Project
- **Date**: December 2026
- **Team Members**:
  - احمد سعيد (Ahmed Saeed)
  - عاصم عصام (Assem Essam)
  - رمضان عبد الناصر (Ramadan Abdelnasser)
  - عمر شريف (Omar Sherif)
  - كمال حجاج (Kamal Haggag)
  - عمرو (Amr)

---

## License

This project is licensed under the [MIT License](LICENSE).
