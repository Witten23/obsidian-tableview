export interface TagColor {
  background: string;
  color: string;
}

const COLOR_PALETTE: TagColor[] = [
  { background: '#FED7AA', color: '#92400E' },
  { background: '#DDD6FE', color: '#5B21B6' },
  { background: '#BFDBFE', color: '#1E40AF' },
  { background: '#E5E7EB', color: '#374151' },
  { background: '#FEF3C7', color: '#92400E' },
  { background: '#FEE2E2', color: '#991B1B' },
  { background: '#D1FAE5', color: '#065F46' },
  { background: '#FBCFE8', color: '#9F1239' },
  { background: '#E0E7FF', color: '#3730A3' },
  { background: '#FEF9C3', color: '#854D0E' },
  { background: '#DBEAFE', color: '#1E3A8A' },
  { background: '#FCE7F3', color: '#831843' },
];

class TagColorManager {
  private colorMap: Map<string, TagColor> = new Map();
  private colorIndex = 0;

  assignColor(tagName: string): TagColor {
    if (this.colorMap.has(tagName)) {
      return this.colorMap.get(tagName)!;
    }

    const color = COLOR_PALETTE[this.colorIndex % COLOR_PALETTE.length];
    this.colorMap.set(tagName, color);
    this.colorIndex++;
    return color;
  }

  getColor(tagName: string): TagColor {
    if (!this.colorMap.has(tagName)) {
      return this.assignColor(tagName);
    }
    return this.colorMap.get(tagName)!;
  }

  setColor(tagName: string, color: TagColor): void {
    this.colorMap.set(tagName, color);
  }

  serialize(): string {
    const obj = Object.fromEntries(this.colorMap);
    return JSON.stringify(obj);
  }

  deserialize(data: string): void {
    try {
      const obj = JSON.parse(data);
      this.colorMap = new Map(Object.entries(obj));
      this.colorIndex = this.colorMap.size;
    } catch (e) {
      console.error('Failed to deserialize tag colors:', e);
    }
  }
}

export const tagColorManager = new TagColorManager();
