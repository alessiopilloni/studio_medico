require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const app     = express();

const pazientiRoutes  = require('./routes/pazienti.routes');
const visiteRoutes    = require('./routes/visite.routes');
const pianiRoutes     = require('./routes/piani.routes');
const authRoutes      = require('./routes/auth.routes');
const utentiRoutes    = require('./routes/utenti.routes');
const medicoRoutes    = require('./routes/medico.routes');
const ragRoutes       = require('./routes/rag.routes');
const authMiddleware  = require('./middleware/auth.middleware');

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
app.listen(PORT, () => {
    console.log(`Server avviato sulla porta ${PORT}`);
});