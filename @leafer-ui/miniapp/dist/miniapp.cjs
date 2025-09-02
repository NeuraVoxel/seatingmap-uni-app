"use strict";

var core = require("@leafer/core");

var core$1 = require("@leafer-ui/core");

var draw = require("@leafer-ui/draw");

class LeaferCanvas extends core.LeaferCanvasBase {
    get allowBackgroundColor() {
        return false;
    }
    init() {
        const {config: config} = this;
        let view = config.view || config.canvas;
        if (view) {
            if (core.isString(view)) {
                if (view[0] !== "#") view = "#" + view;
                this.viewSelect = core.Platform.miniapp.select(view);
            } else if (view.fields) {
                this.viewSelect = view;
            } else {
                this.initView(view);
            }
            if (this.viewSelect) core.Platform.miniapp.getSizeView(this.viewSelect).then(sizeView => {
                this.initView(sizeView);
            });
        } else {
            this.initView();
        }
    }
    initView(view) {
        if (!view) {
            view = {};
            this.__createView();
        } else {
            this.view = view.view || view;
        }
        this.view.getContext ? this.__createContext() : this.unrealCanvas();
        const {width: width, height: height, pixelRatio: pixelRatio} = this.config;
        const size = {
            width: width || view.width,
            height: height || view.height,
            pixelRatio: pixelRatio
        };
        this.resize(size);
        if (this.context) {
            if (this.viewSelect) core.Platform.renderCanvas = this;
            if (this.context.roundRect) {
                this.roundRect = function(x, y, width, height, radius) {
                    this.context.roundRect(x, y, width, height, core.isNumber(radius) ? [ radius ] : radius);
                };
            }
            core.canvasPatch(this.context.__proto__);
        }
    }
    __createView() {
        this.view = core.Platform.origin.createCanvas(1, 1);
    }
    updateViewSize() {
        const {width: width, height: height, pixelRatio: pixelRatio} = this;
        this.view.width = Math.ceil(width * pixelRatio);
        this.view.height = Math.ceil(height * pixelRatio);
    }
    updateClientBounds(callback) {
        if (this.viewSelect) core.Platform.miniapp.getBounds(this.viewSelect).then(bounds => {
            this.clientBounds = bounds;
            if (callback) callback();
        });
    }
    startAutoLayout(autoBounds, listener) {
        this.resizeListener = listener;
        if (autoBounds) {
            this.checkSize = this.checkSize.bind(this);
            core.Platform.miniapp.onWindowResize(this.checkSize);
        }
    }
    checkSize() {
        if (this.viewSelect) {
            setTimeout(() => {
                this.updateClientBounds(() => {
                    const {width: width, height: height} = this.clientBounds;
                    const {pixelRatio: pixelRatio} = this;
                    const size = {
                        width: width,
                        height: height,
                        pixelRatio: pixelRatio
                    };
                    if (!this.isSameSize(size)) this.emitResize(size);
                });
            }, 500);
        }
    }
    stopAutoLayout() {
        this.autoLayout = false;
        this.resizeListener = null;
        core.Platform.miniapp.offWindowResize(this.checkSize);
    }
    unrealCanvas() {
        this.unreal = true;
    }
    emitResize(size) {
        const oldSize = {};
        core.DataHelper.copyAttrs(oldSize, this, core.canvasSizeAttrs);
        this.resize(size);
        if (!core.isUndefined(this.width)) this.resizeListener(new core.ResizeEvent(size, oldSize));
    }
}

const {mineType: mineType, fileType: fileType} = core.FileHelper;

Object.assign(core.Creator, {
    canvas: (options, manager) => new LeaferCanvas(options, manager),
    image: options => new core.LeaferImage(options)
});

function useCanvas(_canvasType, app) {
    core.Platform.origin = {
        createCanvas: (width, height, _format) => {
            const data = {
                type: "2d",
                width: width,
                height: height
            };
            return app.createOffscreenCanvas ? app.createOffscreenCanvas(data) : app.createOffScreenCanvas(data);
        },
        canvasToDataURL: (canvas, type, quality) => canvas.toDataURL(mineType(type), quality),
        canvasToBolb: (canvas, type, quality) => canvas.toBuffer(type, {
            quality: quality
        }),
        canvasSaveAs: (canvas, filePath, quality) => {
            let data = canvas.toDataURL(mineType(fileType(filePath)), quality);
            data = data.substring(data.indexOf("64,") + 3);
            return core.Platform.origin.download(data, filePath);
        },
        download(data, filePath) {
            return new Promise((resolve, reject) => {
                let toAlbum;
                if (!filePath.includes("/")) {
                    filePath = `${app.env.USER_DATA_PATH}/` + filePath;
                    toAlbum = true;
                }
                const fs = app.getFileSystemManager();
                fs.writeFile({
                    filePath: filePath,
                    data: data,
                    encoding: "base64",
                    success() {
                        if (toAlbum) {
                            core.Platform.miniapp.saveToAlbum(filePath).then(() => {
                                fs.unlink({
                                    filePath: filePath
                                });
                                resolve();
                            });
                        } else {
                            resolve();
                        }
                    },
                    fail(error) {
                        reject(error);
                    }
                });
            });
        },
        loadImage(src) {
            return new Promise((resolve, reject) => {
                const img = core.Platform.canvas.view.createImage();
                img.onload = () => {
                    resolve(img);
                };
                img.onerror = error => {
                    reject(error);
                };
                img.src = core.Platform.image.getRealURL(src);
            });
        },
        noRepeat: "repeat-x"
    };
    core.Platform.miniapp = {
        select(name) {
            return app.createSelectorQuery().select(name);
        },
        getBounds(select) {
            return new Promise(resolve => {
                select.boundingClientRect().exec(res => {
                    const rect = res[1];
                    resolve({
                        x: rect.top,
                        y: rect.left,
                        width: rect.width,
                        height: rect.height
                    });
                });
            });
        },
        getSizeView(select) {
            return new Promise(resolve => {
                select.fields({
                    node: true,
                    size: true
                }).exec(res => {
                    const data = res[0];
                    resolve({
                        view: data.node,
                        width: data.width,
                        height: data.height
                    });
                });
            });
        },
        saveToAlbum(path) {
            return new Promise(resolve => {
                app.getSetting({
                    success: res => {
                        if (res.authSetting["scope.writePhotosAlbum"]) {
                            app.saveImageToPhotosAlbum({
                                filePath: path,
                                success() {
                                    resolve(true);
                                }
                            });
                        } else {
                            app.authorize({
                                scope: "scope.writePhotosAlbum",
                                success: () => {
                                    app.saveImageToPhotosAlbum({
                                        filePath: path,
                                        success() {
                                            resolve(true);
                                        }
                                    });
                                },
                                fail: () => {}
                            });
                        }
                    }
                });
            });
        },
        onWindowResize(fun) {
            app.onWindowResize(fun);
        },
        offWindowResize(fun) {
            app.offWindowResize(fun);
        }
    };
    core.Platform.event = {
        stopDefault(_origin) {},
        stopNow(_origin) {},
        stop(_origin) {}
    };
    core.Platform.canvas = core.Creator.canvas();
    core.Platform.conicGradientSupport = !!core.Platform.canvas.context.createConicGradient;
}

core.Platform.name = "miniapp";

core.Platform.requestRender = function(render) {
    const {view: view} = core.Platform.renderCanvas || core.Platform.canvas;
    view.requestAnimationFrame ? view.requestAnimationFrame(render) : setTimeout(render, 16);
};

core.defineKey(core.Platform, "devicePixelRatio", {
    get() {
        return Math.max(1, wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : wx.getSystemInfoSync().pixelRatio);
    }
});

class Watcher {
    get childrenChanged() {
        return this.hasAdd || this.hasRemove || this.hasVisible;
    }
    get updatedList() {
        if (this.hasRemove) {
            const updatedList = new core.LeafList;
            this.__updatedList.list.forEach(item => {
                if (item.leafer) updatedList.add(item);
            });
            return updatedList;
        } else {
            return this.__updatedList;
        }
    }
    constructor(target, userConfig) {
        this.totalTimes = 0;
        this.config = {};
        this.__updatedList = new core.LeafList;
        this.target = target;
        if (userConfig) this.config = core.DataHelper.default(userConfig, this.config);
        this.__listenEvents();
    }
    start() {
        if (this.disabled) return;
        this.running = true;
    }
    stop() {
        this.running = false;
    }
    disable() {
        this.stop();
        this.__removeListenEvents();
        this.disabled = true;
    }
    update() {
        this.changed = true;
        if (this.running) this.target.emit(core.RenderEvent.REQUEST);
    }
    __onAttrChange(event) {
        this.__updatedList.add(event.target);
        this.update();
    }
    __onChildEvent(event) {
        if (event.type === core.ChildEvent.ADD) {
            this.hasAdd = true;
            this.__pushChild(event.child);
        } else {
            this.hasRemove = true;
            this.__updatedList.add(event.parent);
        }
        this.update();
    }
    __pushChild(child) {
        this.__updatedList.add(child);
        if (child.isBranch) this.__loopChildren(child);
    }
    __loopChildren(parent) {
        const {children: children} = parent;
        for (let i = 0, len = children.length; i < len; i++) this.__pushChild(children[i]);
    }
    __onRquestData() {
        this.target.emitEvent(new core.WatchEvent(core.WatchEvent.DATA, {
            updatedList: this.updatedList
        }));
        this.__updatedList = new core.LeafList;
        this.totalTimes++;
        this.changed = this.hasVisible = this.hasRemove = this.hasAdd = false;
    }
    __listenEvents() {
        this.__eventIds = [ this.target.on_([ [ core.PropertyEvent.CHANGE, this.__onAttrChange, this ], [ [ core.ChildEvent.ADD, core.ChildEvent.REMOVE ], this.__onChildEvent, this ], [ core.WatchEvent.REQUEST, this.__onRquestData, this ] ]) ];
    }
    __removeListenEvents() {
        this.target.off_(this.__eventIds);
    }
    destroy() {
        if (this.target) {
            this.stop();
            this.__removeListenEvents();
            this.target = this.__updatedList = null;
        }
    }
}

const {updateAllMatrix: updateAllMatrix$1, updateBounds: updateOneBounds, updateChange: updateOneChange} = core.LeafHelper;

const {pushAllChildBranch: pushAllChildBranch, pushAllParent: pushAllParent} = core.BranchHelper;

function updateMatrix(updateList, levelList) {
    let layout;
    updateList.list.forEach(leaf => {
        layout = leaf.__layout;
        if (levelList.without(leaf) && !layout.proxyZoom) {
            if (layout.matrixChanged) {
                updateAllMatrix$1(leaf, true);
                levelList.add(leaf);
                if (leaf.isBranch) pushAllChildBranch(leaf, levelList);
                pushAllParent(leaf, levelList);
            } else if (layout.boundsChanged) {
                levelList.add(leaf);
                if (leaf.isBranch) leaf.__tempNumber = 0;
                pushAllParent(leaf, levelList);
            }
        }
    });
}

function updateBounds(boundsList) {
    let list, branch, children;
    boundsList.sort(true);
    boundsList.levels.forEach(level => {
        list = boundsList.levelMap[level];
        for (let i = 0, len = list.length; i < len; i++) {
            branch = list[i];
            if (branch.isBranch && branch.__tempNumber) {
                children = branch.children;
                for (let j = 0, jLen = children.length; j < jLen; j++) {
                    if (!children[j].isBranch) {
                        updateOneBounds(children[j]);
                    }
                }
            }
            updateOneBounds(branch);
        }
    });
}

function updateChange(updateList) {
    updateList.list.forEach(updateOneChange);
}

const {worldBounds: worldBounds} = core.LeafBoundsHelper;

