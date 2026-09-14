# WiseTech — Tech Retail Website with AI-Powered Product Consultation (Graph RAG)

Graduation project — University of Science and Technology, The University of Da Nang. An e-commerce backend built as a **modular monolith** (Domain-Driven Design + CQRS), integrated with an intelligent product consultation assistant powered by **Graph RAG** (Neo4j + LLM), focused on the smartphone category.

## Overview

Beyond standard e-commerce functionality, the project's key differentiator is its product consultation module: the system builds a **Knowledge Graph** describing relationships between brands, products, specs, use cases, and target user groups, then uses an LLM to generate Cypher queries and produce natural-language consultation answers — instead of relying on hard-coded rules or plain keyword search.

## Key Features

- Account and customer profile management (`ecom_client`)
- Product, category, and variant management (`ecom_product`)
- Shopping cart (`ecom_cart`)
- Comments, reviews, and admin interactions (`ecom_discuss`)
- Messaging/notifications (`ecom_message`)
- Graph RAG-powered product consultation assistant (`ecom_ai`): answers questions, compares products, and clarifies user needs based on the Knowledge Graph

## Architecture & Tech Stack

**Backend**
- FastAPI, Domain-Driven Design, CQRS
- [Fluvius](.) — internal CQRS framework (with `fluvius-beam`), managed as a local package
- PostgreSQL (SQLAlchemy ORM, Alembic migrations, asyncpg)

**AI / Graph RAG**
- Neo4j — stores the product Knowledge Graph
- Gemma 4 — scores product data, generates Cypher queries
- Gemini AI — query layer and natural-language response generation

**Frontend**
- React, TypeScript, TailwindCSS, Framer Motion (client and admin apps)

**DevOps**
- Docker, Docker Compose
- Oracle Cloud Free Tier (VPS)
- Caddy (reverse proxy, automatic SSL)
- GitHub Actions (CI/CD), GitHub Container Registry
- Uptime Kuma (monitoring, optional)

## AI Chatbot & Knowledge Graph

### Knowledge Graph Structure (Neo4j)

The Knowledge Graph is currently on **v6** (having gone through v4 → v5 → v6 refactors), organized around a main hierarchical structure:

```
Brand → Series → Product → Variant
```

Alongside this hierarchy, the system uses a set of **shared nodes** to describe attributes that repeat across products, instead of duplicating data:

| Node | Role |
|---|---|
| `UseCase` | Usage scenario (gaming, photography, office work...) |
| `TargetUser` | Target user group (students, business owners...) |
| `Color` | Color |
| `ComponentItem` | Shared component (chip, camera sensor...) |
| `PriceSegment` | Price segment |
| `Ecosystem` | Device ecosystem |
| `FormFactor` | Special form factor |
| `SpecCategory` / `SpecItem` | Spec category and detailed spec items |

**Node-splitting principles:**
- **Avoid meaningless leaf nodes:** no node is created for values that aren't distinguishing or aren't queried/reused.
- **Prefer shared nodes:** attributes that repeat across many products (e.g. `ComponentItem`) are split into their own nodes and linked via relationships, rather than duplicated per product.
- **Conditional node creation:** some nodes are only created when the value is actually meaningful. For example, `FormFactor` is only created for `flip` or `fold` devices — standard bar-shaped phones don't get this node, keeping the graph lean.
- Version v6 removed three nodes that existed in v5 (`ColorFamily`, `ProductMeta`, `QualityProfile`) as they no longer served any real query need.

Open issue: the two `TargetUser` nodes **"Business"** and **"Entrepreneur"** currently overlap semantically and haven't been merged/resolved yet.

### Data Processing Pipeline

Product data goes through two stages before entering the Knowledge Graph:

**1. Scoring Pipeline (LLM)**
- Model: **Gemma 4**, evaluating smartphone specs against a **98-attribute** framework.
- Due to GPU memory limits on Colab T4, inference is split into **2 sequential passes**.
- Scores use a **1–5 scale**, applied to two relationship types:
  - `UseCase` → stored in the `SUITABLE_FOR {score}` relationship
  - `TargetUser` → stored in the `TARGETS {score}` relationship
