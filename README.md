# 📋 考试报名系统

一个完整的考试报名管理系统，包含鸿蒙原生APP端、Web管理端和PHP后端。

## 项目结构

```
├── backend/          # PHP RESTful API 后端
│   ├── config/       # 数据库配置
│   ├── api/          # API接口 (auth/user/exam/registration/score/notification/upload)
│   ├── utils/        # 工具类 (JWT鉴权/参数校验/文件上传)
│   ├── sql/          # 数据库初始化脚本
│   └── uploads/      # 上传文件目录
│
├── web-admin/        # Web管理端 (原生HTML+JS+CSS)
│   ├── css/          # 统一样式
│   ├── js/           # JS工具库
│   └── *.html        # 6个管理页面
│
└── harmony-app/      # 鸿蒙原生应用 (ArkTS)
    └── entry/src/main/ets/
        ├── pages/    # 12个页面
        ├── common/   # 公共组件
        └── model/    # 数据模型
```

## 技术栈

| 端 | 技术 |
|----|------|
| 鸿蒙APP | ArkTS + ArkUI + DevEco Studio |
| Web管理端 | HTML5 + CSS3 + JavaScript |
| 后端API | PHP 7.4+ RESTful API |
| 数据库 | MySQL 5.7+ |
| 运行环境 | phpStudy (Apache + MySQL) |

## 快速开始

### 1. 环境要求

- **phpStudy**: Apache + MySQL 5.7+
- **DevEco Studio**: 3.1+ (用于鸿蒙应用开发)
- **浏览器**: Chrome / Edge (用于Web管理端)

### 2. 数据库初始化

1. 启动 phpStudy，确保 MySQL 和 Apache 正常运行
2. 打开 phpMyAdmin 或使用命令行
3. 导入 `backend/sql/init.sql` 脚本

```bash
# 或使用命令行
mysql -u root -p < backend/sql/init.sql
```

### 3. 配置后端

1. 将 `backend/` 文件夹放到 phpStudy 的 `www` 目录下
2. 修改 `backend/config/database.php` 中的数据库连接信息（如密码不是root）
3. 确保 Apache 配置支持 `.htaccess` 重写

### 4. 启动Web管理端

1. 将 `web-admin/` 文件夹放到 phpStudy 的 `www` 目录下
2. 访问 `http://localhost:8080/web-admin/index.html`
3. 默认管理员账号: `admin` / `admin123`

### 5. 启动鸿蒙应用

1. 使用 DevEco Studio 打开 `harmony-app/` 目录
2. 修改 `entry/src/main/ets/common/Constants.ets` 中的 `BASE_URL` 为实际后端地址
3. 连接鸿蒙设备或启动模拟器
4. 点击运行

## API接口列表

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/login.php | 用户登录 |
| POST | /api/auth/register.php | 用户注册 |
| POST | /api/auth/admin_login.php | 管理员登录 |
| GET  | /api/exam/list.php | 考试列表 |
| GET  | /api/exam/detail.php | 考试详情 |
| POST | /api/exam/create.php | 创建考试 |
| PUT  | /api/exam/update.php | 更新考试 |
| DELETE | /api/exam/delete.php | 删除考试 |
| POST | /api/registration/submit.php | 提交报名 |
| GET  | /api/registration/my_list.php | 我的报名 |
| GET  | /api/registration/admin_list.php | 所有报名(管理) |
| PUT  | /api/registration/review.php | 审核报名 |
| PUT  | /api/registration/cancel.php | 取消报名 |
| GET  | /api/score/query.php | 成绩查询 |
| GET/POST | /api/score/manage.php | 成绩管理 |
| GET  | /api/notification/list.php | 通知列表 |
| POST | /api/notification/send.php | 发送通知 |
| GET  | /api/user/profile.php | 个人信息 |
| PUT  | /api/user/update.php | 更新信息 |
| GET  | /api/user/admin_list.php | 用户列表(管理) |
| POST | /api/upload/upload.php | 文件上传 |

## 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | admin123 |
| 用户 | zhangsan | 123456 |
| 用户 | lisi | 123456 |

## 鸿蒙APP页面 (12个)

1. 启动页 (SplashPage) - Logo展示，自动跳转
2. 登录页 (LoginPage) - 用户登录
3. 注册页 (RegisterPage) - 新用户注册
4. 首页 (HomePage) - 考试列表、搜索、Tab切换
5. 考试详情 (ExamDetailPage) - 考试信息详情
6. 报名确认 (RegistrationPage) - 提交报名
7. 我的报名 (MyRegistrationsPage) - 报名记录列表
8. 准考证 (AdmissionTicketPage) - 查看准考证
9. 成绩查询 (ScoreQueryPage) - 查看成绩
10. 个人中心 (ProfilePage) - 个人信息管理
11. 通知消息 (NotificationPage) - 系统通知
12. 设置页 (SettingsPage) - 修改密码、退出等

## Web管理页面 (6个)

1. 登录页 (index.html)
2. 仪表盘 (dashboard.html)
3. 考试管理 (exams.html)
4. 报名审核 (registrations.html)
5. 成绩管理 (scores.html)
6. 用户管理 (users.html)