class LayoutBlockData {
    constructor(list) {
        this.updatedBounds = new core.Bounds;
        this.beforeBounds = new core.Bounds;
        this.afterBounds = new core.Bounds;
        if (core.isArray(list)) list = new core.LeafList(list);
        this.updatedList = list;
    }
    setBefore() {
        this.beforeBounds.setListWithFn(this.updatedList.list, worldBounds);
    }
    setAfter() {
        this.afterBounds.setListWithFn(this.updatedList.list, worldBounds);
        this.updatedBounds.setList([ this.beforeBounds, this.afterBounds ]);
    }
    merge(data) {
        this.updatedList.addList(data.updatedList.list);
        this.beforeBounds.add(data.beforeBounds);
        this.afterBounds.add(data.afterBounds);
        this.updatedBounds.add(data.updatedBounds);
    }
    destroy() {
        this.updatedList = null;
    }
}

const {updateAllMatrix: updateAllMatrix, updateAllChange: updateAllChange} = core.LeafHelper;

const debug$1 = core.Debug.get("Layouter");

class Layouter {
    constructor(target, userConfig) {
        this.totalTimes = 0;
        this.config = {};
        this.__levelList = new core.LeafLevelList;
        this.target = target;
        if (userConfig) this.config = core.DataHelper.default(userConfig, this.config);
        this.__listenEvents();
    }
    start() {
        if (this.disabled) return;
        this.running = true;
    }
    stop() {
        this.running = false;
    }
    disable() {
        this.stop();
        this.__removeListenEvents();
        this.disabled = true;
    }
    layout() {
        if (this.layouting || !this.running) return;
        const {target: target} = this;
        this.times = 0;
        try {
            target.emit(core.LayoutEvent.START);
            this.layoutOnce();
            target.emitEvent(new core.LayoutEvent(core.LayoutEvent.END, this.layoutedBlocks, this.times));
        } catch (e) {
            debug$1.error(e);
        }
        this.layoutedBlocks = null;
    }
    layoutAgain() {
        if (this.layouting) {
            this.waitAgain = true;
        } else {
            this.layoutOnce();
        }
    }
    layoutOnce() {
        if (this.layouting) return debug$1.warn("layouting");
        if (this.times > 3) return debug$1.warn("layout max times");
        this.times++;
        this.totalTimes++;
        this.layouting = true;
        this.target.emit(core.WatchEvent.REQUEST);
        if (this.totalTimes > 1) {
            this.partLayout();
        } else {
            this.fullLayout();
        }
        this.layouting = false;
        if (this.waitAgain) {
            this.waitAgain = false;
            this.layoutOnce();
        }
    }
    partLayout() {
        var _a;
        if (!((_a = this.__updatedList) === null || _a === void 0 ? void 0 : _a.length)) return;
        const t = core.Run.start("PartLayout");
        const {target: target, __updatedList: updateList} = this;
        const {BEFORE: BEFORE, LAYOUT: LAYOUT, AFTER: AFTER} = core.LayoutEvent;
        const blocks = this.getBlocks(updateList);
        blocks.forEach(item => item.setBefore());
        target.emitEvent(new core.LayoutEvent(BEFORE, blocks, this.times));
        this.extraBlock = null;
        updateList.sort();
        updateMatrix(updateList, this.__levelList);
        updateBounds(this.__levelList);
        updateChange(updateList);
        if (this.extraBlock) blocks.push(this.extraBlock);
        blocks.forEach(item => item.setAfter());
        target.emitEvent(new core.LayoutEvent(LAYOUT, blocks, this.times));
        target.emitEvent(new core.LayoutEvent(AFTER, blocks, this.times));
        this.addBlocks(blocks);
        this.__levelList.reset();
        this.__updatedList = null;
        core.Run.end(t);
    }
    fullLayout() {
        const t = core.Run.start("FullLayout");
        const {target: target} = this;
        const {BEFORE: BEFORE, LAYOUT: LAYOUT, AFTER: AFTER} = core.LayoutEvent;
        const blocks = this.getBlocks(new core.LeafList(target));
        target.emitEvent(new core.LayoutEvent(BEFORE, blocks, this.times));
        Layouter.fullLayout(target);
        blocks.forEach(item => {
            item.setAfter();
        });
        target.emitEvent(new core.LayoutEvent(LAYOUT, blocks, this.times));
        target.emitEvent(new core.LayoutEvent(AFTER, blocks, this.times));
        this.addBlocks(blocks);
        core.Run.end(t);
    }
    static fullLayout(target) {
        updateAllMatrix(target, true);
        if (target.isBranch) core.BranchHelper.updateBounds(target); else core.LeafHelper.updateBounds(target);
        updateAllChange(target);
    }
    addExtra(leaf) {
        if (!this.__updatedList.has(leaf)) {
            const {updatedList: updatedList, beforeBounds: beforeBounds} = this.extraBlock || (this.extraBlock = new LayoutBlockData([]));
            updatedList.length ? beforeBounds.add(leaf.__world) : beforeBounds.set(leaf.__world);
            updatedList.add(leaf);
        }
    }
    createBlock(data) {
        return new LayoutBlockData(data);
    }
    getBlocks(list) {
        return [ this.createBlock(list) ];
    }
    addBlocks(current) {
        this.layoutedBlocks ? this.layoutedBlocks.push(...current) : this.layoutedBlocks = current;
    }
    __onReceiveWatchData(event) {
        this.__updatedList = event.data.updatedList;
    }
    __listenEvents() {
        this.__eventIds = [ this.target.on_([ [ core.LayoutEvent.REQUEST, this.layout, this ], [ core.LayoutEvent.AGAIN, this.layoutAgain, this ], [ core.WatchEvent.DATA, this.__onReceiveWatchData, this ] ]) ];
    }
    __removeListenEvents() {
        this.target.off_(this.__eventIds);
    }
    destroy() {
        if (this.target) {
            this.stop();
            this.__removeListenEvents();
            this.target = this.config = null;
        }
    }
}

const debug = core.Debug.get("Renderer");

class Renderer {
    get needFill() {
        return !!(!this.canvas.allowBackgroundColor && this.config.fill);
    }
    constructor(target, canvas, userConfig) {
        this.FPS = 60;
        this.totalTimes = 0;
        this.times = 0;
        this.config = {
            usePartRender: true,
            maxFPS: 60
        };
        this.target = target;
        this.canvas = canvas;
        if (userConfig) this.config = core.DataHelper.default(userConfig, this.config);
        this.__listenEvents();
    }
    start() {
        this.running = true;
        this.update(false);
    }
    stop() {
        this.running = false;
    }
    update(change = true) {
        if (!this.changed) this.changed = change;
        this.__requestRender();
    }
    requestLayout() {
        this.target.emit(core.LayoutEvent.REQUEST);
    }
    checkRender() {
        if (this.running) {
            const {target: target} = this;
            if (target.isApp) {
                target.emit(core.RenderEvent.CHILD_START, target);
                target.children.forEach(leafer => {
                    leafer.renderer.FPS = this.FPS;
                    leafer.renderer.checkRender();
                });
                target.emit(core.RenderEvent.CHILD_END, target);
            }
            if (this.changed && this.canvas.view) this.render();
            this.target.emit(core.RenderEvent.NEXT);
        }
    }
    render(callback) {
        if (!(this.running && this.canvas.view)) return this.update();
        const {target: target} = this;
        this.times = 0;
        this.totalBounds = new core.Bounds;
        debug.log(target.innerName, "---\x3e");
        try {
            this.emitRender(core.RenderEvent.START);
            this.renderOnce(callback);
            this.emitRender(core.RenderEvent.END, this.totalBounds);
            core.ImageManager.clearRecycled();
        } catch (e) {
            this.rendering = false;
            debug.error(e);
        }
        debug.log("-------------|");
    }
    renderAgain() {
        if (this.rendering) {
            this.waitAgain = true;
        } else {
            this.renderOnce();
        }
    }
    renderOnce(callback) {
        if (this.rendering) return debug.warn("rendering");
        if (this.times > 3) return debug.warn("render max times");
        this.times++;
        this.totalTimes++;
        this.rendering = true;
        this.changed = false;
        this.renderBounds = new core.Bounds;
        this.renderOptions = {};
        if (callback) {
            this.emitRender(core.RenderEvent.BEFORE);
            callback();
        } else {
            this.requestLayout();
            if (this.ignore) {
                this.ignore = this.rendering = false;
                return;
            }
            this.emitRender(core.RenderEvent.BEFORE);
            if (this.config.usePartRender && this.totalTimes > 1) {
                this.partRender();
            } else {
                this.fullRender();
            }
        }
        this.emitRender(core.RenderEvent.RENDER, this.renderBounds, this.renderOptions);
        this.emitRender(core.RenderEvent.AFTER, this.renderBounds, this.renderOptions);
        this.updateBlocks = null;
        this.rendering = false;
        if (this.waitAgain) {
            this.waitAgain = false;
            this.renderOnce();
        }
    }
    partRender() {
        const {canvas: canvas, updateBlocks: list} = this;
        if (!list) return;
        this.mergeBlocks();
        list.forEach(block => {
            if (canvas.bounds.hit(block) && !block.isEmpty()) this.clipRender(block);
        });
    }
    clipRender(block) {
        const t = core.Run.start("PartRender");
        const {canvas: canvas} = this, bounds = block.getIntersect(canvas.bounds), realBounds = new core.Bounds(bounds);
        canvas.save();
        bounds.spread(Renderer.clipSpread).ceil();
        canvas.clearWorld(bounds);
        canvas.clipWorld(bounds);
        this.__render(bounds, realBounds);
        canvas.restore();
        core.Run.end(t);
    }
    fullRender() {
        const t = core.Run.start("FullRender");
        const {canvas: canvas} = this;
        canvas.save();
        canvas.clear();
        this.__render(canvas.bounds);
        canvas.restore();
        core.Run.end(t);
    }
    __render(bounds, realBounds) {
        const {canvas: canvas} = this, includes = bounds.includes(this.target.__world), options = includes ? {
            includes: includes
        } : {
            bounds: bounds,
            includes: includes
        };
        if (this.needFill) canvas.fillWorld(bounds, this.config.fill);
        if (core.Debug.showRepaint) core.Debug.drawRepaint(canvas, bounds);
        this.target.__render(canvas, options);
        this.renderBounds = realBounds = realBounds || bounds;
        this.renderOptions = options;
        this.totalBounds.isEmpty() ? this.totalBounds = realBounds : this.totalBounds.add(realBounds);
        canvas.updateRender(realBounds);
    }
    addBlock(block) {
        if (!this.updateBlocks) this.updateBlocks = [];
        this.updateBlocks.push(block);
    }
    mergeBlocks() {
        const {updateBlocks: list} = this;
        if (list) {
            const bounds = new core.Bounds;
            bounds.setList(list);
            list.length = 0;
            list.push(bounds);
        }
    }
    __requestRender() {
        const target = this.target;
        if (this.requestTime || !target) return;
        if (target.parentApp) return target.parentApp.requestRender(false);
        const requestTime = this.requestTime = Date.now();
        core.Platform.requestRender(() => {
            this.FPS = Math.min(60, Math.ceil(1e3 / (Date.now() - requestTime)));
            this.requestTime = 0;
            this.checkRender();
        });
    }
    __onResize(e) {
        if (this.canvas.unreal) return;
        if (e.bigger || !e.samePixelRatio) {
            const {width: width, height: height} = e.old;
            const bounds = new core.Bounds(0, 0, width, height);
            if (!bounds.includes(this.target.__world) || this.needFill || !e.samePixelRatio) {
                this.addBlock(this.canvas.bounds);
                this.target.forceUpdate("surface");
                return;
            }
        }
        this.addBlock(new core.Bounds(0, 0, 1, 1));
        this.update();
    }
    __onLayoutEnd(event) {
        if (event.data) event.data.map(item => {
            let empty;
            if (item.updatedList) item.updatedList.list.some(leaf => {
                empty = !leaf.__world.width || !leaf.__world.height;
                if (empty) {
                    if (!leaf.isLeafer) debug.tip(leaf.innerName, ": empty");
                    empty = !leaf.isBranch || leaf.isBranchLeaf;
                }
                return empty;
            });
            this.addBlock(empty ? this.canvas.bounds : item.updatedBounds);
        });
    }
    emitRender(type, bounds, options) {
        this.target.emitEvent(new core.RenderEvent(type, this.times, bounds, options));
    }
    __listenEvents() {
        this.__eventIds = [ this.target.on_([ [ core.RenderEvent.REQUEST, this.update, this ], [ core.LayoutEvent.END, this.__onLayoutEnd, this ], [ core.RenderEvent.AGAIN, this.renderAgain, this ], [ core.ResizeEvent.RESIZE, this.__onResize, this ] ]) ];
    }
    __removeListenEvents() {
        this.target.off_(this.__eventIds);
    }
    destroy() {
        if (this.target) {
            this.stop();
            this.__removeListenEvents();
            this.target = this.canvas = this.config = null;
        }
    }
}

