/**
 * The type IR `zod-to-ts.ts` builds, and its printer.
 *
 * Kept apart from the schema walker because the two change for different
 * reasons: the walker follows zod's inference rules, and this follows
 * TypeScript's — how a union is normalised, when a member needs parentheses,
 * how an intersection of objects is flattened.
 */

export type Node =
  | { k: "atom"; text: string }
  | { k: "union"; members: Node[] }
  | { k: "array"; el: Node; readonly: boolean }
  | { k: "tuple"; items: Node[]; rest: Node | null; readonly: boolean }
  | { k: "object"; props: Prop[]; index: Node | null; readonly: boolean }
  | { k: "record"; key: Node; value: Node; partial: boolean }
  | { k: "inter"; parts: Node[] };

export interface Prop {
  name: string;
  optional: boolean;
  type: Node;
}

export const atom = (text: string): Node => ({ k: "atom", text });
export const UNKNOWN = atom("unknown");
export const NEVER = atom("never");
export const UNDEFINED = atom("undefined");

/** Valid as a bare property name, so it needs no quotes. */
function propertyName(name: string): string {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name) ? name : JSON.stringify(name);
}

/** Flatten nested unions, drop `never`, dedupe by printed text. */
export function union(members: Node[]): Node {
  const flat: Node[] = [];
  const seen = new Set<string>();
  const visit = (node: Node): void => {
    if (node.k === "union") {
      node.members.forEach(visit);
      return;
    }
    if (node.k === "atom" && node.text === "never") return;
    const text = print(node, "");
    if (seen.has(text)) return;
    seen.add(text);
    flat.push(node);
  };
  members.forEach(visit);
  if (flat.length === 0) return NEVER;
  if (flat.length === 1) return flat[0];
  // `unknown` absorbs every other member, exactly as the checker reduces it.
  if (flat.some((m) => m.k === "atom" && m.text === "unknown")) return UNKNOWN;
  return { k: "union", members: flat };
}

export function withoutUndefined(node: Node): Node {
  if (node.k === "atom" && node.text === "undefined") return NEVER;
  if (node.k !== "union") return node;
  return union(node.members.filter((m) => !(m.k === "atom" && m.text === "undefined")));
}

/** Merge object parts of an intersection into one object; keep the rest as parts. */
export function intersect(parts: Node[], flattenObjects: boolean): Node {
  const flat = parts.flatMap((p) => (p.k === "inter" ? p.parts : [p]));
  // An intersection over a union distributes — `A & (B | C)` is `(A & B) | (A & C)`
  // — and that is the form `Wire`'s conditional walk produces on the received
  // side, so the flattening below has to see each arm on its own.
  const unionAt = flattenObjects ? flat.findIndex((p) => p.k === "union") : -1;
  if (unionAt >= 0) {
    const branch = flat[unionAt];
    if (branch.k === "union") {
      return union(
        branch.members.map((member) =>
          intersect(
            flat.map((p, i) => (i === unionAt ? member : p)),
            flattenObjects
          )
        )
      );
    }
  }
  if (flattenObjects && flat.every((p) => p.k === "object")) {
    const props = new Map<string, Prop>();
    let index: Node | null = null;
    for (const part of flat) {
      if (part.k !== "object") continue;
      for (const prop of part.props) {
        const prior = props.get(prop.name);
        props.set(
          prop.name,
          prior
            ? {
                name: prop.name,
                optional: prior.optional && prop.optional,
                type: { k: "inter", parts: [prior.type, prop.type] }
              }
            : prop
        );
      }
      if (part.index) index = index ? { k: "inter", parts: [index, part.index] } : part.index;
    }
    return { k: "object", props: [...props.values()], index, readonly: false };
  }
  return { k: "inter", parts: flat };
}

function needsParens(node: Node): boolean {
  return node.k === "union" || node.k === "inter";
}

/** Print a node. `indent` is the indentation of the line the node starts on. */
export function print(node: Node, indent: string): string {
  switch (node.k) {
    case "atom":
      return node.text;
    case "union":
      return node.members.map((m) => print(m, indent)).join(" | ");
    case "inter":
      return node.parts
        .map((p) => (p.k === "union" ? `(${print(p, indent)})` : print(p, indent)))
        .join(" & ");
    case "array": {
      const el = print(node.el, indent);
      const body = needsParens(node.el) ? `(${el})[]` : `${el}[]`;
      return node.readonly ? `readonly ${body}` : body;
    }
    case "tuple": {
      const items = node.items.map((i) => print(i, indent));
      if (node.rest) {
        const rest = print(node.rest, indent);
        items.push(`...${needsParens(node.rest) ? `(${rest})` : rest}[]`);
      }
      const body = `[${items.join(", ")}]`;
      return node.readonly ? `readonly ${body}` : body;
    }
    case "record": {
      const value = print(node.value, indent);
      if (node.partial) return `Partial<Record<${print(node.key, indent)}, ${value}>>`;
      // A string-keyed record is written as an index signature rather than as
      // `Record<string, V>`: a recursive alias may refer to itself through the
      // former and not through the latter (TS2456).
      if (node.key.k === "atom" && node.key.text === "string") {
        return `{ [key: string]: ${value} }`;
      }
      return `Record<${print(node.key, indent)}, ${value}>`;
    }
    case "object": {
      const inner = `${indent}  `;
      const lines = node.props.map(
        (p) =>
          `${inner}${node.readonly ? "readonly " : ""}${propertyName(p.name)}${p.optional ? "?" : ""}: ${print(p.type, inner)};`
      );
      if (node.index) lines.push(`${inner}[key: string]: ${print(node.index, inner)};`);
      return `{\n${lines.join("\n")}\n${indent}}`;
    }
  }
}
