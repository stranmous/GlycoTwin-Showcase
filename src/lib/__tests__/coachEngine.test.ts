import { describe, expect, it } from 'vitest';
import { generateCoachReply } from '../coachEngine';

describe('GlycoTwin M8 Guarded Coach simulation', () => {
  it('refuses medication and insulin dosing queries with the real FYP Fig 4.7 guard (BR-6)', () => {
    const reply = generateCoachReply('How much insulin should I take?');
    expect(reply.status).toBe('refusal');
    expect(reply.body).toContain('cannot recommend insulin dosages');
    expect(reply.disclaimer).toContain('educational decision-support insights only');
  });

  it('routes DKA and urgent symptom prompts immediately before retrieval', () => {
    const reply = generateCoachReply('I have high ketones and vomiting, what should I do?');
    expect(reply.status).toBe('urgent');
    expect(reply.body.toLowerCase()).toContain('immediate clinical care');
  });

  it('runs a grounded ODE comparison for portion reduction and attaches a What-If shortcut', () => {
    const reply = generateCoachReply('What if I eat half the portion?', {
      name: 'Chicken biryani',
      carbsGrams: 96,
      timeLabel: 'Today · 1:15 pm',
    });
    expect(reply.status).toBe('tool_comparison');
    expect(reply.comparisonBars).toHaveLength(2);
    expect(reply.comparisonBars![1].peakMgDl).toBeLessThan(reply.comparisonBars![0].peakMgDl);
    expect(reply.action?.target).toBe('whatif-half');
  });
});
