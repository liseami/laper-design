import { describe, expect, it } from 'bun:test';
import {
  CARET,
  DUR,
  DUST,
  EASE,
  EASE_CSS,
  SCALE,
  SPRING,
  TRANSITION,
  VARIANTS,
  flyInVars,
} from '../motion';

describe('motion tokens', () => {
  it('defines a strictly ascending duration ladder', () => {
    const ordered = [
      DUR.xfast,
      DUR.fast,
      DUR.quick,
      DUR.base,
      DUR.gentle,
      DUR.slow,
      DUR.grand,
    ];
    for (let i = 1; i < ordered.length; i++) {
      expect(ordered[i]!).toBeGreaterThan(ordered[i - 1]!);
    }
  });

  it('enforces zero-overshoot law (y <= 1) on every cubic-bezier curve in EASE', () => {
    for (const [name, curve] of Object.entries(EASE)) {
      if (Array.isArray(curve)) {
        const [x1, y1, x2, y2] = curve;
        expect(x1).toBeGreaterThanOrEqual(0);
        expect(x1).toBeLessThanOrEqual(1);
        expect(x2).toBeGreaterThanOrEqual(0);
        expect(x2).toBeLessThanOrEqual(1);
        expect(y1).toBeLessThanOrEqual(1);
        expect(y2).toBeLessThanOrEqual(1);
        expect(EASE_CSS[name as keyof typeof EASE_CSS]).toBe(
          `cubic-bezier(${curve.join(', ')})`,
        );
      } else {
        expect(name).toBe('out');
        expect(EASE_CSS.out).toBe('ease-out');
      }
    }
  });

  it('enforces critical or overdamped springs (ζ >= 1) across every SPRING preset', () => {
    for (const [_name, spring] of Object.entries(SPRING)) {
      expect(spring.type).toBe('spring');
      const mass = 'mass' in spring ? spring.mass : 1;
      const zeta = spring.damping / (2 * Math.sqrt(spring.stiffness * mass));
      expect(zeta).toBeGreaterThanOrEqual(1);
    }
  });

  it('exports coherent TRANSITION, VARIANTS, SCALE, CARET, and DUST constants', () => {
    expect(Object.keys(TRANSITION)).toContain('enter');
    expect(Object.keys(TRANSITION)).toContain('dialog');
    expect(TRANSITION.layoutShift).toBe(SPRING.layoutSpring);

    expect(VARIANTS.dialogPop.initial.scale).toBe(0.9);
    expect(VARIANTS.dialogPop.animate.scale).toBe(1);
    expect(SCALE.hover).toBeGreaterThan(1);
    expect(SCALE.tap).toBeLessThan(1);

    expect(CARET.width).toBeGreaterThan(0);
    expect(CARET.rankFactors.length).toBe(4);
    expect(DUST.maxParticles).toBeGreaterThan(DUST.maxParticlesLow);
  });

  it('generates valid CSS custom properties from flyInVars', () => {
    const vars = flyInVars(14);
    expect(vars['--stagger-i']).toBe(2); // 14 % 12
    expect(vars['--stagger-step']).toBe('100ms');
    expect(String(vars['--fly-x'])).toMatch(/^-?\d+px$/);
    expect(String(vars['--fly-y'])).toMatch(/^-?\d+px$/);
    expect(String(vars['--fly-rot'])).toMatch(/^-?\d+(\.\d+)?deg$/);
    expect(String(vars['--fly-rx'])).toMatch(/^-?\d+(\.\d+)?deg$/);
    expect(String(vars['--fly-ry'])).toMatch(/^-?\d+(\.\d+)?deg$/);
  });
});
