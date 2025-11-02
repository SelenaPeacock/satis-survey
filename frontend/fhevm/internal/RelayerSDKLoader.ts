import { FhevmWindowType } from "./fhevmTypes";
import { SDK_CDN_URL, SDK_LOCAL_URL } from "./constants";

type TraceType = (message?: unknown, ...optionalParams: unknown[]) => void;

export class RelayerSDKLoader {
  private _trace?: TraceType;
  constructor(options: { trace?: TraceType }) { this._trace = options.trace; }
  public isLoaded() {
    if (typeof window === "undefined") throw new Error("RelayerSDKLoader: browser only");
    return isFhevmWindowType(window, this._trace);
  }
  public load(): Promise<void> {
    if (typeof window === "undefined") return Promise.reject(new Error("RelayerSDKLoader: browser only"));
    if (isFhevmWindowType(window, this._trace)) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const existingScript = document.querySelector(`script[src="${SDK_CDN_URL}"],script[src="${SDK_LOCAL_URL}"]`);
      if (existingScript) {
        if (!isFhevmWindowType(window, this._trace)) reject(new Error("RelayerSDKLoader: invalid window.relayerSDK"));
        resolve();
        return;
      }

      const loadScript = (src: string) => new Promise<void>((res, rej) => {
        const script = document.createElement("script");
        script.src = src;
        script.type = "text/javascript";
        script.async = true;
        script.onload = () => {
          if (!isFhevmWindowType(window, this._trace)) {
            rej(new Error("RelayerSDKLoader: invalid relayerSDK after load"));
            return;
          }
          res();
        };
        script.onerror = () => rej(new Error(`RelayerSDKLoader: failed to load ${src}`));
        document.head.appendChild(script);
      });

      loadScript(SDK_CDN_URL)
        .then(resolve)
        .catch(() => loadScript(SDK_LOCAL_URL).then(resolve).catch(reject));
    });
  }
}

export function isFhevmWindowType(
  win: unknown,
  trace?: TraceType
): win is FhevmWindowType {
  if (typeof win !== "object" || win === null) { trace?.("window invalid"); return false; }
  if (!("relayerSDK" in (win as Record<string, unknown>))) { trace?.("missing relayerSDK"); return false; }
  const o = (win as unknown as FhevmWindowType).relayerSDK as unknown;
  if (typeof o !== "object" || o === null) return false;
  if (!("initSDK" in (o as Record<string, unknown>))) return false;
  if (!("createInstance" in (o as Record<string, unknown>))) return false;
  if (!("SepoliaConfig" in (o as Record<string, unknown>))) return false;
  return true;
}


