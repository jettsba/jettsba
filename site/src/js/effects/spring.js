// One step of a spring that comes to rest without overshoot, the result doesn't depend on the frame rate
export function springStep(position, velocity, target, stiffness, seconds) {
  const offset = position - target;
  const impulse = velocity + stiffness * offset;
  const decay = Math.exp(-stiffness * seconds);
  return [
    target + (offset + impulse * seconds) * decay,
    (velocity - stiffness * impulse * seconds) * decay,
  ];
}
