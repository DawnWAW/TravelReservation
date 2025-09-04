import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase } from './database';
// import userRoutes from './routes/users';

dotenv.config();

const app = express();
const PORT = process.env.PORT; // 添加默认端口

// 中间件配置
app.use(cors()); // 启用CORS
app.use(express.json()); // 解析JSON请求体
app.use(express.urlencoded({ extended: true })); // 解析URL编码请求体

// 基本路由
app.get('/', (req, res) => {
    res.json({
        message: '后端服务运行正常',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// 健康检查端点
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', database: 'Connected' });
});

// API路由
// app.use('/api/users', userRoutes);

// 启动服务器
const startServer = async () => {
    try {
        // 初始化数据库
        await initDatabase();

        // 启动服务器
        app.listen(PORT, () => {
            console.log(`服务器运行在端口 ${PORT}`);
            console.log(`环境: ${process.env.NODE_ENV || 'development'}`);
            console.log(`访问地址: http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('启动服务器失败:', error);
        process.exit(1);
    }
};

startServer();