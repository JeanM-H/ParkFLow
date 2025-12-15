const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
    try {
        console.log('🔥 ENTRO AL LOGIN');
        console.log('BODY RECIBIDO:', req.body);

        // 👇 AQUÍ ESTABA EL ERROR
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email y contraseña requeridos' });
        }

        const [rows] = await db.query(
            `
            SELECT u.id, u.nombre, u.email, u.password_hash, u.activo, r.nombre AS rol
            FROM usuarios u
            INNER JOIN roles r ON u.rol_id = r.id
            WHERE u.email = $1
            `,
            [email]
        );



        console.log('RESULTADO QUERY:', rows);

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Credenciales inválidas' });
        }

        const user = rows[0];

        // Log para depuración del valor de activo
        console.log('VALOR DE user.activo:', user.activo, typeof user.activo);

        // Validar si el usuario está activo
        const inactivo = user.activo === 0 || user.activo === false || user.activo === '0' || user.activo === 'false' || !user.activo;
        if (inactivo) {
            return res.status(403).json({ message: 'Usuario inactivo. Contacte al administrador.' });
        }

        console.log('HASH BD:', user.password_hash);

        const passwordMatch = await bcrypt.compare(password, user.password_hash);

        console.log('PASSWORD MATCH:', passwordMatch);

        if (!passwordMatch) {
            return res.status(401).json({ message: 'Credenciales inválidas' });
        }
        console.log('ROL DEL USUARIO:', user.rol);


        const token = jwt.sign(
            {
                id: user.id,
                nombre: user.nombre,
    
                email: user.email,
    
                rol: user.rol   // 👈 ESTO ES CLAVE
        
            },
  
            process.env.JWT_SECRET,
  
            { expiresIn: '8h' }

        );


        return res.json({
            message: 'Login exitoso',
            token
        });

    } catch (error) {
        console.error('💥 ERROR LOGIN:', error);
        return res.status(500).json({ message: 'Error en el servidor' });
    }
};
