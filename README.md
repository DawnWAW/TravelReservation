## 1. 引言

-   系统需求概述
    -   基于MySQL，设计并实现一个简单的旅行预订系统。该系统涉及的信息有航班、大巴班车、宾馆房间和客户数据等信息。
-   开发环境与工具
    -   数据库: mysql  Ver 8.0.43-0ubuntu0.24.04.1 for Linux on x86_64 ((Ubuntu))
    -   后端: node v22.14.0
    -   前端: vite vue

## 2. 系统分析

### 2.1 功能需求

-   存储航班、大巴车、宾馆和客户数据
-   数据的增删改查
-   查询路线
-   检查路线的完整性

#### 功能性需求 (Functional Requirements)

| 功能模块       | 功能描述                                                     | 相关数据实体                              |
| :------------- | :----------------------------------------------------------- | :---------------------------------------- |
| **数据管理**   | 系统应允许管理员对基础数据进行增删改查（CRUD）操作。         | Flight, Hotel, Bus, Customer              |
|                | - **航班管理**: 添加新航班、更新航班信息（如价格、座位数）、删除航班。 |                                           |
|                | - **大巴管理**: 添加新大巴线路、更新大巴信息、删除大巴线路。 |                                           |
|                | - **宾馆管理**: 添加新宾馆、更新宾馆信息、删除宾馆。         |                                           |
|                | - **客户管理**: 注册新客户、查询客户信息。                   |                                           |
| **预订业务**   | 系统应允许客户预订旅行资源。                                 | Reservation, Flight, Hotel, Bus           |
|                | - 预订时需指定客户、预订类型（航班/大巴/宾馆）和具体资源。   |                                           |
|                | - 预订成功后，相应资源的 `numAvail`（可用数量）应自动减少。  |                                           |
|                | - 应保证数据一致性，如剩余座位数 + 预订数 = 总座位数。       |                                           |
| **查询业务**   | 系统应提供灵活的多条件查询功能。                             | Flight, Hotel, Bus, Customer, Reservation |
|                | - **资源查询**: 根据城市、地点、价格范围等查询可用航班、大巴、宾馆。 |                                           |
|                | - **客户查询**: 根据客户姓名查询其基本信息。                 |                                           |
|                | - **预订查询**: 查询所有预订记录或特定客户的预订记录。       |                                           |
| **行程查询**   | 系统应能查询**某个客户**的所有预订信息，并将其按时间或逻辑顺序组织，形成一条完整的旅行线路。 | Customer, Reservation, Flight, Hotel, Bus |
| **完整性检查** | 系统应能提供一个查询功能来验证预订行程是否连续, 对应路线的大巴和宾馆的预定情况 | Reservation, Flight, Hotel                |
| **其他功能**   | 用户登陆功能                                                 | Customer                                  |

#### 非功能性需求 (Non-Functional Requirements)

*   **性能需求**: 查询和预订操作的响应时间应在可接受范围内（如3秒内）。
*   **可靠性需求**: 数据库设计应保证数据的一致性，特别是在并发预订时，需要通过事务和锁机制防止数据错误（如超卖）。
*   **易用性需求**: 用户界面（无论是命令行还是图形界面）应清晰明了，操作逻辑简单，用户无需经过复杂培训即可使用基本功能。
*   **安全性需求** (基础): 实现简单的身份验证（如管理员登录），防止随意修改数据。

---

### **2.2 用例分析**

**1. 角色识别**

*   **客户 (Customer)**: 使用系统查询旅行资源、预订行程、查看自己的预订信息和旅行线路。
*   **管理员 (Admin)**: 负责维护系统的基础数据，包括管理航班、大巴、宾馆的信息，管理客户资料，并拥有所有查询权限。

**2. 用例图 (Use Case Diagram)**

![image-20250925112406580](./doc/assets/out/usecase/usecase.png)

**3. 核心用例详述**

**用例名称:** 预订资源

