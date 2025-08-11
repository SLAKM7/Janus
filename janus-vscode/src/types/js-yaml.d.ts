declare module 'js-yaml' {
  export interface LoadOptions {
    filename?: string;
    onWarning?: (warning: Error) => void;
    schema?: any;
    json?: boolean;
  }

  export interface DumpOptions {
    indent?: number;
    noArrayIndent?: boolean;
    skipInvalid?: boolean;
    flowLevel?: number;
    styles?: any;
    schema?: any;
    sortKeys?: boolean | ((a: string, b: string) => number);
    lineWidth?: number;
    noRefs?: boolean;
    noCompatMode?: boolean;
    condenseFlow?: boolean;
  }

  export function load(str: string, options?: LoadOptions): any;
  export function loadAll(str: string, iterator?: (doc: any) => void, options?: LoadOptions): any;
  export function dump(object: any, options?: DumpOptions): string;
  export function safeLoad(str: string, options?: LoadOptions): any;
  export function safeDump(object: any, options?: DumpOptions): string;
}