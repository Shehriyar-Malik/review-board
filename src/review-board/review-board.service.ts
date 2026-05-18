import { Service } from '@hazeljs/core';
import { AgentService } from '@hazeljs/agent';
import { buildReviewBoardGraph } from './review-board.graph';

@Service()
export class ReviewBoardService {
  private compiled: ReturnType<typeof buildReviewBoardGraph> | null = null;

  constructor(private readonly agentService: AgentService) {}

  async onModuleInit() {
    this.compiled = buildReviewBoardGraph(this.agentService);
  }

  async run(draft: string) {
    if (!this.compiled) throw new Error('Graph not initialized');
    return this.compiled.execute(draft, {
      initialData: { submittedAt: new Date().toISOString() },
    });
  }
}
