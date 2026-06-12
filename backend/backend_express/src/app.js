require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const { spawn } = require('child_process');
const path    = require('path');
const app     = express();

const pazientiRoutes  = require('./routes/pazienti.routes');
const visiteRoutes    = require('./routes/visite.routes');
const pianiRoutes     = require('./routes/piani.routes');
const authRoutes      = require('./routes/auth.routes');
const utentiRoutes    = require('./routes/utenti.routes');
const medicoRoutes    = require('./routes/medico.routes');
const ragRoutes       = require('./routes/rag.routes');
const authMiddleware  = require('./middleware/auth.middleware');

// ============================================================
// INIZIALIZZAZIONE AUTO-SEED RAG
// ============================================================
async function initializeRAGDatabase() {
    console.log('[STARTUP] Verifica database RAG...');
    
    const PYTHON = process.env.PYTHON_PATH || 'python';
    const RAG_SCRIPT = process.env.RAG_SCRIPT_PATH || path.resolve(__dirname, '../../../backend_AI/rag_system.py');
    
    return new Promise((resolve) => {
        try {
            const proc = spawn(PYTHON, [RAG_SCRIPT, 'seed', '{}'], {
                env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
                stdio: ['ignore', 'pipe', 'pipe']
            });

            let stdout = '';
            let stderr = '';

            proc.stdout.on('data', (data) => { stdout += data.toString(); });
            proc.stderr.on('data', (data) => { stderr += data.toString(); });

            proc.on('close', (code) => {
                if (code === 0) {
                    try {
                        const result = JSON.parse(stdout);
                        console.log(`[STARTUP] ✓ Database RAG inizializzato (${result.chunks_indicizzati} chunk)`);
                    } catch (e) {
                        console.log('[STARTUP] ✓ Database RAG OK');
                    }
                } else {
                    console.warn('[STARTUP] ⚠ Impossibile inizializzare RAG database:');
                    console.warn(stderr || stdout);
                    console.warn('[STARTUP] → Continuo comunque, ma "Genera Tabella" potrebbe non funzionare');
                }
                resolve();
            });

            // Timeout: se il seed impiega più di 30 secondi, continua comunque
            setTimeout(() => {
                console.warn('[STARTUP] ⚠ Seed RAG timeout (>30s), continuo comunque...');
                resolve();
            }, 30000);

        } catch (err) {
            console.warn('[STARTUP] ⚠ Errore avvio seed:', err.message);
            resolve();
        }
    });
}

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    res.setTimeout(600000);
    next();
});

app.use('/auth',     authRoutes);

app.use('/pazienti', authMiddleware, pazientiRoutes);
app.use('/visite',   authMiddleware, visiteRoutes);
app.use('/piani',    authMiddleware, pianiRoutes);
app.use('/utenti',   authMiddleware, utentiRoutes);
app.use('/medici',   authMiddleware, medicoRoutes);
app.use('/rag',      authMiddleware, ragRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'Backend nutrizione attivo' });
});

app.use((err, req, res, next) => {
    console.error("ERRORE MIDDLEWARE GLOBALE:", err.stack);
    res.status(500).json({ error: 'Errore interno del server', details: err.message });
});

const PORT = process.env.PORT || 3000;

// Avvio del server con inizializzazione RAG
async function startServer() {
    // Inizializza il database RAG all'avvio
    await initializeRAGDatabase();
    
    app.listen(PORT, () => {
        console.log(`\n✓ Server avviato sulla porta ${PORT}`);
        console.log(`  Backend: http://localhost:${PORT}`);
        console.log(`  Documenti: http://localhost:${PORT}/\n`);
    });
}

startServer();
