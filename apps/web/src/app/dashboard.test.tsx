import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DashboardPage } from '@/app/dashboard'
import type { AuthenticatedUser } from '@/types/api'

const user: AuthenticatedUser = {
  id: 'student-id',
  displayName: '测试学员',
  roles: ['student'],
}

describe('DashboardPage', () => {
  it('renders the approved static student dashboard sample', () => {
    render(<DashboardPage user={user} />)

    expect(screen.getByText('静态示例数据')).toBeVisible()
    expect(screen.getByRole('heading', { name: /测试学员/ })).toBeVisible()

    const stats = screen.getByRole('region', { name: '学习概览' })
    expect(within(stats).getByText('本周学习时长')).toBeVisible()
    expect(within(stats).getByText('本周完成课程')).toBeVisible()
    expect(within(stats).getByText('待考认证')).toBeVisible()

    expect(
      screen.getByRole('heading', { name: '待学课程与进度' }),
    ).toBeVisible()
    expect(screen.getByText('信息安全意识与数据合规')).toBeVisible()
    expect(screen.getByText('微服务架构设计与 API 契约')).toBeVisible()
    expect(
      screen.getByText('AI 辅助编码实践：从提示词到可维护代码'),
    ).toBeVisible()
    expect(screen.getByText('培训公告与动态')).toBeVisible()
    expect(
      screen.getByText('2026 年度信息安全与保密认证考核'),
    ).toBeVisible()
  })

  it('does not imply that sample business actions are available', () => {
    render(<DashboardPage user={user} />)

    expect(
      screen.getAllByRole('button', { name: '继续学习，暂不可用' }),
    ).toHaveLength(3)
    expect(
      screen.getByRole('button', { name: '进入考场，暂不可用' }),
    ).toBeDisabled()
  })
})