| 项    目       | 说    明                                                     |
| :------------- | :----------------------------------------------------------- |
| **用例**       | 预约                                                         |
| **参与者**     | 客户、管理员                                                 |
| **描述**       | 参与者为客户预订一个旅行资源（航班、宾馆或大巴）。           |
| **前置条件**   | 用户已登录；所需旅行资源仍有可用名额。                       |
| **后置条件**   | 创建一条新的预订记录；相应资源的`numAvail`减少1。            |
| **基本事件流** | 1. 参与者查询出对应预约项目<br />2. 系统显示相应类型的可用资源列表。<br>3. 参与者选择具体的资源（如航班号FK101）。<br>4. 参与者输入客户姓名。<br>5. 系统验证客户存在且资源可用。<br>6. 系统创建预订记录，更新数据库。<br>7. 系统显示预订成功信息。 |
| **备选事件流** | **5a. 客户不存在**: 系统提示错误，允许参与者注册新客户或重新输入。 |
| **业务规则**   | 预订必须保证数据一致性（`numAvail + 预订数 = numSeats/numRooms/numBus`）。 |

**用例名称:** 查询旅行线路

| 项    目       | 说    明                                                     |
| :------------- | :----------------------------------------------------------- |
| **用例**       | 查询旅行路线                                                 |
| **参与者**     | 客户、管理员                                                 |
| **描述**       | 参与者查询某一客户的所有预订信息，并以一种清晰的方式（如按时间顺序）展示其旅行线路。 |
| **前置条件**   | 无。                                                         |
| **后置条件**   | 无。                                                         |
| **基本事件流** | 1. 参与者选择“查询旅行线路”功能。<br>2. 系统查询该客户的所有预订记录（`Reservation`表）。<br>3. 系统根据`resvType`和`resvKey`，关联查询`Flight`、`Hotel`或`Bus`表，获取详细信息（如出发/到达城市、宾馆地点等）。<br>4. 系统将信息整合，根据航班信息显示旅行路线, 显示对应地点的大巴和宾馆预定信息给参与者。 |
| **备选事件流** | **2a. 无预订记录**: 系统显示“该客户暂无预订信息”。           |
| **业务规则**   | 旅行线路应能清晰地反映客户的行程安排。                       |

## 3. 数据库设计

### 3.1 概念结构设计

-   ER图

    ![ER](./doc/assets/out/Travel Reservation ER Diagram/Travel Reservation ER Diagram.png)
    
    ![](./doc/assets/ER-Diagram.drawio.png)

## 4. 系统设计

### **4.1 后端系统架构**

本系统采用经典的**三层架构**设计，实现了关注点分离，提高了代码的可维护性和可扩展性。具体分层如下：

1.  **路由层（Router/控制器层）**
    -   **位置**：`/router/module/` 目录下的各个Router文件（如`FlightRouter.ts`、`ReservationRouter.ts`）。
    -   **职责**：
        -   接收HTTP请求，是系统的**API端点**。
        -   进行请求参数的解析、校验和基本格式化。
        -   调用对应的业务逻辑层（Service）服务，并返回HTTP响应。
    -   该层不包含复杂的业务逻辑，只负责与Web框架（Express）的交互。
2.  **业务逻辑层（Service层）**
    -   **位置**：`/service/module/` 目录下的各个Service文件（如`FlightService.ts`、`ReservationService.ts`）。
    -   **职责**：
        -   实现系统的核心**业务规则**和用例流程（如预订流程、旅行线路生成逻辑）。
        -   协调多个DAO对象完成一个业务操作（例如，创建一个预订需要同时操作`ReservationDAO`和对应的资源DAO如`FlightDAO`，并确保数据一致性）。
        -   进行事务管理，确保相关数据库操作的原子性。
    -   该层是系统的大脑，包含了主要的业务逻辑。
3.  **数据访问层（DAO层）**
    -   **位置**：`/DAO/module/` 目录下的各个DAO文件（如`FlightDAO.ts`、`ReservationDAO.ts`）。
    -   **职责**：
        -   封装所有对数据库的**CRUD（增删改查）操作**。
        -   执行SQL语句，并将数据库结果转换为JavaScript/TypeScript对象。
        -   与底层数据库驱动（如`mysql2`或`pg`）直接交互。
    -   该层不关心业务逻辑，只负责数据的持久化。`/DAO/database.ts` 文件是数据库连接池的配置中心。

**数据流**：`HTTP Request -> Router -> Service -> DAO -> Database`。响应则按相反路径返回。

#### DAO层类图

<img src="./doc/assets/out/DAO/Travel System DAO Layer Class Diagram.png" style="zoom:200%;" />

#### Service层类图

<img src="./doc/assets/out/Service/Travel System Service Layer Class Diagram.png" style="zoom:200%;" />

