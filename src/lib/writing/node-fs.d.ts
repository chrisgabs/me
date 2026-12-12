// The project has no @types/node (adding it would retype timers in client code); the writing loader
// needs only this from Node, at build time.
declare module "node:fs" {
    export function existsSync(path: string): boolean;
}
