import 'reflect-metadata';
import { AgentGraph, AgentState } from '@hazeljs/agent';
import { buildReviewBoardGraph } from './review-board.graph';

function makeAgentService() {
  const runtime = {
    execute: jest.fn(async (agentName: string) => ({
      executionId: 'exec_test',
      agentId: agentName,
      state: AgentState.COMPLETED,
      response: `${agentName} processed`,
      steps: [],
      metadata: {},
      duration: 1,
      completedAt: new Date(),
    })),
    getAgentMetadata: jest.fn(() => ({})),
    createGraph: (id: string) => new AgentGraph(id, runtime),
  };
  return { getRuntime: () => runtime };
}

describe('review-board graph', () => {
  it('routes regulated drafts through parallel reviews', async () => {
    const compiled = buildReviewBoardGraph(makeAgentService() as never);

    const result = await compiled.execute(
      'We guarantee zero downtime and unlimited liability transfer.'
    );

    expect(result.success).toBe(true);
    expect(result.steps.map((s) => s.nodeId)).toEqual([
      'classifier',
      'route-prep',
      'parallel-reviews',
      'editorial',
      'merge',
    ]);
  });

  it('routes general drafts through technical only', async () => {
    const compiled = buildReviewBoardGraph(makeAgentService() as never);

    const result = await compiled.execute('A short product update with no legal claims.');

    expect(result.success).toBe(true);
    expect(result.steps.map((s) => s.nodeId)).toEqual([
      'classifier',
      'route-prep',
      'technical',
      'editorial',
      'merge',
    ]);
  });
});
