/**
 * 简易开发服务器 - 静态文件 + Mock API
 * 用于在前端开发时预览页面，无需 PHP 后端
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;
const ROOT = __dirname;

// Mock 数据
let mockExams = [
    { id: 1, name: '2024年全国计算机等级考试', category: '计算机', exam_date: '2024-12-15', reg_deadline: '2024-11-30', status: 1, registered_count: 45 },
    { id: 2, name: '英语四级考试', category: '外语', exam_date: '2024-12-20', reg_deadline: '2024-12-01', status: 2, registered_count: 120 },
    { id: 3, name: '普通话水平测试', category: '语言', exam_date: '2025-01-10', reg_deadline: '2024-12-25', status: 1, registered_count: 30 },
];
let mockRegistrations = [
    { id: 1, exam_id: 1, user_id: 2, username: '张三', exam_name: '2024年全国计算机等级考试', phone: '13800138001', status: 0, created_at: '2024-11-20 10:30:00' },
    { id: 2, exam_id: 1, user_id: 3, username: '李四', exam_name: '2024年全国计算机等级考试', phone: '13800138002', status: 1, created_at: '2024-11-21 14:20:00' },
];
let mockUsers = [
    { id: 1, username: 'admin', role: 'admin', created_at: '2024-01-01 00:00:00' },
    { id: 2, username: 'zhangsan', role: 'user', created_at: '2024-06-15 10:00:00' },
];
let nextId = 100;

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
};

function json(res, data, code = 200) {
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify(data, null, 2));
}

function readBody(req) {
    return new Promise((resolve) => {
        let body = '';
        req.on('data', c => body += c);
        req.on('end', () => {
            try { resolve(JSON.parse(body)); }
            catch { resolve({}); }
        });
    });
}

function getQuery(url) {
    const q = {};
    const idx = url.indexOf('?');
    if (idx === -1) return q;
    new URLSearchParams(url.slice(idx)).forEach((v, k) => { q[k] = v; });
    return q;
}

const server = http.createServer(async (req, res) => {
    // CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    const urlPath = req.url.split('?')[0];
    const query = getQuery(req.url);

    // ==================== API Mock ====================
    if (urlPath.startsWith('/backend/api/')) {
        const apiPath = urlPath.replace('/backend/api', '');

        try {
            // -------- Auth --------
            if (apiPath === '/auth/admin_login.php' && req.method === 'POST') {
                const body = await readBody(req);
                if (body.username === 'admin' && body.password === 'admin123') {
                    return json(res, { code: 200, message: '登录成功', data: { token: 'mock_token_admin_001', id: 1, username: 'admin', role: 'admin' } });
                }
                return json(res, { code: 401, message: '用户名或密码错误' }, 401);
            }
            if (apiPath === '/auth/user_login.php' && req.method === 'POST') {
                const body = await readBody(req);
                return json(res, { code: 200, message: '登录成功', data: { token: 'mock_token_user_001', id: 2, username: body.username || 'user', role: 'user' } });
            }
            if (apiPath === '/auth/register.php' && req.method === 'POST') {
                const body = await readBody(req);
                return json(res, { code: 201, message: '注册成功', data: { id: nextId++, username: body.username } });
            }
            if (apiPath === '/auth/reset_password.php' && req.method === 'POST') {
                return json(res, { code: 200, message: '密码重置成功' });
            }

            // -------- Exams --------
            if (apiPath === '/exam/list.php') {
                const page = parseInt(query.page) || 1;
                const pageSize = parseInt(query.pageSize) || 10;
                const keyword = query.keyword || '';
                let filtered = mockExams;
                if (keyword) filtered = filtered.filter(e => e.name.includes(keyword));
                const total = filtered.length;
                const list = filtered.slice((page - 1) * pageSize, page * pageSize);
                return json(res, { code: 200, data: { list, total, page, pageSize } });
            }
            if (apiPath === '/exam/create.php' && req.method === 'POST') {
                const body = await readBody(req);
                const exam = { id: nextId++, ...body, registered_count: 0 };
                mockExams.push(exam);
                return json(res, { code: 201, message: '创建成功', data: exam });
            }
            if (apiPath === '/exam/update.php' && req.method === 'PUT') {
                const body = await readBody(req);
                const idx = mockExams.findIndex(e => e.id === body.id);
                if (idx >= 0) { mockExams[idx] = { ...mockExams[idx], ...body }; return json(res, { code: 200, message: '更新成功' }); }
                return json(res, { code: 404, message: '考试不存在' }, 404);
            }
            if (apiPath === '/exam/delete.php' && req.method === 'DELETE') {
                mockExams = mockExams.filter(e => e.id !== parseInt(query.id));
                return json(res, { code: 200, message: '删除成功' });
            }

            // -------- Registrations --------
            if (apiPath === '/registration/list.php') {
                const page = parseInt(query.page) || 1;
                const pageSize = parseInt(query.pageSize) || 10;
                const total = mockRegistrations.length;
                const list = mockRegistrations.slice((page - 1) * pageSize, page * pageSize);
                return json(res, { code: 200, data: { list, total, page, pageSize } });
            }
            if (apiPath === '/registration/approve.php' && req.method === 'PUT') {
                const body = await readBody(req);
                return json(res, { code: 200, message: body.status === 1 ? '已通过' : '已拒绝' });
            }
            if (apiPath === '/registration/create.php' && req.method === 'POST') {
                const body = await readBody(req);
                const reg = { id: nextId++, ...body, status: 0, created_at: new Date().toISOString() };
                mockRegistrations.push(reg);
                return json(res, { code: 201, message: '报名成功', data: reg });
            }

            // -------- Users --------
            if (apiPath === '/user/list.php') {
                const page = parseInt(query.page) || 1;
                const pageSize = parseInt(query.pageSize) || 10;
                const total = mockUsers.length;
                const list = mockUsers.slice((page - 1) * pageSize, page * pageSize);
                return json(res, { code: 200, data: { list, total, page, pageSize } });
            }
            if (apiPath === '/user/update.php' && req.method === 'PUT') {
                return json(res, { code: 200, message: '更新成功' });
            }
            if (apiPath === '/user/delete.php' && req.method === 'DELETE') {
                return json(res, { code: 200, message: '删除成功' });
            }

            // -------- Scores --------
            if (apiPath === '/score/list.php') {
                return json(res, { code: 200, data: { list: [], total: 0, page: 1, pageSize: 10 } });
            }

            // -------- Notifications --------
            if (apiPath === '/notification/list.php') {
                return json(res, { code: 200, data: { list: [], total: 0, page: 1, pageSize: 10 } });
            }

            // -------- Upload --------
            if (apiPath === '/upload/upload.php' && req.method === 'POST') {
                return json(res, { code: 200, message: '上传成功', data: { url: '/uploads/mock_file.pdf' } });
            }

            // Default API response
            return json(res, { code: 200, message: 'ok', data: {} });

        } catch (e) {
            return json(res, { code: 500, message: '服务器内部错误: ' + e.message }, 500);
        }
    }

    // ==================== Static Files ====================
    let filePath = path.join(ROOT, urlPath === '/' ? '/web-admin/index.html' : urlPath);

    // If path doesn't have extension, try as web-admin path
    if (!path.extname(filePath)) {
        filePath = path.join(ROOT, 'web-admin', urlPath);
    }

    // If still not found, default to index.html
    if (!fs.existsSync(filePath)) {
        filePath = path.join(ROOT, 'web-admin', 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';

    try {
        const content = fs.readFileSync(filePath);
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
    } catch (e) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>404 - 页面未找到</h1>');
    }
});

server.listen(PORT, () => {
    console.log(`✅ 开发服务器已启动: http://localhost:${PORT}`);
    console.log(`📋 测试账号: admin / admin123`);
    console.log(`按 Ctrl+C 停止服务器`);
});
