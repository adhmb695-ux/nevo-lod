const express = require('express');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 10000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// خدمة الملفات الثابتة بشكل مباشر بدون توجيهات معقدة
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(__dirname));

// دالة العثور على الملف بدون إحالة أو إعادة توجيه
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

// مسارات الصفحة الرئيسية والتسجيل
app.get('/', (req, res) => serveFile(res, 'login.html'));
app.get('/login', (req, res) => serveFile(res, 'login.html'));
app.get('/login.html', (req, res) => serveFile(res, 'login.html'));
app.get('/admin', (req, res) => serveFile(res, 'admin.html'));

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
