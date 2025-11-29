/**
 * strip-ansi-modern
 * A modern, TypeScript-first implementation to strip ANSI escape sequences from strings.
 *
 * This regex covers:
 * - CSI sequences: ESC '[' ... final byte in '@'–'~' (includes SGR like 'm', cursor moves, erases, etc.)
 * - C1 CSI variant: 0x9B ... final byte in '@'–'~'
 * - OSC sequences: ESC ']' ... terminated by BEL (\x07) or ST (ESC '\\')
 * - DCS sequences: ESC 'P' ... terminated by BEL or ST
 * - PM sequences:  ESC '^' ... terminated by BEL or ST
 * - APC sequences: ESC '_' ... terminated by BEL or ST
 * - SS3 sequences: ESC 'O' + one final byte (function keys)
 *
 * The goal is correctness and compactness, removing control sequences commonly emitted by terminals and libraries.
 */

// CSI (Control Sequence Introducer) matcher: ESC '[' or 0x9B, then optional params+intermediates, then a final byte.
const CSI = /(?:\x1B\[[0-?]*[ -\/]*[@-~])|(?:\x9B[0-?]*[ -\/]*[@-~])/;

// OSC (Operating System Command): ESC ']' ... BEL or ST
const OSC = /\x1B\][^\x07\x1B]*(?:\x07|\x1B\\)/;

// DCS (Device Control String): ESC 'P' ... BEL or ST
const DCS = /\x1BP[^\x07\x1B]*(?:\x07|\x1B\\)/;

// PM (Privacy Message): ESC '^' ... BEL or ST
const PM = /\x1B\^[^\x07\x1B]*(?:\x07|\x1B\\)/;

// APC (Application Program Command): ESC '_' ... BEL or ST
const APC = /\x1B_[^\x07\x1B]*(?:\x07|\x1B\\)/;

// SS3 (Single Shift Select): ESC 'O' followed by one final byte in '@'–'~'
const SS3 = /\x1BO[@-~]/;

// Unified pattern combining the common ANSI/ECMA-48 sequences seen in terminals.
const ANSI_REGEX = new RegExp(
  [CSI.source, OSC.source, DCS.source, PM.source, APC.source, SS3.source].join('|'),
  'g'
);

/**
 * Remove ANSI escape sequences from the provided string.
 */
export function stripAnsi(input: string): string {
  if (input.length === 0) return input;
  return input.replace(ANSI_REGEX, '');
}

export default stripAnsi;

