// https://stackoverflow.com/a/54520829
// https://github.com/microsoft/TypeScript/issues/48992
type KeysMatching<T, V> = {
  [K in keyof T]-?: T[K] extends V ? K : never;
}[keyof T];

type EnumValue = number | bigint;

/** The type that users should provide to the {@link createEnum} function */
export type EnumStructure = Readonly<Record<string, EnumValue>> & {
  toName?: never;
};

export type EnumType<T extends EnumStructure> = T & {
  toName<V extends T[keyof T] | (EnumValue & {})>(
    value: V,
  ): V extends T[keyof T] ? KeysMatching<T, V> : keyof T | undefined;
};

export function createEnum<T extends EnumStructure>(o: T): EnumType<T> {
  return Object.freeze(
    Object.create(null, {
      ...o,
      toName: (value: EnumValue) => {
        // TODO implement
      },
    }) as EnumType<T>,
  );
}
