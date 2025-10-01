import jwt from 'jsonwebtoken';
export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    if (!token) {
        return res.status(401).json({ error: 'Token d\'accès requis' });
    }
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Token invalide ou expiré' });
        }
        req.user = user;
        next();
    });
};
export const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Authentification requise' });
        }
        // SUPER_ADMIN has access to everything
        if (req.user.role === 'SUPER_ADMIN' || allowedRoles.includes(req.user.role)) {
            next();
        }
        else {
            return res.status(403).json({ error: 'Accès refusé - rôle insuffisant' });
        }
    };
};
//# sourceMappingURL=authMiddleware.js.map