# Lab3-Blancia_Mirasol


# E-Commerce & Logistics Backend API

A Node.js/TypeScript REST API built with Express and node-postgres (`pg`), using raw SQL only (no ORM, no query builder).

## Tech Stack

- TypeScript
- Express
- PostgreSQL (via `pg`)

## Prerequisites

- Node.js (v18+)
- PostgreSQL installed and running locally

## Setup

1. **Clone the repo**
```bash
   git clone https://github.com/https://github.com/amiel-dotcom/Lab3-Blancia_Mirasol.git/Lab3-Blancia_Mirasol.git
   cd Lab3-Blancia_Mirasol
```

2. **Install dependencies**
```bash
   npm install
```

3. **Create the database**
   Open `psql` and create the database:
```bash
   psql -U postgres
   CREATE DATABASE lab3_blancia_mirasol;
   \q
```
   Then run the provided SQL setup script (DDL + sample data) against it:
```bash
   psql -U postgres -d lab3_blancia_mirasol -f setup.sql
```

4. **Configure environment variables**
   Create a `.env` file in the project root: