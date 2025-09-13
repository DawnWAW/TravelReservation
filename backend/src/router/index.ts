// routes/index.ts
import express from 'express';
import busRoutes from './BusRouter';
import flightRoutes from './FlightRouter';
import hotelRouter from "./HotelRouter";

// 可以继续导入其他路由
// import userRoutes from './users';
// import hotelRoutes from './hotels';

const router = express.Router();

// 注册路由
router.use('/buses', busRoutes);
router.use('/flights', flightRoutes);
router.use('/hotels', hotelRouter);
// router.use('/users', userRoutes);
// router.use('/hotels', hotelRoutes);

export default router;