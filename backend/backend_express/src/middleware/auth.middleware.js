const jwt = require('jsonwebtoken');

// EventSource (SSE) non può inviare header custom, quindi accettiamo
// il token anche come query param ?token= come fallback.
function authMiddleware(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token      = (authHeader && authHeader.split(' ')[1]) || req.query.token;

    if (!token) {
        return res.status(401).json({ error: 'Token mancante.' });
    }

    const secretKey = process.env.JWT_SECRET;
    if (!secretKey) {
        console.error('[AUTH] JWT_SECRET non impostato.');
        return res.status(500).json({ error: 'Server non configurato correttamente.' });
    }

    try {
        const decoded = jwt.verify(token, secretKey);
        req.utente    = decoded; // { id, email, role }
        next();
    } catch (err) {
        return res.status(403).json({ error: 'Token non valido o scaduto.' });
    }
}

module.exports = authMiddleware;