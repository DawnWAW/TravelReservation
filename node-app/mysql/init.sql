-- 设置字符集
SET NAMES utf8mb4;
-- 创建数据库
create schema if not exists db_tr; 

USE db_tr;

-- 创建数据表
create table if not exists Bus
(
    location varchar(20)    not null
        primary key,
    price    decimal(12, 2) not null,
    totalBus int default 0  not null,
    availBus int default 0  not null
)
    comment '巴士';

create table if not exists Customer
(
    customerName varchar(20) not null
        primary key,
    customerId   varchar(20) not null
);

create table if not exists Flight
(
    flightNum varchar(20)    not null
        primary key,
    fromCity  varchar(20)    null,
    arivCity  varchar(20)    null,
    price     decimal(12, 2) not null,
    totalSeat int default 0  not null,
    availSeat int default 0  not null
)
    comment '航班数据';

create table if not exists Hotel
(
    location  varchar(20)    not null
        primary key,
    price     decimal(12, 2) not null,
    totalRoom int default 0  not null,
    availRoom int default 0  not null
)
    comment '酒店';

create table if not exists Reservation
(
    customerName    varchar(20)      not null,
    reservationType tinyint unsigned not null comment '1: Flight, 2: Bus, 3: Hotel',
    reservationKey  varchar(60)      not null
        primary key
);

-- 插入测试数据
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('上海至北京', '上海', '北京', 341.00, 113, 112);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('上海至广州', '上海', '广州', 1102.00, 159, 158);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('上海至西安', '上海', '西安', 1173.00, 84, 83);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('上海至长沙', '上海', '长沙', 660.00, 96, 95);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('北京至上海', '北京', '上海', 1290.00, 97, 96);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('北京至广州', '北京', '广州', 866.00, 105, 104);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('北京至西安', '北京', '西安', 1136.00, 153, 152);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('北京至长沙', '北京', '长沙', 1093.00, 117, 116);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('广州至上海', '广州', '上海', 844.00, 127, 126);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('广州至北京', '广州', '北京', 501.00, 157, 156);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('广州至西安', '广州', '西安', 1230.00, 89, 88);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('广州至长沙', '广州', '长沙', 1159.00, 106, 105);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('西安至上海', '西安', '上海', 1257.00, 105, 104);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('西安至北京', '西安', '北京', 757.00, 149, 148);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('西安至广州', '西安', '广州', 362.00, 135, 134);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('西安至长沙', '西安', '长沙', 372.00, 100, 99);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('长沙至上海', '长沙', '上海', 1114.00, 128, 127);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('长沙至北京', '长沙', '北京', 1117.00, 100, 99);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('长沙至广州', '长沙', '广州', 500.00, 106, 105);
INSERT INTO db_tr.Flight (flightNum, fromCity, arivCity, price, totalSeat, availSeat) VALUES ('长沙至西安', '长沙', '西安', 746.00, 81, 80);

INSERT INTO db_tr.Bus (location, price, totalBus, availBus) VALUES ('上海', 45.00, 200, 199);
INSERT INTO db_tr.Bus (location, price, totalBus, availBus) VALUES ('北京', 45.00, 180, 179);
INSERT INTO db_tr.Bus (location, price, totalBus, availBus) VALUES ('广州', 28.00, 188, 187);
INSERT INTO db_tr.Bus (location, price, totalBus, availBus) VALUES ('西安', 31.00, 100, 99);
INSERT INTO db_tr.Bus (location, price, totalBus, availBus) VALUES ('长沙', 30.00, 200, 199);

INSERT INTO db_tr.Hotel (location, price, totalRoom, availRoom) VALUES ('上海', 449.00, 540, 539);
INSERT INTO db_tr.Hotel (location, price, totalRoom, availRoom) VALUES ('北京', 500.00, 999, 998);
INSERT INTO db_tr.Hotel (location, price, totalRoom, availRoom) VALUES ('广州', 228.00, 1002, 1001);
INSERT INTO db_tr.Hotel (location, price, totalRoom, availRoom) VALUES ('西安', 268.00, 798, 797);
INSERT INTO db_tr.Hotel (location, price, totalRoom, availRoom) VALUES ('长沙', 300.00, 500, 499);

INSERT INTO db_tr.Customer (customerName, customerId) VALUES ('user', '1234');
INSERT INTO db_tr.Customer (customerName, customerId) VALUES ('admin','1234');

INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-上海至北京-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-上海至广州-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-上海至西安-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-上海至长沙-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-北京至上海-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-北京至广州-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-北京至西安-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-北京至长沙-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-广州至上海-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-广州至北京-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-广州至西安-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-广州至长沙-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-西安至上海-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-西安至北京-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-西安至广州-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-西安至长沙-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-长沙至上海-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-长沙至北京-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-长沙至广州-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-长沙至西安-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 2, '2-上海-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 2, '2-北京-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 2, '2-广州-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 2, '2-西安-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 2, '2-长沙-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 3, '3-上海-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 3, '3-北京-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 3, '3-广州-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 3, '3-西安-user');
INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 3, '3-长沙-user');
