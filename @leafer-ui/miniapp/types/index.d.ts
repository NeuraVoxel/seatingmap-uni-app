export * from '@leafer-ui/interface';
import { ICanvasType, IObject } from '@leafer/interface';
export * from '@leafer/partner';
export * from '@leafer-ui/core';
export * from '@leafer-ui/interaction-miniapp';
export * from '@leafer-ui/partner';
export * from '@leafer/core';
export * from '@leafer/canvas-miniapp';
export * from '@leafer/image-miniapp';

declare function useCanvas(_canvasType: ICanvasType, app?: IObject): void;

export { useCanvas };
