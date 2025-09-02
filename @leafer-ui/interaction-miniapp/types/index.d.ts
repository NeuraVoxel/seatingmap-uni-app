import { IPointData, IKeepTouchData } from '@leafer/interface';
import { InteractionBase } from '@leafer-ui/core';

interface IClientPoint {
    clientX: number;
    clientY: number;
    x?: number;
    y?: number;
}
interface ITouch {
    readonly clientX: number;
    readonly clientY: number;
    readonly identifier: number;
    readonly pageX: number;
    readonly pageY: number;
    readonly x?: number;
    readonly y?: number;
}
declare class Interaction extends InteractionBase {
    protected useMultiTouch: boolean;
    protected useTouch: boolean;
    protected touches?: ITouch[];
    protected __listenEvents(): void;
    receive(e: any): void;
    getLocal(clientPoint: IClientPoint, updateClient?: boolean): IPointData;
    protected getTouches(touches: any): ITouch[];
    protected onTouchStart(e: TouchEvent): void;
    protected onTouchMove(e: TouchEvent): void;
    protected onTouchEnd(e: TouchEvent): void;
    protected onTouchCancel(): void;
    protected multiTouchStart(e: TouchEvent): void;
    protected multiTouchMove(e: TouchEvent): void;
    protected multiTouchEnd(): void;
    protected getKeepTouchList(old: ITouch[], touches: ITouch[]): IKeepTouchData[];
    protected getLocalTouchs(points: ITouch[]): IPointData[];
    destroy(): void;
}

export { Interaction };
