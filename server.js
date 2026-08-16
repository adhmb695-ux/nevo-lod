const express = require('express');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 10000;
const ADMIN_PASSWORD = process.env.ADMIN_KEY || 'nevo123'; // كلمة سر الأدمن هنا

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(__dirname));

const serveFile = (res, fileName) => {
    const rootPath = path.join(__dirname, fileName);
    const publicPath = path.join(__dirname, 'public', fileName);

    if (fs.existsSync(rootPath)) {
        return res.sendFile(rootPath);
    } else if (fs.existsSync(publicPath)) {
        return res.sendFile(publicPath);
    } else {
        return res.status(404).send(`خطأ: الملف غير موجود (${fileName})`);
    }
};

// التحقق من كلمة سر الأدمن
app.post('/api/admin-login', (req, res) => {
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
        return res.json({ success: true });
    } else {
        return res.status(401).json({ success: false, message: 'كلمة المرور خاطئة!' });
    }
});

app.get('/', (req, res) => serveFile(res, 'login.html'));
app.get('/login', (req, res) => serveFile(res, 'login.html'));
app.get('/login.html', (req, res) => serveFile(res, 'login.html'));
app.get('/admin', (req, res) => serveFile(res, 'admin.html'));

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
