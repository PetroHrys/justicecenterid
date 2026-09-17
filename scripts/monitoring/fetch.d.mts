import type { MonitoringPolicy } from '../../src/monitoring/types';
import type { TransportResult } from '../../src/monitoring/observe';
import type { SafetyVerdict } from '../../src/monitoring/url-safety';

/**
 * The transport boundary, typed.
 *
 * `fetch.mjs` is plain JavaScript because it is a script, not application code — but the value
 * it hands to the pure layer is the pure layer's own input type, and leaving that untyped meant
 * a `failure` string could drift away from the union the classifier switches on. The
 * declaration makes the boundary a compile-time contract rather than a convention.
 */
export declare const USER_AGENT: string;

export interface SafetyAssessors {
  assessUrl: (url: string) => SafetyVerdict;
  assessRedirect: (target: string, hopsSoFar: number, maxRedirects: number) => SafetyVerdict;
  assessAddress: (address: string) => SafetyVerdict;
}

export declare function observeUrl(
  url: string,
  policy: MonitoringPolicy,
  deps: SafetyAssessors,
): Promise<TransportResult>;
