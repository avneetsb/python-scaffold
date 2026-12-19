import { describe, expect, it } from "vitest";
import { FrameCoalescer, changeDirection, flashAllowed } from "./streaming";

describe("changeDirection", () => {
  it("no previous value, or an unchanged value, has no direction", () => {
    expect(changeDirection(null, 5)).toBe("none");
    expect(changeDirection(5, 5)).toBe("none");
  });

  it("a rise is up and a fall is down", () => {
    expect(changeDirection(5, 6)).toBe("up");
    expect(changeDirection(6, 5)).toBe("down");
  });
});

describe("flashAllowed (at most 3 flashes in any 1000 ms window)", () => {
  it("blocks a fourth flash when three fired within the last second", () => {
    expect(flashAllowed([0, 100, 200], 300)).toBe(false);
  });

  it("allows a flash when only two fired within the last second", () => {
    expect(flashAllowed([0, 100], 300)).toBe(true);
  });

  it("the window slides: at 1001 ms the flash at 0 has expired, so two remain and one more is allowed", () => {
    expect(flashAllowed([0, 100, 200], 1001)).toBe(true);
  });

  it("an empty history allows a flash", () => {
    expect(flashAllowed([], 0)).toBe(true);
  });
});

describe("FrameCoalescer (one flush per frame, latest value)", () => {
  it("many pushes before a frame schedule one frame and flush only the last value", () => {
    const frames: Array<() => void> = [];
    const flushed: number[] = [];
    const c = new FrameCoalescer<number>(
      (fn) => frames.push(fn),
      (v) => flushed.push(v),
    );
    c.push(1);
    c.push(2);
    c.push(3);
    expect(frames).toHaveLength(1);
    expect(flushed).toEqual([]);
    frames[0]?.();
    expect(flushed).toEqual([3]);
  });

  it("a push after a flush schedules a new frame", () => {
    const frames: Array<() => void> = [];
    const flushed: number[] = [];
    const c = new FrameCoalescer<number>(
      (fn) => frames.push(fn),
      (v) => flushed.push(v),
    );
    c.push(1);
    frames[0]?.();
    c.push(2);
    expect(frames).toHaveLength(2);
    frames[1]?.();
    expect(flushed).toEqual([1, 2]);
  });
});
