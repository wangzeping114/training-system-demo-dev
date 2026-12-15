## 变更内容

<一句话；关联 `specs/001-<slug>/` 的 intent / spec / plan 编号。>

## 产物链

- [ ] `intent.md`（Accepted）
- [ ] `spec.md`（Approved；疑点已裁决）
- [ ] `plan.md`（Approved）
- [ ] `tasks.md`（相关任务已勾选）

## 变更文件

<与 plan.md "Files that change" 对齐；偏离写入 Deviation log。`wwwroot/app/**` 与 Migration 生成物不应手工改动。>

## 验证（必须贴原始输出，不许写"测试通过"）

```text
<pwsh ./scripts/verify.ps1 的完整输出>
```

## 检查清单

- [ ] 实现与测试在同一 PR；未修改既有断言
- [ ] 未修改生成物 / Migration / `wwwroot/app/**`
- [ ] 连接串、密码、令牌、个人信息未进入 diff
- [ ] 服务器部署方式未定，未创建实质部署配置
- [ ] 评审 findings 已处理或明确说明