Renderer.clipSpread = 10;

const {hitRadiusPoint: hitRadiusPoint} = core.BoundsHelper;

class Picker {
    constructor(target, selector) {
        this.target = target;
        this.selector = selector;
    }
    getByPoint(hitPoint, hitRadius, options) {
        if (!hitRadius) hitRadius = 0;
        if (!options) options = {};
        const through = options.through || false;
        const ignoreHittable = options.ignoreHittable || false;
        const target = options.target || this.target;
        this.exclude = options.exclude || null;
        this.point = {
            x: hitPoint.x,
            y: hitPoint.y,
            radiusX: hitRadius,
            radiusY: hitRadius
        };
        this.findList = new core.LeafList(options.findList);
        if (!options.findList) this.hitBranch(target.isBranchLeaf ? {
            children: [ target ]
        } : target);
        const {list: list} = this.findList;
        const leaf = this.getBestMatchLeaf(list, options.bottomList, ignoreHittable);
        const path = ignoreHittable ? this.getPath(leaf) : this.getHitablePath(leaf);
        this.clear();
        return through ? {
            path: path,
            target: leaf,
            throughPath: list.length ? this.getThroughPath(list) : path
        } : {
            path: path,
            target: leaf
        };
    }
    hitPoint(hitPoint, hitRadius, options) {
        return !!this.getByPoint(hitPoint, hitRadius, options).target;
    }
    getBestMatchLeaf(list, bottomList, ignoreHittable) {
        const findList = this.findList = new core.LeafList;
        if (list.length) {
            let find;
            const {x: x, y: y} = this.point;
            const point = {
                x: x,
                y: y,
                radiusX: 0,
                radiusY: 0
            };
            for (let i = 0, len = list.length; i < len; i++) {
                find = list[i];
                if (ignoreHittable || core.LeafHelper.worldHittable(find)) {
                    this.hitChild(find, point);
                    if (findList.length) {
                        if (find.isBranchLeaf && list.some(item => item !== find && core.LeafHelper.hasParent(item, find))) {
                            findList.reset();
                            break;
                        }
                        return findList.list[0];
                    }
                }
            }
        }
        if (bottomList) {
            for (let i = 0, len = bottomList.length; i < len; i++) {
                this.hitChild(bottomList[i].target, this.point, bottomList[i].proxy);
                if (findList.length) return findList.list[0];
            }
        }
        return ignoreHittable ? list[0] : list.find(item => core.LeafHelper.worldHittable(item));
    }
    getPath(leaf) {
        const path = new core.LeafList;
        while (leaf) {
            path.add(leaf);
            leaf = leaf.parent;
        }
        if (this.target) path.add(this.target);
        return path;
    }
    getHitablePath(leaf) {
        const path = this.getPath(leaf && leaf.hittable ? leaf : null);
        let item, hittablePath = new core.LeafList;
        for (let i = path.list.length - 1; i > -1; i--) {
            item = path.list[i];
            if (!item.__.hittable) break;
            hittablePath.addAt(item, 0);
            if (!item.__.hitChildren) break;
        }
        return hittablePath;
    }
    getThroughPath(list) {
        const throughPath = new core.LeafList;
        const pathList = [];
        for (let i = list.length - 1; i > -1; i--) {
            pathList.push(this.getPath(list[i]));
        }
        let path, nextPath, leaf;
        for (let i = 0, len = pathList.length; i < len; i++) {
            path = pathList[i], nextPath = pathList[i + 1];
            for (let j = 0, jLen = path.length; j < jLen; j++) {
                leaf = path.list[j];
                if (nextPath && nextPath.has(leaf)) break;
                throughPath.add(leaf);
            }
        }
        return throughPath;
    }
    hitBranch(branch) {
        this.eachFind(branch.children, branch.__onlyHitMask);
    }
    eachFind(children, hitMask) {
        let child, hit;
        const {point: point} = this, len = children.length;
        for (let i = len - 1; i > -1; i--) {
            child = children[i];
            if (!child.__.visible || hitMask && !child.__.mask) continue;
            hit = child.__.hitRadius ? true : hitRadiusPoint(child.__world, point);
            if (child.isBranch) {
                if (hit || child.__ignoreHitWorld) {
                    if (child.topChildren) this.eachFind(child.topChildren, false);
                    this.eachFind(child.children, child.__onlyHitMask);
                    if (child.isBranchLeaf) this.hitChild(child, point);
                }
            } else {
                if (hit) this.hitChild(child, point);
            }
        }
    }
    hitChild(child, point, proxy) {
        if (this.exclude && this.exclude.has(child)) return;
        if (child.__hitWorld(point)) {
            const {parent: parent} = child;
            if (parent && parent.__hasMask && !child.__.mask) {
                let findMasks = [], item;
                const {children: children} = parent;
                for (let i = 0, len = children.length; i < len; i++) {
                    item = children[i];
                    if (item.__.mask) findMasks.push(item);
                    if (item === child) {
                        if (findMasks && !findMasks.every(value => value.__hitWorld(point))) return;
                        break;
                    }
                }
            }
            this.findList.add(proxy || child);
        }
    }
    clear() {
        this.point = null;
        this.findList = null;
        this.exclude = null;
    }
    destroy() {
        this.clear();
    }
}

class Selector {
    constructor(target, userConfig) {
        this.config = {};
        if (userConfig) this.config = core.DataHelper.default(userConfig, this.config);
        this.picker = new Picker(this.target = target, this);
        this.finder = core.Creator.finder && core.Creator.finder();
    }
    getByPoint(hitPoint, hitRadius, options) {
        const {target: target, picker: picker} = this;
        if (core.Platform.backgrounder) target && target.updateLayout();
        return picker.getByPoint(hitPoint, hitRadius, options);
    }
    hitPoint(hitPoint, hitRadius, options) {
        return this.picker.hitPoint(hitPoint, hitRadius, options);
    }
    getBy(condition, branch, one, options) {
        return this.finder ? this.finder.getBy(condition, branch, one, options) : core.Plugin.need("find");
    }
    destroy() {
        this.picker.destroy();
        if (this.finder) this.finder.destroy();
    }
}

Object.assign(core.Creator, {
    watcher: (target, options) => new Watcher(target, options),
    layouter: (target, options) => new Layouter(target, options),
    renderer: (target, canvas, options) => new Renderer(target, canvas, options),
    selector: (target, options) => new Selector(target, options)
});

core.Platform.layout = Layouter.fullLayout;

const PointerEventHelper = {
    convertTouch(e, local) {
        const touch = PointerEventHelper.getTouch(e);
        const base = core$1.InteractionHelper.getBase(e);
        return Object.assign(Object.assign({}, base), {
            x: local.x,
            y: local.y,
            width: 1,
            height: 1,
            pointerType: "touch",
            multiTouch: e.touches.length > 1,
            pressure: touch.force || 1
        });
    },
    getTouch(e) {
        return e.touches[0] || e.changedTouches[0];
    }
};

class Interaction extends core$1.InteractionBase {
    __listenEvents() {
        super.__listenEvents();
        if (this.config.eventer) this.config.eventer.receiveEvent = this.receive.bind(this);
    }
    receive(e) {
        switch (e.type) {
          case "touchstart":
            this.onTouchStart(e);
            break;

          case "touchmove":
            this.onTouchMove(e);
            break;

          case "touchend":
            this.onTouchEnd(e);
            break;

          case "touchcancel":
            this.onTouchCancel();
        }
    }
    getLocal(clientPoint, updateClient) {
        return core$1.isUndefined(clientPoint.x) ? super.getLocal(clientPoint, updateClient) : {
            x: clientPoint.x,
            y: clientPoint.y
        };
    }
    getTouches(touches) {
        return touches;
    }
    onTouchStart(e) {
        this.multiTouchStart(e);
        const touch = PointerEventHelper.getTouch(e);
        this.pointerDown(PointerEventHelper.convertTouch(e, this.getLocal(touch, true)));
    }
    onTouchMove(e) {
        this.multiTouchMove(e);
        if (this.useMultiTouch) return;
        const touch = PointerEventHelper.getTouch(e);
        this.pointerMove(PointerEventHelper.convertTouch(e, this.getLocal(touch)));
    }
    onTouchEnd(e) {
        this.multiTouchEnd();
        const touch = PointerEventHelper.getTouch(e);
        this.pointerUp(PointerEventHelper.convertTouch(e, this.getLocal(touch)));
    }
    onTouchCancel() {
        this.pointerCancel();
    }
    multiTouchStart(e) {
        this.useMultiTouch = e.touches.length > 1;
        this.touches = this.useMultiTouch ? this.getTouches(e.touches) : undefined;
        if (this.useMultiTouch) this.pointerCancel();
    }
    multiTouchMove(e) {
        if (!this.useMultiTouch) return;
        if (e.touches.length > 1) {
            const touches = this.getTouches(e.touches);
            const list = this.getKeepTouchList(this.touches, touches);
            if (list.length > 1) {
                this.multiTouch(core$1.InteractionHelper.getBase(e), list);
                this.touches = touches;
            }
        }
    }
    multiTouchEnd() {
        this.touches = null;
        this.useMultiTouch = false;
        this.transformEnd();
    }
    getKeepTouchList(old, touches) {
        let to;
        const list = [];
        old.forEach(from => {
            to = touches.find(touch => touch.identifier === from.identifier);
            if (to) list.push({
                from: this.getLocal(from),
                to: this.getLocal(to)
            });
        });
        return list;
    }
    getLocalTouchs(points) {
        return points.map(point => this.getLocal(point));
    }
    destroy() {
        super.destroy();
        this.touches = null;
    }
}

function fillText(ui, canvas) {
    const data = ui.__, {rows: rows, decorationY: decorationY} = data.__textDrawData;
    if (data.__isPlacehold && data.placeholderColor) canvas.fillStyle = data.placeholderColor;
    let row;
    for (let i = 0, len = rows.length; i < len; i++) {
        row = rows[i];
        if (row.text) canvas.fillText(row.text, row.x, row.y); else if (row.data) row.data.forEach(charData => {
            canvas.fillText(charData.char, charData.x, row.y);
        });
    }
    if (decorationY) {
        const {decorationColor: decorationColor, decorationHeight: decorationHeight} = data.__textDrawData;
        if (decorationColor) canvas.fillStyle = decorationColor;
        rows.forEach(row => decorationY.forEach(value => canvas.fillRect(row.x, row.y + value, row.width, decorationHeight)));
    }
}

function fill(fill, ui, canvas) {
    canvas.fillStyle = fill;
    fillPathOrText(ui, canvas);
}

function fills(fills, ui, canvas) {
    let item;
    for (let i = 0, len = fills.length; i < len; i++) {
        item = fills[i];
        if (item.image) {
            if (draw.PaintImage.checkImage(ui, canvas, item, !ui.__.__font)) continue;
            if (!item.style) {
                if (!i && item.image.isPlacehold) ui.drawImagePlaceholder(canvas, item.image);
                continue;
            }
        }
        canvas.fillStyle = item.style;
        if (item.transform || item.scaleFixed) {
            canvas.save();
            if (item.transform) canvas.transform(item.transform);
            if (item.scaleFixed) {
                const {scaleX: scaleX, scaleY: scaleY} = ui.getRenderScaleData(true);
                if (item.scaleFixed === true || item.scaleFixed === "zoom-in" && scaleX > 1 && scaleY > 1) canvas.scale(1 / scaleX, 1 / scaleY);
            }
            if (item.blendMode) canvas.blendMode = item.blendMode;
            fillPathOrText(ui, canvas);
            canvas.restore();
        } else {
            if (item.blendMode) {
                canvas.saveBlendMode(item.blendMode);
                fillPathOrText(ui, canvas);
                canvas.restoreBlendMode();
            } else fillPathOrText(ui, canvas);
        }
    }
}

