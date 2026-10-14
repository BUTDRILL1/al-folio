import { describe, it, expect } from 'vitest';
import { getStoryStage, getSegmentProgress, getCharacterState, STORY_STAGES } from '@/lib/story-timeline';

describe('Story Timeline Logic', () => {
  it('correctly maps continuous progress to discrete story stages', () => {
    expect(getStoryStage(0.0).name).toBe('INTRO');
    expect(getStoryStage(0.5).name).toBe('INTRO');
    expect(getStoryStage(1.0).name).toBe('DUAL_CIRCUIT');
    expect(getStoryStage(1.9).name).toBe('DUAL_CIRCUIT');
    expect(getStoryStage(2.0).name).toBe('SKILLS_SOCKET');
    expect(getStoryStage(3.0).name).toBe('BRANCH_CIRCUIT');
    expect(getStoryStage(4.0).name).toBe('CONTACT_LOOP');
    expect(getStoryStage(4.9).name).toBe('CONTACT_LOOP');
    expect(getStoryStage(5.0).name).toBe('CONTACT_LOOP');
    expect(getStoryStage(-1.0).name).toBe('INTRO');
    expect(getStoryStage(10.0).name).toBe('CONTACT_LOOP');
  });

  it('calculates segment progress linearly clamped between 0 and 1', () => {
    expect(getSegmentProgress(0.5, 0.0, 1.0)).toBeCloseTo(0.5);
    expect(getSegmentProgress(0.2, 0.2, 0.8)).toBe(0);
    expect(getSegmentProgress(0.8, 0.2, 0.8)).toBe(1);
    expect(getSegmentProgress(0.5, 0.2, 0.8)).toBeCloseTo(0.5);
    expect(getSegmentProgress(-0.5, 0.0, 1.0)).toBe(0);
    expect(getSegmentProgress(2.5, 0.0, 1.0)).toBe(1);
  });

  it('interpolates character pose and trajectory accurately', () => {
    const enterPose = getCharacterState(0.08, 0.9);
    expect(enterPose.pose).toBe('walk-1');
    expect(enterPose.cx).toBeGreaterThan(0.60);

    const walkPose = getCharacterState(0.25, 0.9);
    expect(walkPose.pose).toBe('walk-1');

    const sitPose = getCharacterState(0.5, 0.9);
    expect(sitPose.pose).toBe('sit');

    const seatedPose = getCharacterState(1.0, 0.9);
    expect(seatedPose.pose).toBe('seated');
    expect(seatedPose.cx).toBeCloseTo(0.495);

    const endPose = getCharacterState(4.5, 0.9);
    expect(endPose.pose).toBe('seated');
    expect(endPose.cx).toBeCloseTo(0.495);
  });

  it('all stage entries have descriptive labels', () => {
    Object.values(STORY_STAGES).forEach((stage) => {
      expect(stage.label.length).toBeGreaterThan(5);
    });
  });
});
