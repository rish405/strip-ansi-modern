import { describe, it, expect } from 'vitest';
import stripAnsi from '../src/index.ts';

describe('stripAnsi-modern', () => {
  it('strips simple SGR color sequences', () => {
    const input = "\x1B[31mRed\x1B[0m"; // red text then reset
    expect(stripAnsi(input)).toBe('Red');
  });

  it('strips nested and multiple sequences', () => {
    const input = "\x1B[1mBold \x1B[34mBlue\x1B[0m Text\x1B[0m";
    expect(stripAnsi(input)).toBe('Bold Blue Text');
  });

  it('leaves non-ANSI text unchanged', () => {
    const input = 'Hello, world! 123';
    expect(stripAnsi(input)).toBe('Hello, world! 123');
  });

  it('removes cursor movement and erase control sequences (CSI)', () => {
    const input = 'start' + "\x1B[2K" + ' end' + "\x1B[1A"; // Erase line and move cursor up
    expect(stripAnsi(input)).toBe('start end');
  });

  it('removes OSC sequences (like setting window title)', () => {
    const input = 'prefix' + "\x1B]0;My Title\x07" + 'suffix';
    expect(stripAnsi(input)).toBe('prefixsuffix');
  });
});
