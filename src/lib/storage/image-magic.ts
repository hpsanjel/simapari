function matchesPrefix(bytes: Uint8Array, prefix: readonly number[], offset = 0): boolean {
  if (bytes.length < offset + prefix.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (bytes[offset + i] !== prefix[i]) return false;
  }
  return true;
}

export function matchesImageMagicBytes(bytes: Uint8Array, mimeType: string): boolean {
  switch (mimeType) {
    case "image/jpeg":
      return matchesPrefix(bytes, [0xff, 0xd8, 0xff]);

    case "image/png":
      return matchesPrefix(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

    case "image/gif":
      return (
        matchesPrefix(bytes, [0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) ||
        matchesPrefix(bytes, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61])
      );

    case "image/webp":
      return (
        matchesPrefix(bytes, [0x52, 0x49, 0x46, 0x46], 0) &&
        matchesPrefix(bytes, [0x57, 0x45, 0x42, 0x50], 8)
      );

    case "image/avif": {
      if (!matchesPrefix(bytes, [0x66, 0x74, 0x79, 0x70], 4)) {
        return false;
      }
      const brandWindow = new TextDecoder("ascii").decode(bytes.subarray(8, Math.min(bytes.length, 64)));
      return brandWindow.includes("avif") || brandWindow.includes("avis");
    }

    default:
      return false;
  }
}
