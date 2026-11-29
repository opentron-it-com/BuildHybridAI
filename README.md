> 🏆 **#BuildHybridAI 2026 Judges — Start Here**
>
> **TronNote — Private Notes, Anywhere** is the standalone Web (Chrome) application built for **#BuildHybridAI 2026** using the **Firebase AI Logic Hybrid Inference SDK** and **Firebase App Check**.
>
> * 🌐 **Live Hosted Demo:** `https://opentron-msix.s3.eu-north-1.amazonaws.com/JVMAI-2.0.2.0-x64.msix` Install the app, after backend is started check TronNote at http://127.0.0.1:5174/tronnote.
> * 🎥 **Demo Video (< 3 min):** [Watch on YouTube](https://www.youtube.com/watch?v=TNk97quXOQY)
> * 📖 **TronNote Setup & Architecture Docs:** [`frontend/TRONNOTE.md`](./frontend/TRONNOTE.md)
> * 💻 **Core Hybrid AI Implementation:** [`frontend/src/lib/tronnote-firebase.ts`](./frontend/src/lib/tronnote-firebase.ts)
>
> **Quick Local Run (No Java/Tauri Backend Required):**
> ```bash
> cd frontend
> cp .env.example .env.local   # Add your Firebase Web config + VITE_FIREBASE_APPCHECK_DEBUG=true
> npm install && npm run dev   # Open http://localhost:5173/tronnote in Chrome 139+
> ```
> *(Note: The Java 21 / Spring Boot engine below is our pre-existing OpenTron foundation. All `#BuildHybridAI` inference runs 100% client-side in `frontend/` via `firebase/ai`.)*

---


<p align="center">
  <img
    src="assets/OpenTron_Horizontal_Logo.png"
    alt="Open Tron - Stateful Multi-Agent AI Orchestrator for Java"
    width="450">
</p>

<h1 align="center">Open Tron</h1>
<p align="center">
  <strong>Personal AI on Personal Devices | High-Density Java AI Agent Engine</strong>
</p>

<h3 align="center">
  How We Built a High-Density AI Agent Engine on a $1,000 Budget While Silicon Valley Burns Millions
</h3>

<p align="center">
  <a href="https://opentron.it.com">Website</a> •
  <a href="https://github.com/opentron-it-com/OpenTron/blob/main/benchmarks/OpenTron_Benchmark_Executive_Summary.pdf">Benchmarks (PDF)</a> •
  <a href="https://www.producthunt.com/products/opentron">Product Hunt</a>
</p>

---

## What is Open Tron?

**Open Tron** is a high-density, stateful multi-agent AI orchestrator built natively on **Java 21**, **Spring Boot**, and **PostgreSQL**. 

While mainstream AI frameworks rely on heavy Python runtimes (LangChain, CrewAI, AutoGen) that quickly encounter high RAM usage and operational complexity, Open Tron delivers enterprise-grade concurrency, high throughput, and low-latency agent orchestration on low-cost hardware.

## ⚡ BYOK Hybrid Mode: Frontier Reasoning Without IP Leaks or SaaS Markups

> **Frontier AI reasoning without leaking your IP—or paying SaaS token markups.**

Most AI developer tools force a bad trade-off: send sensitive code and business logic to third-party cloud servers at a steep markup, or settle for small local models that stall on complex engineering tasks. **JVMAI** (powered by the **OpenTron Java 21 runtime**) eliminates that compromise with **BYOK Hybrid Mode**:

- 🔑 **Bring Your Own Keys (Zero Markup, Zero Lock-In):** Plug in your own **Anthropic** and **Google Gemini** API keys directly. Keys are encrypted at rest on your machine—never routed through a middleman proxy.
- 🛡️ **CJAE Confidential Scrubbing Before Cloud Egress:** Before any complex prompt escalates to a cloud model, the **Confidential AI Engine (CJAE)** scans, redacts sensitive identifiers and secrets, and enforces workspace boundary rules—keeping raw business logic and proprietary alpha on your device.
- 💸 **Prompt-Cached Cost Savings + Local Offloading (Up to 80–90% Lower Spend):** Routine classification, triage, and straightforward coding run free on preloaded local Ollama models (`Qwen3:4b`, `Qwen2.5-Coder:7b`, `DeepSeek-R1:8b`, `Gemma3:4b`). Only `COMPLEX` and `EXTREME` tasks escalate to frontier cloud models—using **prompt caching** and **bounded single-pass execution** (no runaway agent retry loops).

---

### 🔄 How a Request Flows in BYOK Hybrid Mode

```text
[Prompt] ──▶ 1. Local Triage (Qwen3:4b @ $0)
                 ├── SIMPLE ───────────▶ 2. Local Ollama Execution (100% On-Device, $0 Token Cost)
                 └── COMPLEX / EXTREME ─▶ 3. CJAE Scrubbing & Redaction (Secrets & Identifiers Stripped)
                                              └──▶ 4. Prompt-Cached Single-Pass Cloud Call (Anthropic / Gemini)
                                                        └──▶ 5. Local AES-256-GCM Telemetry & Cost Audit Log
```

### Project docs

- [Executive summary](EXECUTIVE_SUMMARY.md)
- [Developer architecture diagram](DEVELOPER_ARCHITECTURE.md)
- [REST API reference](API_REFERENCE.md)
- [TronNote Web demo setup](frontend/TRONNOTE.md)

---

## TronNote - Private Notes, Anywhere

TronNote is a browser-based notes workspace that keeps notes in local storage and uses Firebase AI Logic for hybrid AI. Short note tasks prefer on-device inference when Chrome's local model is available; longer notes and multi-note synthesis prefer cloud inference. The interface reports the inference source actually returned by Firebase AI Logic.

### BuildHybridAI work

The hackathon-focused work in this repository adds a dedicated React/Vite TronNote workspace, Firebase AI Logic hybrid inference for summaries, action items, tagging, and cross-note synthesis, App Check integration, and a transparent routing indicator. An optional OpenTron backend advisor receives only action and note metadata; it never receives note text and does not generate model responses.

OpenTron's existing value is its local-first routing and deterministic orchestration foundation. In TronNote, that foundation informs the routing policy while all model generation runs through the Firebase AI Logic SDK in the web client.

The runtime imports `firebase/ai` and calls `generateContent` in [`tronnote-firebase.ts`](frontend/src/lib/tronnote-firebase.ts). See [TronNote setup and submission details](frontend/TRONNOTE.md) for Firebase configuration, local development, testing, and the project summary.

**Live demo:** [TronNote — Private Notes, Anywhere](https://triplemlogisticstimemngt-41f69.web.app/tronnote)

---

## 🏗️ Architecture & Core Mechanics

Open Tron replaces fragile, unoptimized prototyping scripts with a deterministic, decoupled, and highly concurrent AI agent runtime.

<p align="center">
  <img
    src="assets/architecture-overview.svg"
    alt="Open Tron Architecture Overview - Java 21 Virtual Threads and PostgreSQL Agent Engine"
  >
</p>

### 1. The Core Flaw of the Mainstream AI Hype Stack

Modern AI frameworks predominantly rely on Python runtimes (e.g., FastAPI, LangChain, CrewAI). As multi-agent systems scale in production, critical bottlenecks emerge:

- **Process Multiplication:** Scaling concurrency forces new worker processes to fork, cloning runtime environments and consuming RAM.
- **Infrastructure Sprawl:** Handling background agent tasks requires external Redis brokers, Celery instances, and complex queue management.
- **Operational Overhead:** More infrastructure services increase memory footprint, CPU utilization, and cloud compute expenses.

### 2. The Open Tron Solution

Instead of patching runtime bottlenecks with extra cloud infrastructure, **Open Tron** executes agent orchestration natively on the modern JVM.

By leveraging **Java 21 Virtual Threads**, **Spring Boot**, and **PostgreSQL** with strongly typed contracts, Open Tron achieves massive multi-agent concurrency on modest server setups.

---

## 💰 Economic Reality: Hardware Saturation vs. Infrastructure Expansion

<p align="center">
  <img
    src="assets/economic-comparison.svg"
    alt="Economic Comparison: Python AI Frameworks vs Open Tron Java Architecture"
  >
</p>

### 📉 Cost & Performance Architecture Comparison

| Metric | Python Frameworks *(LangChain / CrewAI / FastAPI)* | Open Tron *(Java 21 / Spring Boot / Postgres)* |
| :--- | :--- | :--- |
| **Memory Utilization** | **High Overhead:** Forked worker processes duplicate runtimes and rapidly increase memory consumption. | **High Density:** 10,000+ concurrent tasks share a single JVM footprint with minimal memory growth. |
| **API & I/O Latency Handling** | **Idle Resource Usage:** Synchronous/blocking calls lock OS threads during LLM token streaming, idling compute capacity. | **Zero-Waste Execution:** Java 21 Virtual Threads unmount during network I/O, allowing hardware to process other tasks. |
| **Task Queueing & Backgrounding** | **External Dependencies:** Requires separate infrastructure (Redis, Celery, RabbitMQ) to manage background tasks. | **In-Process Consolidation:** Full agent workflow orchestration, job queues, and dispatching run natively in one container. |
| **Hardware Lifecycle ROI** | **Premature Horizontal Scaling:** Runtimes hit resource limits early, requiring immediate node expansion. | **Maximum Hardware Saturation:** Fully utilizes server CPU/RAM before horizontal scaling is necessary. |
| **Type Safety & Reliability** | **Runtime Type Errors:** Dynamic typing issues surface mid-execution during costly LLM API runs. | **Compile-Time Safety:** Strongly typed Java contracts catch payload formatting bugs before calling paid LLM APIs. |

---

## 📊 Benchmarks & Proof of Performance

Detailed performance data, stress tests, and hardware comparisons are available in our executive summary:  
👉 [Read the Open Tron Benchmark Report (PDF)](https://github.com/open-tron-ai/OpenTron/blob/main/benchmarks/OpenTron_Benchmark_Executive_Summary.pdf)

---

## 📄 License

This repository is licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE).
