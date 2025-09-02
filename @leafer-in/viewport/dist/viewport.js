this.LeaferIN = this.LeaferIN || {};

this.LeaferIN.viewport = function(exports, core) {
    "use strict";
    function addViewport(leafer, mergeConfig, custom) {
        addViewportConfig(leafer.parentApp ? leafer.parentApp : leafer, mergeConfig);
        if (leafer.isApp || custom) return;
        leafer.__eventIds.push(leafer.on_(core.MoveEvent.BEFORE_MOVE, e => {
            leafer.zoomLayer.move(leafer.getValidMove(e.moveX, e.moveY, false));
        }), leafer.on_(core.MoveEvent.END, e => {
            core.LeafHelper.animateMove(leafer.zoomLayer, leafer.getValidMove(e.moveX, e.moveY));
        }), leafer.on_(core.ZoomEvent.BEFORE_ZOOM, e => {
            const {zoomLayer: zoomLayer} = leafer;
            const changeScale = leafer.getValidScale(e.scale);
            if (changeScale !== 1) zoomLayer.scaleOfWorld(e, changeScale);
        }));
    }
    function addViewportConfig(leafer, mergeConfig) {
        const viewportConfig = {
            wheel: {
                preventDefault: true
            },
            touch: {
                preventDefault: true
            },
            pointer: {
                preventDefaultMenu: true
            }
        };
        if (mergeConfig) core.DataHelper.assign(viewportConfig, mergeConfig);
        core.DataHelper.assign(leafer.config, viewportConfig, leafer.userConfig);
    }
    function custom(leafer) {
        addViewport(leafer, null, true);
    }
    function design(leafer) {
        addViewport(leafer, {
            zoom: {
                min: .01,
                max: 256
            },
            move: {
                holdSpaceKey: true,
                holdMiddleKey: true
            }
        });
    }
    function document(leafer) {
        addViewport(leafer, {
            zoom: {
                min: 1
            },
            move: {
                scroll: "limit"
            }
        });
    }
    const debug = core.Debug.get("LeaferTypeCreator");
    const LeaferTypeCreator = {
        list: {},
        register(name, fn) {
            list[name] && debug.repeat(name);
            list[name] = fn;
        },
        run(name, leafer) {
            const fn = list[name];
            fn && fn(leafer);
        }
    };
    const {list: list, register: register} = LeaferTypeCreator;
    register("viewport", addViewport);
    register("custom", custom);
    register("design", design);
    register("document", document);
    const MultiTouchHelper = {
        getData(list) {
            const a = list[0], b = list[1];
            const lastCenter = core.PointHelper.getCenter(a.from, b.from);
            const center = core.PointHelper.getCenter(a.to, b.to);
            const move = {
                x: center.x - lastCenter.x,
                y: center.y - lastCenter.y
            };
            const lastDistance = core.PointHelper.getDistance(a.from, b.from);
            const distance = core.PointHelper.getDistance(a.to, b.to);
            const scale = distance / lastDistance;
            const rotation = core.PointHelper.getRotation(a.from, b.from, a.to, b.to);
            return {
                move: move,
                scale: scale,
                rotation: rotation,
                center: center
            };
        }
    };
    const {abs: abs$1, max: max} = Math, {sign: sign, within: within} = core.MathHelper;
    const WheelEventHelper = {
        getMove(event, config) {
            let {moveSpeed: moveSpeed} = config;
            let {deltaX: deltaX, deltaY: deltaY} = event;
            if (event.shiftKey && !deltaX) {
                deltaX = deltaY;
                deltaY = 0;
            }
            const absX = abs$1(deltaX), absY = abs$1(deltaY);
            if (absX > 50) deltaX = max(50, absX / 3) * sign(deltaX);
            if (absY > 50) deltaY = max(50, absY / 3) * sign(deltaY);
            return {
                x: -deltaX * moveSpeed * 2,
                y: -deltaY * moveSpeed * 2
            };
        },
        getScale(event, config) {
            let zoom;
            let scale = 1;
            let {zoomMode: zoomMode, zoomSpeed: zoomSpeed} = config;
            const delta = event.deltaY || event.deltaX;
            if (zoomMode) {
                zoom = zoomMode === "mouse" ? true : !event.deltaX && (core.Platform.intWheelDeltaY ? Math.abs(delta) > 17 : Math.ceil(delta) !== delta);
                if (event.shiftKey || event.metaKey || event.ctrlKey) zoom = true;
            } else {
                zoom = !event.shiftKey && (event.metaKey || event.ctrlKey);
            }
            if (zoom) {
                zoomSpeed = within(zoomSpeed, 0, 1);
                const min = event.deltaY ? config.delta.y : config.delta.x;
                scale = within(1 - delta / (min * 4) * zoomSpeed, .5, 1.5);
            }
            return scale;
        }
    };
    class Transformer {
        get transforming() {
            return !!(this.moveData || this.zoomData || this.rotateData);
        }
        constructor(interaction) {
            this.interaction = interaction;
        }
        move(data) {
            const {interaction: interaction} = this;
            if (!data.moveType) data.moveType = "move";
            if (!this.moveData) {
                this.setPath(data);
                this.moveData = Object.assign(Object.assign({}, data), {
                    moveX: 0,
                    moveY: 0
                });
                interaction.emit(core.MoveEvent.START, this.moveData);
            }
            data.path = this.moveData.path;
            interaction.emit(core.MoveEvent.BEFORE_MOVE, data);
            interaction.emit(core.MoveEvent.MOVE, data);
            this.transformEndWait();
        }
        zoom(data) {
            const {interaction: interaction} = this;
            if (!this.zoomData) {
                this.setPath(data);
                this.zoomData = Object.assign(Object.assign({}, data), {
                    scale: 1
                });
                interaction.emit(core.ZoomEvent.START, this.zoomData);
            }
            data.path = this.zoomData.path;
            interaction.emit(core.ZoomEvent.BEFORE_ZOOM, data);
            interaction.emit(core.ZoomEvent.ZOOM, data);
            this.transformEndWait();
        }
        rotate(data) {
            const {interaction: interaction} = this;
            if (!this.rotateData) {
                this.setPath(data);
                this.rotateData = Object.assign(Object.assign({}, data), {
                    rotation: 0
                });
                interaction.emit(core.RotateEvent.START, this.rotateData);
            }
            data.path = this.rotateData.path;
            interaction.emit(core.RotateEvent.BEFORE_ROTATE, data);
            interaction.emit(core.RotateEvent.ROTATE, data);
            this.transformEndWait();
        }
        setPath(data) {
            const {interaction: interaction} = this;
            const {path: path} = interaction.selector.getByPoint(data, interaction.hitRadius);
            data.path = path;
            interaction.cancelHover();
        }
        transformEndWait() {
            clearTimeout(this.transformTimer);
            this.transformTimer = setTimeout(() => {
                this.transformEnd();
            }, this.interaction.p.transformTime);
        }
        transformEnd() {
            const {interaction: interaction, moveData: moveData, zoomData: zoomData, rotateData: rotateData} = this;
            if (moveData) interaction.emit(core.MoveEvent.END, moveData);
            if (zoomData) interaction.emit(core.ZoomEvent.END, zoomData);
            if (rotateData) interaction.emit(core.RotateEvent.END, rotateData);
            this.reset();
        }
        reset() {
            this.zoomData = this.moveData = this.rotateData = null;
        }
        destroy() {
            this.reset();
        }
    }
    const leafer = core.Leafer.prototype;
    const bounds = new core.Bounds, move = new core.Point;
    leafer.initType = function(type) {
        LeaferTypeCreator.run(type, this);
    };
    leafer.getValidMove = function(moveX, moveY, checkLimit = true) {
        const {scroll: scroll, disabled: disabled} = this.app.config.move;
        move.set(moveX, moveY);
        if (scroll) {
            const type = scroll === true ? "" : scroll;
            if (type.includes("x")) move.y = 0; else if (type.includes("y")) move.x = 0; else Math.abs(move.x) > Math.abs(move.y) ? move.y = 0 : move.x = 0;
            if (checkLimit && type.includes("limit")) {
                bounds.set(this.__world).addPoint(this.zoomLayer);
                core.DragBoundsHelper.getValidMove(bounds, this.canvas.bounds, "inner", move, true);
                if (type.includes("x")) move.y = 0; else if (type.includes("y")) move.x = 0;
            }
        }
        return {
            x: disabled ? 0 : move.x,
            y: disabled ? 0 : move.y
        };
    };
    leafer.getValidScale = function(changeScale) {
        const {scaleX: scaleX} = this.zoomLayer.__, {min: min, max: max, disabled: disabled} = this.app.config.zoom, absScale = Math.abs(scaleX * changeScale);
        if (min && absScale < min) changeScale = min / scaleX; else if (max && absScale > max) changeScale = max / scaleX;
        return disabled ? 1 : changeScale;
    };
    function getMoveEventData(move, event) {
        return Object.assign(Object.assign({}, event), {
            moveX: move.x,
            moveY: move.y
        });
    }
    function getRotateEventData(rotation, event) {
        return Object.assign(Object.assign({}, event), {
            rotation: rotation
        });
    }
    function getZoomEventData(scale, event) {
        return Object.assign(Object.assign({}, event), {
            scale: scale
        });
    }
    const interaction = core.InteractionBase.prototype;
    interaction.createTransformer = function() {
        this.transformer = new Transformer(this);
    };
    interaction.move = function(data) {
        this.transformer.move(data);
    };
    interaction.zoom = function(data) {
        this.transformer.zoom(data);
    };
    interaction.rotate = function(data) {
        this.transformer.rotate(data);
    };
    interaction.transformEnd = function() {
        this.transformer.transformEnd();
    };
    interaction.wheel = function(data) {
        const {wheel: wheel, pointer: pointer} = this.config, {posDeltaSpeed: posDeltaSpeed, negDeltaSpeed: negDeltaSpeed} = wheel;
        if (wheel.disabled) return;
        if (data.deltaX > 0) posDeltaSpeed && (data.deltaX *= posDeltaSpeed); else negDeltaSpeed && (data.deltaX *= negDeltaSpeed);
        if (data.deltaY > 0) posDeltaSpeed && (data.deltaY *= posDeltaSpeed); else negDeltaSpeed && (data.deltaY *= negDeltaSpeed);
        const scale = wheel.getScale ? wheel.getScale(data, wheel) : WheelEventHelper.getScale(data, wheel);
        if (scale !== 1) this.zoom(getZoomEventData(scale, data)); else {
            const move = wheel.getMove ? wheel.getMove(data, wheel) : WheelEventHelper.getMove(data, wheel);
            if (pointer.snap) core.PointHelper.round(move);
            this.move(getMoveEventData(move, data));
        }
    };
    interaction.multiTouch = function(data, list) {
        if (this.config.multiTouch.disabled) return;
        const {move: move, rotation: rotation, scale: scale, center: center} = MultiTouchHelper.getData(list);
        Object.assign(data, center);
        data.multiTouch = true;
        this.pointerWaitCancel();
        this.rotate(getRotateEventData(rotation, data));
        this.zoom(getZoomEventData(scale, data));
        this.move(getMoveEventData(move, data));
    };
    const dragger = core.Dragger.prototype;
    const {abs: abs} = Math;
    dragger.checkDragEndAnimate = function(data, speed) {
        const {moveX: moveX, moveY: moveY} = this.dragData;
        const absMoveX = abs(moveX), absMoveY = abs(moveY), minMove = speed ? 1 : .1;
        const dragAnimate = this.canAnimate && this.moving && (absMoveX > minMove || absMoveY > minMove) && this.interaction.m.dragAnimate;
        if (dragAnimate) {
            const inertia = data.pointerType === "touch" ? 3 : 1, maxMove = 70;
            speed = speed ? core.isNumber(dragAnimate) ? dragAnimate : .95 : inertia;
            if (absMoveX * speed > maxMove) speed = maxMove / absMoveX; else if (absMoveY * speed > maxMove) speed = maxMove / absMoveY;
            data = Object.assign({}, data);
            core.PointHelper.move(data, moveX * speed, moveY * speed);
            this.drag(data);
            this.animate(() => {
                this.dragEnd(data, 1);
            });
        }
        return dragAnimate;
    };
    dragger.animate = function(func, off) {
        const animateWait = func || this.animateWait;
        if (animateWait) this.interaction.target.nextRender(animateWait, null, off);
        this.animateWait = func;
    };
    dragger.checkDragOut = function(data) {
        const {interaction: interaction} = this;
        this.autoMoveCancel();
        if (this.dragging && !interaction.shrinkCanvasBounds.hitPoint(data)) this.autoMoveOnDragOut(data);
    };
    dragger.autoMoveOnDragOut = function(data) {
        const {interaction: interaction, downData: downData, canDragOut: canDragOut} = this;
        const {autoDistance: autoDistance, dragOut: dragOut} = interaction.m;
        if (!dragOut || !canDragOut || !autoDistance) return;
        const bounds = interaction.shrinkCanvasBounds;
        const {x: x, y: y} = bounds;
        const right = core.BoundsHelper.maxX(bounds);
        const bottom = core.BoundsHelper.maxY(bounds);
        const moveX = data.x < x ? autoDistance : right < data.x ? -autoDistance : 0;
        const moveY = data.y < y ? autoDistance : bottom < data.y ? -autoDistance : 0;
        let totalX = 0, totalY = 0;
        this.autoMoveTimer = setInterval(() => {
            totalX += moveX;
            totalY += moveY;
            core.PointHelper.move(downData, moveX, moveY);
            core.PointHelper.move(this.dragData, moveX, moveY);
            interaction.move(Object.assign(Object.assign({}, data), {
                moveX: moveX,
                moveY: moveY,
                totalX: totalX,
                totalY: totalY,
                moveType: "drag"
            }));
            interaction.pointerMoveReal(data);
        }, 10);
    };
    dragger.autoMoveCancel = function() {
        if (this.autoMoveTimer) {
            clearInterval(this.autoMoveTimer);
            this.autoMoveTimer = 0;
        }
    };
    core.Plugin.add("viewport");
    exports.LeaferTypeCreator = LeaferTypeCreator;
    exports.MultiTouchHelper = MultiTouchHelper;
    exports.Transformer = Transformer;
    exports.WheelEventHelper = WheelEventHelper;
    exports.addViewport = addViewport;
    exports.addViewportConfig = addViewportConfig;
    return exports;
}({}, LeaferUI);
