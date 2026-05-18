import { Agent, Tool } from '@hazeljs/agent';

@Agent({
  name: 'ClassifierAgent',
  description: 'Classifies draft type and whether legal review is required',
  systemPrompt:
    'Return a short JSON-friendly classification. Set needsLegal true for guarantees, liability, or privacy topics.',
  maxSteps: 4,
})
export class ClassifierAgent {
  @Tool({
    description: 'Classify draft content',
    parameters: [
      { name: 'text', type: 'string', description: 'Draft text to classify', required: true },
    ],
  })
  async classify(input: { text: string }) {
    const needsLegal = /guarantee|liability|privacy|gdpr/i.test(input.text);
    return { needsLegal, docType: needsLegal ? 'regulated' : 'general' };
  }
}

@Agent({
  name: 'LegalReviewAgent',
  description: 'Flags policy, privacy, and contractual risk in draft content',
  systemPrompt:
    'You review text for legal and compliance risk. Cite specific phrases. Be concise.',
  maxSteps: 6,
})
export class LegalReviewAgent {
  @Tool({
    description: 'Return structured legal risk findings',
    parameters: [
      { name: 'text', type: 'string', description: 'Draft text to classify', required: true },
    ],
  })
  async review(input: { text: string }) {
    const findings: string[] = [];
    if (/guarantee/i.test(input.text)) findings.push('Unqualified uptime or outcome guarantee');
    if (/liability/i.test(input.text)) findings.push('Liability language requires legal review');
    if (/privacy|gdpr/i.test(input.text)) findings.push('Privacy-related claims detected');
    return {
      riskLevel: findings.length > 0 ? 'high' : 'low',
      findings,
    };
  }
}

@Agent({
  name: 'TechnicalReviewAgent',
  description: 'Checks technical accuracy and unsafe claims',
  systemPrompt:
    'You review technical claims. Flag anything that cannot be verified from the text alone.',
  maxSteps: 6,
})
export class TechnicalReviewAgent {
  @Tool({
    description: 'Return technical accuracy notes',
    parameters: [
      { name: 'text', type: 'string', description: 'Draft text to classify', required: true },
    ],
  })
  async review(input: { text: string }) {
    const notes: string[] = [];
    if (/99\.99|zero downtime|100%/i.test(input.text)) {
      notes.push('Quantitative uptime claim without SLA reference');
    }
    return { accurate: notes.length === 0, notes };
  }
}

@Agent({
  name: 'EditorialAgent',
  description: 'Improves clarity and tone for a professional audience',
  systemPrompt: 'You edit for clarity. Do not invent facts.',
  maxSteps: 6,
})
export class EditorialAgent {
  @Tool({
    description: 'Suggest editorial improvements',
    parameters: [
      { name: 'text', type: 'string', description: 'Draft text to classify', required: true },
    ],
  })
  async edit(input: { text: string }) {
    return {
      revised: input.text.trim(),
      changes: [] as string[],
    };
  }
}