function fillPathOrText(ui, canvas) {
    ui.__.__font ? fillText(ui, canvas) : ui.__.windingRule ? canvas.fill(ui.__.windingRule) : canvas.fill();
}

function strokeText(stroke, ui, canvas) {
    switch (ui.__.strokeAlign) {
      case "center":
        drawCenter$1(stroke, 1, ui, canvas);
        break;

      case "inside":
        drawAlign(stroke, "inside", ui, canvas);
        break;

      case "outside":
        ui.__.__fillAfterStroke ? drawCenter$1(stroke, 2, ui, canvas) : drawAlign(stroke, "outside", ui, canvas);
        break;
    }
}

function drawCenter$1(stroke, strokeWidthScale, ui, canvas) {
    const data = ui.__;
    if (core.isObject(stroke)) {
        drawStrokesStyle(stroke, strokeWidthScale, true, ui, canvas);
    } else {
        canvas.setStroke(stroke, data.__strokeWidth * strokeWidthScale, data);
        drawTextStroke(ui, canvas);
    }
}

function drawAlign(stroke, align, ui, canvas) {
    const out = canvas.getSameCanvas(true, true);
    out.font = ui.__.__font;
    drawCenter$1(stroke, 2, ui, out);
    out.blendMode = align === "outside" ? "destination-out" : "destination-in";
    fillText(ui, out);
    out.blendMode = "normal";
    core.LeafHelper.copyCanvasByWorld(ui, canvas, out);
    out.recycle(ui.__nowWorld);
}

function drawTextStroke(ui, canvas) {
    let row, data = ui.__.__textDrawData;
    const {rows: rows, decorationY: decorationY} = data;
    for (let i = 0, len = rows.length; i < len; i++) {
        row = rows[i];
        if (row.text) canvas.strokeText(row.text, row.x, row.y); else if (row.data) row.data.forEach(charData => {
            canvas.strokeText(charData.char, charData.x, row.y);
        });
    }
    if (decorationY) {
        const {decorationHeight: decorationHeight} = data;
        rows.forEach(row => decorationY.forEach(value => canvas.strokeRect(row.x, row.y + value, row.width, decorationHeight)));
    }
}

function drawStrokesStyle(strokes, strokeWidthScale, isText, ui, canvas) {
    let item;
    const data = ui.__, {__hasMultiStrokeStyle: __hasMultiStrokeStyle} = data;
    __hasMultiStrokeStyle || canvas.setStroke(undefined, data.__strokeWidth * strokeWidthScale, data);
    for (let i = 0, len = strokes.length; i < len; i++) {
        item = strokes[i];
        if (item.image && draw.PaintImage.checkImage(ui, canvas, item, false)) continue;
        if (item.style) {
            if (__hasMultiStrokeStyle) {
                const {strokeStyle: strokeStyle} = item;
                strokeStyle ? canvas.setStroke(item.style, data.__getRealStrokeWidth(strokeStyle) * strokeWidthScale, data, strokeStyle) : canvas.setStroke(item.style, data.__strokeWidth * strokeWidthScale, data);
            } else canvas.strokeStyle = item.style;
            if (item.blendMode) {
                canvas.saveBlendMode(item.blendMode);
                isText ? drawTextStroke(ui, canvas) : canvas.stroke();
                canvas.restoreBlendMode();
            } else {
                isText ? drawTextStroke(ui, canvas) : canvas.stroke();
            }
        }
    }
}

function stroke(stroke, ui, canvas) {
    const data = ui.__;
    if (!data.__strokeWidth) return;
    if (data.__font) {
        strokeText(stroke, ui, canvas);
    } else {
        switch (data.strokeAlign) {
          case "center":
            drawCenter(stroke, 1, ui, canvas);
            break;

          case "inside":
            drawInside(stroke, ui, canvas);
            break;

          case "outside":
            drawOutside(stroke, ui, canvas);
            break;
        }
    }
}

function strokes(strokes, ui, canvas) {
    stroke(strokes, ui, canvas);
}

function drawCenter(stroke, strokeWidthScale, ui, canvas) {
    const data = ui.__;
    if (core.isObject(stroke)) {
        drawStrokesStyle(stroke, strokeWidthScale, false, ui, canvas);
    } else {
        canvas.setStroke(stroke, data.__strokeWidth * strokeWidthScale, data);
        canvas.stroke();
    }
    if (data.__useArrow) draw.Paint.strokeArrow(stroke, ui, canvas);
}

function drawInside(stroke, ui, canvas) {
    canvas.save();
    canvas.clipUI(ui);
    drawCenter(stroke, 2, ui, canvas);
    canvas.restore();
}

function drawOutside(stroke, ui, canvas) {
    const data = ui.__;
    if (data.__fillAfterStroke) {
        drawCenter(stroke, 2, ui, canvas);
    } else {
        const {renderBounds: renderBounds} = ui.__layout;
        const out = canvas.getSameCanvas(true, true);
        ui.__drawRenderPath(out);
        drawCenter(stroke, 2, ui, out);
        out.clipUI(data);
        out.clearWorld(renderBounds);
        core.LeafHelper.copyCanvasByWorld(ui, canvas, out);
        out.recycle(ui.__nowWorld);
    }
}

const {getSpread: getSpread, getOuterOf: getOuterOf, getByMove: getByMove, getIntersectData: getIntersectData} = core.BoundsHelper;

function shape(ui, current, options) {
    const canvas = current.getSameCanvas();
    const nowWorld = ui.__nowWorld, currentBounds = current.bounds;
    let bounds, matrix, fitMatrix, shapeBounds, worldCanvas;
    let {scaleX: scaleX, scaleY: scaleY} = ui.getRenderScaleData(true);
    if (currentBounds.includes(nowWorld)) {
        worldCanvas = canvas;
        bounds = shapeBounds = nowWorld;
    } else {
        const {renderShapeSpread: spread} = ui.__layout;
        let worldClipBounds;
        if (core.Platform.fullImageShadow) {
            worldClipBounds = nowWorld;
        } else {
            const spreadBounds = spread ? getSpread(currentBounds, scaleX === scaleY ? spread * scaleX : [ spread * scaleY, spread * scaleX ]) : currentBounds;
            worldClipBounds = getIntersectData(spreadBounds, nowWorld);
        }
        fitMatrix = currentBounds.getFitMatrix(worldClipBounds);
        let {a: fitScaleX, d: fitScaleY} = fitMatrix;
        if (fitMatrix.a < 1) {
            worldCanvas = current.getSameCanvas();
            ui.__renderShape(worldCanvas, options);
            scaleX *= fitScaleX;
            scaleY *= fitScaleY;
        }
        shapeBounds = getOuterOf(nowWorld, fitMatrix);
        bounds = getByMove(shapeBounds, -fitMatrix.e, -fitMatrix.f);
        const userMatrix = options.matrix;
        if (userMatrix) {
            matrix = new core.Matrix(fitMatrix);
            matrix.multiply(userMatrix);
            fitScaleX *= userMatrix.scaleX;
            fitScaleY *= userMatrix.scaleY;
        } else matrix = fitMatrix;
        matrix.withScale(fitScaleX, fitScaleY);
        options = Object.assign(Object.assign({}, options), {
            matrix: matrix
        });
    }
    ui.__renderShape(canvas, options);
    return {
        canvas: canvas,
        matrix: matrix,
        fitMatrix: fitMatrix,
        bounds: bounds,
        worldCanvas: worldCanvas,
        shapeBounds: shapeBounds,
        scaleX: scaleX,
        scaleY: scaleY
    };
}

let recycleMap;

const {stintSet: stintSet} = core.DataHelper, {hasTransparent: hasTransparent$1} = draw.ColorConvert;

function compute(attrName, ui) {
    const data = ui.__, leafPaints = [];
    let paints = data.__input[attrName], isAlphaPixel, isTransparent;
    if (!core.isArray(paints)) paints = [ paints ];
    recycleMap = draw.PaintImage.recycleImage(attrName, data);
    let maxChildStrokeWidth;
    for (let i = 0, len = paints.length, item; i < len; i++) {
        if (item = getLeafPaint(attrName, paints[i], ui)) {
            leafPaints.push(item);
            if (item.strokeStyle) {
                maxChildStrokeWidth || (maxChildStrokeWidth = 1);
                if (item.strokeStyle.strokeWidth) maxChildStrokeWidth = Math.max(maxChildStrokeWidth, item.strokeStyle.strokeWidth);
            }
        }
    }
    data["_" + attrName] = leafPaints.length ? leafPaints : undefined;
    if (leafPaints.length) {
        if (leafPaints.every(item => item.isTransparent)) {
            if (leafPaints.some(item => item.image)) isAlphaPixel = true;
            isTransparent = true;
        }
    }
    if (attrName === "fill") {
        stintSet(data, "__isAlphaPixelFill", isAlphaPixel);
        stintSet(data, "__isTransparentFill", isTransparent);
    } else {
        stintSet(data, "__isAlphaPixelStroke", isAlphaPixel);
        stintSet(data, "__isTransparentStroke", isTransparent);
        stintSet(data, "__hasMultiStrokeStyle", maxChildStrokeWidth);
    }
}

function getLeafPaint(attrName, paint, ui) {
    if (!core.isObject(paint) || paint.visible === false || paint.opacity === 0) return undefined;
    let data;
    const {boxBounds: boxBounds} = ui.__layout;
    switch (paint.type) {
      case "image":
        data = draw.PaintImage.image(ui, attrName, paint, boxBounds, !recycleMap || !recycleMap[paint.url]);
        break;

      case "linear":
        data = draw.PaintGradient.linearGradient(paint, boxBounds);
        break;

      case "radial":
        data = draw.PaintGradient.radialGradient(paint, boxBounds);
        break;

      case "angular":
        data = draw.PaintGradient.conicGradient(paint, boxBounds);
        break;

      case "solid":
        const {type: type, color: color, opacity: opacity} = paint;
        data = {
            type: type,
            style: draw.ColorConvert.string(color, opacity)
        };
        break;

      default:
        if (!core.isUndefined(paint.r)) data = {
            type: "solid",
            style: draw.ColorConvert.string(paint)
        };
    }
    if (data) {
        if (core.isString(data.style) && hasTransparent$1(data.style)) data.isTransparent = true;
        if (paint.style) {
            if (paint.style.strokeWidth === 0) return undefined;
            data.strokeStyle = paint.style;
        }
        if (paint.editing) data.editing = paint.editing;
        if (paint.blendMode) data.blendMode = paint.blendMode;
    }
    return data;
}

const PaintModule = {
    compute: compute,
    fill: fill,
    fills: fills,
    fillPathOrText: fillPathOrText,
    fillText: fillText,
    stroke: stroke,
    strokes: strokes,
    strokeText: strokeText,
    drawTextStroke: drawTextStroke,
    shape: shape
};

let origin = {}, tempMatrix = core.getMatrixData();

const {get: get$3, rotateOfOuter: rotateOfOuter$1, translate: translate$1, scaleOfOuter: scaleOfOuter$1, multiplyParent: multiplyParent, scale: scaleHelper, rotate: rotate, skew: skewHelper} = core.MatrixHelper;

function fillOrFitMode(data, box, x, y, scaleX, scaleY, rotation) {
    const transform = get$3();
    translate$1(transform, box.x + x, box.y + y);
    scaleHelper(transform, scaleX, scaleY);
    if (rotation) rotateOfOuter$1(transform, {
        x: box.x + box.width / 2,
        y: box.y + box.height / 2
    }, rotation);
    data.transform = transform;
}

