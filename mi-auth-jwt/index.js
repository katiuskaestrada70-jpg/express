
require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cookieParser());

//autenticación
const authenticateToken = (req, res, next) => {
  const token = req.cookies.authToken;
  if (!token) return res.status(401).json({ message: 'No autorizado: Token no proporcionado' });

  jwt.verify(token, process.env.JWT_SECRET, (err, decodedUser) => {
    if (err) return res.status(403).json({ message: 'No autorizado: Token inválido o expirado' });
    req.user = decodedUser;
    next();
  });
};

//LOgin
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username !== 'usuario_ejemplo' || password !== '123456') {
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }

  const token = jwt.sign(
    { userId: 1, username: 'usuario_ejemplo' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.cookie('authToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 3600000,
    path: '/',
  });

  res.status(200).json({ message: 'Login exitoso' });
});

//Ruta protegida
app.get('/api/perfil', authenticateToken, (req, res) => {
  res.json({ message: 'Acceso concedido', user: req.user });
});

//Arranque del servidor
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});



/*

ejemplo 
curl -i -c cookies.txt -X POST http://localhost:3000/api/login \
-H "Content-Type: application/json" \
-d '{"username":"usuario_ejemplo","password":"123456"}'

 */