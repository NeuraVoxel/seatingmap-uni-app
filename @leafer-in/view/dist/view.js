(function(draw) {
    "use strict";
    function getZoomScale(scaleX, type) {
        let scale = 1;
        const out = type === "out", absScale = Math.abs(scaleX);
        if (absScale > 1) {
            while (out ? scale < absScale : scale <= absScale) scale *= 2;
            if (out) scale /= 2;
        } else {
            while (out ? scale >= absScale : scale > absScale) scale /= 2;
            if (!out) scale *= 2;
        }
        return scale / scaleX;
    }
    function getFixBounds(bounds, scaleBounds) {
        let {x: x, y: y, width: width, height: height} = bounds;
        let fix;
        if (!height) height = width * (scaleBounds.height / scaleBounds.width), fix = true;
        if (!width) width = height * (scaleBounds.width / scaleBounds.height), fix = true;
        return fix ? {
            x: x,
            y: y,
            width: width,
            height: height
        } : bounds;
    }
    draw.Plugin.add("view");
    draw.Leafer.prototype.zoom = function(zoomType, optionsOrPadding, scroll, transition) {
        this.killAnimate();
        let padding;
        if (draw.isData(optionsOrPadding)) {
            padding = optionsOrPadding.padding;
            scroll = optionsOrPadding.scroll;
            transition = optionsOrPadding.transition;
        } else padding = optionsOrPadding;
        const {zoomLayer: zoomLayer} = this;
        const limitBounds = this.canvas.bounds.clone().shrink(draw.isNull(padding) ? 30 : padding), bounds = new draw.Bounds;
        const center = {
            x: limitBounds.x + limitBounds.width / 2,
            y: limitBounds.y + limitBounds.height / 2
        };
        let changeScale;
        const {x: x, y: y, scaleX: scaleX, scaleY: scaleY} = zoomLayer.__;
        if (draw.isString(zoomType)) {
            switch (zoomType) {
              case "in":
                changeScale = getZoomScale(scaleX, "in");
                break;

              case "out":
                changeScale = getZoomScale(scaleX, "out");
                break;

              case "fit":
                zoomType = this.boxBounds;
                break;

              case "fit-width":
                zoomType = new draw.Bounds(this.boxBounds);
                zoomType.height = 0;
                break;

              case "fit-height":
                zoomType = new draw.Bounds(this.boxBounds);
                zoomType.width = 0;
                break;
            }
        } else if (draw.isNumber(zoomType)) {
            changeScale = zoomType / scaleX;
        }
        if (changeScale) {
            changeScale = this.getValidScale(changeScale);
            zoomLayer.scaleOfWorld(center, changeScale, changeScale, false, transition);
        } else if (draw.isObject(zoomType)) {
            const data = {
                x: x,
                y: y,
                scaleX: scaleX,
                scaleY: scaleY
            };
            const isArr = draw.isArray(zoomType);
            if (isArr || zoomType.tag) {
                const list = isArr ? zoomType : [ zoomType ];
                bounds.setListWithFn(list, draw.LeafBoundsHelper.worldBounds);
            } else {
                const innerBounds = getFixBounds(zoomType, limitBounds);
                bounds.set(zoomLayer.getWorldBounds(innerBounds));
            }
            const {width: width, height: height} = bounds;
            let moveX = limitBounds.x - bounds.x, moveY = limitBounds.y - bounds.y;
            if (scroll) {
                moveX += Math.max((limitBounds.width - width) / 2, 0);
                moveY += Math.max((limitBounds.height - height) / 2, 0);
            } else {
                changeScale = this.getValidScale(Math.min(limitBounds.width / width, limitBounds.height / height));
                moveX += (limitBounds.width - width * changeScale) / 2;
                moveY += (limitBounds.height - height * changeScale) / 2;
                draw.PointHelper.scaleOf(data, bounds, changeScale);
                bounds.scaleOf(bounds, changeScale);
                data.scaleX *= changeScale;
                data.scaleY *= changeScale;
            }
            if (scroll === "x") moveY = 0; else if (scroll === "y") moveX = 0;
            draw.PointHelper.move(data, moveX, moveY);
            bounds.move(moveX, moveY);
            zoomLayer.set(data, transition);
            return bounds;
        }
        return zoomLayer.worldBoxBounds;
    };
})(LeaferUI);
