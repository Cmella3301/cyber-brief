# Cyber-Brief

A completely self-hosted, offline-first Threat Intelligence Aggregator. It uses a standalone Node.js scraping engine on a cron job to natively pull incident feeds from global cybersecurity alert systems (CISA, BleepingComputer, The Hacker News) and renders them in an ultra-fast tactical console UI.

## 🤖 AI Assistant Installation (For ChatGPT/Claude/Cursor)

If you use an AI assistant, you can have it completely install and set up this dashboard for you. Simply copy and paste the prompt below into your AI of choice:

> **Copy & Paste this to your AI:**
> *"I want to run a locally-hosted cyber intelligence aggregator called 'cyber-brief' on my machine. Please give me the exact terminal commands to clone the repository (from Cmella3301/cyber-brief), navigate into the folder, and spin it up using Docker Compose. If I don't have Docker installed, briefly tell me how to get it for my OS first. Once the container is running, tell me what localhost port to open, and explain how I can save it as an app on my phone or computer."*

## Quick Start (Manual)

### Option 1: Docker (Recommended)
This uses an active Express backend checking feeds every hour. Docker ensures this runs cleanly in the background.

```bash
# Clone the repository
git clone https://github.com/Cmella3301/cyber-brief.git
cd cyber-brief

# Build and start the container
docker-compose up -d

# Open your browser!
http://localhost:4001
```

## Features
- **Aggregator Engine:** Automatically fetches CISA advisories and zero-days completely invisibly.
- **SQLite Triage:** Each alert has a unique mathematical GUID. By clicking "Acknowledge", it triggers an SQLite update setting it to 'read' so it permanently exits your active view line. 
- **Mission Control UI:** Deep space terminal aesthetic utilizing `--cyber-green` typography. 