#### 控制器层类图

![](./doc/assets/out/Router/Travel System Router Layer Class Diagram.png)

### 4.2 前端VUE设计

#### 1. 前端架构概述

本系统采用**Vue 3 + TypeScript + Vite**的技术栈，遵循现代前端开发的最佳实践，采用分层架构设计。

#### 2. 架构分层设计

##### 2.1 数据访问层（API Layer）

![](./doc/assets/out/frontendapi/Frontend API Architecture.png)

**设计特点：**

-   **统一的BaseApi基类**：封装HTTP请求逻辑，提供重试机制和错误处理
-   **模块化API设计**：每个业务模块有独立的API类，职责单一
-   **TypeScript支持**：完整的类型定义，提高代码可靠性

##### 2.2 状态管理层（State Management）

**位置：** `src/stores/authStore.ts`

```ts
// 认证状态管理设计
return {
    // state
    isLoggedIn,
    user,
    loading,

    // getters
    getCustomerId,
    getCustomerName,
    isRememberMe,

    // actions
    login,
    logout,
    checkAuth
  }
// 使用Pinia进行状态管理，提供登录状态和用户信息管理
```

##### 2.3 路由层（Router Layer）

**位置：** `src/router/index.ts`

```ts
// 路由设计：支持页面导航和权限控制
const routes = [
  { path: '/', component: TravelReservationApp }, // 主应用界面
  { path: '/login', component: Login }, // 登录页面
  { path: '/route', component: Route } // 旅行路线页面
]
```

##### 2.4 组件层（Component Layer）

**位置：** `src/components/`

###### 2.4.1 登录组件模块

![](./doc/assets/Login Component.png)

###### 2.4.2 旅行预订主应用模块

![](./doc/assets/TravelReservation Components.png)

###### 2.4.3 旅行路线组件模块

![](./doc/assets/TravelRoute Components.png)

#### 3. 核心功能模块分析

##### 3.1 模块选择系统（ModuleSelect）

-   **功能**：提供不同业务模块的导航切换
-   **支持模块**：航班查询, 巴士查询, 酒店查询, 用户查询, 预约查询
-   **设计模式**：策略模式，根据不同模块加载对应的组件

##### 3.2 数据管理组件

-   **DataInsert**：统一的数据录入界面，支持表单验证
-   **DataEdit**：数据编辑功能，支持实时验证和保存
-   **InfoQuery**：高级查询功能，支持多条件组合搜索

##### 3.3 预订管理系统

-   **Reservation**：处理航班、酒店、巴士的预订操作
-   **事务性操作**：确保预订过程的原子性
-   **实时验证**：检查资源可用性

##### 3.4 旅行路线系统

-   **路线可视化**：展示客户的完整旅行路线
-   **完整性检查**：验证行程的逻辑一致性
-   **数据整合**：将分散的预订信息整合为连贯的路线

#### 4. 数据流设计

![](./doc/assets/Frontend Data Flow.png)

#### 5. 设计模式应用

##### 5.1 组合模式（Composite Pattern）

-   **应用**：TravelReservationApp组合多个功能组件
-   **优点**：支持灵活的模块组合和扩展

##### 5.2 策略模式（Strategy Pattern）

-   **应用**：不同业务模块使用相同的接口但不同的实现
-   **优点**：易于添加新的功能模块

##### 5.3 观察者模式（Observer Pattern）

-   **应用**：状态管理（authStore）和组件间的数据同步
-   **优点**：实现响应式数据更新

#### 6. 用户体验设计

##### 6.1 界面设计原则

-   **一致性**：统一的UI组件和交互模式
-   **反馈性**：实时操作反馈和状态提示
-   **容错性**：完善的错误处理和用户引导

##### 6.2 交互过程

==用户登录 → 选择功能模块 → 执行操作 → 查看结果==

#### 7. 技术特色

1.  **TypeScript全面支持**：提供完整的类型安全
2.  **组件化开发**：高内聚、低耦合的组件设计
3.  **响应式设计**：适配不同屏幕尺寸
4.  **性能优化**：Vite构建工具，快速热更新
5.  **可维护性**：清晰的目录结构和代码规范

## 5. 系统实现

### 5.1 数据库实现

-   建表SQL语句

