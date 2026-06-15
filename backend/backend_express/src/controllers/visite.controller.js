const visitaModel = require('../models/visita.model');

async function getAll(req, res) {
    try {
        const visite = await visitaModel.getAllVisits();
        return res.status(200).json(visite);
    } catch (error) {
        return res.status(500).json({ error: "Errore interno del server" });
    }
}


// ------------------------------------------------------------
// CREATE
// Crea una nuova visita nel sistema.
// Campi obbligatori nel body: paziente_id, data_visita, peso, bmi, bf
// medico_id viene estratto dal token JWT
// L'id viene auto-generato dal database
// ------------------------------------------------------------
async function create(req, res) {

    // Estrae i dati dal corpo della richiesta HTTP
    const { paziente_id, data_visita, peso, bmi, bf } = req.body;

    // Estrae medico_id dal token JWT (impostato da authMiddleware)
    const medico_id = req.utente?.id;

    // Validazione: controlla che tutti i campi obbligatori siano presenti
    if (!paziente_id || !medico_id || !data_visita || peso === undefined || peso === null) {
        return res.status(400).json({ 
            error: "I campi paziente_id, data_visita e peso sono obbligatori.",
            received: { paziente_id, medico_id: medico_id ? 'presente' : 'mancante', data_visita, peso, bmi, bf }
        });
    }
    try {

        // Crea la nuova visita nel database con i dati forniti
        // bmi e bf sono opzionali (possono essere null)
        await visitaModel.createVisita(paziente_id, medico_id, data_visita, peso, bmi || null, bf || null);

        // Risponde con successo (201 Created)
        return res.status(201).json({ 
            message: "Visita creata con successo",
            paziente_id,
            data_visita,
            peso
        });

    } catch (error) {

        // Log dell'errore in console per il debug
        console.error("Errore in createVisita:", error);

        // Errore interno del server: restituisce messaggio di errore al client
        return res.status(500).json({ 
            error: "Errore durante la creazione della visita",
            details: error.message 
        });
    }
}

async function update(req, res) {
    const { id } = req.params;
    const { data_visita, peso } = req.body;
    if (!data_visita || !peso) {
        return res.status(400).json({ error: "I campi data_visita e peso sono richiesti per l'aggiornamento." });
    }
    try {
        const result = await visitaModel.updateVisita(id, data_visita, peso);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Visita non trovata" });
        }
        return res.status(200).json({ message: "Visita aggiornata con successo" });
    } catch (error) {
        return res.status(500).json({ error: "Errore durante l'aggiornamento della visita" });
    }
}

async function remove(req, res) {
    const { id } = req.params;
    try {
        const result = await visitaModel.deleteVisita(id);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Visita non trovata" });
        }
        return res.status(200).json({ message: "Visita eliminata con successo" });
    } catch (error) {
        return res.status(500).json({ error: "Errore durante l'eliminazione della visita" });
    }
}

module.exports = { getAll, create, update, remove };