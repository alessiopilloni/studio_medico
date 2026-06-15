# Studio Medico — Sistema di Gestione Medica con Piani Alimentari AI

Sistema web full-stack per la gestione integrata di uno studio medico specializzato in nutrizione, con supporto AI per la generazione automatica di piani alimentari e analisi cliniche.

---

## 📋 Indice

1. [Cos'è Studio Medico](#cosè-studio-medico)
2. [Tecnologie](#tecnologie)
3. [Prerequisiti](#prerequisiti)
4. [Installazione rapida](#installazione-rapida)
5. [Struttura del progetto](#struttura-del-progetto)
6. [Come usarlo](#come-usarlo)
7. [Modello dati](#modello-dati)
8. [Endpoint API](#endpoint-api)
9. [Troubleshooting](#troubleshooting)
10. [Note di sicurezza](#note-di-sicurezza)

---

## Cos'è Studio Medico

`Studio Medico` è un sistema di gestione per studi medici specializzati in piani alimentari e nutrizione. È un progetto full-stack in fase MVP (Minimum Viable Product) che integra:

- **Backend REST API** (Express/Node.js) per gestire utenti, pazienti, visite antropometriche e piani alimentari
- **Backend AI** (Python + Ollama + ChromaDB) per generare contenuti nutrizionali e analisi di andamento clinico basate su RAG (Retrieval-Augmented Generation)
- **Frontend SPA** (Angular 22 standalone) con interfaccia per medici e pazienti

### Flusso di utilizzo

1. Un **medico** accede al sistema con JWT
2. Crea e gestisce i propri **pazienti**
3. Registra una **visita** (peso, BMI, percentuale grasso corporeo, note)
4. Usa l'AI per generare un **piano alimentare personalizzato**
5. Assegna il piano al paziente
6. Visualizza analisi automatiche sull'andamento clinico
7. Un **paziente** visualizza in sola lettura il suo piano assegnato

---

## Tecnologie

- **Backend API**: Node.js 18+ + Express 5
- **Database**: MySQL 8 / MariaDB 10.5+ con `mysql2`
- **Autenticazione**: JWT (jsonwebtoken) + bcrypt
- **Backend AI**: Python 3.10+, Ollama, ChromaDB, LangChain
- **Frontend**: Angular 22 (standalone), TypeScript 5+, RxJS
- **Testing**: Postman (API), Vitest (frontend)
- **DevOps**: nodemon, npm scripts

---

## Prerequisiti

Prima di installare, assicurati di avere:

- **Node.js 18+** e npm
- **Python 3.10+** e pip
- **MySQL 8** o **MariaDB 10.5+** in esecuzione
- **Ollama** (per il backend AI)
- **Git** per il versionamento

### Verifica delle installazioni

```bash
node --version        # v18.x.x o superiore
npm --version         # 9.x.x o superiore
python3 --version     # 3.10+ 
mysql --version       # 8.x o MariaDB 10.5+
```

---

## Installazione rapida

### 1️⃣ Clona il repository

```bash
git clone <repository-url>
cd studio_medico
```

### 2️⃣ Backend Express

```bash
cd backend/backend_express
npm install

# Copia il file di configurazione
cp .env.example .env

# Modifica .env con i tuoi valori (vedi sezione "Variabili d'ambiente")
nano .env

# Avvia il server
npm start
```

Output atteso:
```
✅ Connessione al database MySQL (studio_medico) riuscita!
✓ Server avviato sulla porta 3000
```

### 3️⃣ Backend AI (opzionale)

```bash
cd backend/backend_AI

# Crea un ambiente virtuale Python
python3 -m venv venv
source venv/bin/activate          # su Windows: venv\Scripts\activate

# Installa le dipendenze
pip install -r requirements.txt

# Copia il file di configurazione
cp .env.example .env

# Se usi Ollama, installa i modelli
ollama pull llama3.2
ollama pull nomic-embed-text

# In un altro terminale, avvia Ollama
ollama serve

# Nel primo terminale, la RAG seed partirà automaticamente dal backend Express
```

### 4️⃣ Frontend Angular

```bash
cd frontend
npm install
npm start
```

L'applicazione sarà disponibile su `http://localhost:4200`

---

## Tecnologie principali

- Backend API: Node.js + Express 5
- Database: MySQL / MariaDB con `mysql2`
- Autenticazione: JWT + bcrypt
- Backend AI: Python 3, Ollama, ChromaDB
- Frontend: Angular 22 standalone + TypeScript 6
- Documentazione / test: Postman

---

## Stato del progetto

### Funzionalità implementate

- Server Express con routing per auth, pazienti, visite, piani e utenti
- Login / registrazione con hash bcrypt e JWT
- CRUD pazienti
- CRUD piani alimentari con gestione di giorni/pasti/voci pasto
- Frontend Angular avviabile con struttura base e route lazy-loaded
- Interceptor JWT frontend per inviare il token nelle chiamate API

### Funzionalità incomplete o problematiche

- `auth.middleware.js` e `error.middleware.js` sono ancora da completare
- `role.guard.ts` è vuoto e la separazione medico/paziente non è ancora implementata
- `ai.service.js` è vuoto e la logica AI non è collegata al backend
- Il frontend usa alcune pagine placeholder e dati hardcodati
- Non esiste un file SQL completo per creare lo schema del database
- Il sistema non è pronto per un ambiente di produzione

---

## Note di sicurezza importanti

Il progetto presenta diverse criticità di sicurezza. Usa questo repository solo in sviluppo.

### Problemi principali

- Il backend non protegge ancora tutte le route con JWT
- I token JWT e i ruoli sono gestiti in `localStorage`
- CORS è probabilmente configurato in modo troppo permissivo
- La registrazione accetta `ruolo` dall’utente, consentendo escalation di privilegi
- Non esiste rate limiting su login / registrazione
- I messaggi di errore possono esporre dettagli interni

---

## Variabili d’ambiente

### Backend Express

Copiare `backend/backend_express/.env.example` in `backend/backend_express/.env` e impostare i valori.

Esempio:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=root
DB_DATABASE=studio_medico
JWT_SECRET=una_chiave_lunga_almeno_32_caratteri
PORT=3000
PYTHON_PATH=python3
RAG_SCRIPT_PATH=../backend_AI/rag_system.py
```

### Backend AI

Copiare `backend/backend_AI/.env.example` in `backend/backend_AI/env` (o direttamente in `.env`) e impostare i valori.

Esempio:

```env
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2
OLLAMA_EMBED_MODEL=nomic-embed-text
CHROMA_PATH=./rag_db
```

---

## Avvio del progetto

### 1) Backend Express

```bash
cd backend/backend_express
npm install
cp .env.example .env
# modificare .env con i valori locali
npm start
```

### 2) Backend AI

```bash
cd backend/backend_AI
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example env
# modificare env con i valori locali
```

Se usi Ollama:

```bash
ollama pull llama3.2
ollama pull nomic-embed-text
ollama serve
```

### 3) Frontend

```bash
cd frontend
npm install
npm start
```

---

## Struttura del repository

```
studio_medico/
├── backend/
│   ├── backend_express/
│   │   ├── src/
│   │   │   ├── app.js                 # Express app setup
│   │   │   ├── config/                # Database & env config
│   │   │   ├── controllers/           # Request handlers
│   │   │   ├── middleware/            # JWT & error middleware
│   │   │   ├── models/                # DB queries
│   │   │   ├── routes/                # Route definitions
│   │   │   └── services/              # Business logic
│   │   ├── .env.example
│   │   └── package.json
│   └── backend_AI/
│       ├── rag_system.py              # Python RAG engine
│       ├── requirements.txt           # Python deps
│       ├── .env.example
│       └── rag_db/                    # ChromaDB vectors
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/auth/             # JWT & guards
│   │   │   └── features/              # UI components
│   │   ├── main.ts
│   │   ├── styles.css
│   │   └── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── angular.json
├── postman/                            # API test collection
├── sql/                                # Database schema
├── README.md
├── AGENTS.md                           # Dev context
├── CLAUDE.md                           # AI context (gitignored)
├── LICENSE
└── .gitignore
```

---

## Endpoint API

### 🔐 Autenticazione
| Metodo | Path | Descrizione | Token |
|--------|------|-------------|-------|
| POST | `/auth/register` | Crea nuovo utente | ❌ |
| POST | `/auth/login` | Login e JWT | ❌ |
| GET | `/auth/users` | Lista utenti | ✅ |

### 👥 Pazienti
| Metodo | Path | Descrizione |
|--------|------|-------------|
| GET | `/pazienti` | Elenca pazienti |
| GET | `/pazienti/:id` | Dettagli paziente |
| POST | `/pazienti` | Crea paziente |
| PUT | `/pazienti/:id` | Aggiorna paziente |
| DELETE | `/pazienti/:id` | Elimina paziente |

### 📋 Visite
| Metodo | Path | Descrizione |
|--------|------|-------------|
| GET | `/visite` | Elenca visite |
| POST | `/visite` | Registra visita |
| PUT | `/visite/:id` | Aggiorna visita |
| DELETE | `/visite/:id` | Elimina visita |

### 🍽️ Piani alimentari
| Metodo | Path | Descrizione |
|--------|------|-------------|
| GET | `/piani` | Elenca piani |
| GET | `/piani/:id` | Dettagli piano (con giorni/pasti) |
| POST | `/piani` | Crea piano |
| PUT | `/piani/:id` | Aggiorna piano |
| DELETE | `/piani/:id` | Elimina piano |

### 🤖 RAG / AI
| Metodo | Path | Descrizione |
|--------|------|-------------|
| GET | `/rag/tabella/:paziente_id` | Tabella nutrizionale (SSE) |
| GET | `/rag/analisi/:paziente_id` | Analisi andamento (SSE) |
| GET | `/rag/piano/:paziente_id` | Suggerimenti piano |
| POST | `/rag/seed` | Init RAG database |

---

## Troubleshooting

### ❌ "ECONNREFUSED" MySQL

**Causa**: MySQL non in esecuzione

**Soluzione**:
```bash
sudo systemctl start mysql
```

### ❌ "ModuleNotFoundError: No module named 'ollama'"

**Soluzione**:
```bash
cd backend/backend_AI
source venv/bin/activate
pip install ollama chromadb langchain
ollama serve
```

### ❌ "EADDRINUSE" porta 3000

**Soluzione**:
```bash
lsof -i :3000
kill -9 <PID>
```

### ❌ CORS error dal frontend

Verifica che `src/app.js` contenga:
```javascript
app.use(cors());
```

---

## Note di sicurezza

⚠️ **NON PRONTO PER PRODUZIONE**


---

## Priorità di sviluppo

- ✅ Setup Express + MySQL
- ✅ Routing base e CRUD pazienti
- ⏳ Middleware JWT e role guard  
- ⏳ Security headers e CORS
- ⏳ Componenti frontend (non-placeholder)
- ⏳ RAG con backend AI

---

**Data**: 12 giugno 2026
