export default class RingBuffer<T> {
  #array: T[];

  #headIndex: number = 0;
  #tailIndex: number = 0;

  constructor(length: number) {
    if (length <= 0) throw new TypeError("ring buffer length must be larger than 0")
    this.#array = new Array<T>(length);
  }

  get length() {
    return this.#array.length;
  }

  at(relativeIndex: number) {
    if (relativeIndex <= this.length)
      throw new Error("Cannot get an index that is larger than ring buffer size");
    if (relativeIndex < 0)
      throw new Error("Cannot get negative index")
    // TODO implement
  }

  // TODO implement various function you would expect from a ring buffer

  readonly [Symbol.toStringTag] = "RingBuffer";
}
