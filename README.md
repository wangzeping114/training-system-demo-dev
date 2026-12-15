# TrainingSystem Demo

## 本地启动

以下命令均在仓库根目录执行。首次运行前请准备好 [.NET、Node.js 和 pnpm](docs/TECH_STACK.md#1-选型总表本文是版本与选型的唯一真源)，并配置本地 SQL Server 连接字符串。

首次运行时，安装前端依赖：

```powershell
pnpm --dir apps\web install
```

分别打开两个终端，先启动后端：

```powershell
dotnet run --project apps\api\src\TrainingSystem.Api --launch-profile https
```

再启动前端：

```powershell
pnpm --dir apps\web dev
```

浏览器访问 [http://localhost:5173/app/](http://localhost:5173/app/)。前端将 API 请求代理到 `https://localhost:7152`。

更多命令见[常用命令与版本管理](docs/PROJECT_STRUCTURE.md#4-常用命令与版本管理)，本地运行约定见[架构文档](docs/ARCHITECTURE.md#4-前后端集成与本地运行)。

其他项目文档见[文档索引](docs/README.md)。
