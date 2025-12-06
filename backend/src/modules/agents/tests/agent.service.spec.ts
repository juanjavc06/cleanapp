import { NotFoundException } from '@nestjs/common'
import { AgentService } from '../application/services/agent.service'
import { AgentRepository } from '../domain/repositories/agent.repository'
import { Agent } from '../domain/entities/agent.entity'

// Simple mock for UserService (only needed for getAgentUserCopy, not used here)
const mockUserService: any = {
  findUserById: jest.fn(),
}

function makeRepoMock() {
  return {
    create: jest.fn(),
    findAll: jest.fn(),
    findPaginated: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  } as unknown as jest.Mocked<AgentRepository>
}

function sampleAgent(overrides: Partial<Agent> = {}): Agent {
  return {
    _id: overrides._id ?? 'a1',
    userId: overrides.userId ?? 'u1',
    name: overrides.name ?? 'Agent One',
    active: overrides.active ?? true,
  }
}

describe('AgentService CRUD', () => {
  let service: AgentService
  let repo: jest.Mocked<AgentRepository>

  beforeEach(() => {
    repo = makeRepoMock() as any
    service = new AgentService(mockUserService, repo)
  })

  it('creates an agent', async () => {
    const created = sampleAgent()
    ;(repo.create as any).mockResolvedValue(created)

    const result = await service.create({ userId: 'u1', name: 'Agent One', active: true })

    expect(repo.create).toHaveBeenCalled()
    expect(result).toEqual(created)
  })

  it('lists agents (paginated)', async () => {
    const data = [sampleAgent()]
    ;(repo.findPaginated as any).mockResolvedValue({
      data,
      meta: { total: 1, limit: 10, pages: 1, page: 1 },
    })

    const res = await service.getAgents({ page: 1, limit: 10 }) as any
    expect(res.data).toHaveLength(1)
    expect(repo.findPaginated).toHaveBeenCalled()
  })

  it('finds by id (success)', async () => {
    const a = sampleAgent({ _id: 'a1' })
    ;(repo.findById as any).mockResolvedValue(a)

    const res = await service.findById('a1')
    expect(res).toEqual(a)
  })

  it('finds by id (not found)', async () => {
    ;(repo.findById as any).mockResolvedValue(null)
    await expect(service.findById('nope')).rejects.toBeInstanceOf(NotFoundException)
  })

  it('updates (success)', async () => {
    const updated = sampleAgent({ name: 'Updated' })
    ;(repo.update as any).mockResolvedValue(updated)

    const res = await service.update('a1', { name: 'Updated' })
    expect(res).toEqual(updated)
    expect(repo.update).toHaveBeenCalledWith('a1', { name: 'Updated' })
  })

  it('updates (not found)', async () => {
    ;(repo.update as any).mockResolvedValue(null)
    await expect(service.update('a1', { name: 'x' })).rejects.toBeInstanceOf(NotFoundException)
  })

  it('deletes (success)', async () => {
    const deleted = sampleAgent()
    ;(repo.delete as any).mockResolvedValue(deleted)

    const res = await service.delete('a1')
    expect(res).toEqual(deleted)
    expect(repo.delete).toHaveBeenCalledWith('a1')
  })

  it('deletes (not found)', async () => {
    ;(repo.delete as any).mockResolvedValue(null)
    await expect(service.delete('a1')).rejects.toBeInstanceOf(NotFoundException)
  })
})
