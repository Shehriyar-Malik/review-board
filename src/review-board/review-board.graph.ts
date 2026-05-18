import { END, AgentService } from '@hazeljs/agent';
import type { GraphState } from '@hazeljs/agent';

export function buildReviewBoardGraph(agentService: AgentService) {
  const runtime = agentService.getRuntime();

  const graph = runtime
    .createGraph('review-board')
    .addNode('classifier', { type: 'agent', agentName: 'ClassifierAgent' })
    .addNode('route-prep', {
      type: 'function',
      fn: async (state: GraphState) => {
        const needsLegal = /guarantee|liability|privacy|gdpr/i.test(state.input);
        return { data: { ...state.data, needsLegal } };
      },
    })
    .addNode('parallel-reviews', {
      type: 'parallel',
      branches: ['legal', 'technical'],
    })
    .addNode('legal', { type: 'agent', agentName: 'LegalReviewAgent' })
    .addNode('technical', { type: 'agent', agentName: 'TechnicalReviewAgent' })
    .addNode('editorial', {
      type: 'agent',
      agentName: 'EditorialAgent',
      inputMapper: (state) => state.output ?? state.input,
    })
    .addNode('merge', {
      type: 'function',
      fn: async (state: GraphState) => ({
        output: state.output ?? state.input,
        data: { ...state.data, mergedAt: new Date().toISOString() },
      }),
    })
    .setEntryPoint('classifier')
    .addEdge('classifier', 'route-prep')
    .addConditionalEdge('route-prep', (state) =>
      state.data?.needsLegal === false ? 'technical' : 'parallel-reviews'
    )
    .addEdge('technical', 'editorial')
    .addEdge('parallel-reviews', 'editorial')
    .addEdge('editorial', 'merge')
    .addEdge('merge', END);

  return graph.compile();
}
