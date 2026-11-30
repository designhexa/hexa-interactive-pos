import type { ChosenOption, ExperienceDescriptor, VisualState } from '../core/types';
import { MAX_ICE } from '../core/contract';

/**
 * Pure mapping: business selections → visual state. Unknown options are
 * ignored, so adding a modifier (e.g. "Less Sugar") never breaks the viewer.
 */
export function resolveVisualState(descriptor: ExperienceDescriptor, chosen: ChosenOption[]): VisualState {
  const state = { ...descriptor.base };
  for (const c of chosen) {
    const patch = descriptor.bindings[`${c.groupId}:${c.optionId}`];
    if (patch) Object.assign(state, patch);
  }
  state.iceCount = Math.max(0, Math.min(MAX_ICE, Math.round(state.iceCount)));
  return state;
}
