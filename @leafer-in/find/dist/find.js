this.LeaferIN = this.LeaferIN || {};

this.LeaferIN.find = function(exports, draw) {
    "use strict";
    const {Yes: Yes, NoAndSkip: NoAndSkip, YesAndSkip: YesAndSkip} = draw.Answer;
    const idCondition = {}, classNameCondition = {}, tagCondition = {};
    class Finder {
        constructor(target) {
            this.innerIdMap = {};
            this.idMap = {};
            this.methods = {
                id: (leaf, name) => leaf.id === name ? (this.target && (this.idMap[name] = leaf), 
                1) : 0,
                innerId: (leaf, innerId) => leaf.innerId === innerId ? (this.target && (this.innerIdMap[innerId] = leaf), 
                1) : 0,
                className: (leaf, name) => leaf.className === name ? 1 : 0,
                tag: (leaf, name) => leaf.__tag === name ? 1 : 0,
                tags: (leaf, nameMap) => nameMap[leaf.__tag] ? 1 : 0
            };
            if (this.target = target) this.__listenEvents();
        }
        getBy(condition, branch, one, options) {
            switch (typeof condition) {
              case "number":
                const leaf = this.getByInnerId(condition, branch);
                return one ? leaf : leaf ? [ leaf ] : [];

              case "string":
                switch (condition[0]) {
                  case "#":
                    idCondition.id = condition.substring(1), condition = idCondition;
                    break;

                  case ".":
                    classNameCondition.className = condition.substring(1), condition = classNameCondition;
                    break;

                  default:
                    tagCondition.tag = condition, condition = tagCondition;
                }

              case "object":
                if (!draw.isUndefined(condition.id)) {
                    const leaf = this.getById(condition.id, branch);
                    return one ? leaf : leaf ? [ leaf ] : [];
                } else if (condition.tag) {
                    const {tag: tag} = condition, isArr = draw.isArray(tag);
                    return this.getByMethod(isArr ? this.methods.tags : this.methods.tag, branch, one, isArr ? draw.DataHelper.toMap(tag) : tag);
                } else {
                    return this.getByMethod(this.methods.className, branch, one, condition.className);
                }

              case "function":
                return this.getByMethod(condition, branch, one, options);
            }
        }
        getByInnerId(innerId, branch) {
            const cache = this.innerIdMap[innerId];
            if (cache) return cache;
            this.eachFind(this.toChildren(branch), this.methods.innerId, null, innerId);
            return this.findLeaf;
        }
        getById(id, branch) {
            const cache = this.idMap[id];
            if (cache && draw.LeafHelper.hasParent(cache, branch || this.target)) return cache;
            this.eachFind(this.toChildren(branch), this.methods.id, null, id);
            return this.findLeaf;
        }
        getByClassName(className, branch) {
            return this.getByMethod(this.methods.className, branch, false, className);
        }
        getByTag(tag, branch) {
            return this.getByMethod(this.methods.tag, branch, false, tag);
        }
        getByMethod(method, branch, one, options) {
            const list = one ? null : [];
            this.eachFind(this.toChildren(branch), method, list, options);
            return list || this.findLeaf;
        }
        eachFind(children, method, list, options) {
            let child, result;
            for (let i = 0, len = children.length; i < len; i++) {
                child = children[i];
                result = method(child, options);
                if (result === Yes || result === YesAndSkip) {
                    if (list) {
                        list.push(child);
                    } else {
                        this.findLeaf = child;
                        return;
                    }
                }
                if (child.isBranch && result < NoAndSkip) this.eachFind(child.children, method, list, options);
            }
        }
        toChildren(branch) {
            this.findLeaf = null;
            return [ branch || this.target ];
        }
        __onRemoveChild(event) {
            const {id: id, innerId: innerId} = event.child;
            if (this.idMap[id]) delete this.idMap[id];
            if (this.innerIdMap[innerId]) delete this.innerIdMap[innerId];
        }
        __checkIdChange(event) {
            if (event.attrName === "id") {
                const id = event.oldValue;
                if (this.idMap[id]) delete this.idMap[id];
            }
        }
        __listenEvents() {
            this.__eventIds = [ this.target.on_(draw.ChildEvent.REMOVE, this.__onRemoveChild, this), this.target.on_(draw.PropertyEvent.CHANGE, this.__checkIdChange, this) ];
        }
        __removeListenEvents() {
            this.target.off_(this.__eventIds);
            this.__eventIds.length = 0;
        }
        destroy() {
            const {__eventIds: __eventIds} = this;
            if (__eventIds && __eventIds.length) {
                this.__removeListenEvents();
                this.innerIdMap = {};
                this.idMap = {};
            }
            this.findLeaf = null;
        }
    }
    const ui = draw.UI.prototype;
    function getSelector(ui) {
        return ui.leafer ? ui.leafer.selector : draw.Platform.selector || (draw.Platform.selector = draw.Creator.selector());
    }
    ui.find = function(condition, options) {
        return getSelector(this).getBy(condition, this, false, options);
    };
    ui.findOne = function(condition, options) {
        return getSelector(this).getBy(condition, this, true, options);
    };
    draw.Plugin.add("find");
    draw.Creator.finder = function(target) {
        return new Finder(target);
    };
    exports.Finder = Finder;
    return exports;
}({}, LeaferUI);
