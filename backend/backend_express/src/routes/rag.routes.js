const express   = require('express');
const router    = express.Router();
const { spawn } = require('child_process');
const jwt       = require('jsonwebtoken');
const { getVisiteByPaziente }                  = require('../models/visita.model');
const { getPatientById }                       = require('../models/paziente.model');
const { savePianoJSON, getPianoJSONByPaziente } = require('../models/piano.model');
const { getMedicoByUtenteId }                  = require('../models/medico.model');

const path       = require('path');
const PYTHON     = process.env.PYTHON_PATH || 'python';
const RAG_SCRIPT = process.env.RAG_SCRIPT_PATH || path.resolve(__dirname, '../../../backend_AI/rag_system.py');

function callPython(comando, payload) {
    return new Promise((resolve, reject) => {
        const proc = spawn(PYTHON, [RAG_SCRIPT, comando, JSON.stringify(payload)], {
            env: { ...process.env, PYTHONIOENCODING: 'utf-8' }
        });

        let stdout = '';
        let stderr = '';

        proc.stdout.on('data', (data) => { stdout += data.toString(); });
        proc.stderr.on('data', (data) => { stderr += data.toString(); });

        proc.on('close', (code) => {
            if (code !== 0) {
                return reject(new Error(`Python error: ${stderr}`));
            }
            try {
                resolve(JSON.parse(stdout));
            } catch (e) {
                reject(new Error(`JSON parse error: ${stdout}`));
            }
        });
    });
}

// GET /rag/tabella/:paziente_id — SSE
router.get('/tabella/:paziente_id', async (req, res) => {
    // req.utente is already set by authMiddleware (Bearer token in header).
    // EventSource cannot send custom headers, so we also accept a token query param
    // as a fallback — but only verify it if authMiddleware didn't already authenticate.
    let decoded = req.utente;
    if (!decoded) {
        const token = req.query.token;
        if (!token) {
            return res.status(401).json({ error: 'Token mancante.' });
        }
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            console.error('[RAG] JWT_SECRET non impostato.');
            return res.status(500).json({ error: 'Server non configurato correttamente.' });
        }
        try {
            decoded = jwt.verify(token, secret);
        } catch (err) {
            return res.status(403).json({ error: 'Token non valido.' });
        }
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const sendEvent = (tipo, dati) => {
        res.write(`event: ${tipo}\n`);
        res.write(`data: ${JSON.stringify(dati)}\n\n`);
    };

    try {
        const { paziente_id } = req.params;

        const paziente = await getPatientById(paziente_id);
        if (!paziente) {
            sendEvent('errore', { message: 'Paziente non trovato.' });
            res.end();
            return;
        }

        const ragId = String(paziente_id);
        sendEvent('stato', { message: 'Elaborazione in corso...' });

        const risultato = await callPython('tabella', {
            domanda:     'Genera un piano nutrizionale settimanale personalizzato.',
            paziente_id: ragId,
        });

        if (risultato.ha_contesto && risultato.risposta && Object.keys(risultato.risposta).length > 0) {
            try {
                const medico = await getMedicoByUtenteId(decoded.id);
                const medico_id = medico ? medico.id : null;
                if (medico_id) {
                    await savePianoJSON(paziente_id, medico_id, risultato.risposta);
                }
            } catch (saveErr) {
                console.error('[RAG] Errore salvataggio piano:', saveErr.message);
            }
        }

        sendEvent('completo', risultato);
        res.end();

    } catch (err) {
        console.error('[RAG] Errore tabella:', err.message);
        sendEvent('errore', { message: err.message });
        res.end();
    }
});

// GET /rag/piano/:paziente_id — recupera piano salvato
router.get('/piano/:paziente_id', async (req, res) => {
    try {
        const { paziente_id } = req.params;
        const piano = await getPianoJSONByPaziente(paziente_id);
        if (!piano) {
            return res.status(404).json({ error: 'Nessun piano trovato per questo paziente.' });
        }
        res.json(piano);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /rag/analisi/:paziente_id
router.get('/analisi/:paziente_id', async (req, res) => {
    try {
        const { paziente_id } = req.params;

        const paziente = await getPatientById(paziente_id);
        if (!paziente) {
            return res.status(404).json({ 
                error: 'Paziente non trovato.',
                code: 'PATIENT_NOT_FOUND'
            });
        }

        const visite = await getVisiteByPaziente(paziente_id);
        if (visite.length < 2) {
            return res.status(400).json({ 
                error: `Servono almeno 2 visite per l'analisi. Questo paziente ha solo ${visite.length} visita${visite.length === 1 ? '' : 'e'}.`,
                code: 'INSUFFICIENT_VISITS',
                visite_presenti: visite.length
            });
        }

        // Calcolo eta con validazione: se data_nascita è NULL, usa 0
        let eta = 0;
        if (paziente.data_nascita) {
            const dataNascita = new Date(paziente.data_nascita);
            if (!isNaN(dataNascita.getTime())) {
                eta = Math.floor((new Date() - dataNascita) / (365.25 * 24 * 60 * 60 * 1000));
            }
        }

        // Validazione visite: scarta record con dati incompleti
        const visteFormattate = visite
            .filter(v => v.peso != null && v.bmi != null && v.bf != null && v.data_visita)
            .map(v => ({
                data_visita: new Date(v.data_visita).toISOString().split('T')[0],
                peso:        parseFloat(v.peso),
                bmi:         parseFloat(v.bmi),
                bf:          parseFloat(v.bf),
            }));

        // Se dopo il filtro restano meno di 2 visite valide, errore
        if (visteFormattate.length < 2) {
            return res.status(400).json({ 
                error: `Numero insufficiente di visite complete. ${visteFormattate.length} valide su ${visite.length} totali.`,
                code: 'INCOMPLETE_VISITS',
                visite_valide: visteFormattate.length,
                visite_totali: visite.length
            });
        }

        const risultato = await callPython('analisi', {
            paziente: {
                nome:      String(paziente.nome || ''),
                cognome:   String(paziente.cognome || ''),
                eta:       eta,
                obiettivo: String(paziente.obiettivo || 'non specificato'),
            },
            visite: visteFormattate,
        });

        res.json(risultato);

    } catch (err) {
        console.error('[RAG] Errore analisi:', err.message);
        res.status(500).json({ 
            error: err.message,
            code: 'ANALYSIS_ERROR'
        });
    }
});

// POST /rag/seed — Inizializza il database RAG con le linee guida
router.post('/seed', async (req, res) => {
    try {
        console.log('[RAG] Esecuzione seed del database RAG...');
        
        const risultato = await callPython('seed', {});
        
        console.log(`[RAG] Seed completato: ${risultato.chunks_indicizzati} chunk indicizzati`);
        res.json({
            ok: true,
            message: 'Database RAG inizializzato con successo',
            chunks_indicizzati: risultato.chunks_indicizzati
        });
    } catch (err) {
        console.error('[RAG] Errore seed:', err.message);
        res.status(500).json({ 
            ok: false, 
            error: 'Errore durante l\'inizializzazione del database RAG',
            details: err.message 
        });
    }
});

module.exports = router;