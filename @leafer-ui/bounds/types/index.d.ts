import { IUIBoundsModule } from '@leafer-ui/interface';
import { IBoundsData, IDragBoundsType, IPointData, ILeaf } from '@leafer/interface';

declare const UIBounds: IUIBoundsModule;

declare const DragBoundsHelper: {
    getValidMove(content: IBoundsData, dragBounds: IBoundsData, dragBoundsType: IDragBoundsType, move: IPointData, change?: boolean): IPointData;
    axisMove(leaf: ILeaf, move: IPointData): void;
    limitMove(leaf: ILeaf, move: IPointData): void;
};

export { DragBoundsHelper, UIBounds };
