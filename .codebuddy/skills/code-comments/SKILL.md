---
name: code-comments
description: 项目级常驻规则——在本仓库编写、修改或评审任何手写代码时，必须按 docs/CODE_COMMENTS.md 添加合理的中文注释（公开 API/DTO 文档注释、业务逻辑与状态迁移的「为什么」注释）。Migration、构建产物等生成代码除外。
user-invocable: false
---

# 代码中文注释（常驻规则）

## 触发

在本仓库生成、编写、修改或评审 `.cs` / `.ts` / `.tsx` 文件时自动适用，**不需要用户提醒**。用户没有提注释，也不得省略。

## 必做

1. 先读 `docs/CODE_COMMENTS.md`（规则唯一真源）。若本文件与真源冲突，以真源为准。
2. C#：public / protected 类型、方法、属性、接口成员，以及 Controller action、请求 / 响应 DTO 字段写 `/// <summary>` 等 XML 文档注释；业务不变量、边界、状态迁移、兼容处理写中文行内注释解释「为什么」。
3. TS/TSX：导出的函数、组件、hook 写 `/** ... */` JSDoc；权限判断、回跳校验、状态机写中文行内注释；`src/types/api.ts` 字段补中文说明。
4. 改代码就检查注释是否过时；注释与代码在同一次改动中完成。
5. **不补注释到**：EF Core Migration、`wwwroot/app/**`、lockfile、其他生成物。不写复述代码的无信息注释，不写无结论的 `TODO` / `FIXME`。
6. 注释中不得出现密码、令牌、连接串或个人信息。

## 完成检查

报告完成前自检：本次改动的每个文件是否都有必要的中文注释？公开 API / DTO 的中文说明能否被 OpenAPI 直接读出？关键业务判断是否有「为什么」？任一项缺失则先补齐再交付。
