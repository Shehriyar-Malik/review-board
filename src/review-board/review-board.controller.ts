import { Body, Controller, Post } from '@hazeljs/core';
import { ReviewBoardService } from './review-board.service';

@Controller('review-board')
export class ReviewBoardController {
  constructor(private readonly board: ReviewBoardService) {}

  @Post('run')
  async run(@Body() body: { draft: string }) {
    const result = await this.board.run(body.draft);
    return {
      output: result.state.output ?? result.response,
      success: result.success,
      nodeTrace: result.steps.map((s) => s.nodeId),
      steps: result.steps.map((s) => ({
        nodeId: s.nodeId,
        nodeType: s.nodeType,
        duration: s.duration,
      })),
    };
  }
}