- Gemma 4's output must be pure JSON (no markdown code blocks), generated with `do_sample=False` for consistency, and a large enough `max_new_tokens` to avoid truncated output.

**2. Import Pipeline**
- Runs via the `phone_kg_import_pipeline_v6.ipynb` notebook, processing raw CSV data together with scoring pipeline results to upsert into Neo4j.
- **SKU matching:** a SKU is only treated as a storage/RAM variant of a base product if the difference is *solely* a storage-suffix — this prevents false matches across product lines (e.g. `iphone-17-pro` is not mistakenly matched as a variant of `iphone-17`).
- The 1–5 scoring scale is kept consistent between the scoring pipeline and Cypher queries to avoid silent threshold mismatches when filtering.

### Graph RAG Chatbot

The chatbot backend follows the same DDD/CQRS architecture as the rest of the system, processing user questions through a 3-step pipeline:

```
generate_cypher → run_cypher → natural_response
```

- **`generate_cypher`**: an LLM (Gemma 4) translates the user's question into a Cypher query based on the graph schema.
- **`run_cypher`**: executes the query against Neo4j to retrieve relevant product data.
- **`natural_response`**: Gemini AI synthesizes the query results into a natural-language consultation answer.

The chatbot supports 3 action routes:
- **`query`** — answers product information questions
- **`compare`** — compares products (currently handles 2-product comparisons well; comparing more than 2 products remains an open issue)
- **`clarify`** — proactively asks follow-up questions when the user's request isn't specific enough to query

Conversation context is maintained via **`ChatContextSnapshot`** — a mutable value object updated in-place across turns, with per-field merge rules (e.g. `budget` merges by min/max, `brands` merges by union) to preserve context throughout a multi-turn consultation.

## Project Structure (Overview)

```
.
├── lib/                    # Local packages: fluvius, fluvius-beam
├── src/
│   └── ecom_manager/
│       ├── main.py          # Application entry point (FastAPI app)
│       ├── ecom_client/      # Bounded context: customers
│       ├── ecom_product/     # Bounded context: products
│       ├── ecom_cart/        # Bounded context: shopping cart
│       ├── ecom_message/     # Bounded context: messaging
│       ├── ecom_discuss/     # Bounded context: comments/reviews
│       └── ecom_ai/          # Bounded context: Graph RAG consultation
├── notebooks/               # Import pipeline & scoring pipeline (Knowledge Graph)
├── frontend/                # React/TypeScript (client + admin)
├── alembic/                 # Database migrations
└── docker-compose.yml
```

> The structure above is illustrative, based on the agreed architecture — adjust it to match the repo's actual directory layout if it differs.

## Installation

### Requirements

- Python 3.11+
- Node.js 18+ (for the frontend)
- Docker & Docker Compose
- PostgreSQL 15+
- Neo4j 5.x

### 1. Clone the repository

```bash
git clone <repo-url>
cd ecommerce-GraphRAG-project
```

### 2. Configure environment variables

Create a `.env` file from the template and fill in the required values (PostgreSQL/Neo4j connections, Gemini API key, JWT secret...):

```bash
cp .env.example .env
```

### 3. Install with Docker (recommended)

```bash
docker compose up -d --build
```

This spins up the backend, PostgreSQL, Neo4j, and related services.

### 4. Run database migrations

```bash
alembic upgrade head
```

### 5. Manual installation (without Docker)

```bash
# Backend
pip install -r requirements.txt
uvicorn ecom_manager.main:app --app-dir src --reload

# Frontend
cd frontend
npm install
npm run dev
```

### 6. Import the Knowledge Graph (optional, for the consultation module)

Run the import pipeline notebook (`phone_kg_import_pipeline_v6.ipynb`) to load product data and scoring results into Neo4j.

## Project Status

The project has completed its graduation defense and is being actively developed further with no fixed scope constraints. The immediate goal is to finalize the deployment pipeline to a VPS to support demos and gain hands-on DevOps experience.

## License

This project is intended for academic/graduation purposes.
