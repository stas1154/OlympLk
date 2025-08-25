const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');
const fs = require('fs');

const app = express();

// 🔹 Папка с логотипом
app.use(express.static(path.join(__dirname, 'public')));

// 🔹 Логотип
app.get('/xvb/images/logo-small.png', (req, res) => {
    const logoPath = path.join(__dirname, 'public', 'GILD.png');
    if (fs.existsSync(logoPath)) res.sendFile(logoPath);
    else res.status(404).send('Файл не найден');
});

// 🔹 CSS (замена цветов, шрифтов, фильтр, скрытие Web телефона)
app.get('/xvb/xvb.css', async (req, res) => {
    const axios = require('axios');
    try {
        const response = await axios.get('https://b.didpbx.com/xvb/xvb.css', {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            httpsAgent: new (require('https').Agent)({ rejectUnauthorized: false })
        });
        let css = response.data;

        // 🔹 Черно-белый фильтр для всего сайта
        css = `html { filter: grayscale(100%) contrast(1.1); }\n` + css;


        // 🔹 Замена всех цветов текста на черный и фон на белый
        css = css.replace(/color\s*:\s*[^;]+/gi, 'color: black');
        css = css.replace(/background(-color)?\s*:\s*[^;]+/gi, 'background-color: white');

        // 🔹 Скрытие Web телефона
css += `
a.amenu[href*="web_phone=1"] { 
    display: none !important; 
}
`;



        res.setHeader('Content-Type', 'text/css; charset=utf-8');
        res.send(css);
    } catch (err) {
        res.status(500).send('Ошибка при загрузке CSS');
    }
});

// 🔹 Прокси для всего остального
app.use('/', createProxyMiddleware({
    target: 'https://b.didpbx.com',
    changeOrigin: true,
    secure: false
}));

app.listen(3000, () => console.log('✅ Сервер запущен: http://localhost:3000'));
