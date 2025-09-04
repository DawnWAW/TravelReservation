import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// 创建数据库连接池
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// 初始化数据库表
export const initDatabase = async () => {
    try {
        const connection = await pool.getConnection();

        // 创建用户表
        // await connection.execute();

        console.log('数据库初始化成功');
        connection.release();
    } catch (error) {
        console.error('数据库初始化失败:', error);
    }
};

export default pool;