function clipMode(data, box, x, y, scaleX, scaleY, rotation, skew, clipSize) {
    const transform = get$3();
    layout(transform, box, x, y, scaleX, scaleY, rotation, skew);
    if (clipSize) {
        tempMatrix.a = box.width / clipSize.width, tempMatrix.d = box.height / clipSize.height;
        multiplyParent(transform, tempMatrix);
    }
    data.transform = transform;
}

function repeatMode(data, box, width, height, x, y, scaleX, scaleY, rotation, skew, align, freeTransform) {
    const transform = get$3();
    if (freeTransform) {
        layout(transform, box, x, y, scaleX, scaleY, rotation, skew);
    } else {
        if (rotation) {
            if (align === "center") {
                rotateOfOuter$1(transform, {
                    x: width / 2,
                    y: height / 2
                }, rotation);
            } else {
                rotate(transform, rotation);
                switch (rotation) {
                  case 90:
                    translate$1(transform, height, 0);
                    break;

                  case 180:
                    translate$1(transform, width, height);
                    break;

                  case 270:
                    translate$1(transform, 0, width);
                    break;
                }
            }
        }
        origin.x = box.x + x;
        origin.y = box.y + y;
        translate$1(transform, origin.x, origin.y);
        if (scaleX) scaleOfOuter$1(transform, origin, scaleX, scaleY);
    }
    data.transform = transform;
}

function layout(transform, box, x, y, scaleX, scaleY, rotation, skew) {
    if (rotation) rotate(transform, rotation);
    if (skew) skewHelper(transform, skew.x, skew.y);
    if (scaleX) scaleHelper(transform, scaleX, scaleY);
    translate$1(transform, box.x + x, box.y + y);
}

const {get: get$2, translate: translate} = core.MatrixHelper;

const tempBox = new core.Bounds;

const tempScaleData = {};

const tempImage = {};

function createData(leafPaint, image, paint, box) {
    const {changeful: changeful, sync: sync, scaleFixed: scaleFixed} = paint;
    if (changeful) leafPaint.changeful = changeful;
    if (sync) leafPaint.sync = sync;
    if (scaleFixed) leafPaint.scaleFixed = scaleFixed;
    leafPaint.data = getPatternData(paint, box, image);
}

function getPatternData(paint, box, image) {
    if (paint.padding) box = tempBox.set(box).shrink(paint.padding);
    if (paint.mode === "strench") paint.mode = "stretch";
    let {width: width, height: height} = image;
    const {opacity: opacity, mode: mode, align: align, offset: offset, scale: scale, size: size, rotation: rotation, skew: skew, clipSize: clipSize, repeat: repeat, gap: gap, filters: filters} = paint;
    const sameBox = box.width === width && box.height === height;
    const data = {
        mode: mode
    };
    const swapSize = align !== "center" && (rotation || 0) % 180 === 90;
    core.BoundsHelper.set(tempImage, 0, 0, swapSize ? height : width, swapSize ? width : height);
    let scaleX, scaleY;
    if (!mode || mode === "cover" || mode === "fit") {
        if (!sameBox || rotation) {
            scaleX = scaleY = core.BoundsHelper.getFitScale(box, tempImage, mode !== "fit");
            core.BoundsHelper.put(box, image, align, scaleX, false, tempImage);
            core.BoundsHelper.scale(tempImage, scaleX, scaleY, true);
        }
    } else {
        if (scale || size) {
            core.MathHelper.getScaleData(scale, size, image, tempScaleData);
            scaleX = tempScaleData.scaleX;
            scaleY = tempScaleData.scaleY;
        }
        if (align || gap || repeat) {
            if (scaleX) core.BoundsHelper.scale(tempImage, scaleX, scaleY, true);
            if (align) core.AlignHelper.toPoint(align, tempImage, box, tempImage, true, true);
        }
    }
    if (offset) core.PointHelper.move(tempImage, offset);
    switch (mode) {
      case "stretch":
        if (!sameBox) width = box.width, height = box.height;
        break;

      case "normal":
      case "clip":
        if (tempImage.x || tempImage.y || scaleX || clipSize || rotation || skew) clipMode(data, box, tempImage.x, tempImage.y, scaleX, scaleY, rotation, skew, paint.clipSize);
        break;

      case "repeat":
        if (!sameBox || scaleX || rotation || skew) repeatMode(data, box, width, height, tempImage.x, tempImage.y, scaleX, scaleY, rotation, skew, align, paint.freeTransform);
        if (!repeat) data.repeat = "repeat";
        const count = core.isObject(repeat);
        if (gap || count) data.gap = getGapData(gap, count && repeat, tempImage.width, tempImage.height, box);
        break;

      case "fit":
      case "cover":
      default:
        if (scaleX) fillOrFitMode(data, box, tempImage.x, tempImage.y, scaleX, scaleY, rotation);
    }
    if (!data.transform) {
        if (box.x || box.y) {
            data.transform = get$2();
            translate(data.transform, box.x, box.y);
        }
    }
    if (scaleX && mode !== "stretch") {
        data.scaleX = scaleX;
        data.scaleY = scaleY;
    }
    data.width = width;
    data.height = height;
    if (opacity) data.opacity = opacity;
    if (filters) data.filters = filters;
    if (repeat) data.repeat = core.isString(repeat) ? repeat === "x" ? "repeat-x" : "repeat-y" : "repeat";
    return data;
}

function getGapData(gap, repeat, width, height, box) {
    let xGap, yGap;
    if (core.isObject(gap)) xGap = gap.x, yGap = gap.y; else xGap = yGap = gap;
    return {
        x: getGapValue(xGap, width, box.width, repeat && repeat.x),
        y: getGapValue(yGap, height, box.height, repeat && repeat.y)
    };
}

function getGapValue(gap, size, totalSize, rows) {
    const auto = core.isString(gap) || rows;
    const remain = rows ? totalSize - rows * size : totalSize % size;
    const value = auto ? remain / ((rows || Math.floor(totalSize / size)) - 1) : gap;
    return gap === "auto" ? value < 0 ? 0 : value : value;
}

let cache, box = new core.Bounds;

const {isSame: isSame} = core.BoundsHelper;

function image(ui, attrName, paint, boxBounds, firstUse) {
    let leafPaint, event;
    const image = core.ImageManager.get(paint);
    if (cache && paint === cache.paint && isSame(boxBounds, cache.boxBounds)) {
        leafPaint = cache.leafPaint;
    } else {
        leafPaint = {
            type: paint.type,
            image: image
        };
        if (image.hasAlphaPixel) leafPaint.isTransparent = true;
        cache = image.use > 1 ? {
            leafPaint: leafPaint,
            paint: paint,
            boxBounds: box.set(boxBounds)
        } : null;
    }
    if (firstUse || image.loading) event = {
        image: image,
        attrName: attrName,
        attrValue: paint
    };
    if (image.ready) {
        checkSizeAndCreateData(ui, attrName, paint, image, leafPaint, boxBounds);
        if (firstUse) {
            onLoad(ui, event);
            onLoadSuccess(ui, event);
        }
    } else if (image.error) {
        if (firstUse) onLoadError(ui, event, image.error);
    } else {
        if (firstUse) {
            ignoreRender(ui, true);
            onLoad(ui, event);
        }
        leafPaint.loadId = image.load(() => {
            ignoreRender(ui, false);
            if (!ui.destroyed) {
                if (checkSizeAndCreateData(ui, attrName, paint, image, leafPaint, boxBounds)) {
                    if (image.hasAlphaPixel) ui.__layout.hitCanvasChanged = true;
                    ui.forceUpdate("surface");
                }
                onLoadSuccess(ui, event);
            }
            leafPaint.loadId = undefined;
        }, error => {
            ignoreRender(ui, false);
            onLoadError(ui, event, error);
            leafPaint.loadId = undefined;
        });
        if (ui.placeholderColor) {
            if (!ui.placeholderDelay) image.isPlacehold = true; else setTimeout(() => {
                if (!image.ready) {
                    image.isPlacehold = true;
                    ui.forceUpdate("surface");
                }
            }, ui.placeholderDelay);
        }
    }
    return leafPaint;
}

function checkSizeAndCreateData(ui, attrName, paint, image, leafPaint, boxBounds) {
    if (attrName === "fill" && !ui.__.__naturalWidth) {
        const data = ui.__;
        data.__naturalWidth = image.width / data.pixelRatio;
        data.__naturalHeight = image.height / data.pixelRatio;
        if (data.__autoSide) {
            ui.forceUpdate("width");
            if (ui.__proxyData) {
                ui.setProxyAttr("width", data.width);
                ui.setProxyAttr("height", data.height);
            }
            return false;
        }
    }
    if (!leafPaint.data) createData(leafPaint, image, paint, boxBounds);
    return true;
}

function onLoad(ui, event) {
    emit(ui, core.ImageEvent.LOAD, event);
}

function onLoadSuccess(ui, event) {
    emit(ui, core.ImageEvent.LOADED, event);
}

function onLoadError(ui, event, error) {
    event.error = error;
    ui.forceUpdate("surface");
    emit(ui, core.ImageEvent.ERROR, event);
}

function emit(ui, type, data) {
    if (ui.hasEvent(type)) ui.emitEvent(new core.ImageEvent(type, data));
}

function ignoreRender(ui, value) {
    const {leafer: leafer} = ui;
    if (leafer && leafer.viewReady) leafer.renderer.ignore = value;
}

const {get: get$1, scale: scale, copy: copy$1} = core.MatrixHelper;

const {floor: floor, max: max, abs: abs} = Math;

function createPattern(ui, paint, pixelRatio) {
    let {scaleX: scaleX, scaleY: scaleY} = ui.getRenderScaleData(true, paint.scaleFixed);
    const id = scaleX + "-" + scaleY + "-" + pixelRatio;
    if (paint.patternId !== id && !ui.destroyed) {
        const {image: image, data: data} = paint;
        let imageScale, imageMatrix, {width: width, height: height, scaleX: sx, scaleY: sy, transform: transform, repeat: repeat, gap: gap} = data;
        scaleX *= pixelRatio;
        scaleY *= pixelRatio;
        const xGap = gap && gap.x * scaleX;
        const yGap = gap && gap.y * scaleY;
        if (sx) {
            sx = abs(sx);
            sy = abs(sy);
            imageMatrix = get$1();
            copy$1(imageMatrix, transform);
            scale(imageMatrix, 1 / sx, 1 / sy);
            scaleX *= sx;
            scaleY *= sy;
        }
        width *= scaleX;
        height *= scaleY;
        const size = width * height;
        if (!repeat) {
            if (size > core.Platform.image.maxCacheSize) return false;
        }
        let maxSize = core.Platform.image.maxPatternSize;
        if (!image.isSVG) {
            const imageSize = image.width * image.height;
            if (maxSize > imageSize) maxSize = imageSize;
        }
        if (size > maxSize) imageScale = Math.sqrt(size / maxSize);
        if (imageScale) {
            scaleX /= imageScale;
            scaleY /= imageScale;
            width /= imageScale;
            height /= imageScale;
        }
        if (sx) {
            scaleX /= sx;
            scaleY /= sy;
        }
        if (transform || scaleX !== 1 || scaleY !== 1) {
            if (!imageMatrix) {
                imageMatrix = get$1();
                if (transform) copy$1(imageMatrix, transform);
            }
            scale(imageMatrix, 1 / scaleX, 1 / scaleY);
        }
        if (imageMatrix) {
            const canvasWidth = width + (xGap || 0), canvasHeight = height + (yGap || 0);
            scale(imageMatrix, canvasWidth / max(floor(canvasWidth), 1), canvasHeight / max(floor(canvasHeight), 1));
        }
        const canvas = image.getCanvas(width, height, data.opacity, data.filters, xGap, yGap);
        const pattern = image.getPattern(canvas, repeat || (core.Platform.origin.noRepeat || "no-repeat"), imageMatrix, paint);
        paint.style = pattern;
        paint.patternId = id;
        return true;
    } else {
        return false;
    }
}

