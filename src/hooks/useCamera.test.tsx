import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useCamera } from "./useCamera";

function installMediaDevices(getUserMedia: () => Promise<MediaStream>) {
  const mediaDevices = {
    getUserMedia: vi.fn(getUserMedia),
    enumerateDevices: vi.fn(async () => [{ kind: "videoinput", deviceId: "camera-1", label: "Test camera" }]),
  };
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: mediaDevices });
  return mediaDevices;
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "mediaDevices");
  vi.restoreAllMocks();
});

describe("useCamera", () => {
  it("reports denied camera permission clearly", async () => {
    installMediaDevices(async () => { throw new DOMException("denied", "NotAllowedError"); });
    const { result } = renderHook(() => useCamera());
    await act(async () => { await result.current.start(); });
    expect(result.current.state).toBe("error");
    expect(result.current.error).toMatch(/permission was denied/i);
  });

  it("stops acquired media tracks when the user stops the camera", async () => {
    const track = {
      stop: vi.fn(),
      getSettings: () => ({ deviceId: "camera-1" }),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
    const stream = { getTracks: () => [track], getVideoTracks: () => [track] } as unknown as MediaStream;
    installMediaDevices(async () => stream);
    const { result, unmount } = renderHook(() => useCamera());
    await act(async () => { await result.current.start(); });
    expect(result.current.state).toBe("active");
    expect(track.stop).not.toHaveBeenCalled();
    act(() => result.current.stop());
    expect(track.stop).toHaveBeenCalled();
    expect(result.current.state).toBe("idle");
    unmount();
  });

  it("stops a camera stream if permission resolves after the view unmounts", async () => {
    let resolveStream!: (stream: MediaStream) => void;
    const pending = new Promise<MediaStream>((resolve) => { resolveStream = resolve; });
    installMediaDevices(() => pending);
    const track = { stop: vi.fn() };
    const stream = { getTracks: () => [track], getVideoTracks: () => [track] } as unknown as MediaStream;
    const { result, unmount } = renderHook(() => useCamera());
    let startPromise!: Promise<void>;
    act(() => { startPromise = result.current.start(); });
    unmount();
    resolveStream(stream);
    await act(async () => { await startPromise; });
    expect(track.stop).toHaveBeenCalled();
  });
});