-   示例数据插入

    ```sql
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
    -- ...
    
    INSERT INTO db_tr.Bus (location, price, totalBus, availBus) VALUES ('上海', 45.00, 200, 199);
    -- ...
    
    INSERT INTO db_tr.Hotel (location, price, totalRoom, availRoom) VALUES ('上海', 449.00, 540, 539);
    -- ...
    
    INSERT INTO db_tr.Customer (customerName, customerId) VALUES ('user', '1234');
    INSERT INTO db_tr.Customer (customerName, customerId) VALUES ('admin','1234');
    
    INSERT INTO db_tr.Reservation (customerName, reservationType, reservationKey) VALUES ('user', 1, '1-上海至北京-user');
    -- ...
    ```

### 5.2 功能模块实现

-   基础数据增删改查
-   预订功能实现（包括一致性检查）
-   旅游路线查询展示
-   线路完整性检查逻辑

>   [!TIP]
>
>   **github仓库**
>
>   https://gitee.com/DawnWAW/travel-reservation.git

## 6. 系统运行

### 1. 容器化部署方案

为确保系统具有良好的可移植性和环境一致性，本项目采用 **Docker容器化技术** 进行部署。通过Docker Compose将整个应用系统（包括前端、后端和数据库）封装为独立的服务单元，实现"一次构建，到处运行"的部署目标。

#### 1.1 Docker架构设计

```yaml
旅行预订系统Docker架构：
┌─────────────────────────────────────────────────────────────┐
│                    Docker Host                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                 Docker Compose                        │  │
│  │  ┌─────────────┐    ┌─────────────┐                   │  │
│  │  │   tr-app    │    │    mysql    │                   │  │
│  │  │  (Node.js)  │    │  (MySQL 8.0)│                   │  │
│  │  │             │    │             │                   │  │
│  │  │ 端口:16120  │    │  端口:3306   │                   │  │
│  │  │ 端口:16121  │    │             │                    │  │
│  │  └─────────────┘    └─────────────┘                   │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```



#### 1.2 多服务编排设计

本系统采用**多容器架构**，通过Docker Compose进行服务编排：

```
# 后端服务容器配置
服务组成：
1. tr-app服务：包含完整的Node.js前后端应用
2. mysql服务：独立的MySQL 8.0数据库实例
3. 数据持久化：使用Docker Volume保证数据安全
```

### 2. 容器配置详解

#### 1. 前后端应用容器配置

```dockerfile
# 基础镜像选择
FROM node:18-alpine  # 使用轻量级Node.js运行时

# 环境变量配置
ENV NODE_ENV=production    # 生产环境模式
ENV PORT=16120            # 后端服务端口
ENV DB_HOST=mysql         # 数据库主机（服务发现）
ENV DB_PORT=3306          # 数据库端口
ENV DB_NAME=db_tr         # 数据库名称
ENV DB_USER=TravelReservation  # 数据库用户
ENV DB_PASSWORD=16120     # 数据库密码

# 端口暴露策略
EXPOSE 16120  # 后端API服务端口
EXPOSE 16121  # 前端Web服务端口
```

#### 2. 数据库容器配置

```yaml
mysql:
  image: mysql:8.0  # 使用官方MySQL 8.0镜像
  environment:
    MYSQL_ROOT_PASSWORD: root          # 根用户密码
    MYSQL_DATABASE: db_tr              # 自动创建数据库
    MYSQL_USER: TravelReservation      # 应用专用用户
    MYSQL_PASSWORD: 16120              # 应用用户密码
  volumes:
    - mysql_data:/var/lib/mysql        # 数据持久化卷
    - ./mysql/init.sql:/docker-entrypoint-initdb.d/init.sql  # 初始化脚本
```

#### 3. docker compose配置

```yaml
services:
  tr-app:
    build: .
    image: tr-app
    ports:
      - "16120:16120"
      - "16121:16121"
    depends_on:
      - mysql
    restart: unless-stopped

  mysql:
    image: mysql:latest
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: db_tr
      MYSQL_USER: TravelReservation
      MYSQL_PASSWORD: 16120
    ports:
      - "16122:3306"
    volumes:
      - mysql_data:/var/lib/mysql
      - ./mysql/init.sql:/docker-entrypoint-initdb.d/init.sql  # 挂载初始化脚本
    restart: unless-stopped

volumes:
  mysql_data:
```

### 3. 系统运行

-   在安装了docker的linux环境下
-   使用start.sh脚本运行