function __awaiter(thisArg, _arguments, P, generator) {
    function adopt(value) {
        return value instanceof P ? value : new P(function(resolve) {
            resolve(value);
        });
    }
    return new (P || (P = Promise))(function(resolve, reject) {
        function fulfilled(value) {
            try {
                step(generator.next(value));
            } catch (e) {
                reject(e);
            }
        }
        function rejected(value) {
            try {
                step(generator["throw"](value));
            } catch (e) {
                reject(e);
            }
        }
        function step(result) {
            result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
        }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
}

typeof SuppressedError === "function" ? SuppressedError : function(error, suppressed, message) {
    var e = new Error(message);
    return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
};

function checkImage(ui, canvas, paint, allowDraw) {
    const {scaleX: scaleX, scaleY: scaleY} = ui.getRenderScaleData(true, paint.scaleFixed);
    const {pixelRatio: pixelRatio} = canvas, {data: data} = paint;
    if (!data || paint.patternId === scaleX + "-" + scaleY + "-" + pixelRatio && !draw.Export.running) {
        return false;
    } else {
        if (allowDraw) {
            if (data.repeat) {
                allowDraw = false;
            } else {
                if (!(paint.changeful || core.Platform.name === "miniapp" && core.ResizeEvent.isResizing(ui) || draw.Export.running)) {
                    let {width: width, height: height} = data;
                    width *= scaleX * pixelRatio;
                    height *= scaleY * pixelRatio;
                    if (data.scaleX) {
                        width *= data.scaleX;
                        height *= data.scaleY;
                    }
                    allowDraw = width * height > core.Platform.image.maxCacheSize;
                }
            }
        }
        if (allowDraw) {
            if (ui.__.__isFastShadow) {
                canvas.fillStyle = paint.style || "#000";
                canvas.fill();
            }
            drawImage(ui, canvas, paint, data);
            return true;
        } else {
            if (!paint.style || paint.sync || draw.Export.running) {
                createPattern(ui, paint, pixelRatio);
            } else {
                if (!paint.patternTask) {
                    paint.patternTask = core.ImageManager.patternTasker.add(() => __awaiter(this, void 0, void 0, function*() {
                        paint.patternTask = null;
                        if (canvas.bounds.hit(ui.__nowWorld)) createPattern(ui, paint, pixelRatio);
                        ui.forceUpdate("surface");
                    }), 300);
                }
            }
            return false;
        }
    }
}

function drawImage(ui, canvas, paint, data) {
    canvas.save();
    canvas.clipUI(ui);
    if (paint.blendMode) canvas.blendMode = paint.blendMode;
    if (data.opacity) canvas.opacity *= data.opacity;
    if (data.transform) canvas.transform(data.transform);
    canvas.drawImage(paint.image.getFull(data.filters), 0, 0, data.width, data.height);
    canvas.restore();
}

function recycleImage(attrName, data) {
    const paints = data["_" + attrName];
    if (core.isArray(paints)) {
        let paint, image, recycleMap, input, url;
        for (let i = 0, len = paints.length; i < len; i++) {
            paint = paints[i];
            image = paint.image;
            url = image && image.url;
            if (url) {
                if (!recycleMap) recycleMap = {};
                recycleMap[url] = true;
                core.ImageManager.recycle(image);
                if (image.loading) {
                    if (!input) {
                        input = data.__input && data.__input[attrName] || [];
                        if (!core.isArray(input)) input = [ input ];
                    }
                    image.unload(paints[i].loadId, !input.some(item => item.url === url));
                }
            }
        }
        return recycleMap;
    }
    return null;
}

const PaintImageModule = {
    image: image,
    checkImage: checkImage,
    createPattern: createPattern,
    recycleImage: recycleImage,
    createData: createData,
    getPatternData: getPatternData,
    fillOrFitMode: fillOrFitMode,
    clipMode: clipMode,
    repeatMode: repeatMode
};

const {toPoint: toPoint$2} = core.AroundHelper, {hasTransparent: hasTransparent} = draw.ColorConvert;

const realFrom$2 = {};

const realTo$2 = {};

function linearGradient(paint, box) {
    let {from: from, to: to, type: type, opacity: opacity} = paint;
    toPoint$2(from || "top", box, realFrom$2);
    toPoint$2(to || "bottom", box, realTo$2);
    const style = core.Platform.canvas.createLinearGradient(realFrom$2.x, realFrom$2.y, realTo$2.x, realTo$2.y);
    const data = {
        type: type,
        style: style
    };
    applyStops(data, style, paint.stops, opacity);
    return data;
}

function applyStops(data, gradient, stops, opacity) {
    if (stops) {
        let stop, color, offset, isTransparent;
        for (let i = 0, len = stops.length; i < len; i++) {
            stop = stops[i];
            if (core.isString(stop)) offset = i / (len - 1), color = draw.ColorConvert.string(stop, opacity); else offset = stop.offset, 
            color = draw.ColorConvert.string(stop.color, opacity);
            gradient.addColorStop(offset, color);
            if (!isTransparent && hasTransparent(color)) isTransparent = true;
        }
        if (isTransparent) data.isTransparent = true;
    }
}

const {getAngle: getAngle, getDistance: getDistance$1} = core.PointHelper;

const {get: get, rotateOfOuter: rotateOfOuter, scaleOfOuter: scaleOfOuter} = core.MatrixHelper;

const {toPoint: toPoint$1} = core.AroundHelper;

const realFrom$1 = {};

const realTo$1 = {};

function radialGradient(paint, box) {
    let {from: from, to: to, type: type, opacity: opacity, stretch: stretch} = paint;
    toPoint$1(from || "center", box, realFrom$1);
    toPoint$1(to || "bottom", box, realTo$1);
    const style = core.Platform.canvas.createRadialGradient(realFrom$1.x, realFrom$1.y, 0, realFrom$1.x, realFrom$1.y, getDistance$1(realFrom$1, realTo$1));
    const data = {
        type: type,
        style: style
    };
    applyStops(data, style, paint.stops, opacity);
    const transform = getTransform(box, realFrom$1, realTo$1, stretch, true);
    if (transform) data.transform = transform;
    return data;
}

function getTransform(box, from, to, stretch, rotate90) {
    let transform;
    const {width: width, height: height} = box;
    if (width !== height || stretch) {
        const angle = getAngle(from, to);
        transform = get();
        if (rotate90) {
            scaleOfOuter(transform, from, width / height * (stretch || 1), 1);
            rotateOfOuter(transform, from, angle + 90);
        } else {
            scaleOfOuter(transform, from, 1, width / height * (stretch || 1));
            rotateOfOuter(transform, from, angle);
        }
    }
    return transform;
}

const {getDistance: getDistance} = core.PointHelper;

const {toPoint: toPoint} = core.AroundHelper;

const realFrom = {};

const realTo = {};

function conicGradient(paint, box) {
    let {from: from, to: to, type: type, opacity: opacity, stretch: stretch} = paint;
    toPoint(from || "center", box, realFrom);
    toPoint(to || "bottom", box, realTo);
    const style = core.Platform.conicGradientSupport ? core.Platform.canvas.createConicGradient(0, realFrom.x, realFrom.y) : core.Platform.canvas.createRadialGradient(realFrom.x, realFrom.y, 0, realFrom.x, realFrom.y, getDistance(realFrom, realTo));
    const data = {
        type: type,
        style: style
    };
    applyStops(data, style, paint.stops, opacity);
    const transform = getTransform(box, realFrom, realTo, stretch || 1, core.Platform.conicGradientRotate90);
    if (transform) data.transform = transform;
    return data;
}

const PaintGradientModule = {
    linearGradient: linearGradient,
    radialGradient: radialGradient,
    conicGradient: conicGradient,
    getTransform: getTransform
};

const {copy: copy, toOffsetOutBounds: toOffsetOutBounds$1} = core.BoundsHelper;

const tempBounds = {};

const offsetOutBounds$1 = {};

function shadow(ui, current, shape) {
    let copyBounds, spreadScale;
    const {__nowWorld: nowWorld, __layout: __layout} = ui;
    const {shadow: shadow} = ui.__;
    const {worldCanvas: worldCanvas, bounds: bounds, shapeBounds: shapeBounds, scaleX: scaleX, scaleY: scaleY} = shape;
    const other = current.getSameCanvas();
    const end = shadow.length - 1;
    toOffsetOutBounds$1(bounds, offsetOutBounds$1);
    shadow.forEach((item, index) => {
        let otherScale = 1;
        if (item.scaleFixed) {
            const sx = Math.abs(nowWorld.scaleX);
            if (sx > 1) otherScale = 1 / sx;
        }
        other.setWorldShadow(offsetOutBounds$1.offsetX + item.x * scaleX * otherScale, offsetOutBounds$1.offsetY + item.y * scaleY * otherScale, item.blur * scaleX * otherScale, draw.ColorConvert.string(item.color));
        spreadScale = item.spread ? 1 + item.spread * 2 / (__layout.boxBounds.width + (__layout.strokeBoxSpread || 0) * 2) * otherScale : 0;
        drawWorldShadow(other, offsetOutBounds$1, spreadScale, shape);
        copyBounds = bounds;
        if (item.box) {
            other.restore();
            other.save();
            if (worldCanvas) {
                other.copyWorld(other, bounds, nowWorld, "copy");
                copyBounds = nowWorld;
            }
            worldCanvas ? other.copyWorld(worldCanvas, nowWorld, nowWorld, "destination-out") : other.copyWorld(shape.canvas, shapeBounds, bounds, "destination-out");
        }
        core.LeafHelper.copyCanvasByWorld(ui, current, other, copyBounds, item.blendMode);
        if (end && index < end) other.clearWorld(copyBounds);
    });
    other.recycle(copyBounds);
}

function drawWorldShadow(canvas, outBounds, spreadScale, shape) {
    const {bounds: bounds, shapeBounds: shapeBounds} = shape;
    if (core.Platform.fullImageShadow) {
        copy(tempBounds, canvas.bounds);
        tempBounds.x += outBounds.x - shapeBounds.x;
        tempBounds.y += outBounds.y - shapeBounds.y;
        if (spreadScale) {
            const {fitMatrix: fitMatrix} = shape;
            tempBounds.x -= (bounds.x + (fitMatrix ? fitMatrix.e : 0) + bounds.width / 2) * (spreadScale - 1);
            tempBounds.y -= (bounds.y + (fitMatrix ? fitMatrix.f : 0) + bounds.height / 2) * (spreadScale - 1);
            tempBounds.width *= spreadScale;
            tempBounds.height *= spreadScale;
        }
        canvas.copyWorld(shape.canvas, canvas.bounds, tempBounds);
    } else {
        if (spreadScale) {
            copy(tempBounds, outBounds);
            tempBounds.x -= outBounds.width / 2 * (spreadScale - 1);
            tempBounds.y -= outBounds.height / 2 * (spreadScale - 1);
            tempBounds.width *= spreadScale;
            tempBounds.height *= spreadScale;
        }
        canvas.copyWorld(shape.canvas, shapeBounds, spreadScale ? tempBounds : outBounds);
    }
}

const {toOffsetOutBounds: toOffsetOutBounds} = core.BoundsHelper;

const offsetOutBounds = {};

function innerShadow(ui, current, shape) {
    let copyBounds, spreadScale;
    const {__nowWorld: nowWorld, __layout: __layout} = ui;
    const {innerShadow: innerShadow} = ui.__;
    const {worldCanvas: worldCanvas, bounds: bounds, shapeBounds: shapeBounds, scaleX: scaleX, scaleY: scaleY} = shape;
    const other = current.getSameCanvas();
    const end = innerShadow.length - 1;
    toOffsetOutBounds(bounds, offsetOutBounds);
    innerShadow.forEach((item, index) => {
        let otherScale = 1;
        if (item.scaleFixed) {
            const sx = Math.abs(nowWorld.scaleX);
            if (sx > 1) otherScale = 1 / sx;
        }
        other.save();
        other.setWorldShadow(offsetOutBounds.offsetX + item.x * scaleX * otherScale, offsetOutBounds.offsetY + item.y * scaleY * otherScale, item.blur * scaleX * otherScale);
        spreadScale = item.spread ? 1 - item.spread * 2 / (__layout.boxBounds.width + (__layout.strokeBoxSpread || 0) * 2) * otherScale : 0;
        drawWorldShadow(other, offsetOutBounds, spreadScale, shape);
        other.restore();
        if (worldCanvas) {
            other.copyWorld(other, bounds, nowWorld, "copy");
            other.copyWorld(worldCanvas, nowWorld, nowWorld, "source-out");
            copyBounds = nowWorld;
        } else {
            other.copyWorld(shape.canvas, shapeBounds, bounds, "source-out");
            copyBounds = bounds;
        }
        other.fillWorld(copyBounds, draw.ColorConvert.string(item.color), "source-in");
        core.LeafHelper.copyCanvasByWorld(ui, current, other, copyBounds, item.blendMode);
        if (end && index < end) other.clearWorld(copyBounds);
    });
    other.recycle(copyBounds);
}

function blur(ui, current, origin) {
    const {blur: blur} = ui.__;
    origin.setWorldBlur(blur * ui.__nowWorld.a);
    origin.copyWorldToInner(current, ui.__nowWorld, ui.__layout.renderBounds);
    origin.filter = "none";
}

function backgroundBlur(_ui, _current, _shape) {}

const EffectModule = {
    shadow: shadow,
    innerShadow: innerShadow,
    blur: blur,
    backgroundBlur: backgroundBlur
};

const {excludeRenderBounds: excludeRenderBounds} = core.LeafBoundsHelper;

let usedGrayscaleAlpha;

draw.Group.prototype.__renderMask = function(canvas, options) {
    let child, maskCanvas, contentCanvas, maskOpacity, currentMask, mask;
    const {children: children} = this;
    for (let i = 0, len = children.length; i < len; i++) {
        child = children[i], mask = child.__.mask;
        if (mask) {
            if (currentMask) {
                maskEnd(this, currentMask, canvas, contentCanvas, maskCanvas, maskOpacity, undefined, true);
                maskCanvas = contentCanvas = null;
            }
            maskOpacity = child.__.opacity;
            usedGrayscaleAlpha = false;
            if (mask === "path" || mask === "clipping-path") {
                if (maskOpacity < 1) {
                    currentMask = "opacity-path";
                    if (!contentCanvas) contentCanvas = getCanvas(canvas);
                } else {
                    currentMask = "path";
                    canvas.save();
                }
                child.__clip(contentCanvas || canvas, options);
            } else {
                currentMask = mask === "grayscale" ? "grayscale" : "alpha";
                if (!maskCanvas) maskCanvas = getCanvas(canvas);
                if (!contentCanvas) contentCanvas = getCanvas(canvas);
                child.__render(maskCanvas, options);
            }
            if (mask === "clipping" || mask === "clipping-path") excludeRenderBounds(child, options) || child.__render(canvas, options);
            continue;
        }
        const childBlendMode = maskOpacity === 1 && child.__.__blendMode;
        if (childBlendMode) maskEnd(this, currentMask, canvas, contentCanvas, maskCanvas, maskOpacity, undefined, false);
        excludeRenderBounds(child, options) || child.__render(contentCanvas || canvas, options);
        if (childBlendMode) maskEnd(this, currentMask, canvas, contentCanvas, maskCanvas, maskOpacity, childBlendMode, false);
    }
    maskEnd(this, currentMask, canvas, contentCanvas, maskCanvas, maskOpacity, undefined, true);
};

function maskEnd(leaf, maskMode, canvas, contentCanvas, maskCanvas, maskOpacity, blendMode, recycle) {
    switch (maskMode) {
      case "grayscale":
        if (!usedGrayscaleAlpha) usedGrayscaleAlpha = true, maskCanvas.useGrayscaleAlpha(leaf.__nowWorld);

      case "alpha":
        usePixelMask(leaf, canvas, contentCanvas, maskCanvas, blendMode, recycle);
        break;

      case "opacity-path":
        copyContent(leaf, canvas, contentCanvas, maskOpacity, blendMode, recycle);
        break;

      case "path":
        if (recycle) canvas.restore();
    }
}

function getCanvas(canvas) {
    return canvas.getSameCanvas(false, true);
}

function usePixelMask(leaf, canvas, content, mask, blendMode, recycle) {
    const realBounds = leaf.__nowWorld;
    content.resetTransform();
    content.opacity = 1;
    content.useMask(mask, realBounds);
    if (recycle) mask.recycle(realBounds);
    copyContent(leaf, canvas, content, 1, blendMode, recycle);
}

function copyContent(leaf, canvas, content, maskOpacity, blendMode, recycle) {
    const realBounds = leaf.__nowWorld;
    canvas.resetTransform();
    canvas.opacity = maskOpacity;
    canvas.copyWorld(content, realBounds, undefined, blendMode);
    recycle ? content.recycle(realBounds) : content.clearWorld(realBounds);
}

const money = "¥￥＄€£￡¢￠";

const letter = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghijklmnopqrstuvwxyz";

const langBefore = "《（「〈『〖【〔｛┌＜‘“＝" + money;

const langAfter = "》）」〉』〗】〕｝┐＞’”！？，、。：；‰";

const langSymbol = "≮≯≈≠＝…";

const langBreak$1 = "—／～｜┆·";

const beforeChar = "{[(<'\"" + langBefore;

const afterChar = ">)]}%!?,.:;'\"" + langAfter;

const symbolChar = afterChar + "_#~&*+\\=|" + langSymbol;

const breakChar = "- " + langBreak$1;

const cjkRangeList = [ [ 19968, 40959 ], [ 13312, 19903 ], [ 131072, 173791 ], [ 173824, 177983 ], [ 177984, 178207 ], [ 178208, 183983 ], [ 183984, 191471 ], [ 196608, 201551 ], [ 201552, 205743 ], [ 11904, 12031 ], [ 12032, 12255 ], [ 12272, 12287 ], [ 12288, 12351 ], [ 12736, 12783 ], [ 12800, 13055 ], [ 13056, 13311 ], [ 63744, 64255 ], [ 65072, 65103 ], [ 127488, 127743 ], [ 194560, 195103 ] ];

const cjkReg = new RegExp(cjkRangeList.map(([start, end]) => `[\\u${start.toString(16)}-\\u${end.toString(16)}]`).join("|"));

function mapChar(str) {
    const map = {};
    str.split("").forEach(char => map[char] = true);
    return map;
}

const letterMap = mapChar(letter);

const beforeMap = mapChar(beforeChar);

const afterMap = mapChar(afterChar);

const symbolMap = mapChar(symbolChar);

const breakMap = mapChar(breakChar);

var CharType;

(function(CharType) {
    CharType[CharType["Letter"] = 0] = "Letter";
    CharType[CharType["Single"] = 1] = "Single";
    CharType[CharType["Before"] = 2] = "Before";
    CharType[CharType["After"] = 3] = "After";
    CharType[CharType["Symbol"] = 4] = "Symbol";
    CharType[CharType["Break"] = 5] = "Break";
})(CharType || (CharType = {}));

const {Letter: Letter$1, Single: Single$1, Before: Before$1, After: After$1, Symbol: Symbol$1, Break: Break$1} = CharType;

function getCharType(char) {
    if (letterMap[char]) {
        return Letter$1;
    } else if (breakMap[char]) {
        return Break$1;
    } else if (beforeMap[char]) {
        return Before$1;
    } else if (afterMap[char]) {
        return After$1;
    } else if (symbolMap[char]) {
        return Symbol$1;
    } else if (cjkReg.test(char)) {
        return Single$1;
    } else {
        return Letter$1;
    }
}

const TextRowHelper = {
    trimRight(row) {
        const {words: words} = row;
        let trimRight = 0, len = words.length, char;
        for (let i = len - 1; i > -1; i--) {
            char = words[i].data[0];
            if (char.char === " ") {
                trimRight++;
                row.width -= char.width;
            } else {
                break;
            }
        }
        if (trimRight) words.splice(len - trimRight, trimRight);
    }
};

function getTextCase(char, textCase, firstChar) {
    switch (textCase) {
      case "title":
        return firstChar ? char.toUpperCase() : char;

      case "upper":
        return char.toUpperCase();

      case "lower":
        return char.toLowerCase();

      default:
        return char;
    }
}

const {trimRight: trimRight} = TextRowHelper;

const {Letter: Letter, Single: Single, Before: Before, After: After, Symbol: Symbol, Break: Break} = CharType;

let word, row, wordWidth, rowWidth, realWidth;

let char, charWidth, startCharSize, charSize, charType, lastCharType, langBreak, afterBreak, paraStart;

let textDrawData, rows = [], bounds, findMaxWidth;

function createRows(drawData, content, style) {
    textDrawData = drawData;
    rows = drawData.rows;
    bounds = drawData.bounds;
    findMaxWidth = !bounds.width && !style.autoSizeAlign;
    const {__letterSpacing: __letterSpacing, paraIndent: paraIndent, textCase: textCase} = style;
    const {canvas: canvas} = core.Platform;
    const {width: width, height: height} = bounds;
    const charMode = width || height || __letterSpacing || textCase !== "none";
    if (charMode) {
        const wrap = style.textWrap !== "none";
        const breakAll = style.textWrap === "break";
        paraStart = true;
        lastCharType = null;
        startCharSize = charWidth = charSize = wordWidth = rowWidth = 0;
        word = {
            data: []
        }, row = {
            words: []
        };
        if (__letterSpacing) content = [ ...content ];
        for (let i = 0, len = content.length; i < len; i++) {
            char = content[i];
            if (char === "\n") {
                if (wordWidth) addWord();
                row.paraEnd = true;
                addRow();
                paraStart = true;
            } else {
                charType = getCharType(char);
                if (charType === Letter && textCase !== "none") char = getTextCase(char, textCase, !wordWidth);
                charWidth = canvas.measureText(char).width;
                if (__letterSpacing) {
                    if (__letterSpacing < 0) charSize = charWidth;
                    charWidth += __letterSpacing;
                }
                langBreak = charType === Single && (lastCharType === Single || lastCharType === Letter) || lastCharType === Single && charType !== After;
                afterBreak = (charType === Before || charType === Single) && (lastCharType === Symbol || lastCharType === After);
                realWidth = paraStart && paraIndent ? width - paraIndent : width;
                if (wrap && (width && rowWidth + wordWidth + charWidth > realWidth)) {
                    if (breakAll) {
                        if (wordWidth) addWord();
                        if (rowWidth) addRow();
                    } else {
                        if (!afterBreak) afterBreak = charType === Letter && lastCharType == After;
                        if (langBreak || afterBreak || charType === Break || charType === Before || charType === Single || wordWidth + charWidth > realWidth) {
                            if (wordWidth) addWord();
                            if (rowWidth) addRow();
                        } else {
                            if (rowWidth) addRow();
                        }
                    }
                }
                if (char === " " && paraStart !== true && rowWidth + wordWidth === 0) ; else {
                    if (charType === Break) {
                        if (char === " " && wordWidth) addWord();
                        addChar(char, charWidth);
                        addWord();
                    } else if (langBreak || afterBreak) {
                        if (wordWidth) addWord();
                        addChar(char, charWidth);
                    } else {
                        addChar(char, charWidth);
                    }
                }
                lastCharType = charType;
            }
        }
        if (wordWidth) addWord();
        if (rowWidth) addRow();
        rows.length > 0 && (rows[rows.length - 1].paraEnd = true);
    } else {
        content.split("\n").forEach(content => {
            textDrawData.paraNumber++;
            rowWidth = canvas.measureText(content).width;
            rows.push({
                x: paraIndent || 0,
                text: content,
                width: rowWidth,
                paraStart: true
            });
            if (findMaxWidth) setMaxWidth();
        });
    }
}

function addChar(char, width) {
    if (charSize && !startCharSize) startCharSize = charSize;
    word.data.push({
        char: char,
        width: width
    });
    wordWidth += width;
}

function addWord() {
    rowWidth += wordWidth;
    word.width = wordWidth;
    row.words.push(word);
    word = {
        data: []
    };
    wordWidth = 0;
}

function addRow() {
    if (paraStart) {
        textDrawData.paraNumber++;
        row.paraStart = true;
        paraStart = false;
    }
    if (charSize) {
        row.startCharSize = startCharSize;
        row.endCharSize = charSize;
        startCharSize = 0;
    }
    row.width = rowWidth;
    if (bounds.width) trimRight(row); else if (findMaxWidth) setMaxWidth();
    rows.push(row);
    row = {
        words: []
    };
    rowWidth = 0;
}

function setMaxWidth() {
    if (rowWidth > (textDrawData.maxWidth || 0)) textDrawData.maxWidth = rowWidth;
}

const CharMode = 0;

const WordMode = 1;

const TextMode = 2;

function layoutChar(drawData, style, width, _height) {
    const {rows: rows} = drawData;
    const {textAlign: textAlign, paraIndent: paraIndent, letterSpacing: letterSpacing} = style;
    let charX, addWordWidth, indentWidth, mode, wordChar, wordsLength;
    rows.forEach(row => {
        if (row.words) {
            indentWidth = paraIndent && row.paraStart ? paraIndent : 0, wordsLength = row.words.length;
            addWordWidth = width && (textAlign === "justify" || textAlign === "both") && wordsLength > 1 ? (width - row.width - indentWidth) / (wordsLength - 1) : 0;
            mode = letterSpacing || row.isOverflow ? CharMode : addWordWidth > .01 ? WordMode : TextMode;
            if (row.isOverflow && !letterSpacing) row.textMode = true;
            if (mode === TextMode) {
                row.x += indentWidth;
                toTextChar$1(row);
            } else {
                row.x += indentWidth;
                charX = row.x;
                row.data = [];
                row.words.forEach((word, index) => {
                    if (mode === WordMode) {
                        wordChar = {
                            char: "",
                            x: charX
                        };
                        charX = toWordChar(word.data, charX, wordChar);
                        if (row.isOverflow || wordChar.char !== " ") row.data.push(wordChar);
                    } else {
                        charX = toChar(word.data, charX, row.data, row.isOverflow);
                    }
                    if (addWordWidth && (!row.paraEnd || textAlign === "both") && index !== wordsLength - 1) {
                        charX += addWordWidth;
                        row.width += addWordWidth;
                    }
                });
            }
            row.words = null;
        }
    });
}

function toTextChar$1(row) {
    row.text = "";
    row.words.forEach(word => {
        word.data.forEach(char => {
            row.text += char.char;
        });
    });
}

function toWordChar(data, charX, wordChar) {
    data.forEach(char => {
        wordChar.char += char.char;
        charX += char.width;
    });
    return charX;
}

function toChar(data, charX, rowData, isOverflow) {
    data.forEach(char => {
        if (isOverflow || char.char !== " ") {
            char.x = charX;
            rowData.push(char);
        }
        charX += char.width;
    });
    return charX;
}

function layoutText(drawData, style) {
    const {rows: rows, bounds: bounds} = drawData, countRows = rows.length;
    const {__lineHeight: __lineHeight, __baseLine: __baseLine, __letterSpacing: __letterSpacing, __clipText: __clipText, textAlign: textAlign, verticalAlign: verticalAlign, paraSpacing: paraSpacing, autoSizeAlign: autoSizeAlign} = style;
    let {x: x, y: y, width: width, height: height} = bounds, realHeight = __lineHeight * countRows + (paraSpacing ? paraSpacing * (drawData.paraNumber - 1) : 0);
    let starY = __baseLine;
    if (__clipText && realHeight > height) {
        realHeight = Math.max(height, __lineHeight);
        if (countRows > 1) drawData.overflow = countRows;
    } else if (height || autoSizeAlign) {
        switch (verticalAlign) {
          case "middle":
            y += (height - realHeight) / 2;
            break;

          case "bottom":
            y += height - realHeight;
        }
    }
    starY += y;
    let row, rowX, rowWidth, layoutWidth = width || autoSizeAlign ? width : drawData.maxWidth;
    for (let i = 0, len = countRows; i < len; i++) {
        row = rows[i];
        row.x = x;
        if (row.width < width || row.width > width && !__clipText) {
            switch (textAlign) {
              case "center":
                row.x += (layoutWidth - row.width) / 2;
                break;

              case "right":
                row.x += layoutWidth - row.width;
            }
        }
        if (row.paraStart && paraSpacing && i > 0) starY += paraSpacing;
        row.y = starY;
        starY += __lineHeight;
        if (drawData.overflow > i && starY > realHeight) {
            row.isOverflow = true;
            drawData.overflow = i + 1;
        }
        rowX = row.x;
        rowWidth = row.width;
        if (__letterSpacing < 0) {
            if (row.width < 0) {
                rowWidth = -row.width + style.fontSize + __letterSpacing;
                rowX -= rowWidth;
                rowWidth += style.fontSize;
            } else {
                rowWidth -= __letterSpacing;
            }
        }
        if (rowX < bounds.x) bounds.x = rowX;
        if (rowWidth > bounds.width) bounds.width = rowWidth;
        if (__clipText && width && width < rowWidth) {
            row.isOverflow = true;
            if (!drawData.overflow) drawData.overflow = rows.length;
        }
    }
    bounds.y = y;
    bounds.height = realHeight;
}

function clipText(drawData, style, x, width) {
    if (!width) return;
    const {rows: rows, overflow: overflow} = drawData;
    let {textOverflow: textOverflow} = style;
    rows.splice(overflow);
    if (textOverflow && textOverflow !== "show") {
        if (textOverflow === "hide") textOverflow = ""; else if (textOverflow === "ellipsis") textOverflow = "...";
        let char, charRight;
        const ellipsisWidth = textOverflow ? core.Platform.canvas.measureText(textOverflow).width : 0;
        const right = x + width - ellipsisWidth;
        const list = style.textWrap === "none" ? rows : [ rows[overflow - 1] ];
        list.forEach(row => {
            if (row.isOverflow && row.data) {
                let end = row.data.length - 1;
                for (let i = end; i > -1; i--) {
                    char = row.data[i];
                    charRight = char.x + char.width;
                    if (i === end && charRight < right) {
                        break;
                    } else if (charRight < right && char.char !== " " || !i) {
                        row.data.splice(i + 1);
                        row.width -= char.width;
                        break;
                    }
                    row.width -= char.width;
                }
                row.width += ellipsisWidth;
                row.data.push({
                    char: textOverflow,
                    x: charRight
                });
                if (row.textMode) toTextChar(row);
            }
        });
    }
}

function toTextChar(row) {
    row.text = "";
    row.data.forEach(char => {
        row.text += char.char;
    });
    row.data = null;
}

function decorationText(drawData, style) {
    let type;
    const {fontSize: fontSize, textDecoration: textDecoration} = style;
    drawData.decorationHeight = fontSize / 11;
    if (core.isObject(textDecoration)) {
        type = textDecoration.type;
        if (textDecoration.color) drawData.decorationColor = draw.ColorConvert.string(textDecoration.color);
    } else type = textDecoration;
    switch (type) {
      case "under":
        drawData.decorationY = [ fontSize * .15 ];
        break;

      case "delete":
        drawData.decorationY = [ -fontSize * .35 ];
        break;

      case "under-delete":
        drawData.decorationY = [ fontSize * .15, -fontSize * .35 ];
    }
}

const {top: top, right: right, bottom: bottom, left: left} = core.Direction4;

function getDrawData(content, style) {
    if (!core.isString(content)) content = String(content);
    let x = 0, y = 0;
    let width = style.__getInput("width") || 0;
    let height = style.__getInput("height") || 0;
    const {textDecoration: textDecoration, __font: __font, __padding: padding} = style;
    if (padding) {
        if (width) x = padding[left], width -= padding[right] + padding[left]; else if (!style.autoSizeAlign) x = padding[left];
        if (height) y = padding[top], height -= padding[top] + padding[bottom]; else if (!style.autoSizeAlign) y = padding[top];
    }
    const drawData = {
        bounds: {
            x: x,
            y: y,
            width: width,
            height: height
        },
        rows: [],
        paraNumber: 0,
        font: core.Platform.canvas.font = __font
    };
    createRows(drawData, content, style);
    if (padding) padAutoText(padding, drawData, style, width, height);
    layoutText(drawData, style);
    layoutChar(drawData, style, width);
    if (drawData.overflow) clipText(drawData, style, x, width);
    if (textDecoration !== "none") decorationText(drawData, style);
    return drawData;
}

function padAutoText(padding, drawData, style, width, height) {
    if (!width && style.autoSizeAlign) {
        switch (style.textAlign) {
          case "left":
            offsetText(drawData, "x", padding[left]);
            break;

          case "right":
            offsetText(drawData, "x", -padding[right]);
        }
    }
    if (!height && style.autoSizeAlign) {
        switch (style.verticalAlign) {
          case "top":
            offsetText(drawData, "y", padding[top]);
            break;

          case "bottom":
            offsetText(drawData, "y", -padding[bottom]);
        }
    }
}

function offsetText(drawData, attrName, value) {
    const {bounds: bounds, rows: rows} = drawData;
    bounds[attrName] += value;
    for (let i = 0; i < rows.length; i++) rows[i][attrName] += value;
}

const TextConvertModule = {
    getDrawData: getDrawData
};

function string(color, opacity) {
    const doOpacity = core.isNumber(opacity) && opacity < 1;
    if (core.isString(color)) {
        if (doOpacity && draw.ColorConvert.object) color = draw.ColorConvert.object(color); else return color;
    }
    let a = core.isUndefined(color.a) ? 1 : color.a;
    if (doOpacity) a *= opacity;
    const rgb = color.r + "," + color.g + "," + color.b;
    return a === 1 ? "rgb(" + rgb + ")" : "rgba(" + rgb + "," + a + ")";
}

const ColorConvertModule = {
    string: string
};

Object.assign(draw.TextConvert, TextConvertModule);

Object.assign(draw.ColorConvert, ColorConvertModule);

Object.assign(draw.Paint, PaintModule);

Object.assign(draw.PaintImage, PaintImageModule);

Object.assign(draw.PaintGradient, PaintGradientModule);

Object.assign(draw.Effect, EffectModule);

Object.assign(core.Creator, {
    interaction: (target, canvas, selector, options) => new Interaction(target, canvas, selector, options),
    hitCanvas: (options, manager) => new LeaferCanvas(options, manager),
    hitCanvasManager: () => new core$1.HitCanvasManager
});

draw.Leafer.prototype.receiveEvent = function(event) {
    this.interaction && this.interaction.receive(event);
};

try {
    if (wx) useCanvas("miniapp", wx);
} catch (_a) {}

Object.defineProperty(exports, "LeaferImage", {
    enumerable: true,
    get: function() {
        return core.LeaferImage;
    }
});

exports.Interaction = Interaction;

exports.Layouter = Layouter;

exports.LeaferCanvas = LeaferCanvas;

exports.Picker = Picker;

exports.Renderer = Renderer;

exports.Selector = Selector;

exports.Watcher = Watcher;

exports.useCanvas = useCanvas;

Object.keys(core).forEach(function(k) {
    if (k !== "default" && !Object.prototype.hasOwnProperty.call(exports, k)) Object.defineProperty(exports, k, {
        enumerable: true,
        get: function() {
            return core[k];
        }
    });
});

Object.keys(core$1).forEach(function(k) {
    if (k !== "default" && !Object.prototype.hasOwnProperty.call(exports, k)) Object.defineProperty(exports, k, {
        enumerable: true,
        get: function() {
            return core$1[k];
        }
    });
});
