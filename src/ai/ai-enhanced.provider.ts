import { AIEnhancedService } from '@hazeljs/ai';
import { CacheService } from '@hazeljs/cache';
import { TokenTracker } from '@hazeljs/ai/dist/tracking/token.tracker';
import { InMemoryUsageStore } from '@hazeljs/ai/dist/tracking/usage.store';

export const aiEnhancedProvider = {
  provide: AIEnhancedService,
  useFactory: (cache: CacheService) =>
    new AIEnhancedService(new TokenTracker(undefined, new InMemoryUsageStore()), cache),
  inject: [CacheService],
};
