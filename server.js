const express = require('express');
const session = require('express-session');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false
}));

// حماية الصفحات والملفات - يمنع التحقق أي شخص غير مسجل ومتحقق
function requireCustomer(req, res, next) {
  if (req.session.isCustomer) {
    return next();
  }
  res.redirect('/login.html');
}

// رابط تسجيل الدخول برابط ديسكورد
app.get('/auth/discord', (req, res) => {
  const url = `https://discord.com/api/oauth2/authorize?client_id=${process.env.CLIENT_ID}&redirect_uri=${encodeURIComponent(process.env.REDIRECT_URI)}&response_type=code&scope=identify%20guilds.members.read`;
  res.redirect(url);
});

// استقبال العودة من ديسكورد والتحقق من الرتبة
app.get('/auth/discord/callback', async (req, res) => {
  const code = req.query.code;
  if (!code) return res.send("فشل تسجيل الدخول");

  try {
    // 1. تبديل الكود بـ Access Token
    const tokenResponse = await axios.post('https://discord.com/api/oauth2/token', new URLSearchParams({
      client_id: process.env.CLIENT_ID,
      client_secret: process.env.CLIENT_SECRET,
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: process.env.REDIRECT_URI,
    }), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });

    const accessToken = tokenResponse.data.access_token;

    // 2. فحص رتبة العضو داخل السيرفر
    const memberResponse = await axios.get(`https://discord.com/api/v10/users/@me/guilds/${process.env.GUILD_ID}/member`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    const roles = memberResponse.data.roles;
    const hasRole = roles.includes(process.env.CLIENT_ROLE_ID);

    if (hasRole) {
      req.session.isCustomer = true;
      req.session.user = memberResponse.data.user;
      res.redirect('/');
    } else {
      res.send("عذراً، يجب أن تحمل رتبة عميل في سيرفر الديسكورد للوصول للموقع.");
    }
  } catch (error) {
    res.status(500).send("حدث خطأ أثناء التحقق من الرتبة.");
  }
});

// مسار الذكاء الاصطناعي لحل المشاكل
app.post('/api/ai-support', requireCustomer, async (req, res) => {
  const { prompt } = req.body;
  try {
    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "أنت مساعد دعم فني للودرات الألعاب. أجب بإيجاز ودقة لحل المشكلة التقنية." },
        { role: "user", content: prompt }
      ]
    }, {
      headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` }
    });

    res.json({ reply: response.data.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ error: "فشل معالجة الطلب." });
  }
});

// حماية الصفحة الرئيسية والملفات المرفقة
app.use('/', requireCustomer, express.static('public'));

app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`));