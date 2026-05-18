import { HazelModule } from '@hazeljs/core';
import { InspectorModule } from '@hazeljs/inspector';
import { AIModule } from '@hazeljs/ai';
import { AgentModule } from '@hazeljs/agent';
import { ConfigModule } from '@hazeljs/config';
import { CacheModule } from '@hazeljs/cache';
import { ChatController } from './ai/chat.controller';
import { aiEnhancedProvider } from './ai/ai-enhanced.provider';
import { HealthController } from './health.controller';

// Import agent classes BEFORE AgentModule to ensure @Agent decorators run first
import { AgentController, WeatherAgent } from './agent/agent.controller';
import { TravelController, TravelAgent, FactsAgent } from './agent/travel.controller';
import {
  ClassifierAgent,
  LegalReviewAgent,
  TechnicalReviewAgent,
  EditorialAgent,
} from './review-board/review-agents';
import { ReviewBoardService } from './review-board/review-board.service';
import { ReviewBoardController } from './review-board/review-board.controller';

@HazelModule({
  imports: [
    // Inspector - dev tools at /__hazel
    InspectorModule.forRoot({
      inspectorBasePath: '/__hazel',
      developmentOnly: true,
    }) as any,
    // Configuration module
    ConfigModule.forRoot({
      envFilePath: ['.env', '.env.local'],
      isGlobal: true,
    }) as any,
    // Cache Module
    CacheModule.forRoot({
      strategy: 'memory',
      isGlobal: true,
    }) as any,
    // AI Module with OpenAI provider (must come before AgentModule)
    AIModule,
    // Agent Module - auto-discovers @Agent decorated classes
    // LLM provider is auto-configured from AIEnhancedService (via AIModule)
    AgentModule.forRoot() as any,
  ],
  controllers: [
    ChatController,
    HealthController,
    AgentController,
    TravelController,
    ReviewBoardController,
  ],
  providers: [
    aiEnhancedProvider,
    WeatherAgent,
    TravelAgent,
    FactsAgent,
    ClassifierAgent,
    LegalReviewAgent,
    TechnicalReviewAgent,
    EditorialAgent,
    ReviewBoardService,
  ],
})
export class AppModule {}
