interface PlutusValidator {
  title: string;
  compiledCode: string;
  hash: string;
}

interface PlutusBlueprintJson {
  validators: PlutusValidator[];
}

declare module '*/plutus.json' {
  const content: PlutusBlueprintJson;
  export default content;
}