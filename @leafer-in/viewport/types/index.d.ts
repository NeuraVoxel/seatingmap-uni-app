import { ILeaferTypeList, ILeaferTypeFunction, ILeaferBase, ILeaferConfig, IKeepTouchData, IMultiTouchData, IWheelEvent, IWheelConfig, IPointData, IMoveEvent, IZoomEvent, IRotateEvent, ITimer } from '@leafer-ui/interface';
import { InteractionBase } from '@leafer-ui/core';

declare const LeaferTypeCreator: {
    list: ILeaferTypeList;
    register(name: string, fn: ILeaferTypeFunction): void;
    run(name: string, leafer: ILeaferBase): void;
};

declare function addViewport(leafer: ILeaferBase, mergeConfig?: ILeaferConfig, custom?: boolean): void;
declare function addViewportConfig(leafer: ILeaferBase, mergeConfig?: ILeaferConfig): void;

declare const MultiTouchHelper: {
    getData(list: IKeepTouchData[]): IMultiTouchData;
};

declare const WheelEventHelper: {
    getMove(event: IWheelEvent, config: IWheelConfig): IPointData;
    getScale(event: IWheelEvent, config: IWheelConfig): number;
};

declare class Transformer {
    get transforming(): boolean;
    protected interaction: InteractionBase;
    protected moveData: IMoveEvent;
    protected zoomData: IZoomEvent;
    protected rotateData: IRotateEvent;
    protected transformTimer: ITimer;
    constructor(interaction: InteractionBase);
    move(data: IMoveEvent): void;
    zoom(data: IZoomEvent): void;
    rotate(data: IRotateEvent): void;
    setPath(data: any): void;
    protected transformEndWait(): void;
    transformEnd(): void;
    reset(): void;
    destroy(): void;
}

export { LeaferTypeCreator, MultiTouchHelper, Transformer, WheelEventHelper, addViewport, addViewportConfig };
