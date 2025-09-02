"use strict";
const common_vendor = require("../../../common/vendor.js");
const Platform = {
  toURL(text, fileType2) {
    let url = encodeURIComponent(text);
    if (fileType2 === "text")
      url = "data:text/plain;charset=utf-8," + url;
    else if (fileType2 === "svg")
      url = "data:image/svg+xml," + url;
    return url;
  },
  image: {
    hitCanvasSize: 100,
    maxCacheSize: 2560 * 1600,
    maxPatternSize: 4096 * 2160,
    crossOrigin: "anonymous",
    getRealURL(url) {
      const { prefix, suffix } = Platform.image;
      if (suffix && !url.startsWith("data:") && !url.startsWith("blob:"))
        url += (url.includes("?") ? "&" : "?") + suffix;
      if (prefix && url[0] === "/")
        url = prefix + url;
      return url;
    }
  }
};
const IncrementId = {
  RUNTIME: "runtime",
  LEAF: "leaf",
  TASK: "task",
  CNAVAS: "canvas",
  IMAGE: "image",
  types: {},
  create(typeName) {
    const { types } = I$2;
    if (types[typeName]) {
      return types[typeName]++;
    } else {
      types[typeName] = 1;
      return 0;
    }
  }
};
const I$2 = IncrementId;
var Answer;
(function(Answer2) {
  Answer2[Answer2["No"] = 0] = "No";
  Answer2[Answer2["Yes"] = 1] = "Yes";
  Answer2[Answer2["NoAndSkip"] = 2] = "NoAndSkip";
  Answer2[Answer2["YesAndSkip"] = 3] = "YesAndSkip";
})(Answer || (Answer = {}));
const emptyData = {};
function isUndefined(value) {
  return value === void 0;
}
function isNull(value) {
  return value == null;
}
function isString(value) {
  return typeof value === "string";
}
const { isFinite } = Number;
function isNumber(value) {
  return typeof value === "number";
}
const { isArray } = Array;
function isObject(value) {
  return value && typeof value === "object";
}
function isData(value) {
  return isObject(value) && !isArray(value);
}
function isEmptyData(value) {
  return JSON.stringify(value) === "{}";
}
const DataHelper = {
  default(t2, defaultData) {
    assign(defaultData, t2);
    assign(t2, defaultData);
    return t2;
  },
  assign(t2, merge, exclude2) {
    let value;
    Object.keys(merge).forEach((key) => {
      var _a, _b;
      value = merge[key];
      if ((value === null || value === void 0 ? void 0 : value.constructor) === Object && ((_a = t2[key]) === null || _a === void 0 ? void 0 : _a.constructor) === Object)
        return assign(t2[key], merge[key], exclude2 && exclude2[key]);
      if (exclude2 && key in exclude2) {
        if (((_b = exclude2[key]) === null || _b === void 0 ? void 0 : _b.constructor) === Object)
          assign(t2[key] = {}, merge[key], exclude2[key]);
        return;
      }
      t2[key] = merge[key];
    });
  },
  copyAttrs(t2, from, include) {
    include.forEach((key) => {
      if (!isUndefined(from[key]))
        t2[key] = from[key];
    });
    return t2;
  },
  clone(data) {
    return JSON.parse(JSON.stringify(data));
  },
  toMap(list2) {
    const map = {};
    for (let i = 0, len = list2.length; i < len; i++)
      map[list2[i]] = true;
    return map;
  },
  stintSet(data, attrName, value) {
    value || (value = void 0);
    data[attrName] !== value && (data[attrName] = value);
  }
};
const { assign } = DataHelper;
class LeafData {
  get __useNaturalRatio() {
    return true;
  }
  get __isLinePath() {
    const { path } = this;
    return path && path.length === 6 && path[0] === 1;
  }
  get __blendMode() {
    if (this.eraser && this.eraser !== "path")
      return "destination-out";
    const { blendMode } = this;
    return blendMode === "pass-through" ? null : blendMode;
  }
  constructor(leaf2) {
    this.__leaf = leaf2;
  }
  __get(name) {
    if (this.__input) {
      const value = this.__input[name];
      if (!isUndefined(value))
        return value;
    }
    return this[name];
  }
  __getData() {
    const data = {
      tag: this.__leaf.tag
    }, { __input } = this;
    let inputValue;
    for (let key in this) {
      if (key[0] !== "_") {
        inputValue = __input ? __input[key] : void 0;
        data[key] = isUndefined(inputValue) ? this[key] : inputValue;
      }
    }
    return data;
  }
  __setInput(name, value) {
    this.__input || (this.__input = {});
    this.__input[name] = value;
  }
  __getInput(name) {
    if (this.__input) {
      const value = this.__input[name];
      if (!isUndefined(value))
        return value;
    }
    if (name === "path" && !this.__pathInputed)
      return;
    return this["_" + name];
  }
  __removeInput(name) {
    if (this.__input && !isUndefined(this.__input[name]))
      this.__input[name] = void 0;
  }
  __getInputData(names, options) {
    const data = {};
    if (names) {
      if (isArray(names)) {
        for (let name of names)
          data[name] = this.__getInput(name);
      } else {
        for (let name in names)
          data[name] = this.__getInput(name);
      }
    } else {
      let value, inputValue, { __input } = this;
      data.tag = this.__leaf.tag;
      for (let key in this) {
        if (key[0] !== "_") {
          value = this["_" + key];
          if (!isUndefined(value)) {
            if (key === "path" && !this.__pathInputed)
              continue;
            inputValue = __input ? __input[key] : void 0;
            data[key] = isUndefined(inputValue) ? value : inputValue;
          }
        }
      }
    }
    if (options) {
      if (options.matrix) {
        const { a: a2, b, c: c2, d, e, f } = this.__leaf.__localMatrix;
        data.matrix = {
          a: a2,
          b,
          c: c2,
          d,
          e,
          f
        };
      }
    }
    return data;
  }
  __setMiddle(name, value) {
    this.__middle || (this.__middle = {});
    this.__middle[name] = value;
  }
  __getMiddle(name) {
    return this.__middle && this.__middle[name];
  }
  __checkSingle() {
    const t2 = this;
    if (t2.blendMode === "pass-through") {
      const leaf2 = this.__leaf;
      if (t2.opacity < 1 && (leaf2.isBranch || t2.__hasMultiPaint) || leaf2.__hasEraser || t2.eraser || t2.filter) {
        t2.__single = true;
      } else if (t2.__single) {
        t2.__single = false;
      }
    } else {
      t2.__single = true;
    }
  }
  __removeNaturalSize() {
    this.__naturalWidth = this.__naturalHeight = void 0;
  }
  destroy() {
    this.__input = this.__middle = null;
  }
}
const { round: round$3, pow: pow$1, PI: PI$3 } = Math;
const MathHelper = {
  within(value, min2, max2) {
    if (isObject(min2))
      max2 = min2.max, min2 = min2.min;
    if (!isUndefined(min2) && value < min2)
      value = min2;
    if (!isUndefined(max2) && value > max2)
      value = max2;
    return value;
  },
  fourNumber(num, maxValue) {
    let data;
    if (isArray(num)) {
      switch (num.length) {
        case 4:
          data = isUndefined(maxValue) ? num : [...num];
          break;
        case 2:
          data = [num[0], num[1], num[0], num[1]];
          break;
        case 3:
          data = [num[0], num[1], num[2], num[1]];
          break;
        case 1:
          num = num[0];
          break;
        default:
          num = 0;
      }
    }
    if (!data)
      data = [num, num, num, num];
    if (maxValue) {
      for (let i = 0; i < 4; i++)
        if (data[i] > maxValue)
          data[i] = maxValue;
    }
    return data;
  },
  formatRotation(rotation, unsign) {
    rotation %= 360;
    if (unsign) {
      if (rotation < 0)
        rotation += 360;
    } else {
      if (rotation > 180)
        rotation -= 360;
      if (rotation < -180)
        rotation += 360;
    }
    return MathHelper.float(rotation);
  },
  getGapRotation(addRotation, gap, oldRotation = 0) {
    let rotation = addRotation + oldRotation;
    if (gap > 1) {
      const r = Math.abs(rotation % gap);
      if (r < 1 || r > gap - 1)
        rotation = Math.round(rotation / gap) * gap;
    }
    return rotation - oldRotation;
  },
  float(num, maxLength) {
    const a2 = !isUndefined(maxLength) ? pow$1(10, maxLength) : 1e12;
    num = round$3(num * a2) / a2;
    return num === -0 ? 0 : num;
  },
  sign(num) {
    return num < 0 ? -1 : 1;
  },
  getScaleData(scale2, size, originSize, scaleData) {
    if (!scaleData)
      scaleData = {};
    if (size) {
      const scaleX = (isNumber(size) ? size : size.width || 0) / originSize.width, scaleY = (isNumber(size) ? size : size.height || 0) / originSize.height;
      scaleData.scaleX = scaleX || scaleY || 1;
      scaleData.scaleY = scaleY || scaleX || 1;
    } else if (scale2)
      MathHelper.assignScale(scaleData, scale2);
    return scaleData;
  },
  assignScale(scaleData, scale2) {
    if (isNumber(scale2)) {
      scaleData.scaleX = scaleData.scaleY = scale2;
    } else {
      scaleData.scaleX = scale2.x;
      scaleData.scaleY = scale2.y;
    }
  },
  randInt,
  randColor(opacity) {
    return `rgba(${randInt(255)},${randInt(255)},${randInt(255)},${opacity || 1})`;
  }
};
function randInt(num) {
  return Math.round(Math.random() * num);
}
const OneRadian = PI$3 / 180;
const PI2 = PI$3 * 2;
const PI_2 = PI$3 / 2;
function getPointData() {
  return {
    x: 0,
    y: 0
  };
}
function getBoundsData() {
  return {
    x: 0,
    y: 0,
    width: 0,
    height: 0
  };
}
function getMatrixData() {
  return {
    a: 1,
    b: 0,
    c: 0,
    d: 1,
    e: 0,
    f: 0
  };
}
const { sin: sin$5, cos: cos$5, acos, sqrt: sqrt$3 } = Math;
const { float: float$1 } = MathHelper;
const tempPoint$3 = {};
function getWorld() {
  return Object.assign(Object.assign(Object.assign({}, getMatrixData()), getBoundsData()), {
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    skewX: 0,
    skewY: 0
  });
}
const MatrixHelper = {
  defaultMatrix: getMatrixData(),
  defaultWorld: getWorld(),
  tempMatrix: {},
  set(t2, a2 = 1, b = 0, c2 = 0, d = 1, e = 0, f = 0) {
    t2.a = a2;
    t2.b = b;
    t2.c = c2;
    t2.d = d;
    t2.e = e;
    t2.f = f;
  },
  get: getMatrixData,
  getWorld,
  copy(t2, matrix2) {
    t2.a = matrix2.a;
    t2.b = matrix2.b;
    t2.c = matrix2.c;
    t2.d = matrix2.d;
    t2.e = matrix2.e;
    t2.f = matrix2.f;
  },
  translate(t2, x, y) {
    t2.e += x;
    t2.f += y;
  },
  translateInner(t2, x, y, hasOrigin) {
    t2.e += t2.a * x + t2.c * y;
    t2.f += t2.b * x + t2.d * y;
    if (hasOrigin)
      t2.e -= x, t2.f -= y;
  },
  scale(t2, scaleX, scaleY = scaleX) {
    t2.a *= scaleX;
    t2.b *= scaleX;
    t2.c *= scaleY;
    t2.d *= scaleY;
  },
  scaleOfOuter(t2, origin2, scaleX, scaleY) {
    M$9.toInnerPoint(t2, origin2, tempPoint$3);
    M$9.scaleOfInner(t2, tempPoint$3, scaleX, scaleY);
  },
  scaleOfInner(t2, origin2, scaleX, scaleY = scaleX) {
    M$9.translateInner(t2, origin2.x, origin2.y);
    M$9.scale(t2, scaleX, scaleY);
    M$9.translateInner(t2, -origin2.x, -origin2.y);
  },
  rotate(t2, rotation) {
    const { a: a2, b, c: c2, d } = t2;
    rotation *= OneRadian;
    const cosR = cos$5(rotation);
    const sinR = sin$5(rotation);
    t2.a = a2 * cosR - b * sinR;
    t2.b = a2 * sinR + b * cosR;
    t2.c = c2 * cosR - d * sinR;
    t2.d = c2 * sinR + d * cosR;
  },
  rotateOfOuter(t2, origin2, rotation) {
    M$9.toInnerPoint(t2, origin2, tempPoint$3);
    M$9.rotateOfInner(t2, tempPoint$3, rotation);
  },
  rotateOfInner(t2, origin2, rotation) {
    M$9.translateInner(t2, origin2.x, origin2.y);
    M$9.rotate(t2, rotation);
    M$9.translateInner(t2, -origin2.x, -origin2.y);
  },
  skew(t2, skewX, skewY) {
    const { a: a2, b, c: c2, d } = t2;
    if (skewY) {
      skewY *= OneRadian;
      t2.a = a2 + c2 * skewY;
      t2.b = b + d * skewY;
    }
    if (skewX) {
      skewX *= OneRadian;
      t2.c = c2 + a2 * skewX;
      t2.d = d + b * skewX;
    }
  },
  skewOfOuter(t2, origin2, skewX, skewY) {
    M$9.toInnerPoint(t2, origin2, tempPoint$3);
    M$9.skewOfInner(t2, tempPoint$3, skewX, skewY);
  },
  skewOfInner(t2, origin2, skewX, skewY = 0) {
    M$9.translateInner(t2, origin2.x, origin2.y);
    M$9.skew(t2, skewX, skewY);
    M$9.translateInner(t2, -origin2.x, -origin2.y);
  },
  multiply(t2, child) {
    const { a: a2, b, c: c2, d, e, f } = t2;
    t2.a = child.a * a2 + child.b * c2;
    t2.b = child.a * b + child.b * d;
    t2.c = child.c * a2 + child.d * c2;
    t2.d = child.c * b + child.d * d;
    t2.e = child.e * a2 + child.f * c2 + e;
    t2.f = child.e * b + child.f * d + f;
  },
  multiplyParent(t2, parent, to, abcdChanged, childScaleData) {
    const { e, f } = t2;
    to || (to = t2);
    if (isUndefined(abcdChanged))
      abcdChanged = t2.a !== 1 || t2.b || t2.c || t2.d !== 1;
    if (abcdChanged) {
      const { a: a2, b, c: c2, d } = t2;
      to.a = a2 * parent.a + b * parent.c;
      to.b = a2 * parent.b + b * parent.d;
      to.c = c2 * parent.a + d * parent.c;
      to.d = c2 * parent.b + d * parent.d;
      if (childScaleData) {
        to.scaleX = parent.scaleX * childScaleData.scaleX;
        to.scaleY = parent.scaleY * childScaleData.scaleY;
      }
    } else {
      to.a = parent.a;
      to.b = parent.b;
      to.c = parent.c;
      to.d = parent.d;
      if (childScaleData) {
        to.scaleX = parent.scaleX;
        to.scaleY = parent.scaleY;
      }
    }
    to.e = e * parent.a + f * parent.c + parent.e;
    to.f = e * parent.b + f * parent.d + parent.f;
  },
  divide(t2, child) {
    M$9.multiply(t2, M$9.tempInvert(child));
  },
  divideParent(t2, parent) {
    M$9.multiplyParent(t2, M$9.tempInvert(parent));
  },
  tempInvert(t2) {
    const { tempMatrix: tempMatrix2 } = M$9;
    M$9.copy(tempMatrix2, t2);
    M$9.invert(tempMatrix2);
    return tempMatrix2;
  },
  invert(t2) {
    const { a: a2, b, c: c2, d, e, f } = t2;
    if (!b && !c2) {
      if (a2 === 1 && d === 1) {
        t2.e = -e;
        t2.f = -f;
      } else {
        const s2 = 1 / (a2 * d);
        t2.a = d * s2;
        t2.d = a2 * s2;
        t2.e = -e * d * s2;
        t2.f = -f * a2 * s2;
      }
    } else {
      const s2 = 1 / (a2 * d - b * c2);
      t2.a = d * s2;
      t2.b = -b * s2;
      t2.c = -c2 * s2;
      t2.d = a2 * s2;
      t2.e = -(e * d - f * c2) * s2;
      t2.f = -(f * a2 - e * b) * s2;
    }
  },
  toOuterPoint(t2, inner2, to, distance) {
    const { x, y } = inner2;
    to || (to = inner2);
    to.x = x * t2.a + y * t2.c;
    to.y = x * t2.b + y * t2.d;
    if (!distance) {
      to.x += t2.e;
      to.y += t2.f;
    }
  },
  toInnerPoint(t2, outer, to, distance) {
    const { a: a2, b, c: c2, d } = t2;
    const s2 = 1 / (a2 * d - b * c2);
    const { x, y } = outer;
    to || (to = outer);
    to.x = (x * d - y * c2) * s2;
    to.y = (y * a2 - x * b) * s2;
    if (!distance) {
      const { e, f } = t2;
      to.x -= (e * d - f * c2) * s2;
      to.y -= (f * a2 - e * b) * s2;
    }
  },
  setLayout(t2, layout2, origin2, around, bcChanged) {
    const { x, y, scaleX, scaleY } = layout2;
    if (isUndefined(bcChanged))
      bcChanged = layout2.rotation || layout2.skewX || layout2.skewY;
    if (bcChanged) {
      const { rotation, skewX, skewY } = layout2;
      const r = rotation * OneRadian;
      const cosR = cos$5(r);
      const sinR = sin$5(r);
      if (skewX || skewY) {
        const sx = skewX * OneRadian;
        const sy = skewY * OneRadian;
        t2.a = (cosR + sy * -sinR) * scaleX;
        t2.b = (sinR + sy * cosR) * scaleX;
        t2.c = (-sinR + sx * cosR) * scaleY;
        t2.d = (cosR + sx * sinR) * scaleY;
      } else {
        t2.a = cosR * scaleX;
        t2.b = sinR * scaleX;
        t2.c = -sinR * scaleY;
        t2.d = cosR * scaleY;
      }
    } else {
      t2.a = scaleX;
      t2.b = 0;
      t2.c = 0;
      t2.d = scaleY;
    }
    t2.e = x;
    t2.f = y;
    if (origin2 = origin2 || around)
      M$9.translateInner(t2, -origin2.x, -origin2.y, !around);
  },
  getLayout(t2, origin2, around, firstSkewY) {
    const { a: a2, b, c: c2, d, e, f } = t2;
    let x = e, y = f, scaleX, scaleY, rotation, skewX, skewY;
    if (b || c2) {
      const s2 = a2 * d - b * c2;
      if (c2 && !firstSkewY) {
        scaleX = sqrt$3(a2 * a2 + b * b);
        scaleY = s2 / scaleX;
        const cosR2 = a2 / scaleX;
        rotation = b > 0 ? acos(cosR2) : -acos(cosR2);
      } else {
        scaleY = sqrt$3(c2 * c2 + d * d);
        scaleX = s2 / scaleY;
        const cosR2 = c2 / scaleY;
        rotation = PI_2 - (d > 0 ? acos(-cosR2) : -acos(cosR2));
      }
      const cosR = float$1(cos$5(rotation));
      const sinR = sin$5(rotation);
      scaleX = float$1(scaleX), scaleY = float$1(scaleY);
      skewX = cosR ? float$1((c2 / scaleY + sinR) / cosR / OneRadian, 9) : 0;
      skewY = cosR ? float$1((b / scaleX - sinR) / cosR / OneRadian, 9) : 0;
      rotation = float$1(rotation / OneRadian);
    } else {
      scaleX = a2;
      scaleY = d;
      rotation = skewX = skewY = 0;
    }
    if (origin2 = around || origin2) {
      x += origin2.x * a2 + origin2.y * c2;
      y += origin2.x * b + origin2.y * d;
      if (!around)
        x -= origin2.x, y -= origin2.y;
    }
    return {
      x,
      y,
      scaleX,
      scaleY,
      rotation,
      skewX,
      skewY
    };
  },
  withScale(t2, scaleX, scaleY = scaleX) {
    const world = t2;
    if (!scaleX || !scaleY) {
      const { a: a2, b, c: c2, d } = t2;
      if (b || c2) {
        scaleX = sqrt$3(a2 * a2 + b * b);
        scaleY = (a2 * d - b * c2) / scaleX;
      } else {
        scaleX = a2;
        scaleY = d;
      }
    }
    world.scaleX = scaleX;
    world.scaleY = scaleY;
    return world;
  },
  reset(t2) {
    M$9.set(t2);
  }
};
const M$9 = MatrixHelper;
const { toInnerPoint: toInnerPoint$2, toOuterPoint: toOuterPoint$3 } = MatrixHelper;
const { sin: sin$4, cos: cos$4, abs: abs$6, sqrt: sqrt$2, atan2: atan2$2, min: min$1, round: round$2 } = Math;
const PointHelper = {
  defaultPoint: getPointData(),
  tempPoint: {},
  tempRadiusPoint: {},
  set(t2, x = 0, y = 0) {
    t2.x = x;
    t2.y = y;
  },
  setRadius(t2, x, y) {
    t2.radiusX = x;
    t2.radiusY = isUndefined(y) ? x : y;
  },
  copy(t2, point2) {
    t2.x = point2.x;
    t2.y = point2.y;
  },
  copyFrom(t2, x, y) {
    t2.x = x;
    t2.y = y;
  },
  round(t2, halfPixel) {
    t2.x = halfPixel ? round$2(t2.x - 0.5) + 0.5 : round$2(t2.x);
    t2.y = halfPixel ? round$2(t2.y - 0.5) + 0.5 : round$2(t2.y);
  },
  move(t2, x, y) {
    if (isObject(x))
      t2.x += x.x, t2.y += x.y;
    else
      t2.x += x, t2.y += y;
  },
  scale(t2, scaleX, scaleY = scaleX) {
    if (t2.x)
      t2.x *= scaleX;
    if (t2.y)
      t2.y *= scaleY;
  },
  scaleOf(t2, origin2, scaleX, scaleY = scaleX) {
    t2.x += (t2.x - origin2.x) * (scaleX - 1);
    t2.y += (t2.y - origin2.y) * (scaleY - 1);
  },
  rotate(t2, rotation, origin2) {
    if (!origin2)
      origin2 = P$7.defaultPoint;
    rotation *= OneRadian;
    const cosR = cos$4(rotation);
    const sinR = sin$4(rotation);
    const rx = t2.x - origin2.x;
    const ry = t2.y - origin2.y;
    t2.x = origin2.x + rx * cosR - ry * sinR;
    t2.y = origin2.y + rx * sinR + ry * cosR;
  },
  tempToInnerOf(t2, matrix2) {
    const { tempPoint: temp } = P$7;
    copy$d(temp, t2);
    toInnerPoint$2(matrix2, temp, temp);
    return temp;
  },
  tempToOuterOf(t2, matrix2) {
    const { tempPoint: temp } = P$7;
    copy$d(temp, t2);
    toOuterPoint$3(matrix2, temp, temp);
    return temp;
  },
  tempToInnerRadiusPointOf(t2, matrix2) {
    const { tempRadiusPoint: temp } = P$7;
    copy$d(temp, t2);
    P$7.toInnerRadiusPointOf(t2, matrix2, temp);
    return temp;
  },
  toInnerRadiusPointOf(t2, matrix2, to) {
    to || (to = t2);
    toInnerPoint$2(matrix2, t2, to);
    to.radiusX = Math.abs(t2.radiusX / matrix2.scaleX);
    to.radiusY = Math.abs(t2.radiusY / matrix2.scaleY);
  },
  toInnerOf(t2, matrix2, to) {
    toInnerPoint$2(matrix2, t2, to);
  },
  toOuterOf(t2, matrix2, to) {
    toOuterPoint$3(matrix2, t2, to);
  },
  getCenter(t2, to) {
    return {
      x: t2.x + (to.x - t2.x) / 2,
      y: t2.y + (to.y - t2.y) / 2
    };
  },
  getCenterX(x1, x2) {
    return x1 + (x2 - x1) / 2;
  },
  getCenterY(y1, y2) {
    return y1 + (y2 - y1) / 2;
  },
  getDistance(t2, point2) {
    return getDistanceFrom(t2.x, t2.y, point2.x, point2.y);
  },
  getDistanceFrom(x1, y1, x2, y2) {
    const x = abs$6(x2 - x1);
    const y = abs$6(y2 - y1);
    return sqrt$2(x * x + y * y);
  },
  getMinDistanceFrom(x1, y1, x2, y2, x3, y3) {
    return min$1(getDistanceFrom(x1, y1, x2, y2), getDistanceFrom(x2, y2, x3, y3));
  },
  getAngle(t2, to) {
    return getAtan2(t2, to) / OneRadian;
  },
  getRotation(t2, origin2, to, toOrigin) {
    if (!toOrigin)
      toOrigin = origin2;
    return P$7.getRadianFrom(t2.x, t2.y, origin2.x, origin2.y, to.x, to.y, toOrigin.x, toOrigin.y) / OneRadian;
  },
  getRadianFrom(fromX, fromY, originX, originY, toX, toY, toOriginX, toOriginY) {
    if (isUndefined(toOriginX))
      toOriginX = originX, toOriginY = originY;
    const a2 = fromX - originX;
    const b = fromY - originY;
    const c2 = toX - toOriginX;
    const d = toY - toOriginY;
    return Math.atan2(a2 * d - b * c2, a2 * c2 + b * d);
  },
  getAtan2(t2, to) {
    return atan2$2(to.y - t2.y, to.x - t2.x);
  },
  getDistancePoint(t2, to, distance, changeTo) {
    const r = getAtan2(t2, to);
    to = changeTo ? to : {};
    to.x = t2.x + cos$4(r) * distance;
    to.y = t2.y + sin$4(r) * distance;
    return to;
  },
  toNumberPoints(originPoints) {
    let points = originPoints;
    if (isObject(originPoints[0]))
      points = [], originPoints.forEach((p) => points.push(p.x, p.y));
    return points;
  },
  reset(t2) {
  }
};
const P$7 = PointHelper;
const { getDistanceFrom, copy: copy$d, getAtan2 } = P$7;
class Point {
  constructor(x, y) {
    this.set(x, y);
  }
  set(x, y) {
    isObject(x) ? PointHelper.copy(this, x) : PointHelper.set(this, x, y);
    return this;
  }
  get() {
    const { x, y } = this;
    return {
      x,
      y
    };
  }
  clone() {
    return new Point(this);
  }
  move(x, y) {
    PointHelper.move(this, x, y);
    return this;
  }
  scale(scaleX, scaleY) {
    PointHelper.scale(this, scaleX, scaleY);
    return this;
  }
  scaleOf(origin2, scaleX, scaleY) {
    PointHelper.scaleOf(this, origin2, scaleX, scaleY);
    return this;
  }
  rotate(rotation, origin2) {
    PointHelper.rotate(this, rotation, origin2);
    return this;
  }
  rotateOf(origin2, rotation) {
    PointHelper.rotate(this, rotation, origin2);
    return this;
  }
  getRotation(origin2, to, toOrigin) {
    return PointHelper.getRotation(this, origin2, to, toOrigin);
  }
  toInnerOf(matrix2, to) {
    PointHelper.toInnerOf(this, matrix2, to);
    return this;
  }
  toOuterOf(matrix2, to) {
    PointHelper.toOuterOf(this, matrix2, to);
    return this;
  }
  getCenter(to) {
    return new Point(PointHelper.getCenter(this, to));
  }
  getDistance(to) {
    return PointHelper.getDistance(this, to);
  }
  getDistancePoint(to, distance, changeTo) {
    return new Point(PointHelper.getDistancePoint(this, to, distance, changeTo));
  }
  getAngle(to) {
    return PointHelper.getAngle(this, to);
  }
  getAtan2(to) {
    return PointHelper.getAtan2(this, to);
  }
  reset() {
    return this;
  }
}
new Point();
class Matrix {
  constructor(a2, b, c2, d, e, f) {
    this.set(a2, b, c2, d, e, f);
  }
  set(a2, b, c2, d, e, f) {
    isObject(a2) ? MatrixHelper.copy(this, a2) : MatrixHelper.set(this, a2, b, c2, d, e, f);
    return this;
  }
  setWith(dataWithScale) {
    MatrixHelper.copy(this, dataWithScale);
    this.scaleX = dataWithScale.scaleX;
    this.scaleY = dataWithScale.scaleY;
    return this;
  }
  get() {
    const { a: a2, b, c: c2, d, e, f } = this;
    return {
      a: a2,
      b,
      c: c2,
      d,
      e,
      f
    };
  }
  clone() {
    return new Matrix(this);
  }
  translate(x, y) {
    MatrixHelper.translate(this, x, y);
    return this;
  }
  translateInner(x, y) {
    MatrixHelper.translateInner(this, x, y);
    return this;
  }
  scale(x, y) {
    MatrixHelper.scale(this, x, y);
    return this;
  }
  scaleWith(x, y) {
    MatrixHelper.scale(this, x, y);
    this.scaleX *= x;
    this.scaleY *= y || x;
    return this;
  }
  scaleOfOuter(origin2, x, y) {
    MatrixHelper.scaleOfOuter(this, origin2, x, y);
    return this;
  }
  scaleOfInner(origin2, x, y) {
    MatrixHelper.scaleOfInner(this, origin2, x, y);
    return this;
  }
  rotate(angle2) {
    MatrixHelper.rotate(this, angle2);
    return this;
  }
  rotateOfOuter(origin2, angle2) {
    MatrixHelper.rotateOfOuter(this, origin2, angle2);
    return this;
  }
  rotateOfInner(origin2, angle2) {
    MatrixHelper.rotateOfInner(this, origin2, angle2);
    return this;
  }
  skew(x, y) {
    MatrixHelper.skew(this, x, y);
    return this;
  }
  skewOfOuter(origin2, x, y) {
    MatrixHelper.skewOfOuter(this, origin2, x, y);
    return this;
  }
  skewOfInner(origin2, x, y) {
    MatrixHelper.skewOfInner(this, origin2, x, y);
    return this;
  }
  multiply(child) {
    MatrixHelper.multiply(this, child);
    return this;
  }
  multiplyParent(parent) {
    MatrixHelper.multiplyParent(this, parent);
    return this;
  }
  divide(child) {
    MatrixHelper.divide(this, child);
    return this;
  }
  divideParent(parent) {
    MatrixHelper.divideParent(this, parent);
    return this;
  }
  invert() {
    MatrixHelper.invert(this);
    return this;
  }
  invertWith() {
    MatrixHelper.invert(this);
    this.scaleX = 1 / this.scaleX;
    this.scaleY = 1 / this.scaleY;
    return this;
  }
  toOuterPoint(inner2, to, distance) {
    MatrixHelper.toOuterPoint(this, inner2, to, distance);
  }
  toInnerPoint(outer, to, distance) {
    MatrixHelper.toInnerPoint(this, outer, to, distance);
  }
  setLayout(data, origin2, around) {
    MatrixHelper.setLayout(this, data, origin2, around);
    return this;
  }
  getLayout(origin2, around, firstSkewY) {
    return MatrixHelper.getLayout(this, origin2, around, firstSkewY);
  }
  withScale(scaleX, scaleY) {
    return MatrixHelper.withScale(this, scaleX, scaleY);
  }
  reset() {
    MatrixHelper.reset(this);
  }
}
new Matrix();
const TwoPointBoundsHelper = {
  tempPointBounds: {},
  setPoint(t2, minX, minY) {
    t2.minX = t2.maxX = minX;
    t2.minY = t2.maxY = minY;
  },
  addPoint(t2, x, y) {
    t2.minX = x < t2.minX ? x : t2.minX;
    t2.minY = y < t2.minY ? y : t2.minY;
    t2.maxX = x > t2.maxX ? x : t2.maxX;
    t2.maxY = y > t2.maxY ? y : t2.maxY;
  },
  addBounds(t2, x, y, width, height) {
    addPoint$4(t2, x, y);
    addPoint$4(t2, x + width, y + height);
  },
  copy(t2, pb) {
    t2.minX = pb.minX;
    t2.minY = pb.minY;
    t2.maxX = pb.maxX;
    t2.maxY = pb.maxY;
  },
  addPointBounds(t2, pb) {
    t2.minX = pb.minX < t2.minX ? pb.minX : t2.minX;
    t2.minY = pb.minY < t2.minY ? pb.minY : t2.minY;
    t2.maxX = pb.maxX > t2.maxX ? pb.maxX : t2.maxX;
    t2.maxY = pb.maxY > t2.maxY ? pb.maxY : t2.maxY;
  },
  toBounds(t2, setBounds) {
    setBounds.x = t2.minX;
    setBounds.y = t2.minY;
    setBounds.width = t2.maxX - t2.minX;
    setBounds.height = t2.maxY - t2.minY;
  }
};
const { addPoint: addPoint$4 } = TwoPointBoundsHelper;
var Direction4;
(function(Direction42) {
  Direction42[Direction42["top"] = 0] = "top";
  Direction42[Direction42["right"] = 1] = "right";
  Direction42[Direction42["bottom"] = 2] = "bottom";
  Direction42[Direction42["left"] = 3] = "left";
})(Direction4 || (Direction4 = {}));
var Direction9;
(function(Direction92) {
  Direction92[Direction92["topLeft"] = 0] = "topLeft";
  Direction92[Direction92["top"] = 1] = "top";
  Direction92[Direction92["topRight"] = 2] = "topRight";
  Direction92[Direction92["right"] = 3] = "right";
  Direction92[Direction92["bottomRight"] = 4] = "bottomRight";
  Direction92[Direction92["bottom"] = 5] = "bottom";
  Direction92[Direction92["bottomLeft"] = 6] = "bottomLeft";
  Direction92[Direction92["left"] = 7] = "left";
  Direction92[Direction92["center"] = 8] = "center";
  Direction92[Direction92["top-left"] = 0] = "top-left";
  Direction92[Direction92["top-right"] = 2] = "top-right";
  Direction92[Direction92["bottom-right"] = 4] = "bottom-right";
  Direction92[Direction92["bottom-left"] = 6] = "bottom-left";
})(Direction9 || (Direction9 = {}));
const directionData = [{
  x: 0,
  y: 0
}, {
  x: 0.5,
  y: 0
}, {
  x: 1,
  y: 0
}, {
  x: 1,
  y: 0.5
}, {
  x: 1,
  y: 1
}, {
  x: 0.5,
  y: 1
}, {
  x: 0,
  y: 1
}, {
  x: 0,
  y: 0.5
}, {
  x: 0.5,
  y: 0.5
}];
directionData.forEach((item) => item.type = "percent");
const AroundHelper = {
  directionData,
  tempPoint: {},
  get: get$4,
  toPoint(around, box2, to, onlyBoxSize, content, onlyContentSize) {
    const point2 = get$4(around);
    to.x = point2.x;
    to.y = point2.y;
    if (point2.type === "percent") {
      to.x *= box2.width;
      to.y *= box2.height;
      if (content) {
        if (!onlyContentSize)
          to.x -= content.x, to.y -= content.y;
        if (point2.x)
          to.x -= point2.x === 1 ? content.width : point2.x === 0.5 ? point2.x * content.width : 0;
        if (point2.y)
          to.y -= point2.y === 1 ? content.height : point2.y === 0.5 ? point2.y * content.height : 0;
      }
    }
    if (!onlyBoxSize)
      to.x += box2.x, to.y += box2.y;
  },
  getPoint(around, box2, to) {
    if (!to)
      to = {};
    AroundHelper.toPoint(around, box2, to, true);
    return to;
  }
};
function get$4(around) {
  return isString(around) ? directionData[Direction9[around]] : around;
}
const { toPoint: toPoint$6 } = AroundHelper;
const AlignHelper = {
  toPoint(align, content, box2, to, onlyBoxSize, onlyContentSize) {
    toPoint$6(align, box2, to, onlyBoxSize, content, onlyContentSize);
  }
};
const { tempPointBounds: tempPointBounds$1, setPoint: setPoint$5, addPoint: addPoint$3, toBounds: toBounds$4 } = TwoPointBoundsHelper;
const { toOuterPoint: toOuterPoint$2 } = MatrixHelper;
const { float, fourNumber } = MathHelper;
const { floor: floor$2, ceil: ceil$1 } = Math;
let right$4, bottom$3, boundsRight, boundsBottom;
const point$1 = {};
const toPoint$5 = {};
const tempBounds$2 = {};
const BoundsHelper = {
  tempBounds: tempBounds$2,
  set(t2, x = 0, y = 0, width = 0, height = 0) {
    t2.x = x;
    t2.y = y;
    t2.width = width;
    t2.height = height;
  },
  copy(t2, bounds2) {
    t2.x = bounds2.x;
    t2.y = bounds2.y;
    t2.width = bounds2.width;
    t2.height = bounds2.height;
  },
  copyAndSpread(t2, bounds2, spread2, isShrink, side) {
    const { x, y, width, height } = bounds2;
    if (isArray(spread2)) {
      const four = fourNumber(spread2);
      isShrink ? B.set(t2, x + four[3], y + four[0], width - four[1] - four[3], height - four[2] - four[0]) : B.set(t2, x - four[3], y - four[0], width + four[1] + four[3], height + four[2] + four[0]);
    } else {
      if (isShrink)
        spread2 = -spread2;
      B.set(t2, x - spread2, y - spread2, width + spread2 * 2, height + spread2 * 2);
    }
    if (side) {
      if (side === "width")
        t2.y = y, t2.height = height;
      else
        t2.x = x, t2.width = width;
    }
  },
  minX(t2) {
    return t2.width > 0 ? t2.x : t2.x + t2.width;
  },
  minY(t2) {
    return t2.height > 0 ? t2.y : t2.y + t2.height;
  },
  maxX(t2) {
    return t2.width > 0 ? t2.x + t2.width : t2.x;
  },
  maxY(t2) {
    return t2.height > 0 ? t2.y + t2.height : t2.y;
  },
  move(t2, x, y) {
    t2.x += x;
    t2.y += y;
  },
  scroll(t2, data) {
    t2.x += data.scrollX;
    t2.y += data.scrollY;
  },
  getByMove(t2, x, y) {
    t2 = Object.assign({}, t2);
    B.move(t2, x, y);
    return t2;
  },
  toOffsetOutBounds(t2, to, parent) {
    if (!to) {
      to = t2;
    } else {
      copy$c(to, t2);
    }
    if (parent) {
      to.offsetX = -(B.maxX(parent) - t2.x);
      to.offsetY = -(B.maxY(parent) - t2.y);
    } else {
      to.offsetX = t2.x + t2.width;
      to.offsetY = t2.y + t2.height;
    }
    B.move(to, -to.offsetX, -to.offsetY);
  },
  scale(t2, scaleX, scaleY = scaleX, onlySize) {
    onlySize || PointHelper.scale(t2, scaleX, scaleY);
    t2.width *= scaleX;
    t2.height *= scaleY;
  },
  scaleOf(t2, origin2, scaleX, scaleY = scaleX) {
    PointHelper.scaleOf(t2, origin2, scaleX, scaleY);
    t2.width *= scaleX;
    t2.height *= scaleY;
  },
  tempToOuterOf(t2, matrix2) {
    B.copy(tempBounds$2, t2);
    B.toOuterOf(tempBounds$2, matrix2);
    return tempBounds$2;
  },
  getOuterOf(t2, matrix2) {
    t2 = Object.assign({}, t2);
    B.toOuterOf(t2, matrix2);
    return t2;
  },
  toOuterOf(t2, matrix2, to) {
    to || (to = t2);
    if (matrix2.b === 0 && matrix2.c === 0) {
      const { a: a2, d } = matrix2;
      if (a2 > 0) {
        to.width = t2.width * a2;
        to.x = matrix2.e + t2.x * a2;
      } else {
        to.width = t2.width * -a2;
        to.x = matrix2.e + t2.x * a2 - to.width;
      }
      if (d > 0) {
        to.height = t2.height * d;
        to.y = matrix2.f + t2.y * d;
      } else {
        to.height = t2.height * -d;
        to.y = matrix2.f + t2.y * d - to.height;
      }
    } else {
      point$1.x = t2.x;
      point$1.y = t2.y;
      toOuterPoint$2(matrix2, point$1, toPoint$5);
      setPoint$5(tempPointBounds$1, toPoint$5.x, toPoint$5.y);
      point$1.x = t2.x + t2.width;
      toOuterPoint$2(matrix2, point$1, toPoint$5);
      addPoint$3(tempPointBounds$1, toPoint$5.x, toPoint$5.y);
      point$1.y = t2.y + t2.height;
      toOuterPoint$2(matrix2, point$1, toPoint$5);
      addPoint$3(tempPointBounds$1, toPoint$5.x, toPoint$5.y);
      point$1.x = t2.x;
      toOuterPoint$2(matrix2, point$1, toPoint$5);
      addPoint$3(tempPointBounds$1, toPoint$5.x, toPoint$5.y);
      toBounds$4(tempPointBounds$1, to);
    }
  },
  toInnerOf(t2, matrix2, to) {
    to || (to = t2);
    B.move(to, -matrix2.e, -matrix2.f);
    B.scale(to, 1 / matrix2.a, 1 / matrix2.d);
  },
  getFitMatrix(t2, put, baseScale = 1) {
    const scale2 = Math.min(baseScale, B.getFitScale(t2, put));
    return new Matrix(scale2, 0, 0, scale2, -put.x * scale2, -put.y * scale2);
  },
  getFitScale(t2, put, isCoverMode) {
    const sw = t2.width / put.width, sh = t2.height / put.height;
    return isCoverMode ? Math.max(sw, sh) : Math.min(sw, sh);
  },
  put(t2, put, align = "center", putScale = 1, changeSize = true, to) {
    to || (to = put);
    if (isString(putScale))
      putScale = B.getFitScale(t2, put, putScale === "cover");
    tempBounds$2.width = changeSize ? put.width *= putScale : put.width * putScale;
    tempBounds$2.height = changeSize ? put.height *= putScale : put.height * putScale;
    AlignHelper.toPoint(align, tempBounds$2, t2, to, true, true);
  },
  getSpread(t2, spread2, side) {
    const n = {};
    B.copyAndSpread(n, t2, spread2, false, side);
    return n;
  },
  spread(t2, spread2, side) {
    B.copyAndSpread(t2, t2, spread2, false, side);
  },
  shrink(t2, shrink, side) {
    B.copyAndSpread(t2, t2, shrink, true, side);
  },
  ceil(t2) {
    const { x, y } = t2;
    t2.x = floor$2(t2.x);
    t2.y = floor$2(t2.y);
    t2.width = x > t2.x ? ceil$1(t2.width + x - t2.x) : ceil$1(t2.width);
    t2.height = y > t2.y ? ceil$1(t2.height + y - t2.y) : ceil$1(t2.height);
  },
  unsign(t2) {
    if (t2.width < 0) {
      t2.x += t2.width;
      t2.width = -t2.width;
    }
    if (t2.height < 0) {
      t2.y += t2.height;
      t2.height = -t2.height;
    }
  },
  float(t2, maxLength) {
    t2.x = float(t2.x, maxLength);
    t2.y = float(t2.y, maxLength);
    t2.width = float(t2.width, maxLength);
    t2.height = float(t2.height, maxLength);
  },
  add(t2, bounds2, isPoint) {
    right$4 = t2.x + t2.width;
    bottom$3 = t2.y + t2.height;
    boundsRight = bounds2.x;
    boundsBottom = bounds2.y;
    if (!isPoint) {
      boundsRight += bounds2.width;
      boundsBottom += bounds2.height;
    }
    right$4 = right$4 > boundsRight ? right$4 : boundsRight;
    bottom$3 = bottom$3 > boundsBottom ? bottom$3 : boundsBottom;
    t2.x = t2.x < bounds2.x ? t2.x : bounds2.x;
    t2.y = t2.y < bounds2.y ? t2.y : bounds2.y;
    t2.width = right$4 - t2.x;
    t2.height = bottom$3 - t2.y;
  },
  addList(t2, list2) {
    B.setListWithFn(t2, list2, void 0, true);
  },
  setList(t2, list2, addMode = false) {
    B.setListWithFn(t2, list2, void 0, addMode);
  },
  addListWithFn(t2, list2, boundsDataFn) {
    B.setListWithFn(t2, list2, boundsDataFn, true);
  },
  setListWithFn(t2, list2, boundsDataFn, addMode = false) {
    let bounds2, first2 = true;
    for (let i = 0, len = list2.length; i < len; i++) {
      bounds2 = boundsDataFn ? boundsDataFn(list2[i], i) : list2[i];
      if (bounds2 && (bounds2.width || bounds2.height)) {
        if (first2) {
          first2 = false;
          if (!addMode)
            copy$c(t2, bounds2);
        } else {
          add$1(t2, bounds2);
        }
      }
    }
    if (first2)
      B.reset(t2);
  },
  setPoints(t2, points) {
    points.forEach((point2, index) => index === 0 ? setPoint$5(tempPointBounds$1, point2.x, point2.y) : addPoint$3(tempPointBounds$1, point2.x, point2.y));
    toBounds$4(tempPointBounds$1, t2);
  },
  setPoint(t2, point2) {
    B.set(t2, point2.x, point2.y);
  },
  addPoint(t2, point2) {
    add$1(t2, point2, true);
  },
  getPoints(t2) {
    const { x, y, width, height } = t2;
    return [{
      x,
      y
    }, {
      x: x + width,
      y
    }, {
      x: x + width,
      y: y + height
    }, {
      x,
      y: y + height
    }];
  },
  hitRadiusPoint(t2, point2, pointMatrix) {
    if (pointMatrix)
      point2 = PointHelper.tempToInnerRadiusPointOf(point2, pointMatrix);
    return point2.x >= t2.x - point2.radiusX && point2.x <= t2.x + t2.width + point2.radiusX && (point2.y >= t2.y - point2.radiusY && point2.y <= t2.y + t2.height + point2.radiusY);
  },
  hitPoint(t2, point2, pointMatrix) {
    if (pointMatrix)
      point2 = PointHelper.tempToInnerOf(point2, pointMatrix);
    return point2.x >= t2.x && point2.x <= t2.x + t2.width && (point2.y >= t2.y && point2.y <= t2.y + t2.height);
  },
  hit(t2, other, otherMatrix) {
    if (otherMatrix)
      other = B.tempToOuterOf(other, otherMatrix);
    return !(t2.y + t2.height < other.y || other.y + other.height < t2.y || t2.x + t2.width < other.x || other.x + other.width < t2.x);
  },
  includes(t2, other, otherMatrix) {
    if (otherMatrix)
      other = B.tempToOuterOf(other, otherMatrix);
    return t2.x <= other.x && t2.y <= other.y && t2.x + t2.width >= other.x + other.width && t2.y + t2.height >= other.y + other.height;
  },
  getIntersectData(t2, other, otherMatrix) {
    if (otherMatrix)
      other = B.tempToOuterOf(other, otherMatrix);
    if (!B.hit(t2, other))
      return getBoundsData();
    let { x, y, width, height } = other;
    right$4 = x + width;
    bottom$3 = y + height;
    boundsRight = t2.x + t2.width;
    boundsBottom = t2.y + t2.height;
    x = x > t2.x ? x : t2.x;
    y = y > t2.y ? y : t2.y;
    right$4 = right$4 < boundsRight ? right$4 : boundsRight;
    bottom$3 = bottom$3 < boundsBottom ? bottom$3 : boundsBottom;
    width = right$4 - x;
    height = bottom$3 - y;
    return {
      x,
      y,
      width,
      height
    };
  },
  intersect(t2, other, otherMatrix) {
    B.copy(t2, B.getIntersectData(t2, other, otherMatrix));
  },
  isSame(t2, bounds2) {
    return t2.x === bounds2.x && t2.y === bounds2.y && t2.width === bounds2.width && t2.height === bounds2.height;
  },
  isEmpty(t2) {
    return t2.x === 0 && t2.y === 0 && t2.width === 0 && t2.height === 0;
  },
  reset(t2) {
    B.set(t2);
  }
};
const B = BoundsHelper;
const { add: add$1, copy: copy$c } = B;
class Bounds {
  get minX() {
    return BoundsHelper.minX(this);
  }
  get minY() {
    return BoundsHelper.minY(this);
  }
  get maxX() {
    return BoundsHelper.maxX(this);
  }
  get maxY() {
    return BoundsHelper.maxY(this);
  }
  constructor(x, y, width, height) {
    this.set(x, y, width, height);
  }
  set(x, y, width, height) {
    isObject(x) ? BoundsHelper.copy(this, x) : BoundsHelper.set(this, x, y, width, height);
    return this;
  }
  get() {
    const { x, y, width, height } = this;
    return {
      x,
      y,
      width,
      height
    };
  }
  clone() {
    return new Bounds(this);
  }
  move(x, y) {
    BoundsHelper.move(this, x, y);
    return this;
  }
  scale(scaleX, scaleY, onlySize) {
    BoundsHelper.scale(this, scaleX, scaleY, onlySize);
    return this;
  }
  scaleOf(origin2, scaleX, scaleY) {
    BoundsHelper.scaleOf(this, origin2, scaleX, scaleY);
    return this;
  }
  toOuterOf(matrix2, to) {
    BoundsHelper.toOuterOf(this, matrix2, to);
    return this;
  }
  toInnerOf(matrix2, to) {
    BoundsHelper.toInnerOf(this, matrix2, to);
    return this;
  }
  getFitMatrix(put, baseScale) {
    return BoundsHelper.getFitMatrix(this, put, baseScale);
  }
  put(put, align, putScale) {
    BoundsHelper.put(this, put, align, putScale);
  }
  spread(fourNumber2, side) {
    BoundsHelper.spread(this, fourNumber2, side);
    return this;
  }
  shrink(fourNumber2, side) {
    BoundsHelper.shrink(this, fourNumber2, side);
    return this;
  }
  ceil() {
    BoundsHelper.ceil(this);
    return this;
  }
  unsign() {
    BoundsHelper.unsign(this);
    return this;
  }
  float(maxLength) {
    BoundsHelper.float(this, maxLength);
    return this;
  }
  add(bounds2) {
    BoundsHelper.add(this, bounds2);
    return this;
  }
  addList(boundsList) {
    BoundsHelper.setList(this, boundsList, true);
    return this;
  }
  setList(boundsList) {
    BoundsHelper.setList(this, boundsList);
    return this;
  }
  addListWithFn(list2, boundsDataFn) {
    BoundsHelper.setListWithFn(this, list2, boundsDataFn, true);
    return this;
  }
  setListWithFn(list2, boundsDataFn) {
    BoundsHelper.setListWithFn(this, list2, boundsDataFn);
    return this;
  }
  setPoint(point2) {
    BoundsHelper.setPoint(this, point2);
    return this;
  }
  setPoints(points) {
    BoundsHelper.setPoints(this, points);
    return this;
  }
  addPoint(point2) {
    BoundsHelper.addPoint(this, point2);
    return this;
  }
  getPoints() {
    return BoundsHelper.getPoints(this);
  }
  hitPoint(point2, pointMatrix) {
    return BoundsHelper.hitPoint(this, point2, pointMatrix);
  }
  hitRadiusPoint(point2, pointMatrix) {
    return BoundsHelper.hitRadiusPoint(this, point2, pointMatrix);
  }
  hit(bounds2, boundsMatrix) {
    return BoundsHelper.hit(this, bounds2, boundsMatrix);
  }
  includes(bounds2, boundsMatrix) {
    return BoundsHelper.includes(this, bounds2, boundsMatrix);
  }
  intersect(bounds2, boundsMatrix) {
    BoundsHelper.intersect(this, bounds2, boundsMatrix);
    return this;
  }
  getIntersect(bounds2, boundsMatrix) {
    return new Bounds(BoundsHelper.getIntersectData(this, bounds2, boundsMatrix));
  }
  isSame(bounds2) {
    return BoundsHelper.isSame(this, bounds2);
  }
  isEmpty() {
    return BoundsHelper.isEmpty(this);
  }
  reset() {
    BoundsHelper.reset(this);
  }
}
const tempBounds$1 = new Bounds();
class AutoBounds {
  constructor(top2, right2, bottom2, left2, width, height) {
    isObject(top2) ? this.copy(top2) : this.set(top2, right2, bottom2, left2, width, height);
  }
  set(top2 = 0, right2 = 0, bottom2 = 0, left2 = 0, width = 0, height = 0) {
    this.top = top2;
    this.right = right2;
    this.bottom = bottom2;
    this.left = left2;
    this.width = width;
    this.height = height;
  }
  copy(autoSize) {
    const { top: top2, right: right2, bottom: bottom2, left: left2, width, height } = autoSize;
    this.set(top2, right2, bottom2, left2, width, height);
  }
  getBoundsFrom(parent) {
    const { top: top2, right: right2, bottom: bottom2, left: left2, width, height } = this;
    return new Bounds(left2, top2, width ? width : parent.width - left2 - right2, height ? height : parent.height - top2 - bottom2);
  }
}
const StringNumberMap = {
  0: 1,
  1: 1,
  2: 1,
  3: 1,
  4: 1,
  5: 1,
  6: 1,
  7: 1,
  8: 1,
  9: 1,
  ".": 1,
  e: 1,
  E: 1
};
const { randColor } = MathHelper;
class Debug {
  constructor(name) {
    this.repeatMap = {};
    this.name = name;
  }
  static get(name) {
    return new Debug(name);
  }
  static set filter(name) {
    this.filterList = getNameList(name);
  }
  static set exclude(name) {
    this.excludeList = getNameList(name);
  }
  static drawRepaint(canvas2, bounds2) {
    const color = randColor();
    canvas2.fillWorld(bounds2, color.replace("1)", ".1)"));
    canvas2.strokeWorld(bounds2, color);
  }
  static drawBounds(leaf2, canvas2, _options) {
    const showHit = Debug.showBounds === "hit", w = leaf2.__nowWorld, color = randColor();
    if (showHit)
      canvas2.setWorld(w), leaf2.__drawHitPath(canvas2), canvas2.fillStyle = color.replace("1)", ".2)"), canvas2.fill();
    canvas2.resetTransform();
    canvas2.setStroke(color, 2);
    showHit ? canvas2.stroke() : canvas2.strokeWorld(w, color);
  }
  log(...messages) {
    if (D$7.enable) {
      if (D$7.filterList.length && D$7.filterList.every((name) => name !== this.name))
        return;
      if (D$7.excludeList.length && D$7.excludeList.some((name) => name === this.name))
        return;
      common_vendor.index.__f__("log", "at @leafer-editor/miniapp/dist/miniapp.module.js:1666", "%c" + this.name, "color:#21ae62", ...messages);
    }
  }
  tip(...messages) {
    if (D$7.enable)
      this.warn(...messages);
  }
  warn(...messages) {
    if (D$7.showWarn)
      common_vendor.index.__f__("warn", "at @leafer-editor/miniapp/dist/miniapp.module.js:1673", this.name, ...messages);
  }
  repeat(name, ...messages) {
    if (!this.repeatMap[name]) {
      this.warn("repeat:" + name, ...messages);
      this.repeatMap[name] = true;
    }
  }
  error(...messages) {
    try {
      throw new Error();
    } catch (e) {
      common_vendor.index.__f__("error", "at @leafer-editor/miniapp/dist/miniapp.module.js:1685", this.name, ...messages, e);
    }
  }
}
Debug.filterList = [];
Debug.excludeList = [];
Debug.showWarn = true;
function getNameList(name) {
  if (!name)
    name = [];
  else if (isString(name))
    name = [name];
  return name;
}
const D$7 = Debug;
const debug$i = Debug.get("RunTime");
const Run = {
  currentId: 0,
  currentName: "",
  idMap: {},
  nameMap: {},
  nameToIdMap: {},
  start(name, microsecond) {
    const id = IncrementId.create(IncrementId.RUNTIME);
    R$1.currentId = R$1.idMap[id] = microsecond ? performance.now() : Date.now();
    R$1.currentName = R$1.nameMap[id] = name;
    R$1.nameToIdMap[name] = id;
    return id;
  },
  end(id, microsecond) {
    const time = R$1.idMap[id], name = R$1.nameMap[id];
    const duration = microsecond ? (performance.now() - time) / 1e3 : Date.now() - time;
    R$1.idMap[id] = R$1.nameMap[id] = R$1.nameToIdMap[name] = void 0;
    debug$i.log(name, duration, "ms");
  },
  endOfName(name, microsecond) {
    const id = R$1.nameToIdMap[name];
    if (!isUndefined(id))
      R$1.end(id, microsecond);
  }
};
const R$1 = Run;
const check = [];
const Plugin = {
  list: {},
  add(name, ...needPlugins) {
    this.list[name] = true;
    check.push(...needPlugins);
  },
  has(name, tip) {
    const rs = this.list[name];
    if (!rs && tip)
      this.need(name);
    return rs;
  },
  need(name) {
    common_vendor.index.__f__("error", "at @leafer-editor/miniapp/dist/miniapp.module.js:1746", "please install and import plugin: " + (name.includes("-x") ? "" : "@leafer-in/") + name);
  }
};
setTimeout(() => check.forEach((name) => Plugin.has(name, true)));
const Creator = {
  editor(_options) {
    return Plugin.need("editor");
  }
};
const debug$h = Debug.get("UICreator");
const UICreator = {
  list: {},
  register(UI3) {
    const { __tag: tag } = UI3.prototype;
    if (list$3[tag])
      debug$h.repeat(tag);
    list$3[tag] = UI3;
  },
  get(tag, data, x, y, width, height) {
    if (!list$3[tag])
      debug$h.error("not register " + tag);
    const ui2 = new list$3[tag](data);
    if (!isUndefined(x)) {
      ui2.x = x;
      if (y)
        ui2.y = y;
      if (width)
        ui2.width = width;
      if (height)
        ui2.height = height;
    }
    return ui2;
  }
};
const { list: list$3 } = UICreator;
const debug$g = Debug.get("EventCreator");
const EventCreator = {
  nameList: {},
  register(Event2) {
    let name;
    Object.keys(Event2).forEach((key) => {
      name = Event2[key];
      if (isString(name))
        nameList[name] && debug$g.repeat(name), nameList[name] = Event2;
    });
  },
  changeName(oldName, newName) {
    const Event2 = nameList[oldName];
    if (Event2) {
      const constName = Object.keys(Event2).find((key) => Event2[key] === oldName);
      if (constName) {
        Event2[constName] = newName;
        nameList[newName] = Event2;
      }
    }
  },
  has(type) {
    return !!this.nameList[type];
  },
  get(type, ...params) {
    return new nameList[type](...params);
  }
};
const { nameList } = EventCreator;
class CanvasManager {
  constructor() {
    this.list = [];
  }
  add(canvas2) {
    canvas2.manager = this;
    this.list.push(canvas2);
  }
  get(size) {
    let old;
    const { list: list2 } = this;
    for (let i = 0, len = list2.length; i < len; i++) {
      old = list2[i];
      if (old.recycled && old.isSameSize(size)) {
        old.recycled = false;
        old.manager || (old.manager = this);
        return old;
      }
    }
    const canvas2 = Creator.canvas(size);
    this.add(canvas2);
    return canvas2;
  }
  recycle(old) {
    old.recycled = true;
  }
  clearRecycled() {
    let canvas2;
    const filter = [];
    for (let i = 0, len = this.list.length; i < len; i++) {
      canvas2 = this.list[i];
      canvas2.recycled ? canvas2.destroy() : filter.push(canvas2);
    }
    this.list = filter;
  }
  clear() {
    this.list.forEach((item) => {
      item.destroy();
    });
    this.list.length = 0;
  }
  destroy() {
    this.clear();
  }
}
function __decorate(decorators, target, key, desc) {
  var c2 = arguments.length, r = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
    r = Reflect.decorate(decorators, target, key, desc);
  else
    for (var i = decorators.length - 1; i >= 0; i--)
      if (d = decorators[i])
        r = (c2 < 3 ? d(r) : c2 > 3 ? d(target, key, r) : d(target, key)) || r;
  return c2 > 3 && r && Object.defineProperty(target, key, r), r;
}
function __awaiter(thisArg, _arguments, P2, generator) {
  function adopt(value) {
    return value instanceof P2 ? value : new P2(function(resolve) {
      resolve(value);
    });
  }
  return new (P2 || (P2 = Promise))(function(resolve, reject) {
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
function contextAttr(realName) {
  return (target, key) => {
    if (!realName)
      realName = key;
    const property = {
      get() {
        return this.context[realName];
      },
      set(value) {
        this.context[realName] = value;
      }
    };
    if (key === "strokeCap")
      property.set = function(value) {
        this.context[realName] = value === "none" ? "butt" : value;
      };
    Object.defineProperty(target, key, property);
  };
}
const contextMethodNameList = [];
function contextMethod() {
  return (_target, key) => {
    contextMethodNameList.push(key);
  };
}
const emptyArray = [];
let Canvas$1 = class Canvas {
  set blendMode(value) {
    if (value === "normal")
      value = "source-over";
    this.context.globalCompositeOperation = value;
  }
  get blendMode() {
    return this.context.globalCompositeOperation;
  }
  set dashPattern(value) {
    this.context.setLineDash(value || emptyArray);
  }
  get dashPattern() {
    return this.context.getLineDash();
  }
  __bindContext() {
    let method;
    contextMethodNameList.forEach((name) => {
      method = this.context[name];
      if (method)
        this[name] = method.bind(this.context);
    });
    this.textBaseline = "alphabetic";
  }
  setTransform(_a, _b, _c, _d, _e, _f) {
  }
  resetTransform() {
  }
  getTransform() {
    return void 0;
  }
  save() {
  }
  restore() {
  }
  transform(a2, b, c2, d, e, f) {
    if (isObject(a2)) {
      this.context.transform(a2.a, a2.b, a2.c, a2.d, a2.e, a2.f);
    } else {
      this.context.transform(a2, b, c2, d, e, f);
    }
  }
  translate(_x, _y) {
  }
  scale(_x, _y) {
  }
  rotate(_angle) {
  }
  fill(_path2d, _rule) {
  }
  stroke(_path2d) {
  }
  clip(_path2d, _rule) {
  }
  fillRect(_x, _y, _width, _height) {
  }
  strokeRect(_x, _y, _width, _height) {
  }
  clearRect(_x, _y, _width, _height) {
  }
  drawImage(image2, sx, sy, sw, sh, dx, dy, dw, dh) {
    switch (arguments.length) {
      case 9:
        if (sx < 0) {
          const d = -sx / sw * dw;
          sw += sx;
          sx = 0;
          dx += d;
          dw -= d;
        }
        if (sy < 0) {
          const d = -sy / sh * dh;
          sh += sy;
          sy = 0;
          dy += d;
          dh -= d;
        }
        this.context.drawImage(image2, sx, sy, sw, sh, dx, dy, dw, dh);
        break;
      case 5:
        this.context.drawImage(image2, sx, sy, sw, sh);
        break;
      case 3:
        this.context.drawImage(image2, sx, sy);
    }
  }
  beginPath() {
  }
  moveTo(_x, _y) {
  }
  lineTo(_x, _y) {
  }
  bezierCurveTo(_cp1x, _cp1y, _cp2x, _cp2y, _x, _y) {
  }
  quadraticCurveTo(_cpx, _cpy, _x, _y) {
  }
  closePath() {
  }
  arc(_x, _y, _radius, _startAngle, _endAngle, _anticlockwise) {
  }
  arcTo(_x1, _y1, _x2, _y2, _radius) {
  }
  ellipse(_x, _y, _radiusX, _radiusY, _rotation, _startAngle, _endAngle, _anticlockwise) {
  }
  rect(_x, _y, _width, _height) {
  }
  roundRect(_x, _y, _width, _height, _radius) {
  }
  createConicGradient(_startAngle, _x, _y) {
    return void 0;
  }
  createLinearGradient(_x0, _y0, _x1, _y1) {
    return void 0;
  }
  createPattern(_image, _repetition) {
    return void 0;
  }
  createRadialGradient(_x0, _y0, _r0, _x1, _y1, _r1) {
    return void 0;
  }
  fillText(_text, _x, _y, _maxWidth) {
  }
  measureText(_text) {
    return void 0;
  }
  strokeText(_text, _x, _y, _maxWidth) {
  }
  destroy() {
    this.context = null;
  }
};
__decorate([contextAttr("imageSmoothingEnabled")], Canvas$1.prototype, "smooth", void 0);
__decorate([contextAttr("imageSmoothingQuality")], Canvas$1.prototype, "smoothLevel", void 0);
__decorate([contextAttr("globalAlpha")], Canvas$1.prototype, "opacity", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "fillStyle", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "strokeStyle", void 0);
__decorate([contextAttr("lineWidth")], Canvas$1.prototype, "strokeWidth", void 0);
__decorate([contextAttr("lineCap")], Canvas$1.prototype, "strokeCap", void 0);
__decorate([contextAttr("lineJoin")], Canvas$1.prototype, "strokeJoin", void 0);
__decorate([contextAttr("lineDashOffset")], Canvas$1.prototype, "dashOffset", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "miterLimit", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "shadowBlur", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "shadowColor", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "shadowOffsetX", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "shadowOffsetY", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "filter", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "font", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "fontKerning", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "fontStretch", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "fontVariantCaps", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "textAlign", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "textBaseline", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "textRendering", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "wordSpacing", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "letterSpacing", void 0);
__decorate([contextAttr()], Canvas$1.prototype, "direction", void 0);
__decorate([contextMethod()], Canvas$1.prototype, "setTransform", null);
__decorate([contextMethod()], Canvas$1.prototype, "resetTransform", null);
__decorate([contextMethod()], Canvas$1.prototype, "getTransform", null);
__decorate([contextMethod()], Canvas$1.prototype, "save", null);
__decorate([contextMethod()], Canvas$1.prototype, "restore", null);
__decorate([contextMethod()], Canvas$1.prototype, "translate", null);
__decorate([contextMethod()], Canvas$1.prototype, "scale", null);
__decorate([contextMethod()], Canvas$1.prototype, "rotate", null);
__decorate([contextMethod()], Canvas$1.prototype, "fill", null);
__decorate([contextMethod()], Canvas$1.prototype, "stroke", null);
__decorate([contextMethod()], Canvas$1.prototype, "clip", null);
__decorate([contextMethod()], Canvas$1.prototype, "fillRect", null);
__decorate([contextMethod()], Canvas$1.prototype, "strokeRect", null);
__decorate([contextMethod()], Canvas$1.prototype, "clearRect", null);
__decorate([contextMethod()], Canvas$1.prototype, "beginPath", null);
__decorate([contextMethod()], Canvas$1.prototype, "moveTo", null);
__decorate([contextMethod()], Canvas$1.prototype, "lineTo", null);
__decorate([contextMethod()], Canvas$1.prototype, "bezierCurveTo", null);
__decorate([contextMethod()], Canvas$1.prototype, "quadraticCurveTo", null);
__decorate([contextMethod()], Canvas$1.prototype, "closePath", null);
__decorate([contextMethod()], Canvas$1.prototype, "arc", null);
__decorate([contextMethod()], Canvas$1.prototype, "arcTo", null);
__decorate([contextMethod()], Canvas$1.prototype, "ellipse", null);
__decorate([contextMethod()], Canvas$1.prototype, "rect", null);
__decorate([contextMethod()], Canvas$1.prototype, "roundRect", null);
__decorate([contextMethod()], Canvas$1.prototype, "createConicGradient", null);
__decorate([contextMethod()], Canvas$1.prototype, "createLinearGradient", null);
__decorate([contextMethod()], Canvas$1.prototype, "createPattern", null);
__decorate([contextMethod()], Canvas$1.prototype, "createRadialGradient", null);
__decorate([contextMethod()], Canvas$1.prototype, "fillText", null);
__decorate([contextMethod()], Canvas$1.prototype, "measureText", null);
__decorate([contextMethod()], Canvas$1.prototype, "strokeText", null);
const { copy: copy$b, multiplyParent: multiplyParent$4 } = MatrixHelper, { round: round$1 } = Math, tempPixelBounds = new Bounds(), tempPixelBounds2 = new Bounds();
const minSize = {
  width: 1,
  height: 1,
  pixelRatio: 1
};
const canvasSizeAttrs = ["width", "height", "pixelRatio"];
class LeaferCanvasBase extends Canvas$1 {
  get width() {
    return this.size.width;
  }
  get height() {
    return this.size.height;
  }
  get pixelRatio() {
    return this.size.pixelRatio;
  }
  get pixelWidth() {
    return this.width * this.pixelRatio || 0;
  }
  get pixelHeight() {
    return this.height * this.pixelRatio || 0;
  }
  get pixelSnap() {
    return this.config.pixelSnap;
  }
  set pixelSnap(value) {
    this.config.pixelSnap = value;
  }
  get allowBackgroundColor() {
    return this.view && this.parentView;
  }
  constructor(config2, manager) {
    super();
    this.size = {};
    this.worldTransform = {};
    if (!config2)
      config2 = minSize;
    this.manager = manager;
    this.innerId = IncrementId.create(IncrementId.CNAVAS);
    const { width, height, pixelRatio } = config2;
    this.autoLayout = !width || !height;
    this.size.pixelRatio = pixelRatio || Platform.devicePixelRatio;
    this.config = config2;
    this.init();
  }
  init() {
  }
  __createContext() {
    const { view } = this;
    const { contextSettings } = this.config;
    this.context = contextSettings ? view.getContext("2d", contextSettings) : view.getContext("2d");
    this.__bindContext();
  }
  export(_filename, _options) {
    return void 0;
  }
  toBlob(_type, _quality) {
    return void 0;
  }
  toDataURL(_type, _quality) {
    return void 0;
  }
  saveAs(_filename, _quality) {
    return void 0;
  }
  resize(size, safeResize = true) {
    if (this.isSameSize(size))
      return;
    let takeCanvas;
    if (this.context && !this.unreal && safeResize && this.width) {
      takeCanvas = this.getSameCanvas();
      takeCanvas.copyWorld(this);
    }
    const s2 = this.size;
    DataHelper.copyAttrs(s2, size, canvasSizeAttrs);
    canvasSizeAttrs.forEach((key) => s2[key] || (s2[key] = 1));
    this.bounds = new Bounds(0, 0, this.width, this.height);
    if (this.context && !this.unreal) {
      this.updateViewSize();
      this.smooth = this.config.smooth;
    }
    this.updateClientBounds();
    if (this.context && !this.unreal && takeCanvas) {
      this.clearWorld(takeCanvas.bounds);
      this.copyWorld(takeCanvas);
      takeCanvas.recycle();
    }
  }
  updateViewSize() {
  }
  updateClientBounds() {
  }
  getClientBounds(update) {
    if (update)
      this.updateClientBounds();
    return this.clientBounds || this.bounds;
  }
  startAutoLayout(_autoBounds, _listener) {
  }
  stopAutoLayout() {
  }
  setCursor(_cursor) {
  }
  setWorld(matrix2, parentMatrix) {
    const { pixelRatio, pixelSnap } = this, w = this.worldTransform;
    if (parentMatrix)
      multiplyParent$4(matrix2, parentMatrix, w);
    w.a = matrix2.a * pixelRatio;
    w.b = matrix2.b * pixelRatio;
    w.c = matrix2.c * pixelRatio;
    w.d = matrix2.d * pixelRatio;
    w.e = matrix2.e * pixelRatio;
    w.f = matrix2.f * pixelRatio;
    if (pixelSnap) {
      if (matrix2.half && matrix2.half * pixelRatio % 2)
        w.e = round$1(w.e - 0.5) + 0.5, w.f = round$1(w.f - 0.5) + 0.5;
      else
        w.e = round$1(w.e), w.f = round$1(w.f);
    }
    this.setTransform(w.a, w.b, w.c, w.d, w.e, w.f);
  }
  useWorldTransform(worldTransform) {
    if (worldTransform)
      this.worldTransform = worldTransform;
    const w = this.worldTransform;
    if (w)
      this.setTransform(w.a, w.b, w.c, w.d, w.e, w.f);
  }
  setStroke(color, strokeWidth, options, childOptions) {
    if (strokeWidth)
      this.strokeWidth = strokeWidth;
    if (color)
      this.strokeStyle = color;
    if (options)
      this.setStrokeOptions(options, childOptions);
  }
  setStrokeOptions(options, childOptions) {
    let { strokeCap, strokeJoin, dashPattern, dashOffset, miterLimit } = options;
    if (childOptions) {
      if (childOptions.strokeCap)
        strokeCap = childOptions.strokeCap;
      if (childOptions.strokeJoin)
        strokeJoin = childOptions.strokeJoin;
      if (!isUndefined(childOptions.dashPattern))
        dashPattern = childOptions.dashPattern;
      if (!isUndefined(childOptions.dashOffset))
        dashOffset = childOptions.dashOffset;
      if (childOptions.miterLimit)
        miterLimit = childOptions.miterLimit;
    }
    this.strokeCap = strokeCap;
    this.strokeJoin = strokeJoin;
    this.dashPattern = dashPattern;
    this.dashOffset = dashOffset;
    this.miterLimit = miterLimit;
  }
  saveBlendMode(blendMode) {
    this.savedBlendMode = this.blendMode;
    this.blendMode = blendMode;
  }
  restoreBlendMode() {
    this.blendMode = this.savedBlendMode;
  }
  hitFill(_point, _fillRule) {
    return true;
  }
  hitStroke(_point, _strokeWidth) {
    return true;
  }
  hitPixel(_radiusPoint, _offset, _scale = 1) {
    return true;
  }
  setWorldShadow(x, y, blur2, color) {
    const { pixelRatio } = this;
    this.shadowOffsetX = x * pixelRatio;
    this.shadowOffsetY = y * pixelRatio;
    this.shadowBlur = blur2 * pixelRatio;
    this.shadowColor = color || "black";
  }
  setWorldBlur(blur2) {
    const { pixelRatio } = this;
    this.filter = `blur(${blur2 * pixelRatio}px)`;
  }
  copyWorld(canvas2, from, to, blendMode, ceilPixel = true) {
    if (blendMode)
      this.blendMode = blendMode;
    if (from) {
      this.setTempPixelBounds(from, ceilPixel);
      if (!to)
        to = tempPixelBounds;
      else
        this.setTempPixelBounds2(to, ceilPixel), to = tempPixelBounds2;
      this.drawImage(canvas2.view, tempPixelBounds.x, tempPixelBounds.y, tempPixelBounds.width, tempPixelBounds.height, to.x, to.y, to.width, to.height);
    } else {
      this.drawImage(canvas2.view, 0, 0);
    }
    if (blendMode)
      this.blendMode = "source-over";
  }
  copyWorldToInner(canvas2, fromWorld, toInnerBounds, blendMode, ceilPixel = true) {
    if (fromWorld.b || fromWorld.c) {
      this.save();
      this.resetTransform();
      this.copyWorld(canvas2, fromWorld, BoundsHelper.tempToOuterOf(toInnerBounds, fromWorld), blendMode, ceilPixel);
      this.restore();
    } else {
      if (blendMode)
        this.blendMode = blendMode;
      this.setTempPixelBounds(fromWorld, ceilPixel);
      this.drawImage(canvas2.view, tempPixelBounds.x, tempPixelBounds.y, tempPixelBounds.width, tempPixelBounds.height, toInnerBounds.x, toInnerBounds.y, toInnerBounds.width, toInnerBounds.height);
      if (blendMode)
        this.blendMode = "source-over";
    }
  }
  copyWorldByReset(canvas2, from, to, blendMode, onlyResetTransform, ceilPixel = true) {
    this.resetTransform();
    this.copyWorld(canvas2, from, to, blendMode, ceilPixel);
    if (!onlyResetTransform)
      this.useWorldTransform();
  }
  useGrayscaleAlpha(bounds2) {
    this.setTempPixelBounds(bounds2, true, true);
    let alpha, pixel;
    const { context } = this, imageData = context.getImageData(tempPixelBounds.x, tempPixelBounds.y, tempPixelBounds.width, tempPixelBounds.height), { data } = imageData;
    for (let i = 0, len = data.length; i < len; i += 4) {
      pixel = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      if (alpha = data[i + 3])
        data[i + 3] = alpha === 255 ? pixel : alpha * (pixel / 255);
    }
    context.putImageData(imageData, tempPixelBounds.x, tempPixelBounds.y);
  }
  useMask(maskCanvas, fromBounds, toBounds2) {
    this.copyWorld(maskCanvas, fromBounds, toBounds2, "destination-in");
  }
  useEraser(eraserCanvas, fromBounds, toBounds2) {
    this.copyWorld(eraserCanvas, fromBounds, toBounds2, "destination-out");
  }
  fillWorld(bounds2, color, blendMode, ceilPixel) {
    if (blendMode)
      this.blendMode = blendMode;
    this.fillStyle = color;
    this.setTempPixelBounds(bounds2, ceilPixel);
    this.fillRect(tempPixelBounds.x, tempPixelBounds.y, tempPixelBounds.width, tempPixelBounds.height);
    if (blendMode)
      this.blendMode = "source-over";
  }
  strokeWorld(bounds2, color, blendMode, ceilPixel) {
    if (blendMode)
      this.blendMode = blendMode;
    this.strokeStyle = color;
    this.setTempPixelBounds(bounds2, ceilPixel);
    this.strokeRect(tempPixelBounds.x, tempPixelBounds.y, tempPixelBounds.width, tempPixelBounds.height);
    if (blendMode)
      this.blendMode = "source-over";
  }
  clipWorld(bounds2, ceilPixel = true) {
    this.beginPath();
    this.setTempPixelBounds(bounds2, ceilPixel);
    this.rect(tempPixelBounds.x, tempPixelBounds.y, tempPixelBounds.width, tempPixelBounds.height);
    this.clip();
  }
  clipUI(ruleData) {
    ruleData.windingRule ? this.clip(ruleData.windingRule) : this.clip();
  }
  clearWorld(bounds2, ceilPixel = true) {
    this.setTempPixelBounds(bounds2, ceilPixel);
    this.clearRect(tempPixelBounds.x, tempPixelBounds.y, tempPixelBounds.width, tempPixelBounds.height);
  }
  clear() {
    const { pixelRatio } = this;
    this.clearRect(0, 0, this.width * pixelRatio + 2, this.height * pixelRatio + 2);
  }
  setTempPixelBounds(bounds2, ceil2, intersect) {
    this.copyToPixelBounds(tempPixelBounds, bounds2, ceil2, intersect);
  }
  setTempPixelBounds2(bounds2, ceil2, intersect) {
    this.copyToPixelBounds(tempPixelBounds2, bounds2, ceil2, intersect);
  }
  copyToPixelBounds(pixelBounds, bounds2, ceil2, intersect) {
    pixelBounds.set(bounds2);
    if (intersect)
      pixelBounds.intersect(this.bounds);
    pixelBounds.scale(this.pixelRatio);
    if (ceil2)
      pixelBounds.ceil();
  }
  isSameSize(size) {
    return this.width === size.width && this.height === size.height && (!size.pixelRatio || this.pixelRatio === size.pixelRatio);
  }
  getSameCanvas(useSameWorldTransform, useSameSmooth) {
    const { size, pixelSnap } = this, canvas2 = this.manager ? this.manager.get(size) : Creator.canvas(Object.assign({}, size));
    canvas2.save();
    if (useSameWorldTransform)
      copy$b(canvas2.worldTransform, this.worldTransform), canvas2.useWorldTransform();
    if (useSameSmooth)
      canvas2.smooth = this.smooth;
    canvas2.pixelSnap !== pixelSnap && (canvas2.pixelSnap = pixelSnap);
    return canvas2;
  }
  recycle(clearBounds) {
    if (!this.recycled) {
      this.restore();
      clearBounds ? this.clearWorld(clearBounds) : this.clear();
      this.manager ? this.manager.recycle(this) : this.destroy();
    }
  }
  updateRender(_bounds) {
  }
  unrealCanvas() {
  }
  destroy() {
    this.manager = this.view = this.parentView = null;
  }
}
const PathHelper = {
  creator: {},
  parse(_pathString, _curveMode) {
    return void 0;
  },
  convertToCanvasData(_old, _curveMode) {
    return void 0;
  }
};
const CanvasCommandOnlyMap = {
  N: 21,
  D: 22,
  X: 23,
  G: 24,
  F: 25,
  O: 26,
  P: 27,
  U: 28
};
const PathCommandMap = Object.assign({
  M: 1,
  m: 10,
  L: 2,
  l: 20,
  H: 3,
  h: 30,
  V: 4,
  v: 40,
  C: 5,
  c: 50,
  S: 6,
  s: 60,
  Q: 7,
  q: 70,
  T: 8,
  t: 80,
  A: 9,
  a: 90,
  Z: 11,
  z: 11,
  R: 12
}, CanvasCommandOnlyMap);
const PathCommandLengthMap = {
  M: 3,
  m: 3,
  L: 3,
  l: 3,
  H: 2,
  h: 2,
  V: 2,
  v: 2,
  C: 7,
  c: 7,
  S: 5,
  s: 5,
  Q: 5,
  q: 5,
  T: 3,
  t: 3,
  A: 8,
  a: 8,
  Z: 1,
  z: 1,
  N: 5,
  D: 9,
  X: 6,
  G: 9,
  F: 5,
  O: 7,
  P: 4,
  U: 6
};
const NeedConvertToCanvasCommandMap = {
  m: 10,
  l: 20,
  H: 3,
  h: 30,
  V: 4,
  v: 40,
  c: 50,
  S: 6,
  s: 60,
  q: 70,
  T: 8,
  t: 80,
  A: 9,
  a: 90
};
const NeedConvertToCurveCommandMap = Object.assign(Object.assign({}, NeedConvertToCanvasCommandMap), CanvasCommandOnlyMap);
const P$6 = PathCommandMap;
const PathNumberCommandMap = {};
for (let key in P$6) {
  PathNumberCommandMap[P$6[key]] = key;
}
const PathNumberCommandLengthMap = {};
for (let key in P$6) {
  PathNumberCommandLengthMap[P$6[key]] = PathCommandLengthMap[key];
}
const RectHelper = {
  drawRoundRect(drawer, x, y, width, height, cornerRadius) {
    const data = MathHelper.fourNumber(cornerRadius, Math.min(width / 2, height / 2));
    const right2 = x + width;
    const bottom2 = y + height;
    data[0] ? drawer.moveTo(x + data[0], y) : drawer.moveTo(x, y);
    data[1] ? drawer.arcTo(right2, y, right2, bottom2, data[1]) : drawer.lineTo(right2, y);
    data[2] ? drawer.arcTo(right2, bottom2, x, bottom2, data[2]) : drawer.lineTo(right2, bottom2);
    data[3] ? drawer.arcTo(x, bottom2, x, y, data[3]) : drawer.lineTo(x, bottom2);
    data[0] ? drawer.arcTo(x, y, right2, y, data[0]) : drawer.lineTo(x, y);
  }
};
const { sin: sin$3, cos: cos$3, atan2: atan2$1, ceil, abs: abs$5, PI: PI$2, sqrt: sqrt$1, pow } = Math;
const { setPoint: setPoint$4, addPoint: addPoint$2 } = TwoPointBoundsHelper;
const { set, toNumberPoints: toNumberPoints$1 } = PointHelper;
const { M: M$8, L: L$9, C: C$7, Q: Q$7, Z: Z$7 } = PathCommandMap;
const tempPoint$1 = {};
const BezierHelper = {
  points(data, originPoints, curve, close) {
    let points = toNumberPoints$1(originPoints);
    data.push(M$8, points[0], points[1]);
    if (curve && points.length > 5) {
      let aX, aY, bX, bY, cX, cY, c1X, c1Y, c2X, c2Y;
      let ba, cb, d, len = points.length;
      const t2 = curve === true ? 0.5 : curve;
      if (close) {
        points = [points[len - 2], points[len - 1], ...points, points[0], points[1], points[2], points[3]];
        len = points.length;
      }
      for (let i = 2; i < len - 2; i += 2) {
        aX = points[i - 2];
        aY = points[i - 1];
        bX = points[i];
        bY = points[i + 1];
        cX = points[i + 2];
        cY = points[i + 3];
        ba = sqrt$1(pow(bX - aX, 2) + pow(bY - aY, 2));
        cb = sqrt$1(pow(cX - bX, 2) + pow(cY - bY, 2));
        if (!ba && !cb)
          continue;
        d = ba + cb;
        ba = t2 * ba / d;
        cb = t2 * cb / d;
        cX -= aX;
        cY -= aY;
        c1X = bX - ba * cX;
        c1Y = bY - ba * cY;
        if (i === 2) {
          if (!close)
            data.push(Q$7, c1X, c1Y, bX, bY);
        } else {
          data.push(C$7, c2X, c2Y, c1X, c1Y, bX, bY);
        }
        c2X = bX + cb * cX;
        c2Y = bY + cb * cY;
      }
      if (!close)
        data.push(Q$7, c2X, c2Y, points[len - 2], points[len - 1]);
    } else {
      for (let i = 2, len = points.length; i < len; i += 2) {
        data.push(L$9, points[i], points[i + 1]);
      }
    }
    if (close)
      data.push(Z$7);
  },
  rect(data, x, y, width, height) {
    PathHelper.creator.path = data;
    PathHelper.creator.moveTo(x, y).lineTo(x + width, y).lineTo(x + width, y + height).lineTo(x, y + height).lineTo(x, y);
  },
  roundRect(data, x, y, width, height, radius2) {
    PathHelper.creator.path = [];
    RectHelper.drawRoundRect(PathHelper.creator, x, y, width, height, radius2);
    data.push(...PathHelper.convertToCanvasData(PathHelper.creator.path, true));
  },
  arcTo(data, fromX, fromY, x1, y1, toX, toY, radius2, setPointBounds2, setEndPoint2, setStartPoint) {
    const BAx = x1 - fromX;
    const BAy = y1 - fromY;
    const CBx = toX - x1;
    const CBy = toY - y1;
    let startRadian = atan2$1(BAy, BAx);
    let endRadian = atan2$1(CBy, CBx);
    let totalRadian = endRadian - startRadian;
    if (totalRadian < 0)
      totalRadian += PI2;
    if (totalRadian === PI$2 || abs$5(BAx + BAy) < 1e-12 || abs$5(CBx + CBy) < 1e-12) {
      if (data)
        data.push(L$9, x1, y1);
      if (setPointBounds2) {
        setPoint$4(setPointBounds2, fromX, fromY);
        addPoint$2(setPointBounds2, x1, y1);
      }
      if (setStartPoint)
        set(setStartPoint, fromX, fromY);
      if (setEndPoint2)
        set(setEndPoint2, x1, y1);
      return;
    }
    const anticlockwise = BAx * CBy - CBx * BAy < 0;
    const sign2 = anticlockwise ? -1 : 1;
    const c2 = radius2 / cos$3(totalRadian / 2);
    const centerX = x1 + c2 * cos$3(startRadian + totalRadian / 2 + PI_2 * sign2);
    const centerY = y1 + c2 * sin$3(startRadian + totalRadian / 2 + PI_2 * sign2);
    startRadian -= PI_2 * sign2;
    endRadian -= PI_2 * sign2;
    return ellipse$6(data, centerX, centerY, radius2, radius2, 0, startRadian / OneRadian, endRadian / OneRadian, anticlockwise, setPointBounds2, setEndPoint2, setStartPoint);
  },
  arc(data, x, y, radius2, startAngle, endAngle, anticlockwise, setPointBounds2, setEndPoint2, setStartPoint) {
    return ellipse$6(data, x, y, radius2, radius2, 0, startAngle, endAngle, anticlockwise, setPointBounds2, setEndPoint2, setStartPoint);
  },
  ellipse(data, cx, cy, radiusX2, radiusY2, rotation, startAngle, endAngle, anticlockwise, setPointBounds2, setEndPoint2, setStartPoint) {
    const rotationRadian = rotation * OneRadian;
    const rotationSin = sin$3(rotationRadian);
    const rotationCos = cos$3(rotationRadian);
    let startRadian = startAngle * OneRadian;
    let endRadian = endAngle * OneRadian;
    if (startRadian > PI$2)
      startRadian -= PI2;
    if (endRadian < 0)
      endRadian += PI2;
    let totalRadian = endRadian - startRadian;
    if (totalRadian < 0)
      totalRadian += PI2;
    else if (totalRadian > PI2)
      totalRadian -= PI2;
    if (anticlockwise)
      totalRadian -= PI2;
    const parts = ceil(abs$5(totalRadian / PI_2));
    const partRadian = totalRadian / parts;
    const partRadian4Sin = sin$3(partRadian / 4);
    const control = 8 / 3 * partRadian4Sin * partRadian4Sin / sin$3(partRadian / 2);
    endRadian = startRadian + partRadian;
    let startCos = cos$3(startRadian);
    let startSin = sin$3(startRadian);
    let endCos, endSin;
    let x, y, x1, y1, x2, y2;
    let startX = x = rotationCos * radiusX2 * startCos - rotationSin * radiusY2 * startSin;
    let startY = y = rotationSin * radiusX2 * startCos + rotationCos * radiusY2 * startSin;
    let fromX = cx + x, fromY = cy + y;
    if (data)
      data.push(data.length ? L$9 : M$8, fromX, fromY);
    if (setPointBounds2)
      setPoint$4(setPointBounds2, fromX, fromY);
    if (setStartPoint)
      set(setStartPoint, fromX, fromY);
    for (let i = 0; i < parts; i++) {
      endCos = cos$3(endRadian);
      endSin = sin$3(endRadian);
      x = rotationCos * radiusX2 * endCos - rotationSin * radiusY2 * endSin;
      y = rotationSin * radiusX2 * endCos + rotationCos * radiusY2 * endSin;
      x1 = cx + startX - control * (rotationCos * radiusX2 * startSin + rotationSin * radiusY2 * startCos);
      y1 = cy + startY - control * (rotationSin * radiusX2 * startSin - rotationCos * radiusY2 * startCos);
      x2 = cx + x + control * (rotationCos * radiusX2 * endSin + rotationSin * radiusY2 * endCos);
      y2 = cy + y + control * (rotationSin * radiusX2 * endSin - rotationCos * radiusY2 * endCos);
      if (data)
        data.push(C$7, x1, y1, x2, y2, cx + x, cy + y);
      if (setPointBounds2)
        toTwoPointBounds$1(cx + startX, cy + startY, x1, y1, x2, y2, cx + x, cy + y, setPointBounds2, true);
      startX = x;
      startY = y;
      startCos = endCos;
      startSin = endSin;
      startRadian = endRadian;
      endRadian += partRadian;
    }
    if (setEndPoint2)
      set(setEndPoint2, cx + x, cy + y);
  },
  quadraticCurveTo(data, fromX, fromY, x1, y1, toX, toY) {
    data.push(C$7, (fromX + 2 * x1) / 3, (fromY + 2 * y1) / 3, (toX + 2 * x1) / 3, (toY + 2 * y1) / 3, toX, toY);
  },
  toTwoPointBoundsByQuadraticCurve(fromX, fromY, x1, y1, toX, toY, pointBounds, addMode) {
    toTwoPointBounds$1(fromX, fromY, (fromX + 2 * x1) / 3, (fromY + 2 * y1) / 3, (toX + 2 * x1) / 3, (toY + 2 * y1) / 3, toX, toY, pointBounds, addMode);
  },
  toTwoPointBounds(fromX, fromY, x1, y1, x2, y2, toX, toY, pointBounds, addMode) {
    const tList = [];
    let a2, b, c2, t2, t1, t22, v2, sqrtV;
    let f = fromX, z1 = x1, z2 = x2, o = toX;
    for (let i = 0; i < 2; ++i) {
      if (i == 1) {
        f = fromY, z1 = y1, z2 = y2, o = toY;
      }
      a2 = -3 * f + 9 * z1 - 9 * z2 + 3 * o;
      b = 6 * f - 12 * z1 + 6 * z2;
      c2 = 3 * z1 - 3 * f;
      if (Math.abs(a2) < 1e-12) {
        if (Math.abs(b) < 1e-12)
          continue;
        t2 = -c2 / b;
        if (0 < t2 && t2 < 1)
          tList.push(t2);
        continue;
      }
      v2 = b * b - 4 * c2 * a2;
      sqrtV = Math.sqrt(v2);
      if (v2 < 0)
        continue;
      t1 = (-b + sqrtV) / (2 * a2);
      if (0 < t1 && t1 < 1)
        tList.push(t1);
      t22 = (-b - sqrtV) / (2 * a2);
      if (0 < t22 && t22 < 1)
        tList.push(t22);
    }
    addMode ? addPoint$2(pointBounds, fromX, fromY) : setPoint$4(pointBounds, fromX, fromY);
    addPoint$2(pointBounds, toX, toY);
    for (let i = 0, len = tList.length; i < len; i++) {
      getPointAndSet(tList[i], fromX, fromY, x1, y1, x2, y2, toX, toY, tempPoint$1);
      addPoint$2(pointBounds, tempPoint$1.x, tempPoint$1.y);
    }
  },
  getPointAndSet(t2, fromX, fromY, x1, y1, x2, y2, toX, toY, setPoint2) {
    const o = 1 - t2, a2 = o * o * o, b = 3 * o * o * t2, c2 = 3 * o * t2 * t2, d = t2 * t2 * t2;
    setPoint2.x = a2 * fromX + b * x1 + c2 * x2 + d * toX;
    setPoint2.y = a2 * fromY + b * y1 + c2 * y2 + d * toY;
  },
  getPoint(t2, fromX, fromY, x1, y1, x2, y2, toX, toY) {
    const point2 = {};
    getPointAndSet(t2, fromX, fromY, x1, y1, x2, y2, toX, toY, point2);
    return point2;
  },
  getDerivative(t2, fromV, v1, v2, toV) {
    const o = 1 - t2;
    return 3 * o * o * (v1 - fromV) + 6 * o * t2 * (v2 - v1) + 3 * t2 * t2 * (toV - v2);
  }
};
const { getPointAndSet, toTwoPointBounds: toTwoPointBounds$1, ellipse: ellipse$6 } = BezierHelper;
const { sin: sin$2, cos: cos$2, sqrt, atan2 } = Math;
const { ellipse: ellipse$5 } = BezierHelper;
const EllipseHelper = {
  ellipticalArc(data, fromX, fromY, radiusX2, radiusY2, rotation, largeFlag, sweepFlag, toX, toY, curveMode) {
    const halfX = (toX - fromX) / 2;
    const halfY = (toY - fromY) / 2;
    const rotationRadian = rotation * OneRadian;
    const rotationSin = sin$2(rotationRadian);
    const rotationCos = cos$2(rotationRadian);
    const px = -rotationCos * halfX - rotationSin * halfY;
    const py = -rotationCos * halfY + rotationSin * halfX;
    const rxSquare = radiusX2 * radiusX2;
    const rySquare = radiusY2 * radiusY2;
    const pySquare = py * py;
    const pxSquare = px * px;
    const a2 = rxSquare * rySquare - rxSquare * pySquare - rySquare * pxSquare;
    let s2 = 0;
    if (a2 < 0) {
      const t2 = sqrt(1 - a2 / (rxSquare * rySquare));
      radiusX2 *= t2;
      radiusY2 *= t2;
    } else {
      s2 = (largeFlag === sweepFlag ? -1 : 1) * sqrt(a2 / (rxSquare * pySquare + rySquare * pxSquare));
    }
    const cx = s2 * radiusX2 * py / radiusY2;
    const cy = -s2 * radiusY2 * px / radiusX2;
    const startRadian = atan2((py - cy) / radiusY2, (px - cx) / radiusX2);
    const endRadian = atan2((-py - cy) / radiusY2, (-px - cx) / radiusX2);
    let totalRadian = endRadian - startRadian;
    if (sweepFlag === 0 && totalRadian > 0) {
      totalRadian -= PI2;
    } else if (sweepFlag === 1 && totalRadian < 0) {
      totalRadian += PI2;
    }
    const centerX = fromX + halfX + rotationCos * cx - rotationSin * cy;
    const centerY = fromY + halfY + rotationSin * cx + rotationCos * cy;
    const anticlockwise = totalRadian < 0 ? 1 : 0;
    if (curveMode || Platform.ellipseToCurve) {
      ellipse$5(data, centerX, centerY, radiusX2, radiusY2, rotation, startRadian / OneRadian, endRadian / OneRadian, anticlockwise);
    } else {
      if (radiusX2 === radiusY2 && !rotation) {
        data.push(PathCommandMap.O, centerX, centerY, radiusX2, startRadian / OneRadian, endRadian / OneRadian, anticlockwise);
      } else {
        data.push(PathCommandMap.G, centerX, centerY, radiusX2, radiusY2, rotation, startRadian / OneRadian, endRadian / OneRadian, anticlockwise);
      }
    }
  }
};
const { M: M$7, m, L: L$8, l, H, h, V, v, C: C$6, c, S, s, Q: Q$6, q, T, t, A, a, Z: Z$6, z, N: N$5, D: D$6, X: X$5, G: G$5, F: F$6, O: O$6, P: P$5, U: U$5 } = PathCommandMap;
const { rect: rect$3, roundRect: roundRect$2, arcTo: arcTo$3, arc: arc$3, ellipse: ellipse$4, quadraticCurveTo: quadraticCurveTo$1 } = BezierHelper;
const { ellipticalArc } = EllipseHelper;
const debug$f = Debug.get("PathConvert");
const setEndPoint$1 = {};
const PathConvert = {
  current: {
    dot: 0
  },
  stringify(data, floatLength) {
    let i = 0, len = data.length, count, str = "", command, lastCommand;
    while (i < len) {
      command = data[i];
      count = PathNumberCommandLengthMap[command];
      if (command === lastCommand) {
        str += " ";
      } else {
        str += PathNumberCommandMap[command];
      }
      for (let j = 1; j < count; j++) {
        str += MathHelper.float(data[i + j], floatLength);
        j === count - 1 || (str += " ");
      }
      lastCommand = command;
      i += count;
    }
    return str;
  },
  parse(pathString, curveMode) {
    let needConvert, char2, lastChar, num = "";
    const data = [];
    const convertCommand = curveMode ? NeedConvertToCurveCommandMap : NeedConvertToCanvasCommandMap;
    for (let i = 0, len = pathString.length; i < len; i++) {
      char2 = pathString[i];
      if (StringNumberMap[char2]) {
        if (char2 === ".") {
          if (current.dot) {
            pushData(data, num);
            num = "";
          }
          current.dot++;
        }
        if (num === "0" && char2 !== ".") {
          pushData(data, num);
          num = "";
        }
        num += char2;
      } else if (PathCommandMap[char2]) {
        if (num) {
          pushData(data, num);
          num = "";
        }
        current.name = PathCommandMap[char2];
        current.length = PathCommandLengthMap[char2];
        current.index = 0;
        pushData(data, current.name);
        if (!needConvert && convertCommand[char2])
          needConvert = true;
      } else {
        if (char2 === "-" || char2 === "+") {
          if (lastChar === "e" || lastChar === "E") {
            num += char2;
          } else {
            if (num)
              pushData(data, num);
            num = char2;
          }
        } else {
          if (num) {
            pushData(data, num);
            num = "";
          }
        }
      }
      lastChar = char2;
    }
    if (num)
      pushData(data, num);
    return needConvert ? PathConvert.toCanvasData(data, curveMode) : data;
  },
  toCanvasData(old, curveMode) {
    let x = 0, y = 0, x1 = 0, y1 = 0, i = 0, len = old.length, controlX, controlY, command, lastCommand, smooth;
    const data = [];
    while (i < len) {
      command = old[i];
      switch (command) {
        case m:
          old[i + 1] += x;
          old[i + 2] += y;
        case M$7:
          x = old[i + 1];
          y = old[i + 2];
          data.push(M$7, x, y);
          i += 3;
          break;
        case h:
          old[i + 1] += x;
        case H:
          x = old[i + 1];
          data.push(L$8, x, y);
          i += 2;
          break;
        case v:
          old[i + 1] += y;
        case V:
          y = old[i + 1];
          data.push(L$8, x, y);
          i += 2;
          break;
        case l:
          old[i + 1] += x;
          old[i + 2] += y;
        case L$8:
          x = old[i + 1];
          y = old[i + 2];
          data.push(L$8, x, y);
          i += 3;
          break;
        case s:
          old[i + 1] += x;
          old[i + 2] += y;
          old[i + 3] += x;
          old[i + 4] += y;
          command = S;
        case S:
          smooth = lastCommand === C$6 || lastCommand === S;
          x1 = smooth ? x * 2 - controlX : old[i + 1];
          y1 = smooth ? y * 2 - controlY : old[i + 2];
          controlX = old[i + 1];
          controlY = old[i + 2];
          x = old[i + 3];
          y = old[i + 4];
          data.push(C$6, x1, y1, controlX, controlY, x, y);
          i += 5;
          break;
        case c:
          old[i + 1] += x;
          old[i + 2] += y;
          old[i + 3] += x;
          old[i + 4] += y;
          old[i + 5] += x;
          old[i + 6] += y;
          command = C$6;
        case C$6:
          controlX = old[i + 3];
          controlY = old[i + 4];
          x = old[i + 5];
          y = old[i + 6];
          data.push(C$6, old[i + 1], old[i + 2], controlX, controlY, x, y);
          i += 7;
          break;
        case t:
          old[i + 1] += x;
          old[i + 2] += y;
          command = T;
        case T:
          smooth = lastCommand === Q$6 || lastCommand === T;
          controlX = smooth ? x * 2 - controlX : old[i + 1];
          controlY = smooth ? y * 2 - controlY : old[i + 2];
          curveMode ? quadraticCurveTo$1(data, x, y, controlX, controlY, old[i + 1], old[i + 2]) : data.push(Q$6, controlX, controlY, old[i + 1], old[i + 2]);
          x = old[i + 1];
          y = old[i + 2];
          i += 3;
          break;
        case q:
          old[i + 1] += x;
          old[i + 2] += y;
          old[i + 3] += x;
          old[i + 4] += y;
          command = Q$6;
        case Q$6:
          controlX = old[i + 1];
          controlY = old[i + 2];
          curveMode ? quadraticCurveTo$1(data, x, y, controlX, controlY, old[i + 3], old[i + 4]) : data.push(Q$6, controlX, controlY, old[i + 3], old[i + 4]);
          x = old[i + 3];
          y = old[i + 4];
          i += 5;
          break;
        case a:
          old[i + 6] += x;
          old[i + 7] += y;
        case A:
          ellipticalArc(data, x, y, old[i + 1], old[i + 2], old[i + 3], old[i + 4], old[i + 5], old[i + 6], old[i + 7], curveMode);
          x = old[i + 6];
          y = old[i + 7];
          i += 8;
          break;
        case z:
        case Z$6:
          data.push(Z$6);
          i++;
          break;
        case N$5:
          x = old[i + 1];
          y = old[i + 2];
          curveMode ? rect$3(data, x, y, old[i + 3], old[i + 4]) : copyData(data, old, i, 5);
          i += 5;
          break;
        case D$6:
          x = old[i + 1];
          y = old[i + 2];
          curveMode ? roundRect$2(data, x, y, old[i + 3], old[i + 4], [old[i + 5], old[i + 6], old[i + 7], old[i + 8]]) : copyData(data, old, i, 9);
          i += 9;
          break;
        case X$5:
          x = old[i + 1];
          y = old[i + 2];
          curveMode ? roundRect$2(data, x, y, old[i + 3], old[i + 4], old[i + 5]) : copyData(data, old, i, 6);
          i += 6;
          break;
        case G$5:
          ellipse$4(curveMode ? data : copyData(data, old, i, 9), old[i + 1], old[i + 2], old[i + 3], old[i + 4], old[i + 5], old[i + 6], old[i + 7], old[i + 8], null, setEndPoint$1);
          x = setEndPoint$1.x;
          y = setEndPoint$1.y;
          i += 9;
          break;
        case F$6:
          curveMode ? ellipse$4(data, old[i + 1], old[i + 2], old[i + 3], old[i + 4], 0, 0, 360, false) : copyData(data, old, i, 5);
          x = old[i + 1] + old[i + 3];
          y = old[i + 2];
          i += 5;
          break;
        case O$6:
          arc$3(curveMode ? data : copyData(data, old, i, 7), old[i + 1], old[i + 2], old[i + 3], old[i + 4], old[i + 5], old[i + 6], null, setEndPoint$1);
          x = setEndPoint$1.x;
          y = setEndPoint$1.y;
          i += 7;
          break;
        case P$5:
          curveMode ? arc$3(data, old[i + 1], old[i + 2], old[i + 3], 0, 360, false) : copyData(data, old, i, 4);
          x = old[i + 1] + old[i + 3];
          y = old[i + 2];
          i += 4;
          break;
        case U$5:
          arcTo$3(curveMode ? data : copyData(data, old, i, 6), x, y, old[i + 1], old[i + 2], old[i + 3], old[i + 4], old[i + 5], null, setEndPoint$1);
          x = setEndPoint$1.x;
          y = setEndPoint$1.y;
          i += 6;
          break;
        default:
          debug$f.error(`command: ${command} [index:${i}]`, old);
          return data;
      }
      lastCommand = command;
    }
    return data;
  },
  objectToCanvasData(list2) {
    const data = [];
    list2.forEach((item) => {
      switch (item.name) {
        case "M":
          data.push(M$7, item.x, item.y);
          break;
        case "L":
          data.push(L$8, item.x, item.y);
          break;
        case "C":
          data.push(C$6, item.x1, item.y1, item.x2, item.y2, item.x, item.y);
          break;
        case "Q":
          data.push(Q$6, item.x1, item.y1, item.x, item.y);
          break;
        case "Z":
          data.push(Z$6);
      }
    });
    return data;
  },
  copyData(data, old, index, count) {
    for (let i = index, end = index + count; i < end; i++) {
      data.push(old[i]);
    }
  },
  pushData(data, strNum) {
    if (current.index === current.length) {
      current.index = 1;
      data.push(current.name);
    }
    data.push(Number(strNum));
    current.index++;
    current.dot = 0;
  }
};
const { current, pushData, copyData } = PathConvert;
const { M: M$6, L: L$7, C: C$5, Q: Q$5, Z: Z$5, N: N$4, D: D$5, X: X$4, G: G$4, F: F$5, O: O$5, P: P$4, U: U$4 } = PathCommandMap;
const { getMinDistanceFrom, getRadianFrom } = PointHelper;
const { tan, min, abs: abs$4 } = Math;
const startPoint = {};
const PathCommandDataHelper = {
  beginPath(data) {
    data.length = 0;
  },
  moveTo(data, x, y) {
    data.push(M$6, x, y);
  },
  lineTo(data, x, y) {
    data.push(L$7, x, y);
  },
  bezierCurveTo(data, x1, y1, x2, y2, x, y) {
    data.push(C$5, x1, y1, x2, y2, x, y);
  },
  quadraticCurveTo(data, x1, y1, x, y) {
    data.push(Q$5, x1, y1, x, y);
  },
  closePath(data) {
    data.push(Z$5);
  },
  rect(data, x, y, width, height) {
    data.push(N$4, x, y, width, height);
  },
  roundRect(data, x, y, width, height, cornerRadius) {
    if (isNumber(cornerRadius)) {
      data.push(X$4, x, y, width, height, cornerRadius);
    } else {
      const fourCorners = MathHelper.fourNumber(cornerRadius);
      if (fourCorners) {
        data.push(D$5, x, y, width, height, ...fourCorners);
      } else {
        data.push(N$4, x, y, width, height);
      }
    }
  },
  ellipse(data, x, y, radiusX2, radiusY2, rotation, startAngle, endAngle, anticlockwise) {
    if (isNull(rotation)) {
      data.push(F$5, x, y, radiusX2, radiusY2);
    } else {
      if (isNull(startAngle))
        startAngle = 0;
      if (isNull(endAngle))
        endAngle = 360;
      data.push(G$4, x, y, radiusX2, radiusY2, rotation, startAngle, endAngle, anticlockwise ? 1 : 0);
    }
  },
  arc(data, x, y, radius2, startAngle, endAngle, anticlockwise) {
    if (isNull(startAngle)) {
      data.push(P$4, x, y, radius2);
    } else {
      if (isNull(endAngle))
        endAngle = 360;
      data.push(O$5, x, y, radius2, startAngle, endAngle, anticlockwise ? 1 : 0);
    }
  },
  arcTo(data, x1, y1, x2, y2, radius2, lastX, lastY) {
    if (!isUndefined(lastX)) {
      const d = getMinDistanceFrom(lastX, lastY, x1, y1, x2, y2);
      radius2 = min(radius2, min(d / 2, d / 2 * abs$4(tan(getRadianFrom(lastX, lastY, x1, y1, x2, y2) / 2))));
    }
    data.push(U$4, x1, y1, x2, y2, radius2);
  },
  drawEllipse(data, x, y, radiusX2, radiusY2, rotation, startAngle, endAngle, anticlockwise) {
    BezierHelper.ellipse(null, x, y, radiusX2, radiusY2, isNull(rotation) ? 0 : rotation, isNull(startAngle) ? 0 : startAngle, isNull(endAngle) ? 360 : endAngle, anticlockwise, null, null, startPoint);
    data.push(M$6, startPoint.x, startPoint.y);
    ellipse$3(data, x, y, radiusX2, radiusY2, rotation, startAngle, endAngle, anticlockwise);
  },
  drawArc(data, x, y, radius2, startAngle, endAngle, anticlockwise) {
    BezierHelper.arc(null, x, y, radius2, isNull(startAngle) ? 0 : startAngle, isNull(endAngle) ? 360 : endAngle, anticlockwise, null, null, startPoint);
    data.push(M$6, startPoint.x, startPoint.y);
    arc$2(data, x, y, radius2, startAngle, endAngle, anticlockwise);
  },
  drawPoints(data, points, curve, close) {
    BezierHelper.points(data, points, curve, close);
  }
};
const { ellipse: ellipse$3, arc: arc$2 } = PathCommandDataHelper;
const { moveTo: moveTo$4, lineTo: lineTo$3, quadraticCurveTo, bezierCurveTo, closePath: closePath$3, beginPath, rect: rect$2, roundRect: roundRect$1, ellipse: ellipse$2, arc: arc$1, arcTo: arcTo$2, drawEllipse, drawArc, drawPoints: drawPoints$2 } = PathCommandDataHelper;
class PathCreator {
  set path(value) {
    this.__path = value;
  }
  get path() {
    return this.__path;
  }
  constructor(path) {
    this.set(path);
  }
  set(path) {
    if (path) {
      this.__path = isString(path) ? PathHelper.parse(path) : path;
    } else {
      this.__path = [];
    }
    return this;
  }
  beginPath() {
    beginPath(this.__path);
    this.paint();
    return this;
  }
  moveTo(x, y) {
    moveTo$4(this.__path, x, y);
    this.paint();
    return this;
  }
  lineTo(x, y) {
    lineTo$3(this.__path, x, y);
    this.paint();
    return this;
  }
  bezierCurveTo(x1, y1, x2, y2, x, y) {
    bezierCurveTo(this.__path, x1, y1, x2, y2, x, y);
    this.paint();
    return this;
  }
  quadraticCurveTo(x1, y1, x, y) {
    quadraticCurveTo(this.__path, x1, y1, x, y);
    this.paint();
    return this;
  }
  closePath() {
    closePath$3(this.__path);
    this.paint();
    return this;
  }
  rect(x, y, width, height) {
    rect$2(this.__path, x, y, width, height);
    this.paint();
    return this;
  }
  roundRect(x, y, width, height, cornerRadius) {
    roundRect$1(this.__path, x, y, width, height, cornerRadius);
    this.paint();
    return this;
  }
  ellipse(x, y, radiusX2, radiusY2, rotation, startAngle, endAngle, anticlockwise) {
    ellipse$2(this.__path, x, y, radiusX2, radiusY2, rotation, startAngle, endAngle, anticlockwise);
    this.paint();
    return this;
  }
  arc(x, y, radius2, startAngle, endAngle, anticlockwise) {
    arc$1(this.__path, x, y, radius2, startAngle, endAngle, anticlockwise);
    this.paint();
    return this;
  }
  arcTo(x1, y1, x2, y2, radius2) {
    arcTo$2(this.__path, x1, y1, x2, y2, radius2);
    this.paint();
    return this;
  }
  drawEllipse(x, y, radiusX2, radiusY2, rotation, startAngle, endAngle, anticlockwise) {
    drawEllipse(this.__path, x, y, radiusX2, radiusY2, rotation, startAngle, endAngle, anticlockwise);
    this.paint();
    return this;
  }
  drawArc(x, y, radius2, startAngle, endAngle, anticlockwise) {
    drawArc(this.__path, x, y, radius2, startAngle, endAngle, anticlockwise);
    this.paint();
    return this;
  }
  drawPoints(points, curve, close) {
    drawPoints$2(this.__path, points, curve, close);
    this.paint();
    return this;
  }
  clearPath() {
    return this.beginPath();
  }
  paint() {
  }
}
const { M: M$5, L: L$6, C: C$4, Q: Q$4, Z: Z$4, N: N$3, D: D$4, X: X$3, G: G$3, F: F$4, O: O$4, P: P$3, U: U$3 } = PathCommandMap;
const debug$e = Debug.get("PathDrawer");
const PathDrawer = {
  drawPathByData(drawer, data) {
    if (!data)
      return;
    let command;
    let i = 0, len = data.length;
    while (i < len) {
      command = data[i];
      switch (command) {
        case M$5:
          drawer.moveTo(data[i + 1], data[i + 2]);
          i += 3;
          break;
        case L$6:
          drawer.lineTo(data[i + 1], data[i + 2]);
          i += 3;
          break;
        case C$4:
          drawer.bezierCurveTo(data[i + 1], data[i + 2], data[i + 3], data[i + 4], data[i + 5], data[i + 6]);
          i += 7;
          break;
        case Q$4:
          drawer.quadraticCurveTo(data[i + 1], data[i + 2], data[i + 3], data[i + 4]);
          i += 5;
          break;
        case Z$4:
          drawer.closePath();
          i += 1;
          break;
        case N$3:
          drawer.rect(data[i + 1], data[i + 2], data[i + 3], data[i + 4]);
          i += 5;
          break;
        case D$4:
          drawer.roundRect(data[i + 1], data[i + 2], data[i + 3], data[i + 4], [data[i + 5], data[i + 6], data[i + 7], data[i + 8]]);
          i += 9;
          break;
        case X$3:
          drawer.roundRect(data[i + 1], data[i + 2], data[i + 3], data[i + 4], data[i + 5]);
          i += 6;
          break;
        case G$3:
          drawer.ellipse(data[i + 1], data[i + 2], data[i + 3], data[i + 4], data[i + 5] * OneRadian, data[i + 6] * OneRadian, data[i + 7] * OneRadian, data[i + 8]);
          i += 9;
          break;
        case F$4:
          drawer.ellipse(data[i + 1], data[i + 2], data[i + 3], data[i + 4], 0, 0, PI2, false);
          i += 5;
          break;
        case O$4:
          drawer.arc(data[i + 1], data[i + 2], data[i + 3], data[i + 4] * OneRadian, data[i + 5] * OneRadian, data[i + 6]);
          i += 7;
          break;
        case P$3:
          drawer.arc(data[i + 1], data[i + 2], data[i + 3], 0, PI2, false);
          i += 4;
          break;
        case U$3:
          drawer.arcTo(data[i + 1], data[i + 2], data[i + 3], data[i + 4], data[i + 5]);
          i += 6;
          break;
        default:
          debug$e.error(`command: ${command} [index:${i}]`, data);
          return;
      }
    }
  }
};
const { M: M$4, L: L$5, C: C$3, Q: Q$3, Z: Z$3, N: N$2, D: D$3, X: X$2, G: G$2, F: F$3, O: O$3, P: P$2, U: U$2 } = PathCommandMap;
const { toTwoPointBounds, toTwoPointBoundsByQuadraticCurve, arcTo: arcTo$1, arc, ellipse: ellipse$1 } = BezierHelper;
const { addPointBounds, copy: copy$a, addPoint: addPoint$1, setPoint: setPoint$3, addBounds, toBounds: toBounds$3 } = TwoPointBoundsHelper;
const debug$d = Debug.get("PathBounds");
let radius, radiusX, radiusY;
const tempPointBounds = {};
const setPointBounds = {};
const setEndPoint = {};
const PathBounds = {
  toBounds(data, setBounds) {
    PathBounds.toTwoPointBounds(data, setPointBounds);
    toBounds$3(setPointBounds, setBounds);
  },
  toTwoPointBounds(data, setPointBounds2) {
    if (!data || !data.length)
      return setPoint$3(setPointBounds2, 0, 0);
    let i = 0, x = 0, y = 0, x1, y1, toX, toY, command;
    const len = data.length;
    while (i < len) {
      command = data[i];
      if (i === 0) {
        if (command === Z$3 || command === C$3 || command === Q$3) {
          setPoint$3(setPointBounds2, x, y);
        } else {
          setPoint$3(setPointBounds2, data[i + 1], data[i + 2]);
        }
      }
      switch (command) {
        case M$4:
        case L$5:
          x = data[i + 1];
          y = data[i + 2];
          addPoint$1(setPointBounds2, x, y);
          i += 3;
          break;
        case C$3:
          toX = data[i + 5];
          toY = data[i + 6];
          toTwoPointBounds(x, y, data[i + 1], data[i + 2], data[i + 3], data[i + 4], toX, toY, tempPointBounds);
          addPointBounds(setPointBounds2, tempPointBounds);
          x = toX;
          y = toY;
          i += 7;
          break;
        case Q$3:
          x1 = data[i + 1];
          y1 = data[i + 2];
          toX = data[i + 3];
          toY = data[i + 4];
          toTwoPointBoundsByQuadraticCurve(x, y, x1, y1, toX, toY, tempPointBounds);
          addPointBounds(setPointBounds2, tempPointBounds);
          x = toX;
          y = toY;
          i += 5;
          break;
        case Z$3:
          i += 1;
          break;
        case N$2:
          x = data[i + 1];
          y = data[i + 2];
          addBounds(setPointBounds2, x, y, data[i + 3], data[i + 4]);
          i += 5;
          break;
        case D$3:
        case X$2:
          x = data[i + 1];
          y = data[i + 2];
          addBounds(setPointBounds2, x, y, data[i + 3], data[i + 4]);
          i += command === D$3 ? 9 : 6;
          break;
        case G$2:
          ellipse$1(null, data[i + 1], data[i + 2], data[i + 3], data[i + 4], data[i + 5], data[i + 6], data[i + 7], data[i + 8], tempPointBounds, setEndPoint);
          i === 0 ? copy$a(setPointBounds2, tempPointBounds) : addPointBounds(setPointBounds2, tempPointBounds);
          x = setEndPoint.x;
          y = setEndPoint.y;
          i += 9;
          break;
        case F$3:
          x = data[i + 1];
          y = data[i + 2];
          radiusX = data[i + 3];
          radiusY = data[i + 4];
          addBounds(setPointBounds2, x - radiusX, y - radiusY, radiusX * 2, radiusY * 2);
          x += radiusX;
          i += 5;
          break;
        case O$3:
          arc(null, data[i + 1], data[i + 2], data[i + 3], data[i + 4], data[i + 5], data[i + 6], tempPointBounds, setEndPoint);
          i === 0 ? copy$a(setPointBounds2, tempPointBounds) : addPointBounds(setPointBounds2, tempPointBounds);
          x = setEndPoint.x;
          y = setEndPoint.y;
          i += 7;
          break;
        case P$2:
          x = data[i + 1];
          y = data[i + 2];
          radius = data[i + 3];
          addBounds(setPointBounds2, x - radius, y - radius, radius * 2, radius * 2);
          x += radius;
          i += 4;
          break;
        case U$2:
          arcTo$1(null, x, y, data[i + 1], data[i + 2], data[i + 3], data[i + 4], data[i + 5], tempPointBounds, setEndPoint);
          i === 0 ? copy$a(setPointBounds2, tempPointBounds) : addPointBounds(setPointBounds2, tempPointBounds);
          x = setEndPoint.x;
          y = setEndPoint.y;
          i += 6;
          break;
        default:
          debug$d.error(`command: ${command} [index:${i}]`, data);
          return;
      }
    }
  }
};
const { M: M$3, L: L$4, Z: Z$2 } = PathCommandMap;
const { getCenterX, getCenterY } = PointHelper;
const { arcTo } = PathCommandDataHelper;
const PathCorner = {
  smooth(data, cornerRadius, _cornerSmoothing) {
    let command, lastCommand, commandLen;
    let i = 0, x = 0, y = 0, startX = 0, startY = 0, secondX = 0, secondY = 0, lastX = 0, lastY = 0;
    const len = data.length;
    const smooth = [];
    while (i < len) {
      command = data[i];
      switch (command) {
        case M$3:
          startX = lastX = data[i + 1];
          startY = lastY = data[i + 2];
          i += 3;
          if (data[i] === L$4) {
            secondX = data[i + 1];
            secondY = data[i + 2];
            smooth.push(M$3, getCenterX(startX, secondX), getCenterY(startY, secondY));
          } else {
            smooth.push(M$3, startX, startY);
          }
          break;
        case L$4:
          x = data[i + 1];
          y = data[i + 2];
          i += 3;
          switch (data[i]) {
            case L$4:
              arcTo(smooth, x, y, data[i + 1], data[i + 2], cornerRadius, lastX, lastY);
              break;
            case Z$2:
              arcTo(smooth, x, y, startX, startY, cornerRadius, lastX, lastY);
              break;
            default:
              smooth.push(L$4, x, y);
          }
          lastX = x;
          lastY = y;
          break;
        case Z$2:
          if (lastCommand !== Z$2) {
            arcTo(smooth, startX, startY, secondX, secondY, cornerRadius, lastX, lastY);
            smooth.push(Z$2);
          }
          i += 1;
          break;
        default:
          commandLen = PathNumberCommandLengthMap[command];
          for (let j = 0; j < commandLen; j++)
            smooth.push(data[i + j]);
          i += commandLen;
      }
      lastCommand = command;
    }
    if (command !== Z$2) {
      smooth[1] = startX;
      smooth[2] = startY;
    }
    return smooth;
  }
};
PathHelper.creator = new PathCreator();
PathHelper.parse = PathConvert.parse;
PathHelper.convertToCanvasData = PathConvert.toCanvasData;
const pen = new PathCreator();
const { drawRoundRect } = RectHelper;
function roundRect(drawer) {
  if (drawer && !drawer.roundRect) {
    drawer.roundRect = function(x, y, width, height, cornerRadius) {
      drawRoundRect(this, x, y, width, height, cornerRadius);
    };
  }
}
function canvasPatch(drawer) {
  roundRect(drawer);
}
const FileHelper = {
  alphaPixelTypes: ["png", "webp", "svg"],
  upperCaseTypeMap: {},
  mineType(type) {
    if (!type || type.startsWith("image"))
      return type;
    if (type === "jpg")
      type = "jpeg";
    return "image/" + type;
  },
  fileType(filename) {
    const l2 = filename.split(".");
    return l2[l2.length - 1];
  },
  isOpaqueImage(filename) {
    const type = F$2.fileType(filename);
    return ["jpg", "jpeg"].some((item) => item === type);
  },
  getExportOptions(options) {
    switch (typeof options) {
      case "object":
        return options;
      case "number":
        return {
          quality: options
        };
      case "boolean":
        return {
          blob: options
        };
      default:
        return {};
    }
  }
};
const F$2 = FileHelper;
F$2.alphaPixelTypes.forEach((type) => F$2.upperCaseTypeMap[type] = type.toUpperCase());
const debug$c = Debug.get("TaskProcessor");
class TaskItem {
  constructor(task) {
    this.parallel = true;
    this.time = 1;
    this.id = IncrementId.create(IncrementId.TASK);
    this.task = task;
  }
  run() {
    return __awaiter(this, void 0, void 0, function* () {
      try {
        if (this.task && !this.isComplete && this.parent.running)
          yield this.task();
      } catch (error) {
        debug$c.error(error);
      }
    });
  }
  complete() {
    this.isComplete = true;
    this.parent = null;
    this.task = null;
  }
  cancel() {
    this.isCancel = true;
    this.complete();
  }
}
class TaskProcessor {
  get total() {
    return this.list.length + this.delayNumber;
  }
  get finishedIndex() {
    return this.isComplete ? 0 : this.index + this.parallelSuccessNumber;
  }
  get remain() {
    return this.isComplete ? this.total : this.total - this.finishedIndex;
  }
  get percent() {
    const { total } = this;
    let totalTime = 0, runTime = 0;
    for (let i = 0; i < total; i++) {
      if (i <= this.finishedIndex) {
        runTime += this.list[i].time;
        if (i === this.finishedIndex)
          totalTime = runTime;
      } else {
        totalTime += this.list[i].time;
      }
    }
    return this.isComplete ? 1 : runTime / totalTime;
  }
  constructor(config2) {
    this.config = {
      parallel: 6
    };
    this.list = [];
    this.running = false;
    this.isComplete = true;
    this.index = 0;
    this.delayNumber = 0;
    if (config2)
      DataHelper.assign(this.config, config2);
    this.empty();
  }
  add(taskCallback, options) {
    let start, parallel, time, delay;
    const task = new TaskItem(taskCallback);
    task.parent = this;
    if (isNumber(options)) {
      delay = options;
    } else if (options) {
      parallel = options.parallel;
      start = options.start;
      time = options.time;
      delay = options.delay;
    }
    if (time)
      task.time = time;
    if (parallel === false)
      task.parallel = false;
    if (isUndefined(delay)) {
      this.push(task, start);
    } else {
      this.delayNumber++;
      setTimeout(() => {
        if (this.delayNumber) {
          this.delayNumber--;
          this.push(task, start);
        }
      }, delay);
    }
    this.isComplete = false;
    return task;
  }
  push(task, start) {
    this.list.push(task);
    if (start !== false && !this.timer) {
      this.timer = setTimeout(() => this.start());
    }
  }
  empty() {
    this.index = 0;
    this.parallelSuccessNumber = 0;
    this.list = [];
    this.parallelList = [];
    this.delayNumber = 0;
  }
  start() {
    if (!this.running) {
      this.running = true;
      this.isComplete = false;
      this.run();
    }
  }
  pause() {
    clearTimeout(this.timer);
    this.timer = null;
    this.running = false;
  }
  resume() {
    this.start();
  }
  skip() {
    this.index++;
    this.resume();
  }
  stop() {
    this.isComplete = true;
    this.list.forEach((task) => {
      if (!task.isComplete)
        task.cancel();
    });
    this.pause();
    this.empty();
  }
  run() {
    if (!this.running)
      return;
    this.setParallelList();
    if (this.parallelList.length > 1) {
      this.runParallelTasks();
    } else {
      this.remain ? this.runTask() : this.onComplete();
    }
  }
  runTask() {
    const task = this.list[this.index];
    if (!task) {
      this.nextTask();
      return;
    }
    task.run().then(() => {
      this.onTask(task);
      this.index++;
      this.nextTask();
    }).catch((error) => {
      this.onError(error);
    });
  }
  runParallelTasks() {
    this.parallelList.forEach((task) => this.runParallelTask(task));
  }
  runParallelTask(task) {
    task.run().then(() => {
      this.onTask(task);
      this.fillParallelTask();
    }).catch((error) => {
      this.onParallelError(error);
    });
  }
  nextTask() {
    if (this.total === this.finishedIndex) {
      this.onComplete();
    } else {
      this.timer = setTimeout(() => this.run());
    }
  }
  setParallelList() {
    let task;
    this.parallelList = [];
    this.parallelSuccessNumber = 0;
    let end = this.index + this.config.parallel;
    if (end > this.list.length)
      end = this.list.length;
    for (let i = this.index; i < end; i++) {
      task = this.list[i];
      if (task.parallel) {
        this.parallelList.push(task);
      } else {
        break;
      }
    }
  }
  fillParallelTask() {
    let task;
    const parallelList = this.parallelList;
    this.parallelSuccessNumber++;
    parallelList.pop();
    const parallelWaitNumber = parallelList.length;
    const nextIndex = this.finishedIndex + parallelWaitNumber;
    if (parallelList.length) {
      if (!this.running)
        return;
      if (nextIndex < this.total) {
        task = this.list[nextIndex];
        if (task && task.parallel) {
          parallelList.push(task);
          this.runParallelTask(task);
        }
      }
    } else {
      this.index += this.parallelSuccessNumber;
      this.parallelSuccessNumber = 0;
      this.nextTask();
    }
  }
  onComplete() {
    this.stop();
    if (this.config.onComplete)
      this.config.onComplete();
  }
  onTask(task) {
    task.complete();
    if (this.config.onTask)
      this.config.onTask();
  }
  onParallelError(error) {
    this.parallelList.forEach((task) => {
      task.parallel = false;
    });
    this.parallelList.length = 0;
    this.parallelSuccessNumber = 0;
    this.onError(error);
  }
  onError(error) {
    this.pause();
    if (this.config.onError)
      this.config.onError(error);
  }
  destroy() {
    this.stop();
  }
}
const debug$b = Debug.get("Resource");
const Resource = {
  tasker: new TaskProcessor(),
  map: {},
  get isComplete() {
    return R.tasker.isComplete;
  },
  set(key, value) {
    if (R.map[key])
      debug$b.repeat(key);
    R.map[key] = value;
  },
  get(key) {
    return R.map[key];
  },
  remove(key) {
    const r = R.map[key];
    if (r) {
      if (r.destroy)
        r.destroy();
      delete R.map[key];
    }
  },
  loadImage(key, format) {
    return new Promise((resolve, reject) => {
      const image2 = this.setImage(key, key, format);
      image2.load(() => resolve(image2), (e) => reject(e));
    });
  },
  setImage(key, value, format) {
    let config2;
    if (isString(value))
      config2 = {
        url: value
      };
    else if (!value.url)
      config2 = {
        url: key,
        view: value
      };
    if (config2)
      format && (config2.format = format), value = Creator.image(config2);
    R.set(key, value);
    return value;
  },
  destroy() {
    R.map = {};
  }
};
const R = Resource;
const ImageManager = {
  maxRecycled: 10,
  recycledList: [],
  patternTasker: new TaskProcessor(),
  get(config2) {
    let image2 = Resource.get(config2.url);
    if (!image2)
      Resource.set(config2.url, image2 = Creator.image(config2));
    image2.use++;
    return image2;
  },
  recycle(image2) {
    image2.use--;
    setTimeout(() => {
      if (!image2.use)
        I$1.recycledList.push(image2);
    });
  },
  clearRecycled() {
    const list2 = I$1.recycledList;
    if (list2.length > I$1.maxRecycled) {
      list2.forEach((image2) => !image2.use && image2.url && Resource.remove(image2.url));
      list2.length = 0;
    }
  },
  hasAlphaPixel(config2) {
    return FileHelper.alphaPixelTypes.some((item) => I$1.isFormat(item, config2));
  },
  isFormat(format, config2) {
    if (config2.format === format)
      return true;
    const { url } = config2;
    if (url.startsWith("data:")) {
      if (url.startsWith("data:" + FileHelper.mineType(format)))
        return true;
    } else {
      if (url.includes("." + format) || url.includes("." + FileHelper.upperCaseTypeMap[format]))
        return true;
      else if (format === "png" && !url.includes("."))
        return true;
    }
    return false;
  },
  destroy() {
    I$1.recycledList = [];
  }
};
const I$1 = ImageManager;
const { IMAGE, create: create$1 } = IncrementId;
const { floor: floor$1, max: max$2 } = Math;
class LeaferImage {
  get url() {
    return this.config.url;
  }
  get completed() {
    return this.ready || !!this.error;
  }
  constructor(config2) {
    this.use = 0;
    this.waitComplete = [];
    this.innerId = create$1(IMAGE);
    this.config = config2 || (config2 = {
      url: ""
    });
    if (config2.view) {
      const { view } = config2;
      this.setView(view.config ? view.view : view);
    }
    ImageManager.isFormat("svg", config2) && (this.isSVG = true);
    ImageManager.hasAlphaPixel(config2) && (this.hasAlphaPixel = true);
  }
  load(onSuccess, onError) {
    if (!this.loading) {
      this.loading = true;
      let { loadImage, loadImageWithProgress } = Platform.origin, onProgress = this.config.showProgress && loadImageWithProgress && this.onProgress.bind(this);
      if (onProgress)
        loadImage = loadImageWithProgress;
      Resource.tasker.add(() => __awaiter(this, void 0, void 0, function* () {
        return yield loadImage(this.url, onProgress).then((img) => this.setView(img)).catch((e) => {
          this.error = e;
          this.onComplete(false);
        });
      }));
    }
    this.waitComplete.push(onSuccess, onError);
    return this.waitComplete.length - 2;
  }
  unload(index, stopEvent) {
    const l2 = this.waitComplete;
    if (stopEvent) {
      const error = l2[index + 1];
      if (error)
        error({
          type: "stop"
        });
    }
    l2[index] = l2[index + 1] = void 0;
  }
  setView(img) {
    this.ready = true;
    this.width = img.naturalWidth || img.width;
    this.height = img.naturalHeight || img.height;
    this.view = img;
    this.onComplete(true);
  }
  onProgress(progress) {
    this.progress = progress;
  }
  onComplete(isSuccess) {
    let odd;
    this.waitComplete.forEach((item, index) => {
      odd = index % 2;
      if (item) {
        if (isSuccess) {
          if (!odd)
            item(this);
        } else {
          if (odd)
            item(this.error);
        }
      }
    });
    this.waitComplete.length = 0;
    this.loading = false;
  }
  getFull(_filters) {
    return this.view;
  }
  getCanvas(width, height, opacity, _filters, xGap, yGap) {
    width || (width = this.width);
    height || (height = this.height);
    if (this.cache) {
      let { params, data } = this.cache;
      for (let i in params) {
        if (params[i] !== arguments[i]) {
          data = null;
          break;
        }
      }
      if (data)
        return data;
    }
    const canvas2 = Platform.origin.createCanvas(max$2(floor$1(width + (xGap || 0)), 1), max$2(floor$1(height + (yGap || 0)), 1));
    const ctx = canvas2.getContext("2d");
    if (opacity)
      ctx.globalAlpha = opacity;
    ctx.drawImage(this.view, 0, 0, width, height);
    this.cache = this.use > 1 ? {
      data: canvas2,
      params: arguments
    } : null;
    return canvas2;
  }
  getPattern(canvas2, repeat, transform2, paint) {
    const pattern = Platform.canvas.createPattern(canvas2, repeat);
    try {
      if (transform2 && pattern.setTransform) {
        pattern.setTransform(transform2);
        transform2 = void 0;
      }
    } catch (_a) {
    }
    if (paint)
      DataHelper.stintSet(paint, "transform", transform2);
    return pattern;
  }
  destroy() {
    this.config = {
      url: ""
    };
    this.cache = null;
    this.waitComplete.length = 0;
  }
}
function defineKey(target, key, descriptor, noConfigurable) {
  if (!noConfigurable)
    descriptor.configurable = descriptor.enumerable = true;
  Object.defineProperty(target, key, descriptor);
}
function getDescriptor(object, name) {
  return Object.getOwnPropertyDescriptor(object, name);
}
function createDescriptor(key, defaultValue) {
  const privateKey = "_" + key;
  return {
    get() {
      const v2 = this[privateKey];
      return v2 == null ? defaultValue : v2;
    },
    set(value) {
      this[privateKey] = value;
    }
  };
}
function getNames(object) {
  return Object.getOwnPropertyNames(object);
}
function decorateLeafAttr(defaultValue, descriptorFn) {
  return (target, key) => defineLeafAttr(target, key, defaultValue, descriptorFn && descriptorFn(key));
}
function attr(partDescriptor) {
  return partDescriptor;
}
function defineLeafAttr(target, key, defaultValue, partDescriptor) {
  const defaultDescriptor = {
    get() {
      return this.__getAttr(key);
    },
    set(value) {
      this.__setAttr(key, value);
    }
  };
  defineKey(target, key, Object.assign(defaultDescriptor, partDescriptor || {}));
  defineDataProcessor(target, key, defaultValue);
}
function dataType(defaultValue) {
  return decorateLeafAttr(defaultValue);
}
function positionType(defaultValue, checkFiniteNumber) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      this.__setAttr(key, value, checkFiniteNumber) && (this.__layout.matrixChanged || this.__layout.matrixChange());
    }
  }));
}
function scrollType(defaultValue, checkFiniteNumber) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      if (this.__setAttr(key, value, checkFiniteNumber)) {
        this.__layout.matrixChanged || this.__layout.matrixChange();
        this.__scrollWorld || (this.__scrollWorld = {});
      }
    }
  }));
}
function autoLayoutType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      if (this.__setAttr(key, value)) {
        this.__hasAutoLayout = !!(this.origin || this.around || this.flow);
        if (!this.__local)
          this.__layout.createLocal();
        doBoundsType(this);
      }
    }
  }));
}
function scaleType(defaultValue, checkFiniteNumber) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      this.__setAttr(key, value, checkFiniteNumber) && (this.__layout.scaleChanged || this.__layout.scaleChange());
    }
  }));
}
function rotationType(defaultValue, checkFiniteNumber) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      this.__setAttr(key, value, checkFiniteNumber) && (this.__layout.rotationChanged || this.__layout.rotationChange());
    }
  }));
}
function boundsType(defaultValue, checkFiniteNumber) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      this.__setAttr(key, value, checkFiniteNumber) && doBoundsType(this);
    }
  }));
}
function naturalBoundsType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      this.__setAttr(key, value) && (doBoundsType(this), this.__.__removeNaturalSize());
    }
  }));
}
function doBoundsType(leaf2) {
  leaf2.__layout.boxChanged || leaf2.__layout.boxChange();
  if (leaf2.__hasAutoLayout)
    leaf2.__layout.matrixChanged || leaf2.__layout.matrixChange();
}
function pathInputType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      const data = this.__;
      if (data.__pathInputed !== 2)
        data.__pathInputed = value ? 1 : 0;
      if (!value)
        data.__pathForRender = void 0;
      this.__setAttr(key, value);
      doBoundsType(this);
    }
  }));
}
const pathType = boundsType;
function affectStrokeBoundsType(defaultValue, useStroke) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      if (this.__setAttr(key, value)) {
        doStrokeType(this);
        if (useStroke)
          this.__.__useStroke = true;
      }
    }
  }));
}
function doStrokeType(leaf2) {
  leaf2.__layout.strokeChanged || leaf2.__layout.strokeChange();
  if (leaf2.__.__useArrow)
    doBoundsType(leaf2);
}
const strokeType = affectStrokeBoundsType;
function affectRenderBoundsType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      this.__setAttr(key, value);
      this.__layout.renderChanged || this.__layout.renderChange();
    }
  }));
}
function surfaceType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      this.__setAttr(key, value) && (this.__layout.surfaceChanged || this.__layout.surfaceChange());
    }
  }));
}
function opacityType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      this.__setAttr(key, value) && (this.__layout.opacityChanged || this.__layout.opacityChange());
      if (this.mask)
        checkMask$1(this);
    }
  }));
}
function visibleType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      const oldValue = this.visible;
      if (oldValue === true && value === 0) {
        if (this.animationOut)
          return this.__runAnimation("out", () => doVisible(this, key, value, oldValue));
      } else if (oldValue === 0 && value === true) {
        if (this.animation)
          this.__runAnimation("in");
      }
      doVisible(this, key, value, oldValue);
      if (this.mask)
        checkMask$1(this);
    }
  }));
}
function checkMask$1(leaf2) {
  const { parent } = leaf2;
  if (parent) {
    const { __hasMask } = parent;
    parent.__updateMask();
    if (__hasMask !== parent.__hasMask)
      parent.forceUpdate();
  }
}
function doVisible(leaf2, key, value, oldValue) {
  if (leaf2.__setAttr(key, value)) {
    leaf2.__layout.opacityChanged || leaf2.__layout.opacityChange();
    if (oldValue === 0 || value === 0)
      doBoundsType(leaf2);
  }
}
function sortType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      if (this.__setAttr(key, value)) {
        this.__layout.surfaceChanged || this.__layout.surfaceChange();
        this.waitParent(() => {
          this.parent.__layout.childrenSortChange();
        });
      }
    }
  }));
}
function maskType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      if (this.__setAttr(key, value)) {
        this.__layout.boxChanged || this.__layout.boxChange();
        this.waitParent(() => {
          this.parent.__updateMask(value);
        });
      }
    }
  }));
}
function eraserType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      this.__setAttr(key, value) && this.waitParent(() => {
        this.parent.__updateEraser(value);
      });
    }
  }));
}
function hitType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      if (this.__setAttr(key, value)) {
        this.__layout.hitCanvasChanged = true;
        if (Debug.showBounds === "hit")
          this.__layout.surfaceChanged || this.__layout.surfaceChange();
        if (this.leafer)
          this.leafer.updateCursor();
      }
    }
  }));
}
function cursorType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      this.__setAttr(key, value);
      if (this.leafer)
        this.leafer.updateCursor();
    }
  }));
}
function dataProcessor(processor) {
  return (target, _key) => {
    defineKey(target, "__DataProcessor", {
      get() {
        return processor;
      }
    });
  };
}
function getSetMethodName(key) {
  return "set" + key.charAt(0).toUpperCase() + key.slice(1);
}
function defineDataProcessor(target, key, defaultValue) {
  const data = target.__DataProcessor.prototype;
  const computedKey = "_" + key;
  const setMethodName = getSetMethodName(key);
  const property = createDescriptor(key, defaultValue);
  if (isUndefined(defaultValue)) {
    property.get = function() {
      return this[computedKey];
    };
  } else if (typeof defaultValue === "function") {
    property.get = function() {
      const v2 = this[computedKey];
      return v2 == null ? defaultValue(this.__leaf) : v2;
    };
  } else if (isObject(defaultValue)) {
    const isEmpty = isEmptyData(defaultValue);
    property.get = function() {
      const v2 = this[computedKey];
      return v2 == null ? this[computedKey] = isEmpty ? {} : DataHelper.clone(defaultValue) : v2;
    };
  }
  const isBox = target.isBranchLeaf;
  if (key === "width") {
    property.get = function() {
      const v2 = this[computedKey];
      if (v2 == null) {
        const t2 = this, naturalWidth = t2.__naturalWidth, leaf2 = t2.__leaf;
        if (!defaultValue || leaf2.pathInputed)
          return leaf2.boxBounds.width;
        if (naturalWidth)
          return t2._height && t2.__useNaturalRatio ? t2._height * naturalWidth / t2.__naturalHeight : naturalWidth;
        return isBox && leaf2.children.length ? leaf2.boxBounds.width : defaultValue;
      } else
        return v2;
    };
  } else if (key === "height") {
    property.get = function() {
      const v2 = this[computedKey];
      if (v2 == null) {
        const t2 = this, naturalHeight = t2.__naturalHeight, leaf2 = t2.__leaf;
        if (!defaultValue || leaf2.pathInputed)
          return leaf2.boxBounds.height;
        if (naturalHeight)
          return t2._width && t2.__useNaturalRatio ? t2._width * naturalHeight / t2.__naturalWidth : naturalHeight;
        return isBox && leaf2.children.length ? leaf2.boxBounds.height : defaultValue;
      } else
        return v2;
    };
  }
  let descriptor, find = data;
  while (!descriptor && find) {
    descriptor = getDescriptor(find, key);
    find = find.__proto__;
  }
  if (descriptor && descriptor.set)
    property.set = descriptor.set;
  if (data[setMethodName]) {
    property.set = data[setMethodName];
    delete data[setMethodName];
  }
  defineKey(data, key, property);
}
const debug$a = new Debug("rewrite");
const list$2 = [];
const excludeNames = ["destroy", "constructor"];
function rewrite(method) {
  return (target, key) => {
    list$2.push({
      name: target.constructor.name + "." + key,
      run: () => {
        target[key] = method;
      }
    });
  };
}
function rewriteAble() {
  return (_target) => {
    doRewrite();
  };
}
function doRewrite(error) {
  if (list$2.length) {
    list$2.forEach((item) => {
      if (error)
        debug$a.error(item.name, "需在Class上装饰@rewriteAble()");
      item.run();
    });
    list$2.length = 0;
  }
}
setTimeout(() => doRewrite(true));
function useModule(module2, exclude2) {
  return (target) => {
    const names = module2.prototype ? getNames(module2.prototype) : Object.keys(module2);
    names.forEach((name) => {
      if (!excludeNames.includes(name) && (!exclude2 || !exclude2.includes(name))) {
        if (module2.prototype) {
          const d = getDescriptor(module2.prototype, name);
          if (d.writable)
            target.prototype[name] = module2.prototype[name];
        } else {
          target.prototype[name] = module2[name];
        }
      }
    });
  };
}
function registerUI() {
  return (target) => {
    UICreator.register(target);
  };
}
function registerUIEvent() {
  return (target) => {
    EventCreator.register(target);
  };
}
const { copy: copy$9, toInnerPoint: toInnerPoint$1, toOuterPoint: toOuterPoint$1, scaleOfOuter: scaleOfOuter$2, rotateOfOuter: rotateOfOuter$2, skewOfOuter, multiplyParent: multiplyParent$3, divideParent, getLayout } = MatrixHelper;
const matrix$3 = {}, { round } = Math;
const LeafHelper = {
  updateAllMatrix(leaf2, checkAutoLayout, waitAutoLayout) {
    if (checkAutoLayout && leaf2.__hasAutoLayout && leaf2.__layout.matrixChanged)
      waitAutoLayout = true;
    updateMatrix$3(leaf2, checkAutoLayout, waitAutoLayout);
    if (leaf2.isBranch) {
      const { children } = leaf2;
      for (let i = 0, len = children.length; i < len; i++) {
        updateAllMatrix$3(children[i], checkAutoLayout, waitAutoLayout);
      }
    }
  },
  updateMatrix(leaf2, checkAutoLayout, waitAutoLayout) {
    const layout2 = leaf2.__layout;
    if (checkAutoLayout) {
      if (waitAutoLayout) {
        layout2.waitAutoLayout = true;
        if (leaf2.__hasAutoLayout)
          layout2.matrixChanged = false;
      }
    } else if (layout2.waitAutoLayout) {
      layout2.waitAutoLayout = false;
    }
    if (layout2.matrixChanged)
      leaf2.__updateLocalMatrix();
    if (!layout2.waitAutoLayout)
      leaf2.__updateWorldMatrix();
  },
  updateBounds(leaf2) {
    const layout2 = leaf2.__layout;
    if (layout2.boundsChanged)
      leaf2.__updateLocalBounds();
    if (!layout2.waitAutoLayout)
      leaf2.__updateWorldBounds();
  },
  updateAllWorldOpacity(leaf2) {
    leaf2.__updateWorldOpacity();
    if (leaf2.isBranch) {
      const { children } = leaf2;
      for (let i = 0, len = children.length; i < len; i++) {
        updateAllWorldOpacity(children[i]);
      }
    }
  },
  updateChange(leaf2) {
    const layout2 = leaf2.__layout;
    if (layout2.stateStyleChanged)
      leaf2.updateState();
    if (layout2.opacityChanged)
      updateAllWorldOpacity(leaf2);
    leaf2.__updateChange();
  },
  updateAllChange(leaf2) {
    updateChange$1(leaf2);
    if (leaf2.isBranch) {
      const { children } = leaf2;
      for (let i = 0, len = children.length; i < len; i++) {
        updateAllChange$1(children[i]);
      }
    }
  },
  worldHittable(t2) {
    while (t2) {
      if (!t2.__.hittable)
        return false;
      t2 = t2.parent;
    }
    return true;
  },
  draggable(t2) {
    return (t2.draggable || t2.editable) && t2.hitSelf && !t2.locked;
  },
  copyCanvasByWorld(leaf2, currentCanvas, fromCanvas, fromWorld, blendMode, onlyResetTransform) {
    if (!fromWorld)
      fromWorld = leaf2.__nowWorld;
    if (leaf2.__worldFlipped || Platform.fullImageShadow)
      currentCanvas.copyWorldByReset(fromCanvas, fromWorld, leaf2.__nowWorld, blendMode, onlyResetTransform);
    else
      currentCanvas.copyWorldToInner(fromCanvas, fromWorld, leaf2.__layout.renderBounds, blendMode);
  },
  moveWorld(t2, x, y = 0, isInnerPoint, transition) {
    const local = isObject(x) ? Object.assign({}, x) : {
      x,
      y
    };
    isInnerPoint ? toOuterPoint$1(t2.localTransform, local, local, true) : t2.parent && toInnerPoint$1(t2.parent.scrollWorldTransform, local, local, true);
    L$3.moveLocal(t2, local.x, local.y, transition);
  },
  moveLocal(t2, x, y = 0, transition) {
    if (isObject(x))
      y = x.y, x = x.x;
    x += t2.x;
    y += t2.y;
    if (t2.leafer && t2.leafer.config.pointSnap)
      x = round(x), y = round(y);
    transition ? t2.animate({
      x,
      y
    }, transition) : (t2.x = x, t2.y = y);
  },
  zoomOfWorld(t2, origin2, scaleX, scaleY, resize, transition) {
    L$3.zoomOfLocal(t2, getTempLocal(t2, origin2), scaleX, scaleY, resize, transition);
  },
  zoomOfLocal(t2, origin2, scaleX, scaleY = scaleX, resize, transition) {
    const o = t2.__localMatrix;
    if (!isNumber(scaleY)) {
      if (scaleY)
        transition = scaleY;
      scaleY = scaleX;
    }
    copy$9(matrix$3, o);
    scaleOfOuter$2(matrix$3, origin2, scaleX, scaleY);
    if (L$3.hasHighPosition(t2)) {
      L$3.setTransform(t2, matrix$3, resize, transition);
    } else {
      const x = t2.x + matrix$3.e - o.e, y = t2.y + matrix$3.f - o.f;
      if (transition && !resize)
        t2.animate({
          x,
          y,
          scaleX: t2.scaleX * scaleX,
          scaleY: t2.scaleY * scaleY
        }, transition);
      else
        t2.x = x, t2.y = y, t2.scaleResize(scaleX, scaleY, resize !== true);
    }
  },
  rotateOfWorld(t2, origin2, angle2, transition) {
    L$3.rotateOfLocal(t2, getTempLocal(t2, origin2), angle2, transition);
  },
  rotateOfLocal(t2, origin2, angle2, transition) {
    const o = t2.__localMatrix;
    copy$9(matrix$3, o);
    rotateOfOuter$2(matrix$3, origin2, angle2);
    if (L$3.hasHighPosition(t2))
      L$3.setTransform(t2, matrix$3, false, transition);
    else
      t2.set({
        x: t2.x + matrix$3.e - o.e,
        y: t2.y + matrix$3.f - o.f,
        rotation: MathHelper.formatRotation(t2.rotation + angle2)
      }, transition);
  },
  skewOfWorld(t2, origin2, skewX, skewY, resize, transition) {
    L$3.skewOfLocal(t2, getTempLocal(t2, origin2), skewX, skewY, resize, transition);
  },
  skewOfLocal(t2, origin2, skewX, skewY = 0, resize, transition) {
    copy$9(matrix$3, t2.__localMatrix);
    skewOfOuter(matrix$3, origin2, skewX, skewY);
    L$3.setTransform(t2, matrix$3, resize, transition);
  },
  transformWorld(t2, transform2, resize, transition) {
    copy$9(matrix$3, t2.worldTransform);
    multiplyParent$3(matrix$3, transform2);
    if (t2.parent)
      divideParent(matrix$3, t2.parent.scrollWorldTransform);
    L$3.setTransform(t2, matrix$3, resize, transition);
  },
  transform(t2, transform2, resize, transition) {
    copy$9(matrix$3, t2.localTransform);
    multiplyParent$3(matrix$3, transform2);
    L$3.setTransform(t2, matrix$3, resize, transition);
  },
  setTransform(t2, transform2, resize, transition) {
    const data = t2.__, originPoint = data.origin && L$3.getInnerOrigin(t2, data.origin);
    const layout2 = getLayout(transform2, originPoint, data.around && L$3.getInnerOrigin(t2, data.around));
    if (L$3.hasOffset(t2)) {
      layout2.x -= data.offsetX;
      layout2.y -= data.offsetY;
    }
    if (resize) {
      const scaleX = layout2.scaleX / t2.scaleX, scaleY = layout2.scaleY / t2.scaleY;
      delete layout2.scaleX, delete layout2.scaleY;
      if (originPoint) {
        BoundsHelper.scale(t2.boxBounds, Math.abs(scaleX), Math.abs(scaleY));
        const changedPoint = L$3.getInnerOrigin(t2, data.origin);
        PointHelper.move(layout2, originPoint.x - changedPoint.x, originPoint.y - changedPoint.y);
      }
      t2.set(layout2);
      t2.scaleResize(scaleX, scaleY, false);
    } else
      t2.set(layout2, transition);
  },
  getFlipTransform(t2, axis) {
    const m2 = getMatrixData();
    const sign2 = axis === "x" ? 1 : -1;
    scaleOfOuter$2(m2, L$3.getLocalOrigin(t2, "center"), -1 * sign2, 1 * sign2);
    return m2;
  },
  getLocalOrigin(t2, origin2) {
    return PointHelper.tempToOuterOf(L$3.getInnerOrigin(t2, origin2), t2.localTransform);
  },
  getInnerOrigin(t2, origin2) {
    const innerOrigin = {};
    AroundHelper.toPoint(origin2, t2.boxBounds, innerOrigin);
    return innerOrigin;
  },
  getRelativeWorld(t2, relative, temp) {
    copy$9(matrix$3, t2.worldTransform);
    divideParent(matrix$3, relative.scrollWorldTransform);
    return temp ? matrix$3 : Object.assign({}, matrix$3);
  },
  drop(t2, parent, index, resize) {
    t2.setTransform(L$3.getRelativeWorld(t2, parent, true), resize);
    parent.add(t2, index);
  },
  hasHighPosition(t2) {
    return t2.origin || t2.around || L$3.hasOffset(t2);
  },
  hasOffset(t2) {
    return t2.offsetX || t2.offsetY;
  },
  hasParent(p, parent) {
    if (!parent)
      return false;
    while (p) {
      if (parent === p)
        return true;
      p = p.parent;
    }
  },
  animateMove(t2, move2, speed = 0.3) {
    if (!move2.x && !move2.y)
      return;
    if (Math.abs(move2.x) < 1 && Math.abs(move2.y) < 1) {
      t2.move(move2);
    } else {
      const x = move2.x * speed, y = move2.y * speed;
      move2.x -= x, move2.y -= y;
      t2.move(x, y);
      Platform.requestRender(() => L$3.animateMove(t2, move2, speed));
    }
  }
};
const L$3 = LeafHelper;
const { updateAllMatrix: updateAllMatrix$3, updateMatrix: updateMatrix$3, updateAllWorldOpacity, updateAllChange: updateAllChange$1, updateChange: updateChange$1 } = L$3;
function getTempLocal(t2, world) {
  return t2.parent ? PointHelper.tempToInnerOf(world, t2.parent.scrollWorldTransform) : world;
}
const LeafBoundsHelper = {
  worldBounds(target) {
    return target.__world;
  },
  localBoxBounds(target) {
    return target.__.eraser || target.__.visible === 0 ? null : target.__local || target.__layout;
  },
  localStrokeBounds(target) {
    return target.__.eraser || target.__.visible === 0 ? null : target.__layout.localStrokeBounds;
  },
  localRenderBounds(target) {
    return target.__.eraser || target.__.visible === 0 ? null : target.__layout.localRenderBounds;
  },
  maskLocalBoxBounds(target, index) {
    return checkMask(target, index) && target.__localBoxBounds;
  },
  maskLocalStrokeBounds(target, index) {
    return checkMask(target, index) && target.__layout.localStrokeBounds;
  },
  maskLocalRenderBounds(target, index) {
    return checkMask(target, index) && target.__layout.localRenderBounds;
  },
  excludeRenderBounds(child, options) {
    if (options.bounds && !options.bounds.hit(child.__world, options.matrix))
      return true;
    if (options.hideBounds && options.hideBounds.includes(child.__world, options.matrix))
      return true;
    return false;
  }
};
let findMask;
function checkMask(target, index) {
  if (!index)
    findMask = 0;
  if (target.__.mask)
    findMask = 1;
  return findMask < 0 ? null : (findMask && (findMask = -1), true);
}
const { updateBounds: updateBounds$3 } = LeafHelper;
const BranchHelper = {
  sort(a2, b) {
    return a2.__.zIndex === b.__.zIndex ? a2.__tempNumber - b.__tempNumber : a2.__.zIndex - b.__.zIndex;
  },
  pushAllChildBranch(branch, leafList) {
    branch.__tempNumber = 1;
    if (branch.__.__childBranchNumber) {
      const { children } = branch;
      for (let i = 0, len = children.length; i < len; i++) {
        branch = children[i];
        if (branch.isBranch) {
          branch.__tempNumber = 1;
          leafList.add(branch);
          pushAllChildBranch$1(branch, leafList);
        }
      }
    }
  },
  pushAllParent(leaf2, leafList) {
    const { keys } = leafList;
    if (keys) {
      while (leaf2.parent) {
        if (isUndefined(keys[leaf2.parent.innerId])) {
          leafList.add(leaf2.parent);
          leaf2 = leaf2.parent;
        } else {
          break;
        }
      }
    } else {
      while (leaf2.parent) {
        leafList.add(leaf2.parent);
        leaf2 = leaf2.parent;
      }
    }
  },
  pushAllBranchStack(branch, pushList) {
    let start = pushList.length;
    const { children } = branch;
    for (let i = 0, len = children.length; i < len; i++) {
      if (children[i].isBranch) {
        pushList.push(children[i]);
      }
    }
    for (let i = start, len = pushList.length; i < len; i++) {
      pushAllBranchStack(pushList[i], pushList);
    }
  },
  updateBounds(branch, exclude2) {
    const branchStack = [branch];
    pushAllBranchStack(branch, branchStack);
    updateBoundsByBranchStack(branchStack, exclude2);
  },
  updateBoundsByBranchStack(branchStack, exclude2) {
    let branch, children;
    for (let i = branchStack.length - 1; i > -1; i--) {
      branch = branchStack[i];
      children = branch.children;
      for (let j = 0, len = children.length; j < len; j++) {
        updateBounds$3(children[j]);
      }
      if (exclude2 && exclude2 === branch)
        continue;
      updateBounds$3(branch);
    }
  }
};
const { pushAllChildBranch: pushAllChildBranch$1, pushAllBranchStack, updateBoundsByBranchStack } = BranchHelper;
const WaitHelper = {
  run(wait) {
    if (wait && wait.length) {
      const len = wait.length;
      for (let i = 0; i < len; i++) {
        wait[i]();
      }
      wait.length === len ? wait.length = 0 : wait.splice(0, len);
    }
  }
};
const { getRelativeWorld: getRelativeWorld$1, updateBounds: updateBounds$2 } = LeafHelper;
const { toOuterOf: toOuterOf$2, getPoints, copy: copy$8 } = BoundsHelper;
const localContent = "_localContentBounds";
const worldContent = "_worldContentBounds", worldBox = "_worldBoxBounds", worldStroke = "_worldStrokeBounds";
class LeafLayout {
  get contentBounds() {
    return this._contentBounds || this.boxBounds;
  }
  set contentBounds(bounds2) {
    this._contentBounds = bounds2;
  }
  get strokeBounds() {
    return this._strokeBounds || this.boxBounds;
  }
  get renderBounds() {
    return this._renderBounds || this.boxBounds;
  }
  set renderBounds(bounds2) {
    this._renderBounds = bounds2;
  }
  get localContentBounds() {
    toOuterOf$2(this.contentBounds, this.leaf.__localMatrix, this[localContent] || (this[localContent] = {}));
    return this[localContent];
  }
  get localStrokeBounds() {
    return this._localStrokeBounds || this;
  }
  get localRenderBounds() {
    return this._localRenderBounds || this;
  }
  get worldContentBounds() {
    toOuterOf$2(this.contentBounds, this.leaf.__world, this[worldContent] || (this[worldContent] = {}));
    return this[worldContent];
  }
  get worldBoxBounds() {
    toOuterOf$2(this.boxBounds, this.leaf.__world, this[worldBox] || (this[worldBox] = {}));
    return this[worldBox];
  }
  get worldStrokeBounds() {
    toOuterOf$2(this.strokeBounds, this.leaf.__world, this[worldStroke] || (this[worldStroke] = {}));
    return this[worldStroke];
  }
  get a() {
    return 1;
  }
  get b() {
    return 0;
  }
  get c() {
    return 0;
  }
  get d() {
    return 1;
  }
  get e() {
    return this.leaf.__.x;
  }
  get f() {
    return this.leaf.__.y;
  }
  get x() {
    return this.e + this.boxBounds.x;
  }
  get y() {
    return this.f + this.boxBounds.y;
  }
  get width() {
    return this.boxBounds.width;
  }
  get height() {
    return this.boxBounds.height;
  }
  constructor(leaf2) {
    this.leaf = leaf2;
    if (this.leaf.__local)
      this._localRenderBounds = this._localStrokeBounds = this.leaf.__local;
    if (leaf2.__world) {
      this.boxBounds = {
        x: 0,
        y: 0,
        width: 0,
        height: 0
      };
      this.boxChange();
      this.matrixChange();
    }
  }
  createLocal() {
    const local = this.leaf.__local = {
      a: 1,
      b: 0,
      c: 0,
      d: 1,
      e: 0,
      f: 0,
      x: 0,
      y: 0,
      width: 0,
      height: 0
    };
    if (!this._localStrokeBounds)
      this._localStrokeBounds = local;
    if (!this._localRenderBounds)
      this._localRenderBounds = local;
  }
  update() {
    const { leaf: leaf2 } = this, { leafer: leafer2 } = leaf2;
    if (leaf2.isApp)
      return updateBounds$2(leaf2);
    if (leafer2) {
      if (leafer2.ready)
        leafer2.watcher.changed && leafer2.layouter.layout();
      else
        leafer2.start();
    } else {
      let root = leaf2;
      while (root.parent && !root.parent.leafer) {
        root = root.parent;
      }
      const r = root;
      if (r.__fullLayouting)
        return;
      r.__fullLayouting = true;
      Platform.layout(r);
      delete r.__fullLayouting;
    }
  }
  getTransform(relative = "world") {
    this.update();
    const { leaf: leaf2 } = this;
    switch (relative) {
      case "world":
        return leaf2.__world;
      case "local":
        return leaf2.__localMatrix;
      case "inner":
        return MatrixHelper.defaultMatrix;
      case "page":
        relative = leaf2.zoomLayer;
      default:
        return getRelativeWorld$1(leaf2, relative);
    }
  }
  getBounds(type, relative = "world") {
    this.update();
    switch (relative) {
      case "world":
        return this.getWorldBounds(type);
      case "local":
        return this.getLocalBounds(type);
      case "inner":
        return this.getInnerBounds(type);
      case "page":
        relative = this.leaf.zoomLayer;
      default:
        return new Bounds(this.getInnerBounds(type)).toOuterOf(this.getTransform(relative));
    }
  }
  getInnerBounds(type = "box") {
    switch (type) {
      case "render":
        return this.renderBounds;
      case "content":
        if (this.contentBounds)
          return this.contentBounds;
      case "box":
        return this.boxBounds;
      case "stroke":
        return this.strokeBounds;
    }
  }
  getLocalBounds(type = "box") {
    switch (type) {
      case "render":
        return this.localRenderBounds;
      case "stroke":
        return this.localStrokeBounds;
      case "content":
        if (this.contentBounds)
          return this.localContentBounds;
      case "box":
        return this.leaf.__localBoxBounds;
    }
  }
  getWorldBounds(type = "box") {
    switch (type) {
      case "render":
        return this.leaf.__world;
      case "stroke":
        return this.worldStrokeBounds;
      case "content":
        if (this.contentBounds)
          return this.worldContentBounds;
      case "box":
        return this.worldBoxBounds;
    }
  }
  getLayoutBounds(type, relative = "world", unscale) {
    const { leaf: leaf2 } = this;
    let point2, matrix2, layoutBounds, bounds2 = this.getInnerBounds(type);
    switch (relative) {
      case "world":
        point2 = leaf2.getWorldPoint(bounds2);
        matrix2 = leaf2.__world;
        break;
      case "local":
        const { scaleX, scaleY, rotation, skewX, skewY } = leaf2.__;
        layoutBounds = {
          scaleX,
          scaleY,
          rotation,
          skewX,
          skewY
        };
        point2 = leaf2.getLocalPointByInner(bounds2);
        break;
      case "inner":
        point2 = bounds2;
        matrix2 = MatrixHelper.defaultMatrix;
        break;
      case "page":
        relative = leaf2.zoomLayer;
      default:
        point2 = leaf2.getWorldPoint(bounds2, relative);
        matrix2 = getRelativeWorld$1(leaf2, relative, true);
    }
    if (!layoutBounds)
      layoutBounds = MatrixHelper.getLayout(matrix2);
    copy$8(layoutBounds, bounds2);
    PointHelper.copy(layoutBounds, point2);
    if (unscale) {
      const { scaleX, scaleY } = layoutBounds;
      const uScaleX = Math.abs(scaleX);
      const uScaleY = Math.abs(scaleY);
      if (uScaleX !== 1 || uScaleY !== 1) {
        layoutBounds.scaleX /= uScaleX;
        layoutBounds.scaleY /= uScaleY;
        layoutBounds.width *= uScaleX;
        layoutBounds.height *= uScaleY;
      }
    }
    return layoutBounds;
  }
  getLayoutPoints(type, relative = "world") {
    const { leaf: leaf2 } = this;
    const points = getPoints(this.getInnerBounds(type));
    let relativeLeaf;
    switch (relative) {
      case "world":
        relativeLeaf = null;
        break;
      case "local":
        relativeLeaf = leaf2.parent;
        break;
      case "inner":
        break;
      case "page":
        relative = leaf2.zoomLayer;
      default:
        relativeLeaf = relative;
    }
    if (!isUndefined(relativeLeaf))
      points.forEach((point2) => leaf2.innerToWorld(point2, null, false, relativeLeaf));
    return points;
  }
  shrinkContent() {
    const { x, y, width, height } = this.boxBounds;
    this._contentBounds = {
      x,
      y,
      width,
      height
    };
  }
  spreadStroke() {
    const { x, y, width, height } = this.strokeBounds;
    this._strokeBounds = {
      x,
      y,
      width,
      height
    };
    this._localStrokeBounds = {
      x,
      y,
      width,
      height
    };
    if (!this.renderSpread)
      this.spreadRenderCancel();
  }
  spreadRender() {
    const { x, y, width, height } = this.renderBounds;
    this._renderBounds = {
      x,
      y,
      width,
      height
    };
    this._localRenderBounds = {
      x,
      y,
      width,
      height
    };
  }
  shrinkContentCancel() {
    this._contentBounds = void 0;
  }
  spreadStrokeCancel() {
    const same = this.renderBounds === this.strokeBounds;
    this._strokeBounds = this.boxBounds;
    this._localStrokeBounds = this.leaf.__localBoxBounds;
    if (same)
      this.spreadRenderCancel();
  }
  spreadRenderCancel() {
    this._renderBounds = this._strokeBounds;
    this._localRenderBounds = this._localStrokeBounds;
  }
  boxChange() {
    this.boxChanged = true;
    this.localBoxChanged ? this.boundsChanged || (this.boundsChanged = true) : this.localBoxChange();
    this.hitCanvasChanged = true;
  }
  localBoxChange() {
    this.localBoxChanged = true;
    this.boundsChanged = true;
  }
  strokeChange() {
    this.strokeChanged = true;
    this.strokeSpread || (this.strokeSpread = 1);
    this.boundsChanged = true;
    this.hitCanvasChanged = true;
  }
  renderChange() {
    this.renderChanged = true;
    this.renderSpread || (this.renderSpread = 1);
    this.boundsChanged = true;
  }
  scaleChange() {
    this.scaleChanged = true;
    this._scaleOrRotationChange();
  }
  rotationChange() {
    this.rotationChanged = true;
    this.affectRotation = true;
    this._scaleOrRotationChange();
  }
  _scaleOrRotationChange() {
    this.affectScaleOrRotation = true;
    this.matrixChange();
    if (!this.leaf.__local)
      this.createLocal();
  }
  matrixChange() {
    this.matrixChanged = true;
    this.localBoxChanged ? this.boundsChanged || (this.boundsChanged = true) : this.localBoxChange();
  }
  surfaceChange() {
    this.surfaceChanged = true;
  }
  opacityChange() {
    this.opacityChanged = true;
    this.surfaceChanged || this.surfaceChange();
  }
  childrenSortChange() {
    if (!this.childrenSortChanged) {
      this.childrenSortChanged = this.affectChildrenSort = true;
      this.leaf.forceUpdate("surface");
    }
  }
  destroy() {
  }
}
class Event {
  constructor(type, target) {
    this.bubbles = false;
    this.type = type;
    if (target)
      this.target = target;
  }
  stopDefault() {
    this.isStopDefault = true;
    if (this.origin)
      Platform.event.stopDefault(this.origin);
  }
  stopNow() {
    this.isStopNow = true;
    this.isStop = true;
    if (this.origin)
      Platform.event.stopNow(this.origin);
  }
  stop() {
    this.isStop = true;
    if (this.origin)
      Platform.event.stop(this.origin);
  }
}
class ChildEvent extends Event {
  constructor(type, child, parent) {
    super(type, child);
    this.parent = parent;
    this.child = child;
  }
}
ChildEvent.ADD = "child.add";
ChildEvent.REMOVE = "child.remove";
ChildEvent.CREATED = "created";
ChildEvent.MOUNTED = "mounted";
ChildEvent.UNMOUNTED = "unmounted";
ChildEvent.DESTROY = "destroy";
const SCROLL = "property.scroll";
class PropertyEvent extends Event {
  constructor(type, target, attrName, oldValue, newValue) {
    super(type, target);
    this.attrName = attrName;
    this.oldValue = oldValue;
    this.newValue = newValue;
  }
}
PropertyEvent.CHANGE = "property.change";
PropertyEvent.LEAFER_CHANGE = "property.leafer_change";
PropertyEvent.SCROLL = SCROLL;
const extraPropertyEventMap = {
  scrollX: SCROLL,
  scrollY: SCROLL
};
class ImageEvent extends Event {
  constructor(type, data) {
    super(type);
    Object.assign(this, data);
  }
}
ImageEvent.LOAD = "image.load";
ImageEvent.LOADED = "image.loaded";
ImageEvent.ERROR = "image.error";
class BoundsEvent extends Event {
  static checkHas(leaf2, type, mode) {
    if (mode === "on") {
      type === WORLD ? leaf2.__hasWorldEvent = true : leaf2.__hasLocalEvent = true;
    } else {
      leaf2.__hasLocalEvent = leaf2.hasEvent(RESIZE) || leaf2.hasEvent(INNER) || leaf2.hasEvent(LOCAL);
      leaf2.__hasWorldEvent = leaf2.hasEvent(WORLD);
    }
  }
  static emitLocal(leaf2) {
    if (leaf2.leaferIsReady) {
      const { resized } = leaf2.__layout;
      if (resized !== "local") {
        leaf2.emit(RESIZE, leaf2);
        if (resized === "inner")
          leaf2.emit(INNER, leaf2);
      }
      leaf2.emit(LOCAL, leaf2);
    }
  }
  static emitWorld(leaf2) {
    if (leaf2.leaferIsReady)
      leaf2.emit(WORLD, this);
  }
}
BoundsEvent.RESIZE = "bounds.resize";
BoundsEvent.INNER = "bounds.inner";
BoundsEvent.LOCAL = "bounds.local";
BoundsEvent.WORLD = "bounds.world";
const { RESIZE, INNER, LOCAL, WORLD } = BoundsEvent;
const boundsEventMap = {};
[RESIZE, INNER, LOCAL, WORLD].forEach((key) => boundsEventMap[key] = 1);
class ResizeEvent extends Event {
  get bigger() {
    if (!this.old)
      return true;
    const { width, height } = this.old;
    return this.width >= width && this.height >= height;
  }
  get smaller() {
    return !this.bigger;
  }
  get samePixelRatio() {
    if (!this.old)
      return true;
    return this.pixelRatio === this.old.pixelRatio;
  }
  constructor(size, oldSize) {
    if (isObject(size)) {
      super(ResizeEvent.RESIZE);
      Object.assign(this, size);
    } else {
      super(size);
    }
    this.old = oldSize;
  }
  static isResizing(leaf2) {
    return this.resizingKeys && !isUndefined(this.resizingKeys[leaf2.innerId]);
  }
}
ResizeEvent.RESIZE = "resize";
class WatchEvent extends Event {
  constructor(type, data) {
    super(type);
    this.data = data;
  }
}
WatchEvent.REQUEST = "watch.request";
WatchEvent.DATA = "watch.data";
class LayoutEvent extends Event {
  constructor(type, data, times) {
    super(type);
    if (data) {
      this.data = data;
      this.times = times;
    }
  }
}
LayoutEvent.REQUEST = "layout.request";
LayoutEvent.START = "layout.start";
LayoutEvent.BEFORE = "layout.before";
LayoutEvent.LAYOUT = "layout";
LayoutEvent.AFTER = "layout.after";
LayoutEvent.AGAIN = "layout.again";
LayoutEvent.END = "layout.end";
class RenderEvent extends Event {
  constructor(type, times, bounds2, options) {
    super(type);
    if (times)
      this.times = times;
    if (bounds2) {
      this.renderBounds = bounds2;
      this.renderOptions = options;
    }
  }
}
RenderEvent.REQUEST = "render.request";
RenderEvent.CHILD_START = "render.child_start";
RenderEvent.CHILD_END = "render.child_end";
RenderEvent.START = "render.start";
RenderEvent.BEFORE = "render.before";
RenderEvent.RENDER = "render";
RenderEvent.AFTER = "render.after";
RenderEvent.AGAIN = "render.again";
RenderEvent.END = "render.end";
RenderEvent.NEXT = "render.next";
class LeaferEvent extends Event {
}
LeaferEvent.START = "leafer.start";
LeaferEvent.BEFORE_READY = "leafer.before_ready";
LeaferEvent.READY = "leafer.ready";
LeaferEvent.AFTER_READY = "leafer.after_ready";
LeaferEvent.VIEW_READY = "leafer.view_ready";
LeaferEvent.VIEW_COMPLETED = "leafer.view_completed";
LeaferEvent.STOP = "leafer.stop";
LeaferEvent.RESTART = "leafer.restart";
LeaferEvent.END = "leafer.end";
LeaferEvent.TRANSFORM = "leafer.transform";
LeaferEvent.MOVE = "leafer.move";
LeaferEvent.SCALE = "leafer.scale";
LeaferEvent.ROTATE = "leafer.rotate";
LeaferEvent.SKEW = "leafer.skew";
const { MOVE, SCALE, ROTATE, SKEW } = LeaferEvent;
const leaferTransformAttrMap = {
  x: MOVE,
  y: MOVE,
  scaleX: SCALE,
  scaleY: SCALE,
  rotation: ROTATE,
  skewX: SKEW,
  skewY: SKEW
};
const empty = {};
class Eventer {
  set event(map) {
    this.on(map);
  }
  on(type, listener, options) {
    if (!listener) {
      let event;
      if (isArray(type))
        type.forEach((item2) => this.on(item2[0], item2[1], item2[2]));
      else
        for (let key in type)
          isArray(event = type[key]) ? this.on(key, event[0], event[1]) : this.on(key, event);
      return;
    }
    let capture, once2;
    if (options) {
      if (options === "once") {
        once2 = true;
      } else if (typeof options === "boolean") {
        capture = options;
      } else {
        capture = options.capture;
        once2 = options.once;
      }
    }
    let events;
    const map = __getListenerMap(this, capture, true);
    const typeList = isString(type) ? type.split(" ") : type;
    const item = once2 ? {
      listener,
      once: once2
    } : {
      listener
    };
    typeList.forEach((type2) => {
      if (type2) {
        events = map[type2];
        if (events) {
          if (events.findIndex((item2) => item2.listener === listener) === -1)
            events.push(item);
        } else {
          map[type2] = [item];
        }
        if (boundsEventMap[type2])
          BoundsEvent.checkHas(this, type2, "on");
      }
    });
  }
  off(type, listener, options) {
    if (type) {
      const typeList = isString(type) ? type.split(" ") : type;
      if (listener) {
        let capture;
        if (options)
          capture = typeof options === "boolean" ? options : options === "once" ? false : options.capture;
        let events, index;
        const map = __getListenerMap(this, capture);
        typeList.forEach((type2) => {
          if (type2) {
            events = map[type2];
            if (events) {
              index = events.findIndex((item) => item.listener === listener);
              if (index > -1)
                events.splice(index, 1);
              if (!events.length)
                delete map[type2];
              if (boundsEventMap[type2])
                BoundsEvent.checkHas(this, type2, "off");
            }
          }
        });
      } else {
        const { __bubbleMap: b, __captureMap: c2 } = this;
        typeList.forEach((type2) => {
          if (b)
            delete b[type2];
          if (c2)
            delete c2[type2];
        });
      }
    } else {
      this.__bubbleMap = this.__captureMap = void 0;
    }
  }
  on_(type, listener, bind, options) {
    if (!listener)
      isArray(type) && type.forEach((item) => this.on(item[0], item[2] ? item[1] = item[1].bind(item[2]) : item[1], item[3]));
    else
      this.on(type, bind ? listener = listener.bind(bind) : listener, options);
    return {
      type,
      current: this,
      listener,
      options
    };
  }
  off_(id) {
    if (!id)
      return;
    const list2 = isArray(id) ? id : [id];
    list2.forEach((item) => {
      if (item) {
        if (!item.listener)
          isArray(item.type) && item.type.forEach((v2) => item.current.off(v2[0], v2[1], v2[3]));
        else
          item.current.off(item.type, item.listener, item.options);
      }
    });
    list2.length = 0;
  }
  once(type, listener, captureOrBind, capture) {
    if (!listener)
      return isArray(type) && type.forEach((item) => this.once(item[0], item[1], item[2], item[3]));
    if (isObject(captureOrBind))
      listener = listener.bind(captureOrBind);
    else
      capture = captureOrBind;
    this.on(type, listener, {
      once: true,
      capture
    });
  }
  emit(type, event, capture) {
    if (!event && EventCreator.has(type))
      event = EventCreator.get(type, {
        type,
        target: this,
        current: this
      });
    const map = __getListenerMap(this, capture);
    const list2 = map[type];
    if (list2) {
      let item;
      for (let i = 0, len = list2.length; i < len; i++) {
        if (item = list2[i]) {
          item.listener(event);
          if (item.once) {
            this.off(type, item.listener, capture);
            i--, len--;
          }
          if (event && event.isStopNow)
            break;
        }
      }
    }
    this.syncEventer && this.syncEventer.emitEvent(event, capture);
  }
  emitEvent(event, capture) {
    event.current = this;
    this.emit(event.type, event, capture);
  }
  hasEvent(type, capture) {
    if (this.syncEventer && this.syncEventer.hasEvent(type, capture))
      return true;
    const { __bubbleMap: b, __captureMap: c2 } = this;
    const hasB = b && b[type], hasC = c2 && c2[type];
    return !!(isUndefined(capture) ? hasB || hasC : capture ? hasC : hasB);
  }
  destroy() {
    this.__captureMap = this.__bubbleMap = this.syncEventer = null;
  }
}
function __getListenerMap(eventer, capture, create2) {
  if (capture) {
    const { __captureMap: c2 } = eventer;
    if (c2) {
      return c2;
    } else {
      return create2 ? eventer.__captureMap = {} : empty;
    }
  } else {
    const { __bubbleMap: b } = eventer;
    if (b) {
      return b;
    } else {
      return create2 ? eventer.__bubbleMap = {} : empty;
    }
  }
}
const { on, on_, off, off_, once, emit: emit$2, emitEvent: emitEvent$1, hasEvent, destroy } = Eventer.prototype;
const LeafEventer = {
  on,
  on_,
  off,
  off_,
  once,
  emit: emit$2,
  emitEvent: emitEvent$1,
  hasEvent,
  destroyEventer: destroy
};
const debug$9 = Debug.get("setAttr");
const LeafDataProxy = {
  __setAttr(name, newValue, checkFiniteNumber) {
    if (this.leaferIsCreated) {
      const oldValue = this.__.__getInput(name);
      if (checkFiniteNumber && !isFinite(newValue) && !isUndefined(newValue)) {
        debug$9.warn(this.innerName, name, newValue);
        newValue = void 0;
      }
      if (isObject(newValue) || oldValue !== newValue) {
        this.__realSetAttr(name, newValue);
        if (this.isLeafer) {
          this.emitEvent(new PropertyEvent(PropertyEvent.LEAFER_CHANGE, this, name, oldValue, newValue));
          const transformEventName = leaferTransformAttrMap[name];
          if (transformEventName) {
            this.emitEvent(new LeaferEvent(transformEventName, this));
            this.emitEvent(new LeaferEvent(LeaferEvent.TRANSFORM, this));
          }
        }
        this.emitPropertyEvent(PropertyEvent.CHANGE, name, oldValue, newValue);
        const extraPropertyEvent = extraPropertyEventMap[name];
        if (extraPropertyEvent)
          this.emitPropertyEvent(extraPropertyEvent, name, oldValue, newValue);
        return true;
      } else {
        return false;
      }
    } else {
      this.__realSetAttr(name, newValue);
      return true;
    }
  },
  emitPropertyEvent(type, name, oldValue, newValue) {
    const event = new PropertyEvent(type, this, name, oldValue, newValue);
    this.isLeafer || this.hasEvent(type) && this.emitEvent(event);
    this.leafer.emitEvent(event);
  },
  __realSetAttr(name, newValue) {
    const data = this.__;
    data[name] = newValue;
    if (this.__proxyData)
      this.setProxyAttr(name, newValue);
    if (data.normalStyle)
      this.lockNormalStyle || isUndefined(data.normalStyle[name]) || (data.normalStyle[name] = newValue);
  },
  __getAttr(name) {
    if (this.__proxyData)
      return this.getProxyAttr(name);
    return this.__.__get(name);
  }
};
const { setLayout, multiplyParent: multiplyParent$2, translateInner, defaultWorld } = MatrixHelper;
const { toPoint: toPoint$4, tempPoint } = AroundHelper;
const LeafMatrix = {
  __updateWorldMatrix() {
    const { parent, __layout, __world, __scrollWorld, __ } = this;
    multiplyParent$2(this.__local || __layout, parent ? parent.__scrollWorld || parent.__world : defaultWorld, __world, !!__layout.affectScaleOrRotation, __);
    if (__scrollWorld)
      translateInner(Object.assign(__scrollWorld, __world), __.scrollX, __.scrollY);
  },
  __updateLocalMatrix() {
    if (this.__local) {
      const layout2 = this.__layout, local = this.__local, data = this.__;
      if (layout2.affectScaleOrRotation) {
        if (layout2.scaleChanged && (layout2.resized || (layout2.resized = "scale")) || layout2.rotationChanged) {
          setLayout(local, data, null, null, layout2.affectRotation);
          layout2.scaleChanged = layout2.rotationChanged = void 0;
        }
      }
      local.e = data.x + data.offsetX;
      local.f = data.y + data.offsetY;
      if (data.around || data.origin) {
        toPoint$4(data.around || data.origin, layout2.boxBounds, tempPoint);
        translateInner(local, -tempPoint.x, -tempPoint.y, !data.around);
      }
    }
    this.__layout.matrixChanged = void 0;
  }
};
const { updateMatrix: updateMatrix$2, updateAllMatrix: updateAllMatrix$2 } = LeafHelper;
const { updateBounds: updateBounds$1 } = BranchHelper;
const { toOuterOf: toOuterOf$1, copyAndSpread: copyAndSpread$1, copy: copy$7 } = BoundsHelper;
const { toBounds: toBounds$2 } = PathBounds;
const LeafBounds = {
  __updateWorldBounds() {
    const layout2 = this.__layout;
    toOuterOf$1(layout2.renderBounds, this.__world, this.__world);
    if (layout2.resized) {
      if (layout2.resized === "inner")
        this.__onUpdateSize();
      if (this.__hasLocalEvent)
        BoundsEvent.emitLocal(this);
      layout2.resized = void 0;
    }
    if (this.__hasWorldEvent)
      BoundsEvent.emitWorld(this);
  },
  __updateLocalBounds() {
    const layout2 = this.__layout;
    if (layout2.boxChanged) {
      if (!this.__.__pathInputed)
        this.__updatePath();
      this.__updateRenderPath();
      this.__updateBoxBounds();
      layout2.resized = "inner";
    }
    if (layout2.localBoxChanged) {
      if (this.__local)
        this.__updateLocalBoxBounds();
      layout2.localBoxChanged = void 0;
      if (layout2.strokeSpread)
        layout2.strokeChanged = true;
      if (layout2.renderSpread)
        layout2.renderChanged = true;
      if (this.parent)
        this.parent.__layout.boxChange();
    }
    layout2.boxChanged = void 0;
    if (layout2.strokeChanged) {
      layout2.strokeSpread = this.__updateStrokeSpread();
      if (layout2.strokeSpread) {
        if (layout2.strokeBounds === layout2.boxBounds)
          layout2.spreadStroke();
        this.__updateStrokeBounds();
        this.__updateLocalStrokeBounds();
      } else {
        layout2.spreadStrokeCancel();
      }
      layout2.strokeChanged = void 0;
      if (layout2.renderSpread || layout2.strokeSpread !== layout2.strokeBoxSpread)
        layout2.renderChanged = true;
      if (this.parent)
        this.parent.__layout.strokeChange();
      layout2.resized = "inner";
    }
    if (layout2.renderChanged) {
      layout2.renderSpread = this.__updateRenderSpread();
      if (layout2.renderSpread) {
        if (layout2.renderBounds === layout2.boxBounds || layout2.renderBounds === layout2.strokeBounds)
          layout2.spreadRender();
        this.__updateRenderBounds();
        this.__updateLocalRenderBounds();
      } else {
        layout2.spreadRenderCancel();
      }
      layout2.renderChanged = void 0;
      if (this.parent)
        this.parent.__layout.renderChange();
    }
    layout2.resized || (layout2.resized = "local");
    layout2.boundsChanged = void 0;
  },
  __updateLocalBoxBounds() {
    if (this.__hasMotionPath)
      this.__updateMotionPath();
    if (this.__hasAutoLayout)
      this.__updateAutoLayout();
    toOuterOf$1(this.__layout.boxBounds, this.__local, this.__local);
  },
  __updateLocalStrokeBounds() {
    toOuterOf$1(this.__layout.strokeBounds, this.__localMatrix, this.__layout.localStrokeBounds);
  },
  __updateLocalRenderBounds() {
    toOuterOf$1(this.__layout.renderBounds, this.__localMatrix, this.__layout.localRenderBounds);
  },
  __updateBoxBounds(_secondLayout, _bounds) {
    const b = this.__layout.boxBounds;
    const data = this.__;
    if (data.__pathInputed) {
      toBounds$2(data.path, b);
    } else {
      b.x = 0;
      b.y = 0;
      b.width = data.width;
      b.height = data.height;
    }
  },
  __updateAutoLayout() {
    this.__layout.matrixChanged = true;
    if (this.isBranch) {
      this.__extraUpdate();
      if (this.__.flow) {
        if (this.__layout.boxChanged)
          this.__updateFlowLayout();
        updateAllMatrix$2(this);
        updateBounds$1(this, this);
        if (this.__.__autoSide)
          this.__updateBoxBounds(true);
      } else {
        updateAllMatrix$2(this);
        updateBounds$1(this, this);
      }
    } else {
      updateMatrix$2(this);
    }
  },
  __updateNaturalSize() {
    const { __: data, __layout: layout2 } = this;
    data.__naturalWidth = layout2.boxBounds.width;
    data.__naturalHeight = layout2.boxBounds.height;
  },
  __updateStrokeBounds(_bounds) {
    const layout2 = this.__layout;
    copyAndSpread$1(layout2.strokeBounds, layout2.boxBounds, layout2.strokeBoxSpread);
  },
  __updateRenderBounds(_bounds) {
    const layout2 = this.__layout;
    layout2.renderSpread > 0 ? copyAndSpread$1(layout2.renderBounds, layout2.boxBounds, layout2.renderSpread) : copy$7(layout2.renderBounds, layout2.strokeBounds);
  }
};
const LeafRender = {
  __render(canvas2, options) {
    if (options.shape)
      return this.__renderShape(canvas2, options);
    if (this.__worldOpacity) {
      const data = this.__;
      canvas2.setWorld(this.__nowWorld = this.__getNowWorld(options));
      canvas2.opacity = options.dimOpacity && !data.dimskip ? data.opacity * options.dimOpacity : data.opacity;
      if (this.__.__single) {
        if (data.eraser === "path")
          return this.__renderEraser(canvas2, options);
        const tempCanvas = canvas2.getSameCanvas(true, true);
        this.__draw(tempCanvas, options, canvas2);
        LeafHelper.copyCanvasByWorld(this, canvas2, tempCanvas, this.__nowWorld, data.__blendMode, true);
        tempCanvas.recycle(this.__nowWorld);
      } else {
        this.__draw(canvas2, options);
      }
      if (Debug.showBounds)
        Debug.drawBounds(this, canvas2, options);
    }
  },
  __renderShape(canvas2, options) {
    if (this.__worldOpacity) {
      canvas2.setWorld(this.__nowWorld = this.__getNowWorld(options));
      this.__drawShape(canvas2, options);
    }
  },
  __clip(canvas2, options) {
    if (this.__worldOpacity) {
      canvas2.setWorld(this.__nowWorld = this.__getNowWorld(options));
      this.__drawRenderPath(canvas2);
      canvas2.clipUI(this);
    }
  },
  __updateWorldOpacity() {
    this.__worldOpacity = this.__.visible ? this.parent ? this.parent.__worldOpacity * this.__.opacity : this.__.opacity : 0;
    if (this.__layout.opacityChanged)
      this.__layout.opacityChanged = false;
  }
};
const { excludeRenderBounds: excludeRenderBounds$1 } = LeafBoundsHelper;
const BranchRender = {
  __updateChange() {
    const { __layout: layout2 } = this;
    if (layout2.childrenSortChanged) {
      this.__updateSortChildren();
      layout2.childrenSortChanged = false;
    }
    this.__.__checkSingle();
  },
  __render(canvas2, options) {
    this.__nowWorld = this.__getNowWorld(options);
    if (this.__worldOpacity) {
      const data = this.__;
      if (data.dim)
        options.dimOpacity = data.dim === true ? 0.2 : data.dim;
      else if (data.dimskip)
        options.dimOpacity && (options.dimOpacity = 0);
      if (data.__single && !this.isBranchLeaf) {
        if (data.eraser === "path")
          return this.__renderEraser(canvas2, options);
        const tempCanvas = canvas2.getSameCanvas(false, true);
        this.__renderBranch(tempCanvas, options);
        const nowWorld = this.__nowWorld;
        canvas2.opacity = options.dimOpacity ? data.opacity * options.dimOpacity : data.opacity;
        canvas2.copyWorldByReset(tempCanvas, nowWorld, nowWorld, data.__blendMode, true);
        tempCanvas.recycle(nowWorld);
      } else {
        this.__renderBranch(canvas2, options);
      }
    }
  },
  __renderBranch(canvas2, options) {
    if (this.__hasMask) {
      this.__renderMask(canvas2, options);
    } else {
      const { children } = this;
      for (let i = 0, len = children.length; i < len; i++) {
        excludeRenderBounds$1(children[i], options) || children[i].__render(canvas2, options);
      }
    }
  },
  __clip(canvas2, options) {
    if (this.__worldOpacity) {
      const { children } = this;
      for (let i = 0, len = children.length; i < len; i++) {
        excludeRenderBounds$1(children[i], options) || children[i].__clip(canvas2, options);
      }
    }
  }
};
const tempScaleData$1 = {};
const { LEAF, create } = IncrementId;
const { toInnerPoint, toOuterPoint, multiplyParent: multiplyParent$1 } = MatrixHelper;
const { toOuterOf } = BoundsHelper;
const { copy: copy$6, move: move$2 } = PointHelper;
const { moveLocal, zoomOfLocal, rotateOfLocal, skewOfLocal, moveWorld, zoomOfWorld, rotateOfWorld, skewOfWorld, transform, transformWorld, setTransform, getFlipTransform, getLocalOrigin, getRelativeWorld, drop } = LeafHelper;
let Leaf = class Leaf2 {
  get tag() {
    return this.__tag;
  }
  set tag(_value) {
  }
  get __tag() {
    return "Leaf";
  }
  get innerName() {
    return this.__.name || this.tag + this.innerId;
  }
  get __DataProcessor() {
    return LeafData;
  }
  get __LayoutProcessor() {
    return LeafLayout;
  }
  get leaferIsCreated() {
    return this.leafer && this.leafer.created;
  }
  get leaferIsReady() {
    return this.leafer && this.leafer.ready;
  }
  get isLeafer() {
    return false;
  }
  get isBranch() {
    return false;
  }
  get isBranchLeaf() {
    return false;
  }
  get __localMatrix() {
    return this.__local || this.__layout;
  }
  get __localBoxBounds() {
    return this.__local || this.__layout;
  }
  get worldTransform() {
    return this.__layout.getTransform("world");
  }
  get localTransform() {
    return this.__layout.getTransform("local");
  }
  get scrollWorldTransform() {
    this.updateLayout();
    return this.__scrollWorld || this.__world;
  }
  get boxBounds() {
    return this.getBounds("box", "inner");
  }
  get renderBounds() {
    return this.getBounds("render", "inner");
  }
  get worldBoxBounds() {
    return this.getBounds("box");
  }
  get worldStrokeBounds() {
    return this.getBounds("stroke");
  }
  get worldRenderBounds() {
    return this.getBounds("render");
  }
  get worldOpacity() {
    this.updateLayout();
    return this.__worldOpacity;
  }
  get __worldFlipped() {
    return this.__world.scaleX < 0 || this.__world.scaleY < 0;
  }
  get __onlyHitMask() {
    return this.__hasMask && !this.__.hitChildren;
  }
  get __ignoreHitWorld() {
    return (this.__hasMask || this.__hasEraser) && this.__.hitChildren;
  }
  get __inLazyBounds() {
    return this.leaferIsCreated && this.leafer.lazyBounds.hit(this.__world);
  }
  get pathInputed() {
    return this.__.__pathInputed;
  }
  set event(map) {
    this.on(map);
  }
  constructor(data) {
    this.innerId = create(LEAF);
    this.reset(data);
    if (this.__bubbleMap)
      this.__emitLifeEvent(ChildEvent.CREATED);
  }
  reset(data) {
    if (this.leafer)
      this.leafer.forceRender(this.__world);
    if (data !== 0) {
      this.__world = {
        a: 1,
        b: 0,
        c: 0,
        d: 1,
        e: 0,
        f: 0,
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        scaleX: 1,
        scaleY: 1
      };
      if (data !== null)
        this.__local = {
          a: 1,
          b: 0,
          c: 0,
          d: 1,
          e: 0,
          f: 0,
          x: 0,
          y: 0,
          width: 0,
          height: 0
        };
    }
    this.__worldOpacity = 1;
    this.__ = new this.__DataProcessor(this);
    this.__layout = new this.__LayoutProcessor(this);
    if (this.__level)
      this.resetCustom();
    if (data) {
      if (data.__)
        data = data.toJSON();
      data.children ? this.set(data) : Object.assign(this, data);
    }
  }
  resetCustom() {
    this.__hasMask = this.__hasEraser = null;
    this.forceUpdate();
  }
  waitParent(item, bind) {
    if (bind)
      item = item.bind(bind);
    this.parent ? item() : this.on(ChildEvent.ADD, item, "once");
  }
  waitLeafer(item, bind) {
    if (bind)
      item = item.bind(bind);
    this.leafer ? item() : this.on(ChildEvent.MOUNTED, item, "once");
  }
  nextRender(item, bind, off2) {
    this.leafer ? this.leafer.nextRender(item, bind, off2) : this.waitLeafer(() => this.leafer.nextRender(item, bind, off2));
  }
  removeNextRender(item) {
    this.nextRender(item, null, "off");
  }
  __bindLeafer(leafer2) {
    if (this.isLeafer && leafer2 !== null)
      leafer2 = this;
    if (this.leafer && !leafer2)
      this.leafer.leafs--;
    this.leafer = leafer2;
    if (leafer2) {
      leafer2.leafs++;
      this.__level = this.parent ? this.parent.__level + 1 : 1;
      if (this.animation)
        this.__runAnimation("in");
      if (this.__bubbleMap)
        this.__emitLifeEvent(ChildEvent.MOUNTED);
    } else {
      this.__emitLifeEvent(ChildEvent.UNMOUNTED);
    }
    if (this.isBranch) {
      const { children } = this;
      for (let i = 0, len = children.length; i < len; i++) {
        children[i].__bindLeafer(leafer2);
      }
    }
  }
  set(_data, _isTemp) {
  }
  get(_name) {
    return void 0;
  }
  setAttr(name, value) {
    this[name] = value;
  }
  getAttr(name) {
    return this[name];
  }
  getComputedAttr(name) {
    return this.__[name];
  }
  toJSON(options) {
    if (options)
      this.__layout.update();
    return this.__.__getInputData(null, options);
  }
  toString(options) {
    return JSON.stringify(this.toJSON(options));
  }
  toSVG() {
    return void 0;
  }
  __SVG(_data) {
  }
  toHTML() {
    return void 0;
  }
  __setAttr(_attrName, _newValue) {
    return true;
  }
  __getAttr(_attrName) {
    return void 0;
  }
  setProxyAttr(_attrName, _newValue) {
  }
  getProxyAttr(_attrName) {
    return void 0;
  }
  find(_condition, _options) {
    return void 0;
  }
  findTag(_tag) {
    return void 0;
  }
  findOne(_condition, _options) {
    return void 0;
  }
  findId(_id) {
    return void 0;
  }
  focus(_value) {
  }
  updateState() {
  }
  updateLayout() {
    this.__layout.update();
  }
  forceUpdate(attrName) {
    if (isUndefined(attrName))
      attrName = "width";
    else if (attrName === "surface")
      attrName = "blendMode";
    const value = this.__.__getInput(attrName);
    this.__[attrName] = isUndefined(value) ? null : void 0;
    this[attrName] = value;
  }
  forceRender(_bounds, _sync) {
    this.forceUpdate("surface");
  }
  __extraUpdate() {
    if (this.leaferIsReady)
      this.leafer.layouter.addExtra(this);
  }
  __updateWorldMatrix() {
  }
  __updateLocalMatrix() {
  }
  __updateWorldBounds() {
  }
  __updateLocalBounds() {
  }
  __updateLocalBoxBounds() {
  }
  __updateLocalStrokeBounds() {
  }
  __updateLocalRenderBounds() {
  }
  __updateBoxBounds(_secondLayout, _bounds) {
  }
  __updateContentBounds() {
  }
  __updateStrokeBounds(_bounds) {
  }
  __updateRenderBounds(_bounds) {
  }
  __updateAutoLayout() {
  }
  __updateFlowLayout() {
  }
  __updateNaturalSize() {
  }
  __updateStrokeSpread() {
    return 0;
  }
  __updateRenderSpread() {
    return 0;
  }
  __onUpdateSize() {
  }
  __updateEraser(value) {
    this.__hasEraser = value ? true : this.children.some((item) => item.__.eraser);
  }
  __renderEraser(canvas2, options) {
    canvas2.save();
    this.__clip(canvas2, options);
    const { renderBounds: r } = this.__layout;
    canvas2.clearRect(r.x, r.y, r.width, r.height);
    canvas2.restore();
  }
  __updateMask(_value) {
    this.__hasMask = this.children.some((item) => item.__.mask && item.__.visible && item.__.opacity);
  }
  __renderMask(_canvas, _options) {
  }
  __getNowWorld(options) {
    if (options.matrix) {
      if (!this.__cameraWorld)
        this.__cameraWorld = {};
      const cameraWorld = this.__cameraWorld, world = this.__world;
      multiplyParent$1(world, options.matrix, cameraWorld, void 0, world);
      toOuterOf(this.__layout.renderBounds, cameraWorld, cameraWorld);
      cameraWorld.half !== world.half && (cameraWorld.half = world.half);
      return cameraWorld;
    } else {
      return this.__world;
    }
  }
  getClampRenderScale() {
    let { scaleX } = this.__nowWorld || this.__world;
    if (scaleX < 0)
      scaleX = -scaleX;
    return scaleX > 1 ? scaleX : 1;
  }
  getRenderScaleData(abs2, scaleFixed) {
    let { scaleX, scaleY } = ImageManager.patternLocked ? this.__world : this.__nowWorld;
    if (abs2)
      scaleX < 0 && (scaleX = -scaleX), scaleY < 0 && (scaleY = -scaleY);
    if (scaleFixed === true || scaleFixed === "zoom-in" && scaleX > 1 && scaleY > 1)
      scaleX = scaleY = 1;
    tempScaleData$1.scaleX = scaleX;
    tempScaleData$1.scaleY = scaleY;
    return tempScaleData$1;
  }
  getTransform(relative) {
    return this.__layout.getTransform(relative || "local");
  }
  getBounds(type, relative) {
    return this.__layout.getBounds(type, relative);
  }
  getLayoutBounds(type, relative, unscale) {
    return this.__layout.getLayoutBounds(type, relative, unscale);
  }
  getLayoutPoints(type, relative) {
    return this.__layout.getLayoutPoints(type, relative);
  }
  getWorldBounds(inner2, relative, change) {
    const matrix2 = relative ? getRelativeWorld(this, relative) : this.worldTransform;
    const to = change ? inner2 : {};
    toOuterOf(inner2, matrix2, to);
    return to;
  }
  worldToLocal(world, to, distance, relative) {
    if (this.parent) {
      this.parent.worldToInner(world, to, distance, relative);
    } else {
      if (to)
        copy$6(to, world);
    }
  }
  localToWorld(local, to, distance, relative) {
    if (this.parent) {
      this.parent.innerToWorld(local, to, distance, relative);
    } else {
      if (to)
        copy$6(to, local);
    }
  }
  worldToInner(world, to, distance, relative) {
    if (relative) {
      relative.innerToWorld(world, to, distance);
      world = to ? to : world;
    }
    toInnerPoint(this.scrollWorldTransform, world, to, distance);
  }
  innerToWorld(inner2, to, distance, relative) {
    toOuterPoint(this.scrollWorldTransform, inner2, to, distance);
    if (relative)
      relative.worldToInner(to ? to : inner2, null, distance);
  }
  getBoxPoint(world, relative, distance, change) {
    return this.getBoxPointByInner(this.getInnerPoint(world, relative, distance, change), null, null, true);
  }
  getBoxPointByInner(inner2, _relative, _distance, change) {
    const point2 = change ? inner2 : Object.assign({}, inner2), { x, y } = this.boxBounds;
    move$2(point2, -x, -y);
    return point2;
  }
  getInnerPoint(world, relative, distance, change) {
    const point2 = change ? world : {};
    this.worldToInner(world, point2, distance, relative);
    return point2;
  }
  getInnerPointByBox(box2, _relative, _distance, change) {
    const point2 = change ? box2 : Object.assign({}, box2), { x, y } = this.boxBounds;
    move$2(point2, x, y);
    return point2;
  }
  getInnerPointByLocal(local, _relative, distance, change) {
    return this.getInnerPoint(local, this.parent, distance, change);
  }
  getLocalPoint(world, relative, distance, change) {
    const point2 = change ? world : {};
    this.worldToLocal(world, point2, distance, relative);
    return point2;
  }
  getLocalPointByInner(inner2, _relative, distance, change) {
    return this.getWorldPoint(inner2, this.parent, distance, change);
  }
  getPagePoint(world, relative, distance, change) {
    const layer = this.leafer ? this.leafer.zoomLayer : this;
    return layer.getInnerPoint(world, relative, distance, change);
  }
  getWorldPoint(inner2, relative, distance, change) {
    const point2 = change ? inner2 : {};
    this.innerToWorld(inner2, point2, distance, relative);
    return point2;
  }
  getWorldPointByBox(box2, relative, distance, change) {
    return this.getWorldPoint(this.getInnerPointByBox(box2, null, null, change), relative, distance, true);
  }
  getWorldPointByLocal(local, relative, distance, change) {
    const point2 = change ? local : {};
    this.localToWorld(local, point2, distance, relative);
    return point2;
  }
  getWorldPointByPage(page, relative, distance, change) {
    const layer = this.leafer ? this.leafer.zoomLayer : this;
    return layer.getWorldPoint(page, relative, distance, change);
  }
  setTransform(matrix2, resize, transition) {
    setTransform(this, matrix2, resize, transition);
  }
  transform(matrix2, resize, transition) {
    transform(this, matrix2, resize, transition);
  }
  move(x, y, transition) {
    moveLocal(this, x, y, transition);
  }
  moveInner(x, y, transition) {
    moveWorld(this, x, y, true, transition);
  }
  scaleOf(origin2, scaleX, scaleY, resize, transition) {
    zoomOfLocal(this, getLocalOrigin(this, origin2), scaleX, scaleY, resize, transition);
  }
  rotateOf(origin2, rotation, transition) {
    rotateOfLocal(this, getLocalOrigin(this, origin2), rotation, transition);
  }
  skewOf(origin2, skewX, skewY, resize, transition) {
    skewOfLocal(this, getLocalOrigin(this, origin2), skewX, skewY, resize, transition);
  }
  transformWorld(worldTransform, resize, transition) {
    transformWorld(this, worldTransform, resize, transition);
  }
  moveWorld(x, y, transition) {
    moveWorld(this, x, y, false, transition);
  }
  scaleOfWorld(worldOrigin, scaleX, scaleY, resize, transition) {
    zoomOfWorld(this, worldOrigin, scaleX, scaleY, resize, transition);
  }
  rotateOfWorld(worldOrigin, rotation) {
    rotateOfWorld(this, worldOrigin, rotation);
  }
  skewOfWorld(worldOrigin, skewX, skewY, resize, transition) {
    skewOfWorld(this, worldOrigin, skewX, skewY, resize, transition);
  }
  flip(axis, transition) {
    transform(this, getFlipTransform(this, axis), false, transition);
  }
  scaleResize(scaleX, scaleY = scaleX, _noResize) {
    this.scaleX *= scaleX;
    this.scaleY *= scaleY;
  }
  __scaleResize(_scaleX, _scaleY) {
  }
  resizeWidth(_width) {
  }
  resizeHeight(_height) {
  }
  hit(_world, _hitRadius) {
    return true;
  }
  __hitWorld(_point) {
    return true;
  }
  __hit(_local) {
    return true;
  }
  __hitFill(_inner) {
    return true;
  }
  __hitStroke(_inner, _strokeWidth) {
    return true;
  }
  __hitPixel(_inner) {
    return true;
  }
  __drawHitPath(_canvas) {
  }
  __updateHitCanvas() {
  }
  __render(_canvas, _options) {
  }
  __drawFast(_canvas, _options) {
  }
  __draw(_canvas, _options, _originCanvas) {
  }
  __clip(_canvas, _options) {
  }
  __renderShape(_canvas, _options) {
  }
  __drawShape(_canvas, _options) {
  }
  __updateWorldOpacity() {
  }
  __updateChange() {
  }
  __drawPath(_canvas) {
  }
  __drawRenderPath(_canvas) {
  }
  __updatePath() {
  }
  __updateRenderPath() {
  }
  getMotionPathData() {
    return Plugin.need("path");
  }
  getMotionPoint(_motionDistance) {
    return Plugin.need("path");
  }
  getMotionTotal() {
    return 0;
  }
  __updateMotionPath() {
  }
  __runAnimation(_type, _complete) {
  }
  __updateSortChildren() {
  }
  add(_child, _index) {
  }
  remove(_child, destroy2) {
    if (this.parent)
      this.parent.remove(this, destroy2);
  }
  dropTo(parent, index, resize) {
    drop(this, parent, index, resize);
  }
  on(_type, _listener, _options) {
  }
  off(_type, _listener, _options) {
  }
  on_(_type, _listener, _bind, _options) {
    return void 0;
  }
  off_(_id) {
  }
  once(_type, _listener, _captureOrBind, _capture) {
  }
  emit(_type, _event, _capture) {
  }
  emitEvent(_event, _capture) {
  }
  hasEvent(_type, _capture) {
    return false;
  }
  static changeAttr(attrName, defaultValue, fn) {
    fn ? this.addAttr(attrName, defaultValue, fn) : defineDataProcessor(this.prototype, attrName, defaultValue);
  }
  static addAttr(attrName, defaultValue, fn, helpValue) {
    if (!fn)
      fn = boundsType;
    fn(defaultValue, helpValue)(this.prototype, attrName);
  }
  __emitLifeEvent(type) {
    if (this.hasEvent(type))
      this.emitEvent(new ChildEvent(type, this, this.parent));
  }
  destroy() {
    if (!this.destroyed) {
      if (this.parent)
        this.remove();
      if (this.children)
        this.clear();
      this.__emitLifeEvent(ChildEvent.DESTROY);
      this.__.destroy();
      this.__layout.destroy();
      this.destroyEventer();
      this.destroyed = true;
    }
  }
};
Leaf = __decorate([useModule(LeafDataProxy), useModule(LeafMatrix), useModule(LeafBounds), useModule(LeafEventer), useModule(LeafRender)], Leaf);
const { setListWithFn: setListWithFn$1 } = BoundsHelper;
const { sort } = BranchHelper;
const { localBoxBounds, localStrokeBounds, localRenderBounds, maskLocalBoxBounds, maskLocalStrokeBounds, maskLocalRenderBounds } = LeafBoundsHelper;
const debug$8 = new Debug("Branch");
let Branch = class Branch2 extends Leaf {
  __updateStrokeSpread() {
    const { children } = this;
    for (let i = 0, len = children.length; i < len; i++) {
      if (children[i].__layout.strokeSpread)
        return 1;
    }
    return 0;
  }
  __updateRenderSpread() {
    const { children } = this;
    for (let i = 0, len = children.length; i < len; i++) {
      if (children[i].__layout.renderSpread)
        return 1;
    }
    return 0;
  }
  __updateBoxBounds(_secondLayout, bounds2) {
    setListWithFn$1(bounds2 || this.__layout.boxBounds, this.children, this.__hasMask ? maskLocalBoxBounds : localBoxBounds);
  }
  __updateStrokeBounds(bounds2) {
    setListWithFn$1(bounds2 || this.__layout.strokeBounds, this.children, this.__hasMask ? maskLocalStrokeBounds : localStrokeBounds);
  }
  __updateRenderBounds(bounds2) {
    setListWithFn$1(bounds2 || this.__layout.renderBounds, this.children, this.__hasMask ? maskLocalRenderBounds : localRenderBounds);
  }
  __updateSortChildren() {
    let affectSort;
    const { children } = this;
    if (children.length > 1) {
      for (let i = 0, len = children.length; i < len; i++) {
        children[i].__tempNumber = i;
        if (children[i].__.zIndex)
          affectSort = true;
      }
      children.sort(sort);
      this.__layout.affectChildrenSort = affectSort;
    }
  }
  add(child, index) {
    if (child === this || child.destroyed)
      return debug$8.warn("add self or destroyed");
    const noIndex = isUndefined(index);
    if (!child.__) {
      if (isArray(child))
        return child.forEach((item) => {
          this.add(item, index);
          noIndex || index++;
        });
      else
        child = UICreator.get(child.tag, child);
    }
    if (child.parent)
      child.parent.remove(child);
    child.parent = this;
    noIndex ? this.children.push(child) : this.children.splice(index, 0, child);
    if (child.isBranch)
      this.__.__childBranchNumber = (this.__.__childBranchNumber || 0) + 1;
    const childLayout = child.__layout;
    childLayout.boxChanged || childLayout.boxChange();
    childLayout.matrixChanged || childLayout.matrixChange();
    if (child.__bubbleMap)
      child.__emitLifeEvent(ChildEvent.ADD);
    if (this.leafer) {
      child.__bindLeafer(this.leafer);
      if (this.leafer.created)
        this.__emitChildEvent(ChildEvent.ADD, child);
    }
    this.__layout.affectChildrenSort && this.__layout.childrenSortChange();
  }
  addMany(...children) {
    this.add(children);
  }
  remove(child, destroy2) {
    if (child) {
      if (child.__) {
        if (child.animationOut)
          child.__runAnimation("out", () => this.__remove(child, destroy2));
        else
          this.__remove(child, destroy2);
      } else
        this.find(child).forEach((item) => this.remove(item, destroy2));
    } else if (isUndefined(child)) {
      super.remove(null, destroy2);
    }
  }
  removeAll(destroy2) {
    const { children } = this;
    if (children.length) {
      this.children = [];
      this.__preRemove();
      this.__.__childBranchNumber = 0;
      children.forEach((child) => {
        this.__realRemoveChild(child);
        if (destroy2)
          child.destroy();
      });
    }
  }
  clear() {
    this.removeAll(true);
  }
  __remove(child, destroy2) {
    const index = this.children.indexOf(child);
    if (index > -1) {
      this.children.splice(index, 1);
      if (child.isBranch)
        this.__.__childBranchNumber = (this.__.__childBranchNumber || 1) - 1;
      this.__preRemove();
      this.__realRemoveChild(child);
      if (destroy2)
        child.destroy();
    }
  }
  __preRemove() {
    if (this.__hasMask)
      this.__updateMask();
    if (this.__hasEraser)
      this.__updateEraser();
    this.__layout.boxChange();
    this.__layout.affectChildrenSort && this.__layout.childrenSortChange();
  }
  __realRemoveChild(child) {
    child.__emitLifeEvent(ChildEvent.REMOVE);
    child.parent = null;
    if (this.leafer) {
      child.__bindLeafer(null);
      if (this.leafer.created) {
        this.__emitChildEvent(ChildEvent.REMOVE, child);
        if (this.leafer.hitCanvasManager)
          this.leafer.hitCanvasManager.clear();
      }
    }
  }
  __emitChildEvent(type, child) {
    const event = new ChildEvent(type, child, this);
    if (this.hasEvent(type) && !this.isLeafer)
      this.emitEvent(event);
    this.leafer.emitEvent(event);
  }
};
Branch = __decorate([useModule(BranchRender)], Branch);
class LeafList {
  get length() {
    return this.list.length;
  }
  constructor(item) {
    this.reset();
    if (item)
      isArray(item) ? this.addList(item) : this.add(item);
  }
  has(leaf2) {
    return leaf2 && !isUndefined(this.keys[leaf2.innerId]);
  }
  indexAt(index) {
    return this.list[index];
  }
  indexOf(leaf2) {
    const index = this.keys[leaf2.innerId];
    return isUndefined(index) ? -1 : index;
  }
  add(leaf2) {
    const { list: list2, keys } = this;
    if (isUndefined(keys[leaf2.innerId])) {
      list2.push(leaf2);
      keys[leaf2.innerId] = list2.length - 1;
    }
  }
  addAt(leaf2, index = 0) {
    const { keys } = this;
    if (isUndefined(keys[leaf2.innerId])) {
      const { list: list2 } = this;
      for (let i = index, len = list2.length; i < len; i++)
        keys[list2[i].innerId]++;
      if (index === 0) {
        list2.unshift(leaf2);
      } else {
        if (index > list2.length)
          index = list2.length;
        list2.splice(index, 0, leaf2);
      }
      keys[leaf2.innerId] = index;
    }
  }
  addList(list2) {
    for (let i = 0; i < list2.length; i++)
      this.add(list2[i]);
  }
  remove(leaf2) {
    const { list: list2 } = this;
    let findIndex;
    for (let i = 0, len = list2.length; i < len; i++) {
      if (!isUndefined(findIndex)) {
        this.keys[list2[i].innerId] = i - 1;
      } else if (list2[i].innerId === leaf2.innerId) {
        findIndex = i;
        delete this.keys[leaf2.innerId];
      }
    }
    if (!isUndefined(findIndex))
      list2.splice(findIndex, 1);
  }
  sort(reverse) {
    const { list: list2 } = this;
    if (reverse) {
      list2.sort((a2, b) => b.__level - a2.__level);
    } else {
      list2.sort((a2, b) => a2.__level - b.__level);
    }
  }
  forEach(itemCallback) {
    this.list.forEach(itemCallback);
  }
  clone() {
    const list2 = new LeafList();
    list2.list = [...this.list];
    list2.keys = Object.assign({}, this.keys);
    return list2;
  }
  update() {
    this.keys = {};
    const { list: list2, keys } = this;
    for (let i = 0, len = list2.length; i < len; i++)
      keys[list2[i].innerId] = i;
  }
  reset() {
    this.list = [];
    this.keys = {};
  }
  destroy() {
    this.reset();
  }
}
class LeafLevelList {
  get length() {
    return this._length;
  }
  constructor(item) {
    this._length = 0;
    this.reset();
    if (item)
      isArray(item) ? this.addList(item) : this.add(item);
  }
  has(leaf2) {
    return !isUndefined(this.keys[leaf2.innerId]);
  }
  without(leaf2) {
    return isUndefined(this.keys[leaf2.innerId]);
  }
  sort(reverse) {
    const { levels } = this;
    if (reverse) {
      levels.sort((a2, b) => b - a2);
    } else {
      levels.sort((a2, b) => a2 - b);
    }
  }
  addList(list2) {
    list2.forEach((leaf2) => {
      this.add(leaf2);
    });
  }
  add(leaf2) {
    const { keys, levelMap } = this;
    if (!keys[leaf2.innerId]) {
      keys[leaf2.innerId] = 1;
      if (!levelMap[leaf2.__level]) {
        levelMap[leaf2.__level] = [leaf2];
        this.levels.push(leaf2.__level);
      } else {
        levelMap[leaf2.__level].push(leaf2);
      }
      this._length++;
    }
  }
  forEach(itemCallback) {
    let list2;
    this.levels.forEach((level) => {
      list2 = this.levelMap[level];
      for (let i = 0, len = list2.length; i < len; i++) {
        itemCallback(list2[i]);
      }
    });
  }
  reset() {
    this.levelMap = {};
    this.keys = {};
    this.levels = [];
    this._length = 0;
  }
  destroy() {
    this.levelMap = null;
  }
}
class LeaferCanvas extends LeaferCanvasBase {
  get allowBackgroundColor() {
    return false;
  }
  init() {
    const { config: config2 } = this;
    let view = config2.view || config2.canvas;
    if (view) {
      if (isString(view)) {
        if (view[0] !== "#")
          view = "#" + view;
        this.viewSelect = Platform.miniapp.select(view);
      } else if (view.fields) {
        this.viewSelect = view;
      } else {
        this.initView(view);
      }
      if (this.viewSelect)
        Platform.miniapp.getSizeView(this.viewSelect).then((sizeView) => {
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
    const { width, height, pixelRatio } = this.config;
    const size = {
      width: width || view.width,
      height: height || view.height,
      pixelRatio
    };
    this.resize(size);
    if (this.context) {
      if (this.viewSelect)
        Platform.renderCanvas = this;
      if (this.context.roundRect) {
        this.roundRect = function(x, y, width2, height2, radius2) {
          this.context.roundRect(x, y, width2, height2, isNumber(radius2) ? [radius2] : radius2);
        };
      }
      canvasPatch(this.context.__proto__);
    }
  }
  __createView() {
    this.view = Platform.origin.createCanvas(1, 1);
  }
  updateViewSize() {
    const { width, height, pixelRatio } = this;
    this.view.width = Math.ceil(width * pixelRatio);
    this.view.height = Math.ceil(height * pixelRatio);
  }
  updateClientBounds(callback) {
    if (this.viewSelect)
      Platform.miniapp.getBounds(this.viewSelect).then((bounds2) => {
        this.clientBounds = bounds2;
        if (callback)
          callback();
      });
  }
  startAutoLayout(autoBounds, listener) {
    this.resizeListener = listener;
    if (autoBounds) {
      this.checkSize = this.checkSize.bind(this);
      Platform.miniapp.onWindowResize(this.checkSize);
    }
  }
  checkSize() {
    if (this.viewSelect) {
      setTimeout(() => {
        this.updateClientBounds(() => {
          const { width, height } = this.clientBounds;
          const { pixelRatio } = this;
          const size = {
            width,
            height,
            pixelRatio
          };
          if (!this.isSameSize(size))
            this.emitResize(size);
        });
      }, 500);
    }
  }
  stopAutoLayout() {
    this.autoLayout = false;
    this.resizeListener = null;
    Platform.miniapp.offWindowResize(this.checkSize);
  }
  unrealCanvas() {
    this.unreal = true;
  }
  emitResize(size) {
    const oldSize = {};
    DataHelper.copyAttrs(oldSize, this, canvasSizeAttrs);
    this.resize(size);
    if (!isUndefined(this.width))
      this.resizeListener(new ResizeEvent(size, oldSize));
  }
}
const { mineType, fileType } = FileHelper;
Object.assign(Creator, {
  canvas: (options, manager) => new LeaferCanvas(options, manager),
  image: (options) => new LeaferImage(options)
});
function useCanvas(_canvasType, app) {
  Platform.origin = {
    createCanvas: (width, height, _format) => {
      const data = {
        type: "2d",
        width,
        height
      };
      return app.createOffscreenCanvas ? app.createOffscreenCanvas(data) : app.createOffScreenCanvas(data);
    },
    canvasToDataURL: (canvas2, type, quality) => canvas2.toDataURL(mineType(type), quality),
    canvasToBolb: (canvas2, type, quality) => canvas2.toBuffer(type, {
      quality
    }),
    canvasSaveAs: (canvas2, filePath, quality) => {
      let data = canvas2.toDataURL(mineType(fileType(filePath)), quality);
      data = data.substring(data.indexOf("64,") + 3);
      return Platform.origin.download(data, filePath);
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
          filePath,
          data,
          encoding: "base64",
          success() {
            if (toAlbum) {
              Platform.miniapp.saveToAlbum(filePath).then(() => {
                fs.unlink({
                  filePath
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
        const img = Platform.canvas.view.createImage();
        img.onload = () => {
          resolve(img);
        };
        img.onerror = (error) => {
          reject(error);
        };
        img.src = Platform.image.getRealURL(src);
      });
    },
    noRepeat: "repeat-x"
  };
  Platform.miniapp = {
    select(name) {
      return app.createSelectorQuery().select(name);
    },
    getBounds(select) {
      return new Promise((resolve) => {
        select.boundingClientRect().exec((res) => {
          const rect2 = res[1];
          resolve({
            x: rect2.top,
            y: rect2.left,
            width: rect2.width,
            height: rect2.height
          });
        });
      });
    },
    getSizeView(select) {
      return new Promise((resolve) => {
        select.fields({
          node: true,
          size: true
        }).exec((res) => {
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
      return new Promise((resolve) => {
        app.getSetting({
          success: (res) => {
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
                fail: () => {
                }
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
  Platform.event = {
    stopDefault(_origin) {
    },
    stopNow(_origin) {
    },
    stop(_origin) {
    }
  };
  Platform.canvas = Creator.canvas();
  Platform.conicGradientSupport = !!Platform.canvas.context.createConicGradient;
}
Platform.name = "miniapp";
Platform.requestRender = function(render) {
  const { view } = Platform.renderCanvas || Platform.canvas;
  view.requestAnimationFrame ? view.requestAnimationFrame(render) : setTimeout(render, 16);
};
defineKey(Platform, "devicePixelRatio", {
  get() {
    return Math.max(1, common_vendor.wx$1.getWindowInfo ? common_vendor.wx$1.getWindowInfo().pixelRatio : common_vendor.wx$1.getSystemInfoSync().pixelRatio);
  }
});
class Watcher {
  get childrenChanged() {
    return this.hasAdd || this.hasRemove || this.hasVisible;
  }
  get updatedList() {
    if (this.hasRemove) {
      const updatedList = new LeafList();
      this.__updatedList.list.forEach((item) => {
        if (item.leafer)
          updatedList.add(item);
      });
      return updatedList;
    } else {
      return this.__updatedList;
    }
  }
  constructor(target, userConfig) {
    this.totalTimes = 0;
    this.config = {};
    this.__updatedList = new LeafList();
    this.target = target;
    if (userConfig)
      this.config = DataHelper.default(userConfig, this.config);
    this.__listenEvents();
  }
  start() {
    if (this.disabled)
      return;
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
    if (this.running)
      this.target.emit(RenderEvent.REQUEST);
  }
  __onAttrChange(event) {
    this.__updatedList.add(event.target);
    this.update();
  }
  __onChildEvent(event) {
    if (event.type === ChildEvent.ADD) {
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
    if (child.isBranch)
      this.__loopChildren(child);
  }
  __loopChildren(parent) {
    const { children } = parent;
    for (let i = 0, len = children.length; i < len; i++)
      this.__pushChild(children[i]);
  }
  __onRquestData() {
    this.target.emitEvent(new WatchEvent(WatchEvent.DATA, {
      updatedList: this.updatedList
    }));
    this.__updatedList = new LeafList();
    this.totalTimes++;
    this.changed = this.hasVisible = this.hasRemove = this.hasAdd = false;
  }
  __listenEvents() {
    this.__eventIds = [this.target.on_([[PropertyEvent.CHANGE, this.__onAttrChange, this], [[ChildEvent.ADD, ChildEvent.REMOVE], this.__onChildEvent, this], [WatchEvent.REQUEST, this.__onRquestData, this]])];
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
const { updateAllMatrix: updateAllMatrix$1, updateBounds: updateOneBounds, updateChange: updateOneChange } = LeafHelper;
const { pushAllChildBranch, pushAllParent } = BranchHelper;
function updateMatrix$1(updateList, levelList) {
  let layout2;
  updateList.list.forEach((leaf2) => {
    layout2 = leaf2.__layout;
    if (levelList.without(leaf2) && !layout2.proxyZoom) {
      if (layout2.matrixChanged) {
        updateAllMatrix$1(leaf2, true);
        levelList.add(leaf2);
        if (leaf2.isBranch)
          pushAllChildBranch(leaf2, levelList);
        pushAllParent(leaf2, levelList);
      } else if (layout2.boundsChanged) {
        levelList.add(leaf2);
        if (leaf2.isBranch)
          leaf2.__tempNumber = 0;
        pushAllParent(leaf2, levelList);
      }
    }
  });
}
function updateBounds(boundsList) {
  let list2, branch, children;
  boundsList.sort(true);
  boundsList.levels.forEach((level) => {
    list2 = boundsList.levelMap[level];
    for (let i = 0, len = list2.length; i < len; i++) {
      branch = list2[i];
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
const { worldBounds: worldBounds$1 } = LeafBoundsHelper;
class LayoutBlockData {
  constructor(list2) {
    this.updatedBounds = new Bounds();
    this.beforeBounds = new Bounds();
    this.afterBounds = new Bounds();
    if (isArray(list2))
      list2 = new LeafList(list2);
    this.updatedList = list2;
  }
  setBefore() {
    this.beforeBounds.setListWithFn(this.updatedList.list, worldBounds$1);
  }
  setAfter() {
    this.afterBounds.setListWithFn(this.updatedList.list, worldBounds$1);
    this.updatedBounds.setList([this.beforeBounds, this.afterBounds]);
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
const { updateAllMatrix, updateAllChange } = LeafHelper;
const debug$7 = Debug.get("Layouter");
class Layouter {
  constructor(target, userConfig) {
    this.totalTimes = 0;
    this.config = {};
    this.__levelList = new LeafLevelList();
    this.target = target;
    if (userConfig)
      this.config = DataHelper.default(userConfig, this.config);
    this.__listenEvents();
  }
  start() {
    if (this.disabled)
      return;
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
    if (this.layouting || !this.running)
      return;
    const { target } = this;
    this.times = 0;
    try {
      target.emit(LayoutEvent.START);
      this.layoutOnce();
      target.emitEvent(new LayoutEvent(LayoutEvent.END, this.layoutedBlocks, this.times));
    } catch (e) {
      debug$7.error(e);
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
    if (this.layouting)
      return debug$7.warn("layouting");
    if (this.times > 3)
      return debug$7.warn("layout max times");
    this.times++;
    this.totalTimes++;
    this.layouting = true;
    this.target.emit(WatchEvent.REQUEST);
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
    if (!((_a = this.__updatedList) === null || _a === void 0 ? void 0 : _a.length))
      return;
    const t2 = Run.start("PartLayout");
    const { target, __updatedList: updateList } = this;
    const { BEFORE, LAYOUT, AFTER } = LayoutEvent;
    const blocks = this.getBlocks(updateList);
    blocks.forEach((item) => item.setBefore());
    target.emitEvent(new LayoutEvent(BEFORE, blocks, this.times));
    this.extraBlock = null;
    updateList.sort();
    updateMatrix$1(updateList, this.__levelList);
    updateBounds(this.__levelList);
    updateChange(updateList);
    if (this.extraBlock)
      blocks.push(this.extraBlock);
    blocks.forEach((item) => item.setAfter());
    target.emitEvent(new LayoutEvent(LAYOUT, blocks, this.times));
    target.emitEvent(new LayoutEvent(AFTER, blocks, this.times));
    this.addBlocks(blocks);
    this.__levelList.reset();
    this.__updatedList = null;
    Run.end(t2);
  }
  fullLayout() {
    const t2 = Run.start("FullLayout");
    const { target } = this;
    const { BEFORE, LAYOUT, AFTER } = LayoutEvent;
    const blocks = this.getBlocks(new LeafList(target));
    target.emitEvent(new LayoutEvent(BEFORE, blocks, this.times));
    Layouter.fullLayout(target);
    blocks.forEach((item) => {
      item.setAfter();
    });
    target.emitEvent(new LayoutEvent(LAYOUT, blocks, this.times));
    target.emitEvent(new LayoutEvent(AFTER, blocks, this.times));
    this.addBlocks(blocks);
    Run.end(t2);
  }
  static fullLayout(target) {
    updateAllMatrix(target, true);
    if (target.isBranch)
      BranchHelper.updateBounds(target);
    else
      LeafHelper.updateBounds(target);
    updateAllChange(target);
  }
  addExtra(leaf2) {
    if (!this.__updatedList.has(leaf2)) {
      const { updatedList, beforeBounds } = this.extraBlock || (this.extraBlock = new LayoutBlockData([]));
      updatedList.length ? beforeBounds.add(leaf2.__world) : beforeBounds.set(leaf2.__world);
      updatedList.add(leaf2);
    }
  }
  createBlock(data) {
    return new LayoutBlockData(data);
  }
  getBlocks(list2) {
    return [this.createBlock(list2)];
  }
  addBlocks(current2) {
    this.layoutedBlocks ? this.layoutedBlocks.push(...current2) : this.layoutedBlocks = current2;
  }
  __onReceiveWatchData(event) {
    this.__updatedList = event.data.updatedList;
  }
  __listenEvents() {
    this.__eventIds = [this.target.on_([[LayoutEvent.REQUEST, this.layout, this], [LayoutEvent.AGAIN, this.layoutAgain, this], [WatchEvent.DATA, this.__onReceiveWatchData, this]])];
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
const debug$6 = Debug.get("Renderer");
class Renderer {
  get needFill() {
    return !!(!this.canvas.allowBackgroundColor && this.config.fill);
  }
  constructor(target, canvas2, userConfig) {
    this.FPS = 60;
    this.totalTimes = 0;
    this.times = 0;
    this.config = {
      usePartRender: true,
      maxFPS: 60
    };
    this.target = target;
    this.canvas = canvas2;
    if (userConfig)
      this.config = DataHelper.default(userConfig, this.config);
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
    if (!this.changed)
      this.changed = change;
    this.__requestRender();
  }
  requestLayout() {
    this.target.emit(LayoutEvent.REQUEST);
  }
  checkRender() {
    if (this.running) {
      const { target } = this;
      if (target.isApp) {
        target.emit(RenderEvent.CHILD_START, target);
        target.children.forEach((leafer2) => {
          leafer2.renderer.FPS = this.FPS;
          leafer2.renderer.checkRender();
        });
        target.emit(RenderEvent.CHILD_END, target);
      }
      if (this.changed && this.canvas.view)
        this.render();
      this.target.emit(RenderEvent.NEXT);
    }
  }
  render(callback) {
    if (!(this.running && this.canvas.view))
      return this.update();
    const { target } = this;
    this.times = 0;
    this.totalBounds = new Bounds();
    debug$6.log(target.innerName, "--->");
    try {
      this.emitRender(RenderEvent.START);
      this.renderOnce(callback);
      this.emitRender(RenderEvent.END, this.totalBounds);
      ImageManager.clearRecycled();
    } catch (e) {
      this.rendering = false;
      debug$6.error(e);
    }
    debug$6.log("-------------|");
  }
  renderAgain() {
    if (this.rendering) {
      this.waitAgain = true;
    } else {
      this.renderOnce();
    }
  }
  renderOnce(callback) {
    if (this.rendering)
      return debug$6.warn("rendering");
    if (this.times > 3)
      return debug$6.warn("render max times");
    this.times++;
    this.totalTimes++;
    this.rendering = true;
    this.changed = false;
    this.renderBounds = new Bounds();
    this.renderOptions = {};
    if (callback) {
      this.emitRender(RenderEvent.BEFORE);
      callback();
    } else {
      this.requestLayout();
      if (this.ignore) {
        this.ignore = this.rendering = false;
        return;
      }
      this.emitRender(RenderEvent.BEFORE);
      if (this.config.usePartRender && this.totalTimes > 1) {
        this.partRender();
      } else {
        this.fullRender();
      }
    }
    this.emitRender(RenderEvent.RENDER, this.renderBounds, this.renderOptions);
    this.emitRender(RenderEvent.AFTER, this.renderBounds, this.renderOptions);
    this.updateBlocks = null;
    this.rendering = false;
    if (this.waitAgain) {
      this.waitAgain = false;
      this.renderOnce();
    }
  }
  partRender() {
    const { canvas: canvas2, updateBlocks: list2 } = this;
    if (!list2)
      return;
    this.mergeBlocks();
    list2.forEach((block) => {
      if (canvas2.bounds.hit(block) && !block.isEmpty())
        this.clipRender(block);
    });
  }
  clipRender(block) {
    const t2 = Run.start("PartRender");
    const { canvas: canvas2 } = this, bounds2 = block.getIntersect(canvas2.bounds), realBounds = new Bounds(bounds2);
    canvas2.save();
    bounds2.spread(Renderer.clipSpread).ceil();
    canvas2.clearWorld(bounds2);
    canvas2.clipWorld(bounds2);
    this.__render(bounds2, realBounds);
    canvas2.restore();
    Run.end(t2);
  }
  fullRender() {
    const t2 = Run.start("FullRender");
    const { canvas: canvas2 } = this;
    canvas2.save();
    canvas2.clear();
    this.__render(canvas2.bounds);
    canvas2.restore();
    Run.end(t2);
  }
  __render(bounds2, realBounds) {
    const { canvas: canvas2 } = this, includes2 = bounds2.includes(this.target.__world), options = includes2 ? {
      includes: includes2
    } : {
      bounds: bounds2,
      includes: includes2
    };
    if (this.needFill)
      canvas2.fillWorld(bounds2, this.config.fill);
    if (Debug.showRepaint)
      Debug.drawRepaint(canvas2, bounds2);
    this.target.__render(canvas2, options);
    this.renderBounds = realBounds = realBounds || bounds2;
    this.renderOptions = options;
    this.totalBounds.isEmpty() ? this.totalBounds = realBounds : this.totalBounds.add(realBounds);
    canvas2.updateRender(realBounds);
  }
  addBlock(block) {
    if (!this.updateBlocks)
      this.updateBlocks = [];
    this.updateBlocks.push(block);
  }
  mergeBlocks() {
    const { updateBlocks: list2 } = this;
    if (list2) {
      const bounds2 = new Bounds();
      bounds2.setList(list2);
      list2.length = 0;
      list2.push(bounds2);
    }
  }
  __requestRender() {
    const target = this.target;
    if (this.requestTime || !target)
      return;
    if (target.parentApp)
      return target.parentApp.requestRender(false);
    const requestTime = this.requestTime = Date.now();
    Platform.requestRender(() => {
      this.FPS = Math.min(60, Math.ceil(1e3 / (Date.now() - requestTime)));
      this.requestTime = 0;
      this.checkRender();
    });
  }
  __onResize(e) {
    if (this.canvas.unreal)
      return;
    if (e.bigger || !e.samePixelRatio) {
      const { width, height } = e.old;
      const bounds2 = new Bounds(0, 0, width, height);
      if (!bounds2.includes(this.target.__world) || this.needFill || !e.samePixelRatio) {
        this.addBlock(this.canvas.bounds);
        this.target.forceUpdate("surface");
        return;
      }
    }
    this.addBlock(new Bounds(0, 0, 1, 1));
    this.update();
  }
  __onLayoutEnd(event) {
    if (event.data)
      event.data.map((item) => {
        let empty2;
        if (item.updatedList)
          item.updatedList.list.some((leaf2) => {
            empty2 = !leaf2.__world.width || !leaf2.__world.height;
            if (empty2) {
              if (!leaf2.isLeafer)
                debug$6.tip(leaf2.innerName, ": empty");
              empty2 = !leaf2.isBranch || leaf2.isBranchLeaf;
            }
            return empty2;
          });
        this.addBlock(empty2 ? this.canvas.bounds : item.updatedBounds);
      });
  }
  emitRender(type, bounds2, options) {
    this.target.emitEvent(new RenderEvent(type, this.times, bounds2, options));
  }
  __listenEvents() {
    this.__eventIds = [this.target.on_([[RenderEvent.REQUEST, this.update, this], [LayoutEvent.END, this.__onLayoutEnd, this], [RenderEvent.AGAIN, this.renderAgain, this], [ResizeEvent.RESIZE, this.__onResize, this]])];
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
const { hitRadiusPoint: hitRadiusPoint$1 } = BoundsHelper;
class Picker {
  constructor(target, selector) {
    this.target = target;
    this.selector = selector;
  }
  getByPoint(hitPoint2, hitRadius, options) {
    if (!hitRadius)
      hitRadius = 0;
    if (!options)
      options = {};
    const through = options.through || false;
    const ignoreHittable = options.ignoreHittable || false;
    const target = options.target || this.target;
    this.exclude = options.exclude || null;
    this.point = {
      x: hitPoint2.x,
      y: hitPoint2.y,
      radiusX: hitRadius,
      radiusY: hitRadius
    };
    this.findList = new LeafList(options.findList);
    if (!options.findList)
      this.hitBranch(target.isBranchLeaf ? {
        children: [target]
      } : target);
    const { list: list2 } = this.findList;
    const leaf2 = this.getBestMatchLeaf(list2, options.bottomList, ignoreHittable);
    const path = ignoreHittable ? this.getPath(leaf2) : this.getHitablePath(leaf2);
    this.clear();
    return through ? {
      path,
      target: leaf2,
      throughPath: list2.length ? this.getThroughPath(list2) : path
    } : {
      path,
      target: leaf2
    };
  }
  hitPoint(hitPoint2, hitRadius, options) {
    return !!this.getByPoint(hitPoint2, hitRadius, options).target;
  }
  getBestMatchLeaf(list2, bottomList, ignoreHittable) {
    const findList = this.findList = new LeafList();
    if (list2.length) {
      let find;
      const { x, y } = this.point;
      const point2 = {
        x,
        y,
        radiusX: 0,
        radiusY: 0
      };
      for (let i = 0, len = list2.length; i < len; i++) {
        find = list2[i];
        if (ignoreHittable || LeafHelper.worldHittable(find)) {
          this.hitChild(find, point2);
          if (findList.length) {
            if (find.isBranchLeaf && list2.some((item) => item !== find && LeafHelper.hasParent(item, find))) {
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
        if (findList.length)
          return findList.list[0];
      }
    }
    return ignoreHittable ? list2[0] : list2.find((item) => LeafHelper.worldHittable(item));
  }
  getPath(leaf2) {
    const path = new LeafList();
    while (leaf2) {
      path.add(leaf2);
      leaf2 = leaf2.parent;
    }
    if (this.target)
      path.add(this.target);
    return path;
  }
  getHitablePath(leaf2) {
    const path = this.getPath(leaf2 && leaf2.hittable ? leaf2 : null);
    let item, hittablePath = new LeafList();
    for (let i = path.list.length - 1; i > -1; i--) {
      item = path.list[i];
      if (!item.__.hittable)
        break;
      hittablePath.addAt(item, 0);
      if (!item.__.hitChildren)
        break;
    }
    return hittablePath;
  }
  getThroughPath(list2) {
    const throughPath = new LeafList();
    const pathList = [];
    for (let i = list2.length - 1; i > -1; i--) {
      pathList.push(this.getPath(list2[i]));
    }
    let path, nextPath, leaf2;
    for (let i = 0, len = pathList.length; i < len; i++) {
      path = pathList[i], nextPath = pathList[i + 1];
      for (let j = 0, jLen = path.length; j < jLen; j++) {
        leaf2 = path.list[j];
        if (nextPath && nextPath.has(leaf2))
          break;
        throughPath.add(leaf2);
      }
    }
    return throughPath;
  }
  hitBranch(branch) {
    this.eachFind(branch.children, branch.__onlyHitMask);
  }
  eachFind(children, hitMask) {
    let child, hit;
    const { point: point2 } = this, len = children.length;
    for (let i = len - 1; i > -1; i--) {
      child = children[i];
      if (!child.__.visible || hitMask && !child.__.mask)
        continue;
      hit = child.__.hitRadius ? true : hitRadiusPoint$1(child.__world, point2);
      if (child.isBranch) {
        if (hit || child.__ignoreHitWorld) {
          if (child.topChildren)
            this.eachFind(child.topChildren, false);
          this.eachFind(child.children, child.__onlyHitMask);
          if (child.isBranchLeaf)
            this.hitChild(child, point2);
        }
      } else {
        if (hit)
          this.hitChild(child, point2);
      }
    }
  }
  hitChild(child, point2, proxy) {
    if (this.exclude && this.exclude.has(child))
      return;
    if (child.__hitWorld(point2)) {
      const { parent } = child;
      if (parent && parent.__hasMask && !child.__.mask) {
        let findMasks = [], item;
        const { children } = parent;
        for (let i = 0, len = children.length; i < len; i++) {
          item = children[i];
          if (item.__.mask)
            findMasks.push(item);
          if (item === child) {
            if (findMasks && !findMasks.every((value) => value.__hitWorld(point2)))
              return;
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
    if (userConfig)
      this.config = DataHelper.default(userConfig, this.config);
    this.picker = new Picker(this.target = target, this);
    this.finder = Creator.finder && Creator.finder();
  }
  getByPoint(hitPoint2, hitRadius, options) {
    const { target, picker } = this;
    if (Platform.backgrounder)
      target && target.updateLayout();
    return picker.getByPoint(hitPoint2, hitRadius, options);
  }
  hitPoint(hitPoint2, hitRadius, options) {
    return this.picker.hitPoint(hitPoint2, hitRadius, options);
  }
  getBy(condition, branch, one, options) {
    return this.finder ? this.finder.getBy(condition, branch, one, options) : Plugin.need("find");
  }
  destroy() {
    this.picker.destroy();
    if (this.finder)
      this.finder.destroy();
  }
}
Object.assign(Creator, {
  watcher: (target, options) => new Watcher(target, options),
  layouter: (target, options) => new Layouter(target, options),
  renderer: (target, canvas2, options) => new Renderer(target, canvas2, options),
  selector: (target, options) => new Selector(target, options)
});
Platform.layout = Layouter.fullLayout;
function effectType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      this.__setAttr(key, value);
      if (value)
        this.__.__useEffect = true;
      this.__layout.renderChanged || this.__layout.renderChange();
    }
  }));
}
function resizeType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      this.__setAttr(key, value);
      this.__layout.boxChanged || this.__layout.boxChange();
      this.__updateSize();
    }
  }));
}
function zoomLayerType() {
  return (target, key) => {
    const privateKey = "_" + key;
    defineKey(target, key, {
      set(value) {
        if (this.isLeafer)
          this[privateKey] = value;
      },
      get() {
        return this.isApp ? this.tree.zoomLayer : this.isLeafer ? this[privateKey] || this : this.leafer && this.leafer.zoomLayer;
      }
    });
  };
}
function hasTransparent$3(color) {
  if (!color || color.length === 7 || color.length === 4)
    return false;
  if (color === "transparent")
    return true;
  const first2 = color[0];
  if (first2 === "#") {
    switch (color.length) {
      case 5:
        return color[4] !== "f" && color[4] !== "F";
      case 9:
        return color[7] !== "f" && color[7] !== "F" || color[8] !== "f" && color[8] !== "F";
    }
  } else if (first2 === "r" || first2 === "h") {
    if (color[3] === "a") {
      const i = color.lastIndexOf(",");
      if (i > -1)
        return parseFloat(color.slice(i + 1)) < 1;
    }
  }
  return false;
}
const TextConvert = {};
const ColorConvert = {
  hasTransparent: hasTransparent$3
};
const UnitConvert = {
  number(value, percentRefer) {
    return isObject(value) ? value.type === "percent" ? value.value * percentRefer : value.value : value;
  }
};
const PathArrow = {};
const Paint = {};
const PaintImage = {};
const PaintGradient = {};
const Effect = {};
const Filter = {
  apply() {
    Plugin.need("filter");
  }
};
const Export = {};
const State = {
  setStyleName() {
    return Plugin.need("state");
  },
  set() {
    return Plugin.need("state");
  }
};
const { parse, objectToCanvasData } = PathConvert;
const { stintSet: stintSet$2 } = DataHelper, { hasTransparent: hasTransparent$2 } = ColorConvert;
const emptyPaint = {};
const debug$5 = Debug.get("UIData");
class UIData extends LeafData {
  get scale() {
    const { scaleX, scaleY } = this;
    return scaleX !== scaleY ? {
      x: scaleX,
      y: scaleY
    } : scaleX;
  }
  get __strokeWidth() {
    return this.__getRealStrokeWidth();
  }
  get __maxStrokeWidth() {
    const t2 = this;
    return t2.__hasMultiStrokeStyle ? Math.max(t2.__hasMultiStrokeStyle, t2.strokeWidth) : t2.strokeWidth;
  }
  get __hasMultiPaint() {
    const t2 = this;
    return t2.fill && this.__useStroke || t2.__isFills && t2.fill.length > 1 || t2.__isStrokes && t2.stroke.length > 1 || t2.__useEffect;
  }
  get __clipAfterFill() {
    const t2 = this;
    return t2.cornerRadius || t2.innerShadow || t2.__pathInputed;
  }
  get __hasSurface() {
    const t2 = this;
    return t2.fill || t2.stroke;
  }
  get __autoWidth() {
    return !this._width;
  }
  get __autoHeight() {
    return !this._height;
  }
  get __autoSide() {
    return !this._width || !this._height;
  }
  get __autoSize() {
    return !this._width && !this._height;
  }
  setVisible(value) {
    this._visible = value;
    const { leafer: leafer2 } = this.__leaf;
    if (leafer2)
      leafer2.watcher.hasVisible = true;
  }
  setWidth(value) {
    if (value < 0) {
      this._width = -value;
      this.__leaf.scaleX *= -1;
      debug$5.warn("width < 0, instead -scaleX ", this);
    } else
      this._width = value;
  }
  setHeight(value) {
    if (value < 0) {
      this._height = -value;
      this.__leaf.scaleY *= -1;
      debug$5.warn("height < 0, instead -scaleY", this);
    } else
      this._height = value;
  }
  setFill(value) {
    if (this.__naturalWidth)
      this.__removeNaturalSize();
    if (isString(value) || !value) {
      stintSet$2(this, "__isTransparentFill", hasTransparent$2(value));
      this.__isFills && this.__removePaint("fill", true);
      this._fill = value;
    } else if (isObject(value)) {
      this.__setPaint("fill", value);
    }
  }
  setStroke(value) {
    if (isString(value) || !value) {
      stintSet$2(this, "__isTransparentStroke", hasTransparent$2(value));
      this.__isStrokes && this.__removePaint("stroke", true);
      this._stroke = value;
    } else if (isObject(value)) {
      this.__setPaint("stroke", value);
    }
  }
  setPath(value) {
    const isStr = isString(value);
    if (isStr || value && isObject(value[0])) {
      this.__setInput("path", value);
      this._path = isStr ? parse(value) : objectToCanvasData(value);
    } else {
      if (this.__input)
        this.__removeInput("path");
      this._path = value;
    }
  }
  setShadow(value) {
    setArray(this, "shadow", value);
  }
  setInnerShadow(value) {
    setArray(this, "innerShadow", value);
  }
  setFilter(value) {
    setArray(this, "filter", value);
  }
  __computePaint() {
    const { fill: fill2, stroke: stroke2 } = this.__input;
    if (fill2)
      Paint.compute("fill", this.__leaf);
    if (stroke2)
      Paint.compute("stroke", this.__leaf);
    this.__needComputePaint = void 0;
  }
  __getRealStrokeWidth(childStyle) {
    let { strokeWidth, strokeWidthFixed } = this;
    if (childStyle) {
      if (childStyle.strokeWidth)
        strokeWidth = childStyle.strokeWidth;
      if (!isUndefined(childStyle.strokeWidthFixed))
        strokeWidthFixed = childStyle.strokeWidthFixed;
    }
    if (strokeWidthFixed) {
      const scale2 = this.__leaf.getClampRenderScale();
      return scale2 > 1 ? strokeWidth / scale2 : strokeWidth;
    } else
      return strokeWidth;
  }
  __setPaint(attrName, value) {
    this.__setInput(attrName, value);
    const layout2 = this.__leaf.__layout;
    layout2.boxChanged || layout2.boxChange();
    if (isArray(value) && !value.length) {
      this.__removePaint(attrName);
    } else {
      if (attrName === "fill")
        this.__isFills = true, this._fill || (this._fill = emptyPaint);
      else
        this.__isStrokes = true, this._stroke || (this._stroke = emptyPaint);
    }
  }
  __removePaint(attrName, removeInput) {
    if (removeInput)
      this.__removeInput(attrName);
    PaintImage.recycleImage(attrName, this);
    if (attrName === "fill") {
      stintSet$2(this, "__isAlphaPixelFill", void 0);
      this._fill = this.__isFills = void 0;
    } else {
      stintSet$2(this, "__isAlphaPixelStroke", void 0);
      stintSet$2(this, "__hasMultiStrokeStyle", void 0);
      this._stroke = this.__isStrokes = void 0;
    }
  }
}
function setArray(data, key, value) {
  data.__setInput(key, value);
  if (isArray(value)) {
    if (value.some((item) => item.visible === false))
      value = value.filter((item) => item.visible !== false);
    value.length || (value = void 0);
  } else
    value = value && value.visible !== false ? [value] : void 0;
  data["_" + key] = value;
}
class GroupData extends UIData {
}
class BoxData extends GroupData {
  get __boxStroke() {
    return !this.__pathInputed;
  }
  get __drawAfterFill() {
    const t2 = this;
    return t2.__single || t2.__clipAfterFill;
  }
  get __clipAfterFill() {
    const t2 = this;
    return t2.overflow !== "show" && t2.__leaf.children.length && (t2.__leaf.isOverflow || super.__clipAfterFill);
  }
}
class LeaferData extends GroupData {
  __getInputData(names, options) {
    const data = super.__getInputData(names, options);
    canvasSizeAttrs.forEach((key) => delete data[key]);
    return data;
  }
}
class FrameData extends BoxData {
}
class LineData extends UIData {
}
class RectData extends UIData {
  get __boxStroke() {
    return !this.__pathInputed;
  }
}
class EllipseData extends UIData {
  get __boxStroke() {
    return !this.__pathInputed;
  }
}
class PolygonData extends UIData {
}
class StarData extends UIData {
}
class PathData extends UIData {
  get __pathInputed() {
    return 2;
  }
}
class PenData extends GroupData {
}
const fontWeightMap = {
  thin: 100,
  "extra-light": 200,
  light: 300,
  normal: 400,
  medium: 500,
  "semi-bold": 600,
  bold: 700,
  "extra-bold": 800,
  black: 900
};
class TextData extends UIData {
  get __useNaturalRatio() {
    return false;
  }
  setFontWeight(value) {
    if (isString(value)) {
      this.__setInput("fontWeight", value);
      value = fontWeightMap[value] || 400;
    } else if (this.__input)
      this.__removeInput("fontWeight");
    this._fontWeight = value;
  }
  setBoxStyle(value) {
    let t2 = this.__leaf, box2 = t2.__box;
    if (value) {
      const { boxStyle } = this;
      if (box2)
        for (let key in boxStyle)
          box2[key] = void 0;
      else
        box2 = t2.__box = UICreator.get("Rect", 0);
      const layout2 = t2.__layout, boxLayout = box2.__layout;
      if (!boxStyle)
        box2.parent = t2, box2.__world = t2.__world, boxLayout.boxBounds = layout2.boxBounds;
      box2.set(value);
      if (boxLayout.strokeChanged)
        layout2.strokeChange();
      if (boxLayout.renderChanged)
        layout2.renderChange();
      box2.__updateChange();
    } else if (box2) {
      t2.__box = box2.parent = null;
      box2.destroy();
    }
    this._boxStyle = value;
  }
}
class ImageData extends RectData {
  setUrl(value) {
    this.__setImageFill(value);
    this._url = value;
  }
  __setImageFill(value) {
    this.fill = value ? {
      type: "image",
      mode: "stretch",
      url: value
    } : void 0;
  }
  __getData() {
    const data = super.__getData();
    delete data.fill;
    return data;
  }
  __getInputData(names, options) {
    const data = super.__getInputData(names, options);
    delete data.fill;
    return data;
  }
}
class CanvasData extends RectData {
  get __isCanvas() {
    return true;
  }
  get __drawAfterFill() {
    return true;
  }
  __getInputData(names, options) {
    const data = super.__getInputData(names, options);
    data.url = this.__leaf.canvas.toDataURL("image/png");
    return data;
  }
}
const UIBounds = {
  __updateStrokeSpread() {
    let width = 0, boxWidth = 0;
    const data = this.__, { strokeAlign, __maxStrokeWidth: strokeWidth } = data, box2 = this.__box;
    if ((data.stroke || data.hitStroke === "all") && strokeWidth && strokeAlign !== "inside") {
      boxWidth = width = strokeAlign === "center" ? strokeWidth / 2 : strokeWidth;
      if (!data.__boxStroke) {
        const miterLimitAddWidth = data.__isLinePath ? 0 : 10 * width;
        const storkeCapAddWidth = data.strokeCap === "none" ? 0 : strokeWidth;
        width += Math.max(miterLimitAddWidth, storkeCapAddWidth);
      }
    }
    if (data.__useArrow)
      width += strokeWidth * 5;
    if (box2) {
      width = Math.max(box2.__layout.strokeSpread = box2.__updateStrokeSpread(), width);
      boxWidth = box2.__layout.strokeBoxSpread;
    }
    this.__layout.strokeBoxSpread = boxWidth;
    return width;
  },
  __updateRenderSpread() {
    let width = 0;
    const { shadow: shadow2, innerShadow: innerShadow2, blur: blur2, backgroundBlur: backgroundBlur2, filter, renderSpread } = this.__;
    if (shadow2)
      shadow2.forEach((item) => width = Math.max(width, Math.max(Math.abs(item.y), Math.abs(item.x)) + (item.spread > 0 ? item.spread : 0) + item.blur * 1.5));
    if (blur2)
      width = Math.max(width, blur2);
    if (filter)
      width += Filter.getSpread(filter);
    if (renderSpread)
      width += renderSpread;
    let shapeWidth = width = Math.ceil(width);
    if (innerShadow2)
      innerShadow2.forEach((item) => shapeWidth = Math.max(shapeWidth, Math.max(Math.abs(item.y), Math.abs(item.x)) + (item.spread < 0 ? -item.spread : 0) + item.blur * 1.5));
    if (backgroundBlur2)
      shapeWidth = Math.max(shapeWidth, backgroundBlur2);
    this.__layout.renderShapeSpread = shapeWidth;
    width += this.__layout.strokeSpread || 0;
    return this.__box ? Math.max(this.__box.__updateRenderSpread(), width) : width;
  }
};
const DragBoundsHelper = {
  getValidMove(content, dragBounds, dragBoundsType, move2, change) {
    const x = content.x + move2.x, y = content.y + move2.y, right2 = x + content.width, bottom2 = y + content.height;
    const boundsRight2 = dragBounds.x + dragBounds.width, boundsBottom2 = dragBounds.y + dragBounds.height;
    if (!change)
      move2 = Object.assign({}, move2);
    const isBiggerWidth = content.width > dragBounds.width;
    const isBiggerHeight = content.height > dragBounds.height;
    if (isBiggerWidth && dragBoundsType !== "outer") {
      if (x > dragBounds.x)
        move2.x += dragBounds.x - x;
      else if (right2 < boundsRight2)
        move2.x += boundsRight2 - right2;
    } else {
      if (x < dragBounds.x)
        move2.x += dragBounds.x - x;
      else if (right2 > boundsRight2)
        move2.x += boundsRight2 - right2;
    }
    if (isBiggerHeight && dragBoundsType !== "outer") {
      if (y > dragBounds.y)
        move2.y += dragBounds.y - y;
      else if (bottom2 < boundsBottom2)
        move2.y += boundsBottom2 - bottom2;
    } else {
      if (y < dragBounds.y)
        move2.y += dragBounds.y - y;
      else if (bottom2 > boundsBottom2)
        move2.y += boundsBottom2 - bottom2;
    }
    move2.x = MathHelper.float(move2.x);
    move2.y = MathHelper.float(move2.y);
    return move2;
  },
  axisMove(leaf2, move2) {
    const { draggable } = leaf2;
    if (draggable === "x")
      move2.y = 0;
    if (draggable === "y")
      move2.x = 0;
  },
  limitMove(leaf2, move2) {
    const { dragBounds, dragBoundsType } = leaf2;
    if (dragBounds)
      D$2.getValidMove(leaf2.__localBoxBounds, dragBounds === "parent" ? leaf2.parent.boxBounds : dragBounds, dragBoundsType, move2, true);
    D$2.axisMove(leaf2, move2);
  }
};
const D$2 = DragBoundsHelper;
const { stintSet: stintSet$1 } = DataHelper;
const UIRender = {
  __updateChange() {
    const data = this.__;
    if (data.__useStroke) {
      const useStroke = data.__useStroke = !!(data.stroke && data.strokeWidth);
      stintSet$1(this.__world, "half", useStroke && data.strokeAlign === "center" && data.strokeWidth % 2);
      stintSet$1(data, "__fillAfterStroke", useStroke && data.strokeAlign === "outside" && data.fill && !data.__isTransparentFill);
    }
    if (data.__useEffect) {
      const { shadow: shadow2, fill: fill2, stroke: stroke2 } = data, otherEffect = data.innerShadow || data.blur || data.backgroundBlur || data.filter;
      stintSet$1(data, "__isFastShadow", shadow2 && !otherEffect && shadow2.length < 2 && !shadow2[0].spread && fill2 && !data.__isTransparentFill && !(isArray(fill2) && fill2.length > 1) && (this.useFastShadow || !stroke2 || stroke2 && data.strokeAlign === "inside"));
      data.__useEffect = !!(shadow2 || otherEffect);
    }
    data.__checkSingle();
    stintSet$1(data, "__complex", data.__isFills || data.__isStrokes || data.cornerRadius || data.__useEffect);
  },
  __drawFast(canvas2, options) {
    drawFast(this, canvas2, options);
  },
  __draw(canvas2, options, originCanvas) {
    const data = this.__;
    if (data.__complex) {
      if (data.__needComputePaint)
        data.__computePaint();
      const { fill: fill2, stroke: stroke2, __drawAfterFill, __fillAfterStroke, __isFastShadow } = data;
      this.__drawRenderPath(canvas2);
      if (data.__useEffect && !__isFastShadow) {
        const shape2 = Paint.shape(this, canvas2, options);
        this.__nowWorld = this.__getNowWorld(options);
        const { shadow: shadow2, innerShadow: innerShadow2, filter } = data;
        if (shadow2)
          Effect.shadow(this, canvas2, shape2);
        if (__fillAfterStroke)
          data.__isStrokes ? Paint.strokes(stroke2, this, canvas2) : Paint.stroke(stroke2, this, canvas2);
        if (fill2)
          data.__isFills ? Paint.fills(fill2, this, canvas2) : Paint.fill(fill2, this, canvas2);
        if (__drawAfterFill)
          this.__drawAfterFill(canvas2, options);
        if (innerShadow2)
          Effect.innerShadow(this, canvas2, shape2);
        if (stroke2 && !__fillAfterStroke)
          data.__isStrokes ? Paint.strokes(stroke2, this, canvas2) : Paint.stroke(stroke2, this, canvas2);
        if (filter)
          Filter.apply(filter, this, this.__nowWorld, canvas2, originCanvas, shape2);
        if (shape2.worldCanvas)
          shape2.worldCanvas.recycle();
        shape2.canvas.recycle();
      } else {
        if (__fillAfterStroke)
          data.__isStrokes ? Paint.strokes(stroke2, this, canvas2) : Paint.stroke(stroke2, this, canvas2);
        if (__isFastShadow) {
          const shadow2 = data.shadow[0], { scaleX, scaleY } = this.getRenderScaleData(true, shadow2.scaleFixed);
          canvas2.save(), canvas2.setWorldShadow(shadow2.x * scaleX, shadow2.y * scaleY, shadow2.blur * scaleX, ColorConvert.string(shadow2.color));
        }
        if (fill2)
          data.__isFills ? Paint.fills(fill2, this, canvas2) : Paint.fill(fill2, this, canvas2);
        if (__isFastShadow)
          canvas2.restore();
        if (__drawAfterFill)
          this.__drawAfterFill(canvas2, options);
        if (stroke2 && !__fillAfterStroke)
          data.__isStrokes ? Paint.strokes(stroke2, this, canvas2) : Paint.stroke(stroke2, this, canvas2);
      }
    } else {
      if (data.__pathInputed)
        drawFast(this, canvas2, options);
      else
        this.__drawFast(canvas2, options);
    }
  },
  __drawShape(canvas2, options) {
    this.__drawRenderPath(canvas2);
    const data = this.__, { fill: fill2, stroke: stroke2 } = data;
    if (fill2 && !options.ignoreFill)
      data.__isAlphaPixelFill ? Paint.fills(fill2, this, canvas2) : Paint.fill("#000000", this, canvas2);
    if (data.__isCanvas)
      this.__drawAfterFill(canvas2, options);
    if (stroke2 && !options.ignoreStroke)
      data.__isAlphaPixelStroke ? Paint.strokes(stroke2, this, canvas2) : Paint.stroke("#000000", this, canvas2);
  },
  __drawAfterFill(canvas2, options) {
    if (this.__.__clipAfterFill) {
      canvas2.save();
      canvas2.clipUI(this);
      this.__drawContent(canvas2, options);
      canvas2.restore();
    } else
      this.__drawContent(canvas2, options);
  }
};
function drawFast(ui2, canvas2, options) {
  const { fill: fill2, stroke: stroke2, __drawAfterFill, __fillAfterStroke } = ui2.__;
  ui2.__drawRenderPath(canvas2);
  if (__fillAfterStroke)
    Paint.stroke(stroke2, ui2, canvas2);
  if (fill2)
    Paint.fill(fill2, ui2, canvas2);
  if (__drawAfterFill)
    ui2.__drawAfterFill(canvas2, options);
  if (stroke2 && !__fillAfterStroke)
    Paint.stroke(stroke2, ui2, canvas2);
}
const RectRender = {
  __drawFast(canvas2, options) {
    let { x, y, width, height } = this.__layout.boxBounds;
    const { fill: fill2, stroke: stroke2, __drawAfterFill } = this.__;
    if (fill2) {
      canvas2.fillStyle = fill2;
      canvas2.fillRect(x, y, width, height);
    }
    if (__drawAfterFill)
      this.__drawAfterFill(canvas2, options);
    if (stroke2) {
      const { strokeAlign, __strokeWidth: strokeWidth } = this.__;
      if (!strokeWidth)
        return;
      canvas2.setStroke(stroke2, strokeWidth, this.__);
      const half2 = strokeWidth / 2;
      switch (strokeAlign) {
        case "center":
          canvas2.strokeRect(0, 0, width, height);
          break;
        case "inside":
          width -= strokeWidth, height -= strokeWidth;
          if (width < 0 || height < 0) {
            canvas2.save();
            this.__clip(canvas2, options);
            canvas2.strokeRect(x + half2, y + half2, width, height);
            canvas2.restore();
          } else
            canvas2.strokeRect(x + half2, y + half2, width, height);
          break;
        case "outside":
          canvas2.strokeRect(x - half2, y - half2, width + strokeWidth, height + strokeWidth);
          break;
      }
    }
  }
};
var UI_1;
let UI = UI_1 = class UI2 extends Leaf {
  get app() {
    return this.leafer && this.leafer.app;
  }
  get isFrame() {
    return false;
  }
  set scale(value) {
    MathHelper.assignScale(this, value);
  }
  get scale() {
    return this.__.scale;
  }
  get isAutoWidth() {
    const t2 = this.__;
    return t2.__autoWidth || t2.autoWidth;
  }
  get isAutoHeight() {
    const t2 = this.__;
    return t2.__autoHeight || t2.autoHeight;
  }
  get pen() {
    const { path } = this.__;
    pen.set(this.path = path || []);
    if (!path)
      this.__drawPathByBox(pen);
    return pen;
  }
  constructor(data) {
    super(data);
  }
  reset(_data) {
  }
  set(data, transition) {
    if (data) {
      if (transition) {
        if (transition === "temp") {
          this.lockNormalStyle = true;
          Object.assign(this, data);
          this.lockNormalStyle = false;
        } else
          this.animate(data, transition);
      } else
        Object.assign(this, data);
    }
  }
  get(name) {
    return isString(name) ? this.__.__getInput(name) : this.__.__getInputData(name);
  }
  createProxyData() {
    return void 0;
  }
  find(_condition, _options) {
    return Plugin.need("find");
  }
  findTag(tag) {
    return this.find({
      tag
    });
  }
  findOne(_condition, _options) {
    return Plugin.need("find");
  }
  findId(id) {
    return this.findOne({
      id
    });
  }
  getPath(curve, pathForRender) {
    this.__layout.update();
    let path = pathForRender ? this.__.__pathForRender : this.__.path;
    if (!path)
      pen.set(path = []), this.__drawPathByBox(pen);
    return curve ? PathConvert.toCanvasData(path, true) : path;
  }
  getPathString(curve, pathForRender, floatLength) {
    return PathConvert.stringify(this.getPath(curve, pathForRender), floatLength);
  }
  load() {
    this.__.__computePaint();
  }
  __onUpdateSize() {
    if (this.__.__input) {
      const data = this.__;
      data.lazy && !this.__inLazyBounds && !Export.running ? data.__needComputePaint = true : data.__computePaint();
    }
  }
  __updateRenderPath() {
    const data = this.__;
    if (data.path) {
      data.__pathForRender = data.cornerRadius ? PathCorner.smooth(data.path, data.cornerRadius, data.cornerSmoothing) : data.path;
      if (data.__useArrow)
        PathArrow.addArrows(this, !data.cornerRadius);
    } else
      data.__pathForRender && (data.__pathForRender = void 0);
  }
  __drawRenderPath(canvas2) {
    canvas2.beginPath();
    this.__drawPathByData(canvas2, this.__.__pathForRender);
  }
  __drawPath(canvas2) {
    canvas2.beginPath();
    this.__drawPathByData(canvas2, this.__.path);
  }
  __drawPathByData(drawer, data) {
    data ? PathDrawer.drawPathByData(drawer, data) : this.__drawPathByBox(drawer);
  }
  __drawPathByBox(drawer) {
    const { x, y, width, height } = this.__layout.boxBounds;
    if (this.__.cornerRadius) {
      const { cornerRadius } = this.__;
      drawer.roundRect(x, y, width, height, isNumber(cornerRadius) ? [cornerRadius] : cornerRadius);
    } else
      drawer.rect(x, y, width, height);
  }
  drawImagePlaceholder(canvas2, _image) {
    Paint.fill(this.__.placeholderColor, this, canvas2);
  }
  animate(_keyframe, _options, _type, _isTemp) {
    return Plugin.need("animate");
  }
  killAnimate(_type, _nextStyle) {
  }
  export(_filename, _options) {
    return Plugin.need("export");
  }
  syncExport(_filename, _options) {
    return Plugin.need("export");
  }
  clone(data) {
    const json = DataHelper.clone(this.toJSON());
    if (data)
      Object.assign(json, data);
    return UI_1.one(json);
  }
  static one(data, x, y, width, height) {
    return UICreator.get(data.tag || this.prototype.__tag, data, x, y, width, height);
  }
  static registerUI() {
    registerUI()(this);
  }
  static registerData(data) {
    dataProcessor(data)(this.prototype);
  }
  static setEditConfig(_config) {
  }
  static setEditOuter(_toolName) {
  }
  static setEditInner(_editorName) {
  }
  destroy() {
    this.fill = this.stroke = null;
    if (this.__animate)
      this.killAnimate();
    super.destroy();
  }
};
__decorate([dataProcessor(UIData)], UI.prototype, "__", void 0);
__decorate([zoomLayerType()], UI.prototype, "zoomLayer", void 0);
__decorate([dataType("")], UI.prototype, "id", void 0);
__decorate([dataType("")], UI.prototype, "name", void 0);
__decorate([dataType("")], UI.prototype, "className", void 0);
__decorate([surfaceType("pass-through")], UI.prototype, "blendMode", void 0);
__decorate([opacityType(1)], UI.prototype, "opacity", void 0);
__decorate([visibleType(true)], UI.prototype, "visible", void 0);
__decorate([surfaceType(false)], UI.prototype, "locked", void 0);
__decorate([surfaceType(false)], UI.prototype, "dim", void 0);
__decorate([surfaceType(false)], UI.prototype, "dimskip", void 0);
__decorate([sortType(0)], UI.prototype, "zIndex", void 0);
__decorate([maskType(false)], UI.prototype, "mask", void 0);
__decorate([eraserType(false)], UI.prototype, "eraser", void 0);
__decorate([positionType(0, true)], UI.prototype, "x", void 0);
__decorate([positionType(0, true)], UI.prototype, "y", void 0);
__decorate([boundsType(100, true)], UI.prototype, "width", void 0);
__decorate([boundsType(100, true)], UI.prototype, "height", void 0);
__decorate([scaleType(1, true)], UI.prototype, "scaleX", void 0);
__decorate([scaleType(1, true)], UI.prototype, "scaleY", void 0);
__decorate([rotationType(0, true)], UI.prototype, "rotation", void 0);
__decorate([rotationType(0, true)], UI.prototype, "skewX", void 0);
__decorate([rotationType(0, true)], UI.prototype, "skewY", void 0);
__decorate([positionType(0, true)], UI.prototype, "offsetX", void 0);
__decorate([positionType(0, true)], UI.prototype, "offsetY", void 0);
__decorate([scrollType(0, true)], UI.prototype, "scrollX", void 0);
__decorate([scrollType(0, true)], UI.prototype, "scrollY", void 0);
__decorate([autoLayoutType()], UI.prototype, "origin", void 0);
__decorate([autoLayoutType()], UI.prototype, "around", void 0);
__decorate([dataType(false)], UI.prototype, "lazy", void 0);
__decorate([naturalBoundsType(1)], UI.prototype, "pixelRatio", void 0);
__decorate([affectRenderBoundsType(0)], UI.prototype, "renderSpread", void 0);
__decorate([pathInputType()], UI.prototype, "path", void 0);
__decorate([pathType()], UI.prototype, "windingRule", void 0);
__decorate([pathType(true)], UI.prototype, "closed", void 0);
__decorate([boundsType(0)], UI.prototype, "padding", void 0);
__decorate([boundsType(false)], UI.prototype, "lockRatio", void 0);
__decorate([boundsType()], UI.prototype, "widthRange", void 0);
__decorate([boundsType()], UI.prototype, "heightRange", void 0);
__decorate([dataType(false)], UI.prototype, "draggable", void 0);
__decorate([dataType()], UI.prototype, "dragBounds", void 0);
__decorate([dataType("auto")], UI.prototype, "dragBoundsType", void 0);
__decorate([dataType(false)], UI.prototype, "editable", void 0);
__decorate([hitType(true)], UI.prototype, "hittable", void 0);
__decorate([hitType("path")], UI.prototype, "hitFill", void 0);
__decorate([strokeType("path")], UI.prototype, "hitStroke", void 0);
__decorate([hitType(false)], UI.prototype, "hitBox", void 0);
__decorate([hitType(true)], UI.prototype, "hitChildren", void 0);
__decorate([hitType(true)], UI.prototype, "hitSelf", void 0);
__decorate([hitType()], UI.prototype, "hitRadius", void 0);
__decorate([cursorType("")], UI.prototype, "cursor", void 0);
__decorate([surfaceType()], UI.prototype, "fill", void 0);
__decorate([strokeType(void 0, true)], UI.prototype, "stroke", void 0);
__decorate([strokeType("inside")], UI.prototype, "strokeAlign", void 0);
__decorate([strokeType(1, true)], UI.prototype, "strokeWidth", void 0);
__decorate([strokeType(false)], UI.prototype, "strokeWidthFixed", void 0);
__decorate([strokeType("none")], UI.prototype, "strokeCap", void 0);
__decorate([strokeType("miter")], UI.prototype, "strokeJoin", void 0);
__decorate([strokeType()], UI.prototype, "dashPattern", void 0);
__decorate([strokeType(0)], UI.prototype, "dashOffset", void 0);
__decorate([strokeType(10)], UI.prototype, "miterLimit", void 0);
__decorate([pathType(0)], UI.prototype, "cornerRadius", void 0);
__decorate([pathType()], UI.prototype, "cornerSmoothing", void 0);
__decorate([effectType()], UI.prototype, "shadow", void 0);
__decorate([effectType()], UI.prototype, "innerShadow", void 0);
__decorate([effectType()], UI.prototype, "blur", void 0);
__decorate([effectType()], UI.prototype, "backgroundBlur", void 0);
__decorate([effectType()], UI.prototype, "grayscale", void 0);
__decorate([effectType()], UI.prototype, "filter", void 0);
__decorate([surfaceType()], UI.prototype, "placeholderColor", void 0);
__decorate([dataType(100)], UI.prototype, "placeholderDelay", void 0);
__decorate([dataType({})], UI.prototype, "data", void 0);
__decorate([rewrite(Leaf.prototype.reset)], UI.prototype, "reset", null);
UI = UI_1 = __decorate([useModule(UIBounds), useModule(UIRender), rewriteAble()], UI);
let Group = class Group2 extends UI {
  get __tag() {
    return "Group";
  }
  get isBranch() {
    return true;
  }
  constructor(data) {
    super(data);
  }
  reset(data) {
    this.__setBranch();
    super.reset(data);
  }
  __setBranch() {
    if (!this.children)
      this.children = [];
  }
  set(data, transition) {
    if (data) {
      if (data.children) {
        const { children } = data;
        delete data.children;
        this.children ? this.clear() : this.__setBranch();
        super.set(data, transition);
        children.forEach((child) => this.add(child));
        data.children = children;
      } else
        super.set(data, transition);
    }
  }
  toJSON(options) {
    const data = super.toJSON(options);
    if (!this.childlessJSON)
      data.children = this.children.map((child) => child.toJSON(options));
    return data;
  }
  pick(_hitPoint, _options) {
    return void 0;
  }
  addAt(child, index) {
    this.add(child, index);
  }
  addAfter(child, after) {
    this.add(child, this.children.indexOf(after) + 1);
  }
  addBefore(child, before) {
    this.add(child, this.children.indexOf(before));
  }
  add(_child, _index) {
  }
  addMany(..._children) {
  }
  remove(_child, _destroy) {
  }
  removeAll(_destroy) {
  }
  clear() {
  }
};
__decorate([dataProcessor(GroupData)], Group.prototype, "__", void 0);
__decorate([boundsType(0)], Group.prototype, "width", void 0);
__decorate([boundsType(0)], Group.prototype, "height", void 0);
Group = __decorate([useModule(Branch), registerUI()], Group);
var Leafer_1;
const debug$4 = Debug.get("Leafer");
exports.Leafer = Leafer_1 = class Leafer extends Group {
  get __tag() {
    return "Leafer";
  }
  get isApp() {
    return false;
  }
  get app() {
    return this.parent || this;
  }
  get isLeafer() {
    return true;
  }
  get imageReady() {
    return this.viewReady && Resource.isComplete;
  }
  get layoutLocked() {
    return !this.layouter.running;
  }
  get FPS() {
    return this.renderer ? this.renderer.FPS : 60;
  }
  get cursorPoint() {
    return this.interaction && this.interaction.hoverData || {
      x: this.width / 2,
      y: this.height / 2
    };
  }
  get clientBounds() {
    return this.canvas && this.canvas.getClientBounds(true) || getBoundsData();
  }
  constructor(userConfig, data) {
    super(data);
    this.config = {
      start: true,
      hittable: true,
      smooth: true,
      lazySpeard: 100
    };
    this.leafs = 0;
    this.__eventIds = [];
    this.__controllers = [];
    this.__readyWait = [];
    this.__viewReadyWait = [];
    this.__viewCompletedWait = [];
    this.__nextRenderWait = [];
    this.userConfig = userConfig;
    if (userConfig && (userConfig.view || userConfig.width))
      this.init(userConfig);
    Leafer_1.list.add(this);
  }
  init(userConfig, parentApp) {
    if (this.canvas)
      return;
    let start;
    const { config: config2 } = this;
    this.__setLeafer(this);
    if (parentApp) {
      this.parentApp = parentApp;
      this.__bindApp(parentApp);
      start = parentApp.running;
    }
    if (userConfig) {
      this.parent = parentApp;
      this.initType(userConfig.type);
      this.parent = void 0;
      DataHelper.assign(config2, userConfig);
    }
    const canvas2 = this.canvas = Creator.canvas(config2);
    this.__controllers.push(this.renderer = Creator.renderer(this, canvas2, config2), this.watcher = Creator.watcher(this, config2), this.layouter = Creator.layouter(this, config2));
    if (this.isApp)
      this.__setApp();
    this.__checkAutoLayout(config2, parentApp);
    this.view = canvas2.view;
    if (!parentApp) {
      this.selector = Creator.selector(this);
      this.interaction = Creator.interaction(this, canvas2, this.selector, config2);
      if (this.interaction) {
        this.__controllers.unshift(this.interaction);
        this.hitCanvasManager = Creator.hitCanvasManager();
      }
      this.canvasManager = new CanvasManager();
      start = config2.start;
    }
    this.hittable = config2.hittable;
    this.fill = config2.fill;
    this.canvasManager.add(canvas2);
    this.__listenEvents();
    if (start)
      this.__startTimer = setTimeout(this.start.bind(this));
    WaitHelper.run(this.__initWait);
    this.onInit();
  }
  onInit() {
  }
  initType(_type) {
  }
  set(data, transition) {
    this.waitInit(() => {
      super.set(data, transition);
    });
  }
  start() {
    clearTimeout(this.__startTimer);
    if (!this.running && this.canvas) {
      this.running = true;
      this.ready ? this.emitLeafer(LeaferEvent.RESTART) : this.emitLeafer(LeaferEvent.START);
      this.__controllers.forEach((item) => item.start());
      if (!this.isApp)
        this.renderer.render();
    }
  }
  stop() {
    clearTimeout(this.__startTimer);
    if (this.running && this.canvas) {
      this.__controllers.forEach((item) => item.stop());
      this.running = false;
      this.emitLeafer(LeaferEvent.STOP);
    }
  }
  unlockLayout() {
    this.layouter.start();
    this.updateLayout();
  }
  lockLayout() {
    this.updateLayout();
    this.layouter.stop();
  }
  resize(size) {
    const data = DataHelper.copyAttrs({}, size, canvasSizeAttrs);
    Object.keys(data).forEach((key) => this[key] = data[key]);
  }
  forceRender(bounds2, sync) {
    const { renderer } = this;
    if (renderer) {
      renderer.addBlock(bounds2 ? new Bounds(bounds2) : this.canvas.bounds);
      if (this.viewReady)
        sync ? renderer.render() : renderer.update();
    }
  }
  requestRender(change = false) {
    if (this.renderer)
      this.renderer.update(change);
  }
  updateCursor(cursor) {
    const i = this.interaction;
    if (i)
      cursor ? i.setCursor(cursor) : i.updateCursor();
  }
  updateLazyBounds() {
    this.lazyBounds = this.canvas.bounds.clone().spread(this.config.lazySpeard);
  }
  __doResize(size) {
    const { canvas: canvas2 } = this;
    if (!canvas2 || canvas2.isSameSize(size))
      return;
    const old = DataHelper.copyAttrs({}, this.canvas, canvasSizeAttrs);
    canvas2.resize(size);
    this.updateLazyBounds();
    this.__onResize(new ResizeEvent(size, old));
  }
  __onResize(event) {
    this.emitEvent(event);
    DataHelper.copyAttrs(this.__, event, canvasSizeAttrs);
    setTimeout(() => {
      if (this.canvasManager)
        this.canvasManager.clearRecycled();
    }, 0);
  }
  __setApp() {
  }
  __bindApp(app) {
    this.selector = app.selector;
    this.interaction = app.interaction;
    this.canvasManager = app.canvasManager;
    this.hitCanvasManager = app.hitCanvasManager;
  }
  __setLeafer(leafer2) {
    this.leafer = leafer2;
    this.__level = 1;
  }
  __checkAutoLayout(config2, parentApp) {
    if (!parentApp) {
      if (!config2.width || !config2.height)
        this.autoLayout = new AutoBounds(config2);
      this.canvas.startAutoLayout(this.autoLayout, this.__onResize.bind(this));
    }
  }
  __setAttr(attrName, newValue) {
    if (this.canvas) {
      if (canvasSizeAttrs.includes(attrName)) {
        this.__changeCanvasSize(attrName, newValue);
      } else if (attrName === "fill") {
        this.__changeFill(newValue);
      } else if (attrName === "hittable") {
        if (!this.parent)
          this.canvas.hittable = newValue;
      } else if (attrName === "zIndex") {
        this.canvas.zIndex = newValue;
        setTimeout(() => this.parent && this.parent.__updateSortChildren());
      }
    }
    return super.__setAttr(attrName, newValue);
  }
  __getAttr(attrName) {
    if (this.canvas && canvasSizeAttrs.includes(attrName))
      return this.canvas[attrName];
    return super.__getAttr(attrName);
  }
  __changeCanvasSize(attrName, newValue) {
    const data = DataHelper.copyAttrs({}, this.canvas, canvasSizeAttrs);
    data[attrName] = this.config[attrName] = newValue;
    if (newValue)
      this.canvas.stopAutoLayout();
    this.__doResize(data);
  }
  __changeFill(newValue) {
    this.config.fill = newValue;
    if (this.canvas.allowBackgroundColor)
      this.canvas.backgroundColor = newValue;
    else
      this.forceRender();
  }
  __onCreated() {
    this.created = true;
  }
  __onReady() {
    this.ready = true;
    this.emitLeafer(LeaferEvent.BEFORE_READY);
    this.emitLeafer(LeaferEvent.READY);
    this.emitLeafer(LeaferEvent.AFTER_READY);
    WaitHelper.run(this.__readyWait);
  }
  __onViewReady() {
    if (this.viewReady)
      return;
    this.viewReady = true;
    this.emitLeafer(LeaferEvent.VIEW_READY);
    WaitHelper.run(this.__viewReadyWait);
  }
  __onLayoutEnd() {
    const { grow, width: fixedWidth, height: fixedHeight } = this.config;
    if (grow) {
      let { width, height, pixelRatio } = this;
      const bounds2 = grow === "box" ? this.worldBoxBounds : this.__world;
      if (!fixedWidth)
        width = Math.max(1, bounds2.x + bounds2.width);
      if (!fixedHeight)
        height = Math.max(1, bounds2.y + bounds2.height);
      this.__doResize({
        width,
        height,
        pixelRatio
      });
    }
    if (!this.ready)
      this.__onReady();
  }
  __onNextRender() {
    if (this.viewReady) {
      WaitHelper.run(this.__nextRenderWait);
      const { imageReady } = this;
      if (imageReady && !this.viewCompleted)
        this.__checkViewCompleted();
      if (!imageReady) {
        this.viewCompleted = false;
        this.requestRender();
      }
    } else
      this.requestRender();
  }
  __checkViewCompleted(emit2 = true) {
    this.nextRender(() => {
      if (this.imageReady) {
        if (emit2)
          this.emitLeafer(LeaferEvent.VIEW_COMPLETED);
        WaitHelper.run(this.__viewCompletedWait);
        this.viewCompleted = true;
      }
    });
  }
  __onWatchData() {
    if (this.watcher.childrenChanged && this.interaction) {
      this.nextRender(() => this.interaction.updateCursor());
    }
  }
  waitInit(item, bind) {
    if (bind)
      item = item.bind(bind);
    if (!this.__initWait)
      this.__initWait = [];
    this.canvas ? item() : this.__initWait.push(item);
  }
  waitReady(item, bind) {
    if (bind)
      item = item.bind(bind);
    this.ready ? item() : this.__readyWait.push(item);
  }
  waitViewReady(item, bind) {
    if (bind)
      item = item.bind(bind);
    this.viewReady ? item() : this.__viewReadyWait.push(item);
  }
  waitViewCompleted(item, bind) {
    if (bind)
      item = item.bind(bind);
    this.__viewCompletedWait.push(item);
    if (this.viewCompleted)
      this.__checkViewCompleted(false);
    else if (!this.running)
      this.start();
  }
  nextRender(item, bind, off2) {
    if (bind)
      item = item.bind(bind);
    const list2 = this.__nextRenderWait;
    if (off2) {
      for (let i = 0; i < list2.length; i++) {
        if (list2[i] === item) {
          list2.splice(i, 1);
          break;
        }
      }
    } else
      list2.push(item);
    this.requestRender();
  }
  zoom(_zoomType, _optionsOrPadding, _scroll, _transition) {
    return Plugin.need("view");
  }
  getValidMove(moveX, moveY, _checkLimit) {
    return {
      x: moveX,
      y: moveY
    };
  }
  getValidScale(changeScale) {
    return changeScale;
  }
  getWorldPointByClient(clientPoint, updateClient) {
    return this.interaction && this.interaction.getLocal(clientPoint, updateClient);
  }
  getPagePointByClient(clientPoint, updateClient) {
    return this.getPagePoint(this.getWorldPointByClient(clientPoint, updateClient));
  }
  getClientPointByWorld(worldPoint) {
    const { x, y } = this.clientBounds;
    return {
      x: x + worldPoint.x,
      y: y + worldPoint.y
    };
  }
  updateClientBounds() {
    this.canvas && this.canvas.updateClientBounds();
  }
  receiveEvent(_event) {
  }
  emitLeafer(type) {
    this.emitEvent(new LeaferEvent(type, this));
  }
  __listenEvents() {
    const runId = Run.start("FirstCreate " + this.innerName);
    this.once([[LeaferEvent.START, () => Run.end(runId)], [LayoutEvent.START, this.updateLazyBounds, this], [RenderEvent.START, this.__onCreated, this], [RenderEvent.END, this.__onViewReady, this]]);
    this.__eventIds.push(this.on_([[WatchEvent.DATA, this.__onWatchData, this], [LayoutEvent.END, this.__onLayoutEnd, this], [RenderEvent.NEXT, this.__onNextRender, this]]));
  }
  __removeListenEvents() {
    this.off_(this.__eventIds);
  }
  destroy(sync) {
    const doDestory = () => {
      if (!this.destroyed) {
        Leafer_1.list.remove(this);
        try {
          this.stop();
          this.emitLeafer(LeaferEvent.END);
          this.__removeListenEvents();
          this.__controllers.forEach((item) => !(this.parent && item === this.interaction) && item.destroy());
          this.__controllers.length = 0;
          if (!this.parent) {
            if (this.selector)
              this.selector.destroy();
            if (this.hitCanvasManager)
              this.hitCanvasManager.destroy();
            this.canvasManager.destroy();
          }
          this.canvas.destroy();
          this.config.view = this.view = this.parentApp = null;
          if (this.userConfig)
            this.userConfig.view = null;
          super.destroy();
          setTimeout(() => {
            ImageManager.clearRecycled();
          }, 100);
        } catch (e) {
          debug$4.error(e);
        }
      }
    };
    sync ? doDestory() : setTimeout(doDestory);
  }
};
exports.Leafer.list = new LeafList();
__decorate([dataProcessor(LeaferData)], exports.Leafer.prototype, "__", void 0);
__decorate([boundsType()], exports.Leafer.prototype, "pixelRatio", void 0);
exports.Leafer = Leafer_1 = __decorate([registerUI()], exports.Leafer);
let Rect = class Rect2 extends UI {
  get __tag() {
    return "Rect";
  }
  constructor(data) {
    super(data);
  }
};
__decorate([dataProcessor(RectData)], Rect.prototype, "__", void 0);
Rect = __decorate([useModule(RectRender), rewriteAble(), registerUI()], Rect);
const { add, includes: includes$1, scroll } = BoundsHelper;
const rect$1 = Rect.prototype, group = Group.prototype;
let Box = class Box2 extends Group {
  get __tag() {
    return "Box";
  }
  get isBranchLeaf() {
    return true;
  }
  constructor(data) {
    super(data);
    this.__layout.renderChanged || this.__layout.renderChange();
  }
  __updateStrokeSpread() {
    return 0;
  }
  __updateRectRenderSpread() {
    return 0;
  }
  __updateRenderSpread() {
    return this.__updateRectRenderSpread() || -1;
  }
  __updateRectBoxBounds() {
  }
  __updateBoxBounds(_secondLayout) {
    if (this.children.length && !this.pathInputed) {
      const data = this.__;
      if (data.__autoSide) {
        if (data.__hasSurface)
          this.__extraUpdate();
        super.__updateBoxBounds();
        const { boxBounds } = this.__layout;
        if (!data.__autoSize) {
          if (data.__autoWidth) {
            boxBounds.width += boxBounds.x, boxBounds.x = 0;
            boxBounds.height = data.height, boxBounds.y = 0;
          } else {
            boxBounds.height += boxBounds.y, boxBounds.y = 0;
            boxBounds.width = data.width, boxBounds.x = 0;
          }
        }
        this.__updateNaturalSize();
      } else
        this.__updateRectBoxBounds();
    } else
      this.__updateRectBoxBounds();
  }
  __updateStrokeBounds() {
  }
  __updateRenderBounds() {
    let isOverflow, isScrollMode;
    if (this.children.length) {
      const data = this.__, layout2 = this.__layout, { renderBounds, boxBounds } = layout2, { overflow } = data;
      const childrenRenderBounds = layout2.childrenRenderBounds || (layout2.childrenRenderBounds = getBoundsData());
      super.__updateRenderBounds(childrenRenderBounds);
      if (isScrollMode = overflow.includes("scroll")) {
        add(childrenRenderBounds, boxBounds);
        scroll(childrenRenderBounds, data);
      }
      this.__updateRectRenderBounds();
      isOverflow = !includes$1(boxBounds, childrenRenderBounds);
      if (isOverflow && overflow === "show")
        add(renderBounds, childrenRenderBounds);
    } else
      this.__updateRectRenderBounds();
    DataHelper.stintSet(this, "isOverflow", isOverflow);
    this.__checkScroll(isScrollMode);
  }
  __updateRectRenderBounds() {
  }
  __checkScroll(_isScrollMode) {
  }
  __updateRectChange() {
  }
  __updateChange() {
    super.__updateChange();
    this.__updateRectChange();
  }
  __renderRect(_canvas, _options) {
  }
  __renderGroup(_canvas, _options) {
  }
  __render(canvas2, options) {
    if (this.__.__drawAfterFill) {
      this.__renderRect(canvas2, options);
    } else {
      this.__renderRect(canvas2, options);
      if (this.children.length)
        this.__renderGroup(canvas2, options);
    }
    if (this.hasScroller)
      this.scroller.__render(canvas2, options);
  }
  __drawContent(canvas2, options) {
    this.__renderGroup(canvas2, options);
    if (this.__.__useStroke || this.__.__useEffect) {
      canvas2.setWorld(this.__nowWorld);
      this.__drawRenderPath(canvas2);
    }
  }
};
__decorate([dataProcessor(BoxData)], Box.prototype, "__", void 0);
__decorate([boundsType(100)], Box.prototype, "width", void 0);
__decorate([boundsType(100)], Box.prototype, "height", void 0);
__decorate([dataType(false)], Box.prototype, "resizeChildren", void 0);
__decorate([affectRenderBoundsType("show")], Box.prototype, "overflow", void 0);
__decorate([rewrite(rect$1.__updateStrokeSpread)], Box.prototype, "__updateStrokeSpread", null);
__decorate([rewrite(rect$1.__updateRenderSpread)], Box.prototype, "__updateRectRenderSpread", null);
__decorate([rewrite(rect$1.__updateBoxBounds)], Box.prototype, "__updateRectBoxBounds", null);
__decorate([rewrite(rect$1.__updateStrokeBounds)], Box.prototype, "__updateStrokeBounds", null);
__decorate([rewrite(rect$1.__updateRenderBounds)], Box.prototype, "__updateRectRenderBounds", null);
__decorate([rewrite(rect$1.__updateChange)], Box.prototype, "__updateRectChange", null);
__decorate([rewrite(rect$1.__render)], Box.prototype, "__renderRect", null);
__decorate([rewrite(group.__render)], Box.prototype, "__renderGroup", null);
Box = __decorate([rewriteAble(), registerUI()], Box);
let Frame = class Frame2 extends Box {
  get __tag() {
    return "Frame";
  }
  get isFrame() {
    return true;
  }
  constructor(data) {
    super(data);
  }
};
__decorate([dataProcessor(FrameData)], Frame.prototype, "__", void 0);
__decorate([surfaceType("#FFFFFF")], Frame.prototype, "fill", void 0);
__decorate([affectRenderBoundsType("hide")], Frame.prototype, "overflow", void 0);
Frame = __decorate([registerUI()], Frame);
const { moveTo: moveTo$3, closePath: closePath$2, ellipse } = PathCommandDataHelper;
let Ellipse = class Ellipse2 extends UI {
  get __tag() {
    return "Ellipse";
  }
  constructor(data) {
    super(data);
  }
  __updatePath() {
    const { width, height, innerRadius, startAngle, endAngle } = this.__;
    const rx = width / 2, ry = height / 2;
    const path = this.__.path = [];
    if (innerRadius) {
      if (startAngle || endAngle) {
        if (innerRadius < 1)
          ellipse(path, rx, ry, rx * innerRadius, ry * innerRadius, 0, startAngle, endAngle, false);
        ellipse(path, rx, ry, rx, ry, 0, endAngle, startAngle, true);
        if (innerRadius < 1)
          closePath$2(path);
      } else {
        if (innerRadius < 1) {
          ellipse(path, rx, ry, rx * innerRadius, ry * innerRadius);
          moveTo$3(path, width, ry);
        }
        ellipse(path, rx, ry, rx, ry, 0, 360, 0, true);
      }
      if (Platform.ellipseToCurve)
        this.__.path = this.getPath(true);
    } else {
      if (startAngle || endAngle) {
        moveTo$3(path, rx, ry);
        ellipse(path, rx, ry, rx, ry, 0, startAngle, endAngle, false);
        closePath$2(path);
      } else {
        ellipse(path, rx, ry, rx, ry);
      }
    }
  }
};
__decorate([dataProcessor(EllipseData)], Ellipse.prototype, "__", void 0);
__decorate([pathType(0)], Ellipse.prototype, "innerRadius", void 0);
__decorate([pathType(0)], Ellipse.prototype, "startAngle", void 0);
__decorate([pathType(0)], Ellipse.prototype, "endAngle", void 0);
Ellipse = __decorate([registerUI()], Ellipse);
const { moveTo: moveTo$2, lineTo: lineTo$2, drawPoints: drawPoints$1 } = PathCommandDataHelper;
const { rotate: rotate$3, getAngle: getAngle$2, getDistance: getDistance$2, defaultPoint } = PointHelper;
const { toBounds: toBounds$1 } = PathBounds;
let Line = class Line2 extends UI {
  get __tag() {
    return "Line";
  }
  get toPoint() {
    const { width, rotation } = this.__;
    const to = getPointData();
    if (width)
      to.x = width;
    if (rotation)
      rotate$3(to, rotation);
    return to;
  }
  set toPoint(value) {
    this.width = getDistance$2(defaultPoint, value);
    this.rotation = getAngle$2(defaultPoint, value);
    if (this.height)
      this.height = 0;
  }
  constructor(data) {
    super(data);
  }
  __updatePath() {
    const data = this.__;
    const path = data.path = [];
    if (data.points) {
      drawPoints$1(path, data.points, false, data.closed);
    } else {
      moveTo$2(path, 0, 0);
      lineTo$2(path, this.width, 0);
    }
  }
  __updateRenderPath() {
    const data = this.__;
    if (!this.pathInputed && data.points && data.curve) {
      drawPoints$1(data.__pathForRender = [], data.points, data.curve, data.closed);
      if (data.__useArrow)
        PathArrow.addArrows(this, false);
    } else
      super.__updateRenderPath();
  }
  __updateBoxBounds() {
    if (this.points) {
      toBounds$1(this.__.__pathForRender, this.__layout.boxBounds);
    } else
      super.__updateBoxBounds();
  }
};
__decorate([dataProcessor(LineData)], Line.prototype, "__", void 0);
__decorate([affectStrokeBoundsType("center")], Line.prototype, "strokeAlign", void 0);
__decorate([boundsType(0)], Line.prototype, "height", void 0);
__decorate([pathType()], Line.prototype, "points", void 0);
__decorate([pathType(0)], Line.prototype, "curve", void 0);
__decorate([pathType(false)], Line.prototype, "closed", void 0);
Line = __decorate([registerUI()], Line);
const { sin: sin$1, cos: cos$1, PI: PI$1 } = Math;
const { moveTo: moveTo$1, lineTo: lineTo$1, closePath: closePath$1, drawPoints } = PathCommandDataHelper;
const line = Line.prototype;
let Polygon = class Polygon2 extends UI {
  get __tag() {
    return "Polygon";
  }
  constructor(data) {
    super(data);
  }
  __updatePath() {
    const path = this.__.path = [];
    if (this.__.points) {
      drawPoints(path, this.__.points, false, true);
    } else {
      const { width, height, sides } = this.__;
      const rx = width / 2, ry = height / 2;
      moveTo$1(path, rx, 0);
      for (let i = 1; i < sides; i++) {
        lineTo$1(path, rx + rx * sin$1(i * 2 * PI$1 / sides), ry - ry * cos$1(i * 2 * PI$1 / sides));
      }
      closePath$1(path);
    }
  }
  __updateRenderPath() {
  }
  __updateBoxBounds() {
  }
};
__decorate([dataProcessor(PolygonData)], Polygon.prototype, "__", void 0);
__decorate([pathType(3)], Polygon.prototype, "sides", void 0);
__decorate([pathType()], Polygon.prototype, "points", void 0);
__decorate([pathType(0)], Polygon.prototype, "curve", void 0);
__decorate([rewrite(line.__updateRenderPath)], Polygon.prototype, "__updateRenderPath", null);
__decorate([rewrite(line.__updateBoxBounds)], Polygon.prototype, "__updateBoxBounds", null);
Polygon = __decorate([rewriteAble(), registerUI()], Polygon);
const { sin, cos, PI } = Math;
const { moveTo, lineTo, closePath } = PathCommandDataHelper;
let Star = class Star2 extends UI {
  get __tag() {
    return "Star";
  }
  constructor(data) {
    super(data);
  }
  __updatePath() {
    const { width, height, corners, innerRadius } = this.__;
    const rx = width / 2, ry = height / 2;
    const path = this.__.path = [];
    moveTo(path, rx, 0);
    for (let i = 1; i < corners * 2; i++) {
      lineTo(path, rx + (i % 2 === 0 ? rx : rx * innerRadius) * sin(i * PI / corners), ry - (i % 2 === 0 ? ry : ry * innerRadius) * cos(i * PI / corners));
    }
    closePath(path);
  }
};
__decorate([dataProcessor(StarData)], Star.prototype, "__", void 0);
__decorate([pathType(5)], Star.prototype, "corners", void 0);
__decorate([pathType(0.382)], Star.prototype, "innerRadius", void 0);
Star = __decorate([registerUI()], Star);
let Image = class Image2 extends Rect {
  get __tag() {
    return "Image";
  }
  get ready() {
    const { image: image2 } = this;
    return image2 && image2.ready;
  }
  get image() {
    const { fill: fill2 } = this.__;
    return isArray(fill2) && fill2[0].image;
  }
  constructor(data) {
    super(data);
  }
};
__decorate([dataProcessor(ImageData)], Image.prototype, "__", void 0);
__decorate([boundsType("")], Image.prototype, "url", void 0);
Image = __decorate([registerUI()], Image);
let Canvas2 = class Canvas3 extends Rect {
  get __tag() {
    return "Canvas";
  }
  get context() {
    return this.canvas.context;
  }
  get ready() {
    return !this.url;
  }
  constructor(data) {
    super(data);
    this.canvas = Creator.canvas(this.__);
    if (data && data.url)
      this.drawImage(data.url);
  }
  drawImage(url) {
    new LeaferImage({
      url
    }).load((image2) => {
      this.context.drawImage(image2.view, 0, 0);
      this.url = void 0;
      this.paint();
      this.emitEvent(new ImageEvent(ImageEvent.LOADED, {
        image: image2
      }));
    });
  }
  draw(ui2, offset, scale2, rotation) {
    const matrix2 = new Matrix(ui2.worldTransform).invert();
    const m2 = new Matrix();
    if (offset)
      m2.translate(offset.x, offset.y);
    if (scale2)
      isNumber(scale2) ? m2.scale(scale2) : m2.scale(scale2.x, scale2.y);
    if (rotation)
      m2.rotate(rotation);
    matrix2.multiplyParent(m2);
    ui2.__render(this.canvas, {
      matrix: matrix2.withScale()
    });
    this.paint();
  }
  paint() {
    this.forceRender();
  }
  __drawContent(canvas2, _options) {
    const { width, height } = this.__, { view } = this.canvas;
    canvas2.drawImage(view, 0, 0, view.width, view.height, 0, 0, width, height);
  }
  __updateSize() {
    const { canvas: canvas2 } = this;
    if (canvas2) {
      const { smooth, safeResize } = this.__;
      canvas2.resize(this.__, safeResize);
      if (canvas2.smooth !== smooth)
        canvas2.smooth = smooth;
    }
  }
  destroy() {
    if (this.canvas) {
      this.canvas.destroy();
      this.canvas = null;
    }
    super.destroy();
  }
};
__decorate([dataProcessor(CanvasData)], Canvas2.prototype, "__", void 0);
__decorate([resizeType(100)], Canvas2.prototype, "width", void 0);
__decorate([resizeType(100)], Canvas2.prototype, "height", void 0);
__decorate([resizeType(1)], Canvas2.prototype, "pixelRatio", void 0);
__decorate([resizeType(true)], Canvas2.prototype, "smooth", void 0);
__decorate([dataType(false)], Canvas2.prototype, "safeResize", void 0);
__decorate([resizeType()], Canvas2.prototype, "contextSettings", void 0);
Canvas2 = __decorate([registerUI()], Canvas2);
const { copyAndSpread, includes, spread, setList } = BoundsHelper;
exports.Text = class Text extends UI {
  get __tag() {
    return "Text";
  }
  get textDrawData() {
    this.updateLayout();
    return this.__.__textDrawData;
  }
  constructor(data) {
    super(data);
  }
  __updateTextDrawData() {
    const data = this.__;
    const { lineHeight, letterSpacing, fontFamily, fontSize, fontWeight, italic, textCase, textOverflow, padding } = data;
    data.__lineHeight = UnitConvert.number(lineHeight, fontSize);
    data.__letterSpacing = UnitConvert.number(letterSpacing, fontSize);
    data.__padding = padding ? MathHelper.fourNumber(padding) : void 0;
    data.__baseLine = data.__lineHeight - (data.__lineHeight - fontSize * 0.7) / 2;
    data.__font = `${italic ? "italic " : ""}${textCase === "small-caps" ? "small-caps " : ""}${fontWeight !== "normal" ? fontWeight + " " : ""}${fontSize || 12}px ${fontFamily || "caption"}`;
    data.__clipText = textOverflow !== "show" && !data.__autoSize;
    data.__textDrawData = TextConvert.getDrawData((data.__isPlacehold = data.placeholder && data.text === "") ? data.placeholder : data.text, this.__);
  }
  __updateBoxBounds() {
    const data = this.__;
    const layout2 = this.__layout;
    const { fontSize, italic, padding, __autoWidth: autoWidth, __autoHeight: autoHeight } = data;
    this.__updateTextDrawData();
    const { bounds: contentBounds } = data.__textDrawData;
    const b = layout2.boxBounds;
    layout2.contentBounds = contentBounds;
    if (data.__lineHeight < fontSize)
      spread(contentBounds, fontSize / 2);
    if (autoWidth || autoHeight) {
      b.x = autoWidth ? contentBounds.x : 0;
      b.y = autoHeight ? contentBounds.y : 0;
      b.width = autoWidth ? contentBounds.width : data.width;
      b.height = autoHeight ? contentBounds.height : data.height;
      if (padding) {
        const [top2, right2, bottom2, left2] = data.__padding;
        if (autoWidth)
          b.x -= left2, b.width += right2 + left2;
        if (autoHeight)
          b.y -= top2, b.height += bottom2 + top2;
      }
      this.__updateNaturalSize();
    } else
      super.__updateBoxBounds();
    if (italic)
      b.width += fontSize * 0.16;
    DataHelper.stintSet(this, "isOverflow", !includes(b, contentBounds));
    if (this.isOverflow)
      setList(data.__textBoxBounds = {}, [b, contentBounds]), layout2.renderChanged = true;
    else
      data.__textBoxBounds = b;
  }
  __onUpdateSize() {
    if (this.__box)
      this.__box.__onUpdateSize();
    super.__onUpdateSize();
  }
  __updateRenderSpread() {
    let width = super.__updateRenderSpread();
    if (!width)
      width = this.isOverflow ? 1 : 0;
    return width;
  }
  __updateRenderBounds() {
    const { renderBounds, renderSpread } = this.__layout;
    copyAndSpread(renderBounds, this.__.__textBoxBounds, renderSpread);
    if (this.__box)
      this.__box.__layout.renderBounds = renderBounds;
  }
  __drawRenderPath(canvas2) {
    canvas2.font = this.__.__font;
  }
  __draw(canvas2, options, originCanvas) {
    const box2 = this.__box;
    if (box2)
      box2.__nowWorld = this.__nowWorld, box2.__draw(canvas2, options, originCanvas);
    if (this.textEditing && !options.exporting)
      return;
    super.__draw(canvas2, options, originCanvas);
  }
  __drawShape(canvas2, options) {
    if (options.shape)
      this.__box && this.__box.__drawShape(canvas2, options);
    super.__drawShape(canvas2, options);
  }
  destroy() {
    if (this.boxStyle)
      this.boxStyle = null;
    super.destroy();
  }
};
__decorate([dataProcessor(TextData)], exports.Text.prototype, "__", void 0);
__decorate([boundsType(0)], exports.Text.prototype, "width", void 0);
__decorate([boundsType(0)], exports.Text.prototype, "height", void 0);
__decorate([surfaceType()], exports.Text.prototype, "boxStyle", void 0);
__decorate([dataType(false)], exports.Text.prototype, "resizeFontSize", void 0);
__decorate([surfaceType("#000000")], exports.Text.prototype, "fill", void 0);
__decorate([affectStrokeBoundsType("outside")], exports.Text.prototype, "strokeAlign", void 0);
__decorate([hitType("all")], exports.Text.prototype, "hitFill", void 0);
__decorate([boundsType("")], exports.Text.prototype, "text", void 0);
__decorate([boundsType("")], exports.Text.prototype, "placeholder", void 0);
__decorate([boundsType("caption")], exports.Text.prototype, "fontFamily", void 0);
__decorate([boundsType(12)], exports.Text.prototype, "fontSize", void 0);
__decorate([boundsType("normal")], exports.Text.prototype, "fontWeight", void 0);
__decorate([boundsType(false)], exports.Text.prototype, "italic", void 0);
__decorate([boundsType("none")], exports.Text.prototype, "textCase", void 0);
__decorate([boundsType("none")], exports.Text.prototype, "textDecoration", void 0);
__decorate([boundsType(0)], exports.Text.prototype, "letterSpacing", void 0);
__decorate([boundsType({
  type: "percent",
  value: 1.5
})], exports.Text.prototype, "lineHeight", void 0);
__decorate([boundsType(0)], exports.Text.prototype, "paraIndent", void 0);
__decorate([boundsType(0)], exports.Text.prototype, "paraSpacing", void 0);
__decorate([boundsType("x")], exports.Text.prototype, "writingMode", void 0);
__decorate([boundsType("left")], exports.Text.prototype, "textAlign", void 0);
__decorate([boundsType("top")], exports.Text.prototype, "verticalAlign", void 0);
__decorate([boundsType(true)], exports.Text.prototype, "autoSizeAlign", void 0);
__decorate([boundsType("normal")], exports.Text.prototype, "textWrap", void 0);
__decorate([boundsType("show")], exports.Text.prototype, "textOverflow", void 0);
__decorate([surfaceType(false)], exports.Text.prototype, "textEditing", void 0);
exports.Text = __decorate([registerUI()], exports.Text);
exports.Path = class Path extends UI {
  get __tag() {
    return "Path";
  }
  constructor(data) {
    super(data);
  }
};
__decorate([dataProcessor(PathData)], exports.Path.prototype, "__", void 0);
__decorate([affectStrokeBoundsType("center")], exports.Path.prototype, "strokeAlign", void 0);
exports.Path = __decorate([registerUI()], exports.Path);
let Pen = class Pen2 extends Group {
  get __tag() {
    return "Pen";
  }
  constructor(data) {
    super(data);
  }
  setStyle(data) {
    const path = this.pathElement = new exports.Path(data);
    this.pathStyle = data;
    this.__path = path.path || (path.path = []);
    this.add(path);
    return this;
  }
  beginPath() {
    return this;
  }
  moveTo(_x, _y) {
    return this;
  }
  lineTo(_x, _y) {
    return this;
  }
  bezierCurveTo(_x1, _y1, _x2, _y2, _x, _y) {
    return this;
  }
  quadraticCurveTo(_x1, _y1, _x, _y) {
    return this;
  }
  closePath() {
    return this;
  }
  rect(_x, _y, _width, _height) {
    return this;
  }
  roundRect(_x, _y, _width, _height, _cornerRadius) {
    return this;
  }
  ellipse(_x, _y, _radiusX, _radiusY, _rotation, _startAngle, _endAngle, _anticlockwise) {
    return this;
  }
  arc(_x, _y, _radius, _startAngle, _endAngle, _anticlockwise) {
    return this;
  }
  arcTo(_x1, _y1, _x2, _y2, _radius) {
    return this;
  }
  drawEllipse(_x, _y, _radiusX, _radiusY, _rotation, _startAngle, _endAngle, _anticlockwise) {
    return this;
  }
  drawArc(_x, _y, _radius, _startAngle, _endAngle, _anticlockwise) {
    return this;
  }
  drawPoints(_points, _curve, _close) {
    return this;
  }
  clearPath() {
    return this;
  }
  paint() {
    if (!this.pathElement.__layout.boxChanged)
      this.pathElement.forceUpdate("path");
  }
};
__decorate([dataProcessor(PenData)], Pen.prototype, "__", void 0);
__decorate([penPathType()], Pen.prototype, "path", void 0);
Pen = __decorate([useModule(PathCreator, ["set", "path", "paint"]), registerUI()], Pen);
function penPathType() {
  return (target, key) => {
    defineKey(target, key, {
      get() {
        return this.__path;
      }
    });
  };
}
let App = class App2 extends exports.Leafer {
  get __tag() {
    return "App";
  }
  get isApp() {
    return true;
  }
  constructor(userConfig, data) {
    super(userConfig, data);
  }
  init(userConfig, parentApp) {
    super.init(userConfig, parentApp);
    if (userConfig) {
      const { ground, tree, sky, editor } = userConfig;
      if (ground)
        this.ground = this.addLeafer(ground);
      if (tree || editor)
        this.tree = this.addLeafer(tree || {
          type: userConfig.type || "design"
        });
      if (sky || editor)
        this.sky = this.addLeafer(sky);
      if (editor)
        Creator.editor(editor, this);
    }
  }
  __setApp() {
    const { canvas: canvas2 } = this;
    const { realCanvas, view } = this.config;
    if (realCanvas || view === this.canvas.view || !canvas2.parentView)
      this.realCanvas = true;
    else
      canvas2.unrealCanvas();
    this.leafer = this;
    this.watcher.disable();
    this.layouter.disable();
  }
  __updateLocalBounds() {
    this.forEach((leafer2) => leafer2.updateLayout());
    super.__updateLocalBounds();
  }
  start() {
    super.start();
    this.forEach((leafer2) => leafer2.start());
  }
  stop() {
    this.forEach((leafer2) => leafer2.stop());
    super.stop();
  }
  unlockLayout() {
    super.unlockLayout();
    this.forEach((leafer2) => leafer2.unlockLayout());
  }
  lockLayout() {
    super.lockLayout();
    this.forEach((leafer2) => leafer2.lockLayout());
  }
  forceRender(bounds2, sync) {
    this.forEach((leafer2) => leafer2.forceRender(bounds2, sync));
  }
  addLeafer(merge) {
    const leafer2 = new exports.Leafer(merge);
    this.add(leafer2);
    return leafer2;
  }
  add(leafer2, index) {
    if (!leafer2.view) {
      if (this.realCanvas && !this.canvas.bounds) {
        setTimeout(() => this.add(leafer2, index), 10);
        return;
      }
      leafer2.init(this.__getChildConfig(leafer2.userConfig), this);
    }
    super.add(leafer2, index);
    if (!isUndefined(index))
      leafer2.canvas.childIndex = index;
    this.__listenChildEvents(leafer2);
  }
  forEach(fn) {
    this.children.forEach(fn);
  }
  __onCreated() {
    this.created = this.children.every((child) => child.created);
  }
  __onReady() {
    if (this.children.every((child) => child.ready))
      super.__onReady();
  }
  __onViewReady() {
    if (this.children.every((child) => child.viewReady))
      super.__onViewReady();
  }
  __onChildRenderEnd(e) {
    this.renderer.addBlock(e.renderBounds);
    if (this.viewReady)
      this.renderer.update();
  }
  __render(canvas2, options) {
    if (canvas2.context)
      this.forEach((leafer2) => options.matrix ? leafer2.__render(canvas2, options) : canvas2.copyWorld(leafer2.canvas, options.bounds));
  }
  __onResize(event) {
    this.forEach((leafer2) => leafer2.resize(event));
    super.__onResize(event);
  }
  updateLayout() {
    this.forEach((leafer2) => leafer2.updateLayout());
  }
  __getChildConfig(userConfig) {
    const config2 = Object.assign({}, this.config);
    config2.hittable = config2.realCanvas = void 0;
    if (userConfig)
      DataHelper.assign(config2, userConfig);
    if (this.autoLayout)
      DataHelper.copyAttrs(config2, this, canvasSizeAttrs);
    config2.view = this.realCanvas ? void 0 : this.view;
    config2.fill = void 0;
    return config2;
  }
  __listenChildEvents(leafer2) {
    leafer2.once([[LayoutEvent.END, this.__onReady, this], [RenderEvent.START, this.__onCreated, this], [RenderEvent.END, this.__onViewReady, this]]);
    if (this.realCanvas)
      this.__eventIds.push(leafer2.on_(RenderEvent.END, this.__onChildRenderEnd, this));
  }
};
App = __decorate([registerUI()], App);
const downKeyMap = {};
const Keyboard = {
  isHoldSpaceKey() {
    return Keyboard.isHold("Space");
  },
  isHold(code) {
    return downKeyMap[code];
  },
  isHoldKeys(shortcutKeys, e) {
    return e ? shortcutKeys(e) : void 0;
  },
  setDownCode(code) {
    if (!downKeyMap[code])
      downKeyMap[code] = true;
  },
  setUpCode(code) {
    downKeyMap[code] = false;
  }
};
const PointerButton = {
  LEFT: 1,
  RIGHT: 2,
  MIDDLE: 4,
  defaultLeft(event) {
    if (!event.buttons)
      event.buttons = 1;
  },
  left(event) {
    return event.buttons === 1;
  },
  right(event) {
    return event.buttons === 2;
  },
  middle(event) {
    return event.buttons === 4;
  }
};
class UIEvent extends Event {
  get spaceKey() {
    return Keyboard.isHoldSpaceKey();
  }
  get left() {
    return PointerButton.left(this);
  }
  get right() {
    return PointerButton.right(this);
  }
  get middle() {
    return PointerButton.middle(this);
  }
  constructor(params) {
    super(params.type);
    this.bubbles = true;
    Object.assign(this, params);
  }
  isHoldKeys(shortcutKeys) {
    return Keyboard.isHoldKeys(shortcutKeys, this);
  }
  getBoxPoint(relative) {
    return (relative || this.current).getBoxPoint(this);
  }
  getInnerPoint(relative) {
    return (relative || this.current).getInnerPoint(this);
  }
  getLocalPoint(relative) {
    return (relative || this.current).getLocalPoint(this);
  }
  getPagePoint() {
    return this.current.getPagePoint(this);
  }
  getInner(relative) {
    return this.getInnerPoint(relative);
  }
  getLocal(relative) {
    return this.getLocalPoint(relative);
  }
  getPage() {
    return this.getPagePoint();
  }
  static changeName(oldName, newName) {
    EventCreator.changeName(oldName, newName);
  }
}
exports.PointerEvent = class PointerEvent extends UIEvent {
};
exports.PointerEvent.POINTER = "pointer";
exports.PointerEvent.BEFORE_DOWN = "pointer.before_down";
exports.PointerEvent.BEFORE_MOVE = "pointer.before_move";
exports.PointerEvent.BEFORE_UP = "pointer.before_up";
exports.PointerEvent.DOWN = "pointer.down";
exports.PointerEvent.MOVE = "pointer.move";
exports.PointerEvent.UP = "pointer.up";
exports.PointerEvent.OVER = "pointer.over";
exports.PointerEvent.OUT = "pointer.out";
exports.PointerEvent.ENTER = "pointer.enter";
exports.PointerEvent.LEAVE = "pointer.leave";
exports.PointerEvent.TAP = "tap";
exports.PointerEvent.DOUBLE_TAP = "double_tap";
exports.PointerEvent.CLICK = "click";
exports.PointerEvent.DOUBLE_CLICK = "double_click";
exports.PointerEvent.LONG_PRESS = "long_press";
exports.PointerEvent.LONG_TAP = "long_tap";
exports.PointerEvent.MENU = "pointer.menu";
exports.PointerEvent.MENU_TAP = "pointer.menu_tap";
exports.PointerEvent = __decorate([registerUIEvent()], exports.PointerEvent);
const tempMove = {};
let DragEvent = class DragEvent2 extends exports.PointerEvent {
  static setList(data) {
    this.list = data instanceof LeafList ? data : new LeafList(data);
  }
  static setData(data) {
    this.data = data;
  }
  static getValidMove(leaf2, start, total, checkLimit = true) {
    const move2 = leaf2.getLocalPoint(total, null, true);
    PointHelper.move(move2, start.x - leaf2.x, start.y - leaf2.y);
    if (checkLimit)
      this.limitMove(leaf2, move2);
    DragBoundsHelper.axisMove(leaf2, move2);
    return move2;
  }
  static limitMove(leaf2, move2) {
    DragBoundsHelper.limitMove(leaf2, move2);
  }
  getPageMove(total) {
    this.assignMove(total);
    return this.current.getPagePoint(tempMove, null, true);
  }
  getInnerMove(relative, total) {
    if (!relative)
      relative = this.current;
    this.assignMove(total);
    return relative.getInnerPoint(tempMove, null, true);
  }
  getLocalMove(relative, total) {
    if (!relative)
      relative = this.current;
    this.assignMove(total);
    return relative.getLocalPoint(tempMove, null, true);
  }
  getPageTotal() {
    return this.getPageMove(true);
  }
  getInnerTotal(relative) {
    return this.getInnerMove(relative, true);
  }
  getLocalTotal(relative) {
    return this.getLocalMove(relative, true);
  }
  getPageBounds() {
    const total = this.getPageTotal(), start = this.getPagePoint(), bounds2 = {};
    BoundsHelper.set(bounds2, start.x - total.x, start.y - total.y, total.x, total.y);
    BoundsHelper.unsign(bounds2);
    return bounds2;
  }
  assignMove(total) {
    tempMove.x = total ? this.totalX : this.moveX;
    tempMove.y = total ? this.totalY : this.moveY;
  }
};
DragEvent.BEFORE_DRAG = "drag.before_drag";
DragEvent.START = "drag.start";
DragEvent.DRAG = "drag";
DragEvent.END = "drag.end";
DragEvent.OVER = "drag.over";
DragEvent.OUT = "drag.out";
DragEvent.ENTER = "drag.enter";
DragEvent.LEAVE = "drag.leave";
DragEvent = __decorate([registerUIEvent()], DragEvent);
let DropEvent = class DropEvent2 extends exports.PointerEvent {
  static setList(data) {
    DragEvent.setList(data);
  }
  static setData(data) {
    DragEvent.setData(data);
  }
};
DropEvent.DROP = "drop";
DropEvent = __decorate([registerUIEvent()], DropEvent);
let MoveEvent = class MoveEvent2 extends DragEvent {
};
MoveEvent.BEFORE_MOVE = "move.before_move";
MoveEvent.START = "move.start";
MoveEvent.MOVE = "move";
MoveEvent.END = "move.end";
MoveEvent = __decorate([registerUIEvent()], MoveEvent);
let RotateEvent = class RotateEvent2 extends exports.PointerEvent {
};
RotateEvent.BEFORE_ROTATE = "rotate.before_rotate";
RotateEvent.START = "rotate.start";
RotateEvent.ROTATE = "rotate";
RotateEvent.END = "rotate.end";
RotateEvent = __decorate([registerUIEvent()], RotateEvent);
let SwipeEvent = class SwipeEvent2 extends DragEvent {
};
SwipeEvent.SWIPE = "swipe";
SwipeEvent.LEFT = "swipe.left";
SwipeEvent.RIGHT = "swipe.right";
SwipeEvent.UP = "swipe.up";
SwipeEvent.DOWN = "swipe.down";
SwipeEvent = __decorate([registerUIEvent()], SwipeEvent);
let ZoomEvent = class ZoomEvent2 extends exports.PointerEvent {
};
ZoomEvent.BEFORE_ZOOM = "zoom.before_zoom";
ZoomEvent.START = "zoom.start";
ZoomEvent.ZOOM = "zoom";
ZoomEvent.END = "zoom.end";
ZoomEvent = __decorate([registerUIEvent()], ZoomEvent);
let KeyEvent = class KeyEvent2 extends UIEvent {
};
KeyEvent.BEFORE_DOWN = "key.before_down";
KeyEvent.BEFORE_UP = "key.before_up";
KeyEvent.DOWN = "key.down";
KeyEvent.HOLD = "key.hold";
KeyEvent.UP = "key.up";
KeyEvent = __decorate([registerUIEvent()], KeyEvent);
const InteractionHelper = {
  getDragEventData(startPoint2, lastPoint, event) {
    return Object.assign(Object.assign({}, event), {
      x: event.x,
      y: event.y,
      moveX: event.x - lastPoint.x,
      moveY: event.y - lastPoint.y,
      totalX: event.x - startPoint2.x,
      totalY: event.y - startPoint2.y
    });
  },
  getDropEventData(event, list2, data) {
    return Object.assign(Object.assign({}, event), {
      list: list2,
      data
    });
  },
  getSwipeDirection(angle2) {
    if (angle2 < -45 && angle2 > -135)
      return SwipeEvent.UP;
    else if (angle2 > 45 && angle2 < 135)
      return SwipeEvent.DOWN;
    else if (angle2 <= 45 && angle2 >= -45)
      return SwipeEvent.RIGHT;
    else
      return SwipeEvent.LEFT;
  },
  getSwipeEventData(startPoint2, lastDragData, event) {
    return Object.assign(Object.assign({}, event), {
      moveX: lastDragData.moveX,
      moveY: lastDragData.moveY,
      totalX: event.x - startPoint2.x,
      totalY: event.y - startPoint2.y,
      type: I.getSwipeDirection(PointHelper.getAngle(startPoint2, event))
    });
  },
  getBase(e) {
    const pointerUpButtons = e.button === 1 ? 4 : e.button;
    return {
      altKey: e.altKey,
      ctrlKey: e.ctrlKey,
      shiftKey: e.shiftKey,
      metaKey: e.metaKey,
      buttons: isUndefined(e.buttons) ? 1 : e.buttons === 0 ? pointerUpButtons : e.buttons,
      origin: e
    };
  },
  pathHasEventType(path, type) {
    const { list: list2 } = path;
    for (let i = 0, len = list2.length; i < len; i++) {
      if (list2[i].hasEvent(type))
        return true;
    }
    return false;
  },
  filterPathByEventType(path, type) {
    const find = new LeafList();
    const { list: list2 } = path;
    for (let i = 0, len = list2.length; i < len; i++) {
      if (list2[i].hasEvent(type))
        find.add(list2[i]);
    }
    return find;
  },
  pathCanDrag(path) {
    return path && path.list.some((item) => LeafHelper.draggable(item) || !item.isLeafer && item.hasEvent(DragEvent.DRAG));
  },
  pathHasOutside(path) {
    return path && path.list.some((item) => item.isOutside);
  }
};
const I = InteractionHelper;
const emptyList = new LeafList();
const { getDragEventData, getDropEventData, getSwipeEventData } = InteractionHelper;
class Dragger {
  constructor(interaction2) {
    this.interaction = interaction2;
  }
  setDragData(data) {
    if (this.animateWait)
      this.dragEndReal();
    this.downData = this.interaction.downData;
    this.dragData = getDragEventData(data, data, data);
    this.canAnimate = this.canDragOut = true;
  }
  getList(realDraggable, hover) {
    const { proxy } = this.interaction.selector;
    const hasProxyList = proxy && proxy.list.length, dragList = DragEvent.list || this.draggableList || emptyList;
    return this.dragging && (hasProxyList ? realDraggable ? emptyList : new LeafList(hover ? [...proxy.list, ...proxy.dragHoverExclude] : proxy.list) : dragList);
  }
  checkDrag(data, canDrag) {
    const { interaction: interaction2 } = this;
    if (this.moving && data.buttons < 1) {
      this.canAnimate = false;
      interaction2.pointerCancel();
      return;
    }
    if (!this.moving && canDrag) {
      if (this.moving = interaction2.canMove(this.downData) || interaction2.isHoldRightKey || interaction2.isMobileDragEmpty) {
        this.dragData.moveType = "drag";
        interaction2.emit(MoveEvent.START, this.dragData);
      }
    }
    if (!this.moving)
      this.dragStart(data, canDrag);
    this.drag(data);
  }
  dragStart(data, canDrag) {
    if (!this.dragging) {
      this.dragging = canDrag && PointerButton.left(data);
      if (this.dragging) {
        this.interaction.emit(DragEvent.START, this.dragData);
        this.getDraggableList(this.dragData.path);
        this.setDragStartPoints(this.realDraggableList = this.getList(true));
      }
    }
  }
  setDragStartPoints(list2) {
    this.dragStartPoints = {};
    list2.forEach((leaf2) => this.dragStartPoints[leaf2.innerId] = {
      x: leaf2.x,
      y: leaf2.y
    });
  }
  getDraggableList(path) {
    let leaf2;
    for (let i = 0, len = path.length; i < len; i++) {
      leaf2 = path.list[i];
      if (LeafHelper.draggable(leaf2)) {
        this.draggableList = new LeafList(leaf2);
        break;
      }
    }
  }
  drag(data) {
    const { interaction: interaction2, dragData, downData } = this;
    const { path, throughPath } = downData;
    this.dragData = getDragEventData(downData, dragData, data);
    if (throughPath)
      this.dragData.throughPath = throughPath;
    this.dragData.path = path;
    if (this.moving) {
      this.dragData.moveType = "drag";
      interaction2.emit(MoveEvent.BEFORE_MOVE, this.dragData);
      interaction2.emit(MoveEvent.MOVE, this.dragData);
    } else if (this.dragging) {
      this.dragReal();
      interaction2.emit(DragEvent.BEFORE_DRAG, this.dragData);
      interaction2.emit(DragEvent.DRAG, this.dragData);
    }
  }
  dragReal(isDragEnd) {
    const { interaction: interaction2 } = this, { running } = interaction2;
    const list2 = this.realDraggableList;
    if (list2.length && running) {
      const { totalX, totalY } = this.dragData, { dragLimitAnimate } = interaction2.p;
      const checkLimitMove = !dragLimitAnimate || !!isDragEnd;
      list2.forEach((leaf2) => {
        if (leaf2.draggable) {
          const axisDrag = isString(leaf2.draggable);
          const move2 = DragEvent.getValidMove(leaf2, this.dragStartPoints[leaf2.innerId], {
            x: totalX,
            y: totalY
          }, checkLimitMove || axisDrag);
          if (dragLimitAnimate && !axisDrag && isDragEnd)
            LeafHelper.animateMove(leaf2, move2, isNumber(dragLimitAnimate) ? dragLimitAnimate : 0.3);
          else
            leaf2.move(move2);
        }
      });
    }
  }
  dragOverOrOut(data) {
    const { interaction: interaction2 } = this;
    const { dragOverPath } = this;
    const { path } = data;
    this.dragOverPath = path;
    if (dragOverPath) {
      if (path.indexAt(0) !== dragOverPath.indexAt(0)) {
        interaction2.emit(DragEvent.OUT, data, dragOverPath);
        interaction2.emit(DragEvent.OVER, data, path);
      }
    } else
      interaction2.emit(DragEvent.OVER, data, path);
  }
  dragEnterOrLeave(data) {
    const { interaction: interaction2 } = this;
    const { dragEnterPath } = this;
    const { path } = data;
    interaction2.emit(DragEvent.LEAVE, data, dragEnterPath, path);
    interaction2.emit(DragEvent.ENTER, data, path, dragEnterPath);
    this.dragEnterPath = path;
  }
  dragEnd(data, speed) {
    if (!this.dragging && !this.moving)
      return;
    if (this.checkDragEndAnimate(data, speed))
      return;
    this.dragEndReal(data);
  }
  dragEndReal(data) {
    const { interaction: interaction2, downData, dragData } = this;
    if (!data)
      data = dragData;
    const { path, throughPath } = downData;
    const endDragData = getDragEventData(downData, data, data);
    if (throughPath)
      endDragData.throughPath = throughPath;
    endDragData.path = path;
    if (this.moving) {
      this.moving = false;
      endDragData.moveType = "drag";
      interaction2.emit(MoveEvent.END, endDragData);
    }
    if (this.dragging) {
      const dropList = this.getList();
      this.dragging = false;
      if (interaction2.p.dragLimitAnimate)
        this.dragReal(true);
      interaction2.emit(DragEvent.END, endDragData);
      this.swipe(data, downData, dragData, endDragData);
      this.drop(data, dropList, this.dragEnterPath);
    }
    this.autoMoveCancel();
    this.dragReset();
    this.animate(null, "off");
  }
  swipe(data, downData, dragData, endDragData) {
    const { interaction: interaction2 } = this;
    if (PointHelper.getDistance(downData, data) > interaction2.config.pointer.swipeDistance) {
      const swipeData = getSwipeEventData(downData, dragData, endDragData);
      this.interaction.emit(swipeData.type, swipeData);
    }
  }
  drop(data, dropList, dragEnterPath) {
    const dropData = getDropEventData(data, dropList, DragEvent.data);
    dropData.path = dragEnterPath;
    this.interaction.emit(DropEvent.DROP, dropData);
    this.interaction.emit(DragEvent.LEAVE, data, dragEnterPath);
  }
  dragReset() {
    DragEvent.list = DragEvent.data = this.draggableList = this.dragData = this.downData = this.dragOverPath = this.dragEnterPath = null;
  }
  checkDragEndAnimate(_data, _speed) {
    return false;
  }
  animate(_func, _off) {
  }
  checkDragOut(_data) {
  }
  autoMoveOnDragOut(_data) {
  }
  autoMoveCancel() {
  }
  destroy() {
    this.dragReset();
  }
}
const debug$3 = Debug.get("emit");
function emit$1(type, data, path, excludePath) {
  if (!path && !data.path)
    return;
  let leaf2;
  data.type = type;
  if (path) {
    data = Object.assign(Object.assign({}, data), {
      path
    });
  } else {
    path = data.path;
  }
  data.target = path.indexAt(0);
  try {
    for (let i = path.length - 1; i > -1; i--) {
      leaf2 = path.list[i];
      if (emitEvent(leaf2, type, data, true, excludePath))
        return;
      if (leaf2.isApp)
        emitAppChildren(leaf2, type, data, true, excludePath);
    }
    for (let i = 0, len = path.length; i < len; i++) {
      leaf2 = path.list[i];
      if (leaf2.isApp)
        emitAppChildren(leaf2, type, data, false, excludePath);
      if (emitEvent(leaf2, type, data, false, excludePath))
        return;
    }
  } catch (e) {
    debug$3.error(e);
  }
}
const allowTypes = ["move", "zoom", "rotate", "key"];
function emitAppChildren(leaf2, type, data, capture, excludePath) {
  if (allowTypes.some((name) => type.startsWith(name)) && leaf2.__.hitChildren && !exclude(leaf2, excludePath)) {
    let child;
    for (let i = 0, len = leaf2.children.length; i < len; i++) {
      child = leaf2.children[i];
      if (!data.path.has(child) && child.__.hittable)
        emitEvent(child, type, data, capture, excludePath);
    }
  }
}
function emitEvent(leaf2, type, data, capture, excludePath) {
  if (leaf2.destroyed)
    return false;
  if (leaf2.__.hitSelf && !exclude(leaf2, excludePath)) {
    if (State.updateEventStyle && !capture)
      State.updateEventStyle(leaf2, type);
    if (leaf2.hasEvent(type, capture)) {
      data.phase = capture ? 1 : leaf2 === data.target ? 2 : 3;
      const event = EventCreator.get(type, data);
      leaf2.emitEvent(event, capture);
      if (event.isStop)
        return true;
    }
  }
  return false;
}
function exclude(leaf2, excludePath) {
  return excludePath && excludePath.has(leaf2);
}
const config$1 = {
  wheel: {
    zoomSpeed: 0.5,
    moveSpeed: 0.5,
    rotateSpeed: 0.5,
    delta: {
      x: 80 / 4,
      y: 8
    }
  },
  pointer: {
    type: "pointer",
    snap: true,
    hitRadius: 5,
    tapTime: 120,
    longPressTime: 800,
    transformTime: 500,
    hover: true,
    dragHover: true,
    dragDistance: 2,
    swipeDistance: 20
  },
  touch: {
    preventDefault: "auto"
  },
  multiTouch: {},
  move: {
    autoDistance: 2
  },
  zoom: {},
  cursor: true,
  keyEvent: true
};
const { pathHasEventType, pathCanDrag, pathHasOutside } = InteractionHelper;
class InteractionBase {
  get dragging() {
    return this.dragger.dragging;
  }
  get transforming() {
    return this.transformer.transforming;
  }
  get moveMode() {
    return this.m.drag === true || this.isHoldSpaceKey || this.isHoldMiddleKey || this.isHoldRightKey && this.dragger.moving || this.isDragEmpty;
  }
  get canHover() {
    return this.p.hover && !this.config.mobile;
  }
  get isDragEmpty() {
    return this.m.dragEmpty && this.isRootPath(this.hoverData) && (!this.downData || this.isRootPath(this.downData));
  }
  get isMobileDragEmpty() {
    return this.m.dragEmpty && !this.canHover && this.downData && this.isTreePath(this.downData);
  }
  get isHoldMiddleKey() {
    return this.m.holdMiddleKey && this.downData && PointerButton.middle(this.downData);
  }
  get isHoldRightKey() {
    return this.m.holdRightKey && this.downData && PointerButton.right(this.downData);
  }
  get isHoldSpaceKey() {
    return this.m.holdSpaceKey && Keyboard.isHoldSpaceKey();
  }
  get m() {
    return this.config.move;
  }
  get p() {
    return this.config.pointer;
  }
  get hitRadius() {
    return this.p.hitRadius;
  }
  constructor(target, canvas2, selector, userConfig) {
    this.config = DataHelper.clone(config$1);
    this.tapCount = 0;
    this.downKeyMap = {};
    this.target = target;
    this.canvas = canvas2;
    this.selector = selector;
    this.defaultPath = new LeafList(target);
    this.createTransformer();
    this.dragger = new Dragger(this);
    if (userConfig)
      this.config = DataHelper.default(userConfig, this.config);
    this.__listenEvents();
  }
  start() {
    this.running = true;
  }
  stop() {
    this.running = false;
  }
  receive(_event) {
  }
  pointerDown(data, useDefaultPath) {
    if (!data)
      data = this.hoverData;
    if (!data)
      return;
    PointerButton.defaultLeft(data);
    this.updateDownData(data);
    this.checkPath(data, useDefaultPath);
    this.downTime = Date.now();
    this.emit(exports.PointerEvent.BEFORE_DOWN, data);
    this.emit(exports.PointerEvent.DOWN, data);
    if (PointerButton.left(data)) {
      this.tapWait();
      this.longPressWait(data);
    }
    this.waitRightTap = PointerButton.right(data);
    this.dragger.setDragData(data);
    if (!this.isHoldRightKey)
      this.updateCursor(data);
  }
  pointerMove(data) {
    if (!data)
      data = this.hoverData;
    if (!data)
      return;
    const { downData } = this;
    if (downData)
      PointerButton.defaultLeft(data);
    const hit = this.canvas.bounds.hitPoint(data);
    if (hit || downData) {
      this.pointerMoveReal(data);
      if (downData)
        this.dragger.checkDragOut(data);
    }
  }
  pointerMoveReal(data) {
    this.emit(exports.PointerEvent.BEFORE_MOVE, data, this.defaultPath);
    if (this.downData) {
      const canDrag = PointHelper.getDistance(this.downData, data) > this.p.dragDistance;
      if (canDrag) {
        this.pointerWaitCancel();
        this.waitRightTap = false;
      }
      this.dragger.checkDrag(data, canDrag);
    }
    if (!this.dragger.moving) {
      this.updateHoverData(data);
      this.checkPath(data);
      this.emit(exports.PointerEvent.MOVE, data);
      this.pointerHover(data);
      if (this.dragging) {
        this.dragger.dragOverOrOut(data);
        this.dragger.dragEnterOrLeave(data);
      }
    }
    this.updateCursor(this.downData || data);
  }
  pointerUp(data) {
    const { downData } = this;
    if (!data)
      data = downData;
    if (!downData)
      return;
    PointerButton.defaultLeft(data);
    data.multiTouch = downData.multiTouch;
    this.findPath(data);
    const upData = Object.assign(Object.assign({}, data), {
      path: data.path.clone()
    });
    data.path.addList(downData.path.list);
    this.checkPath(data);
    this.downData = null;
    this.emit(exports.PointerEvent.BEFORE_UP, data);
    this.emit(exports.PointerEvent.UP, data);
    this.touchLeave(data);
    if (!data.isCancel) {
      this.tap(data);
      this.menuTap(data);
    }
    this.dragger.dragEnd(data);
    this.updateCursor(upData);
  }
  pointerCancel() {
    const data = Object.assign({}, this.dragger.dragData);
    data.isCancel = true;
    this.pointerUp(data);
  }
  menu(data) {
    this.findPath(data);
    this.emit(exports.PointerEvent.MENU, data);
    this.waitMenuTap = true;
    if (!this.downData && this.waitRightTap)
      this.menuTap(data);
  }
  menuTap(data) {
    if (this.waitRightTap && this.waitMenuTap) {
      this.emit(exports.PointerEvent.MENU_TAP, data);
      this.waitRightTap = this.waitMenuTap = false;
    }
  }
  createTransformer() {
  }
  move(_data) {
  }
  zoom(_data) {
  }
  rotate(_data) {
  }
  transformEnd() {
  }
  wheel(_data) {
  }
  multiTouch(_data, _list) {
  }
  keyDown(data) {
    if (!this.config.keyEvent)
      return;
    this.emit(KeyEvent.BEFORE_DOWN, data, this.defaultPath);
    const { code } = data;
    if (!this.downKeyMap[code]) {
      this.downKeyMap[code] = true;
      Keyboard.setDownCode(code);
      this.emit(KeyEvent.HOLD, data, this.defaultPath);
      if (this.moveMode) {
        this.cancelHover();
        this.updateCursor();
      }
    }
    this.emit(KeyEvent.DOWN, data, this.defaultPath);
  }
  keyUp(data) {
    if (!this.config.keyEvent)
      return;
    this.emit(KeyEvent.BEFORE_UP, data, this.defaultPath);
    const { code } = data;
    this.downKeyMap[code] = false;
    Keyboard.setUpCode(code);
    this.emit(KeyEvent.UP, data, this.defaultPath);
    if (this.cursor === "grab")
      this.updateCursor();
  }
  pointerHover(data) {
    if (this.canHover && !(this.dragging && !this.p.dragHover)) {
      data.path || (data.path = new LeafList());
      this.pointerOverOrOut(data);
      this.pointerEnterOrLeave(data);
    }
  }
  pointerOverOrOut(data) {
    const { path } = data;
    const { overPath } = this;
    this.overPath = path;
    if (overPath) {
      if (path.indexAt(0) !== overPath.indexAt(0)) {
        this.emit(exports.PointerEvent.OUT, data, overPath);
        this.emit(exports.PointerEvent.OVER, data, path);
      }
    } else {
      this.emit(exports.PointerEvent.OVER, data, path);
    }
  }
  pointerEnterOrLeave(data) {
    let { path } = data;
    if (this.downData && !this.moveMode) {
      path = path.clone();
      this.downData.path.forEach((leaf2) => path.add(leaf2));
    }
    const { enterPath } = this;
    this.enterPath = path;
    this.emit(exports.PointerEvent.LEAVE, data, enterPath, path);
    this.emit(exports.PointerEvent.ENTER, data, path, enterPath);
  }
  touchLeave(data) {
    if (data.pointerType === "touch") {
      if (this.enterPath) {
        this.emit(exports.PointerEvent.LEAVE, data);
        if (this.dragger.dragging)
          this.emit(DropEvent.LEAVE, data);
      }
    }
  }
  tap(data) {
    const { pointer } = this.config;
    const hasLong = this.longTap(data);
    if (!pointer.tapMore && hasLong)
      return;
    if (!this.waitTap)
      return;
    if (pointer.tapMore)
      this.emitTap(data);
    const useTime = Date.now() - this.downTime;
    const hasDouble = [exports.PointerEvent.DOUBLE_TAP, exports.PointerEvent.DOUBLE_CLICK].some((type) => pathHasEventType(data.path, type));
    if (useTime < pointer.tapTime + 50 && hasDouble) {
      this.tapCount++;
      if (this.tapCount === 2) {
        this.tapWaitCancel();
        this.emitDoubleTap(data);
      } else {
        clearTimeout(this.tapTimer);
        this.tapTimer = setTimeout(() => {
          if (!pointer.tapMore) {
            this.tapWaitCancel();
            this.emitTap(data);
          }
        }, pointer.tapTime);
      }
    } else {
      if (!pointer.tapMore) {
        this.tapWaitCancel();
        this.emitTap(data);
      }
    }
  }
  findPath(data, options) {
    const { hitRadius, through } = this.p;
    const { bottomList, target } = this;
    if (!Platform.backgrounder && !data.origin)
      target && target.updateLayout();
    const find = this.selector.getByPoint(data, hitRadius, Object.assign({
      bottomList,
      name: data.type
    }, options || {
      through
    }));
    if (find.throughPath)
      data.throughPath = find.throughPath;
    data.path = find.path;
    return find.path;
  }
  isRootPath(data) {
    return data && data.path.list[0].isLeafer;
  }
  isTreePath(data) {
    const app = this.target.app;
    if (!app || !app.isApp)
      return false;
    return app.editor && (!data.path.has(app.editor) && data.path.has(app.tree) && !data.target.syncEventer);
  }
  checkPath(data, useDefaultPath) {
    if (useDefaultPath || this.moveMode && !pathHasOutside(data.path))
      data.path = this.defaultPath;
  }
  canMove(data) {
    return data && (this.moveMode || this.m.drag === "auto" && !pathCanDrag(data.path)) && !pathHasOutside(data.path);
  }
  isDrag(leaf2) {
    return this.dragger.getList().has(leaf2);
  }
  isPress(leaf2) {
    return this.downData && this.downData.path.has(leaf2);
  }
  isHover(leaf2) {
    return this.enterPath && this.enterPath.has(leaf2);
  }
  isFocus(leaf2) {
    return this.focusData === leaf2;
  }
  cancelHover() {
    const { hoverData } = this;
    if (hoverData) {
      hoverData.path = this.defaultPath;
      this.pointerHover(hoverData);
    }
  }
  updateDownData(data, options, merge) {
    const { downData } = this;
    if (!data && downData)
      data = downData;
    if (!data)
      return;
    this.findPath(data, options);
    if (merge && downData)
      data.path.addList(downData.path.list);
    this.downData = data;
  }
  updateHoverData(data) {
    if (!data)
      data = this.hoverData;
    if (!data)
      return;
    this.findPath(data, {
      exclude: this.dragger.getList(false, true),
      name: exports.PointerEvent.MOVE
    });
    this.hoverData = data;
  }
  updateCursor(data) {
    if (!this.config.cursor || !this.canHover)
      return;
    if (!data) {
      this.updateHoverData();
      data = this.downData || this.hoverData;
    }
    if (this.dragger.moving) {
      return this.setCursor("grabbing");
    } else if (this.canMove(data)) {
      return this.setCursor(this.downData ? "grabbing" : "grab");
    } else if (!data)
      return;
    let leaf2, cursor;
    const { path } = data;
    for (let i = 0, len = path.length; i < len; i++) {
      leaf2 = path.list[i];
      cursor = leaf2.syncEventer && leaf2.syncEventer.cursor || leaf2.cursor;
      if (cursor)
        break;
    }
    this.setCursor(cursor);
  }
  setCursor(cursor) {
    this.cursor = cursor;
  }
  getLocal(clientPoint, updateClient) {
    const clientBounds = this.canvas.getClientBounds(updateClient);
    const point2 = {
      x: clientPoint.clientX - clientBounds.x,
      y: clientPoint.clientY - clientBounds.y
    };
    const { bounds: bounds2 } = this.canvas;
    point2.x *= bounds2.width / clientBounds.width;
    point2.y *= bounds2.height / clientBounds.height;
    if (this.p.snap)
      PointHelper.round(point2);
    return point2;
  }
  emitTap(data) {
    this.emit(exports.PointerEvent.TAP, data);
    this.emit(exports.PointerEvent.CLICK, data);
  }
  emitDoubleTap(data) {
    this.emit(exports.PointerEvent.DOUBLE_TAP, data);
    this.emit(exports.PointerEvent.DOUBLE_CLICK, data);
  }
  pointerWaitCancel() {
    this.tapWaitCancel();
    this.longPressWaitCancel();
  }
  tapWait() {
    clearTimeout(this.tapTimer);
    this.waitTap = true;
  }
  tapWaitCancel() {
    if (this.waitTap) {
      clearTimeout(this.tapTimer);
      this.waitTap = false;
      this.tapCount = 0;
    }
  }
  longPressWait(data) {
    clearTimeout(this.longPressTimer);
    this.longPressTimer = setTimeout(() => {
      this.longPressed = true;
      this.emit(exports.PointerEvent.LONG_PRESS, data);
    }, this.p.longPressTime);
  }
  longTap(data) {
    let hasLong;
    if (this.longPressed) {
      this.emit(exports.PointerEvent.LONG_TAP, data);
      if (pathHasEventType(data.path, exports.PointerEvent.LONG_TAP) || pathHasEventType(data.path, exports.PointerEvent.LONG_PRESS))
        hasLong = true;
    }
    this.longPressWaitCancel();
    return hasLong;
  }
  longPressWaitCancel() {
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer);
      this.longPressed = false;
    }
  }
  __onResize() {
    const { dragOut } = this.m;
    this.shrinkCanvasBounds = new Bounds(this.canvas.bounds);
    this.shrinkCanvasBounds.spread(-(isNumber(dragOut) ? dragOut : 2));
  }
  __listenEvents() {
    const { target } = this;
    this.__eventIds = [target.on_(ResizeEvent.RESIZE, this.__onResize, this)];
    target.once(LeaferEvent.READY, () => this.__onResize());
  }
  __removeListenEvents() {
    this.target.off_(this.__eventIds);
    this.__eventIds.length = 0;
  }
  emit(type, data, path, excludePath) {
    if (this.running)
      emit$1(type, data, path, excludePath);
  }
  destroy() {
    if (this.__eventIds.length) {
      this.stop();
      this.__removeListenEvents();
      this.dragger.destroy();
      if (this.transformer)
        this.transformer.destroy();
      this.downData = this.overPath = this.enterPath = null;
    }
  }
}
class HitCanvasManager extends CanvasManager {
  constructor() {
    super(...arguments);
    this.maxTotal = 1e3;
    this.pathList = new LeafList();
    this.pixelList = new LeafList();
  }
  getPixelType(leaf2, config2) {
    this.__autoClear();
    this.pixelList.add(leaf2);
    return Creator.hitCanvas(config2);
  }
  getPathType(leaf2) {
    this.__autoClear();
    this.pathList.add(leaf2);
    return Creator.hitCanvas();
  }
  clearImageType() {
    this.__clearLeafList(this.pixelList);
  }
  clearPathType() {
    this.__clearLeafList(this.pathList);
  }
  __clearLeafList(leafList) {
    if (leafList.length) {
      leafList.forEach((leaf2) => {
        if (leaf2.__hitCanvas) {
          leaf2.__hitCanvas.destroy();
          leaf2.__hitCanvas = null;
        }
      });
      leafList.reset();
    }
  }
  __autoClear() {
    if (this.pathList.length + this.pixelList.length > this.maxTotal)
      this.clear();
  }
  clear() {
    this.clearPathType();
    this.clearImageType();
  }
}
Platform.getSelector = function(leaf2) {
  return leaf2.leafer ? leaf2.leafer.selector : Platform.selector || (Platform.selector = Creator.selector());
};
const { toInnerRadiusPointOf, copy: copy$5, setRadius } = PointHelper;
const { hitRadiusPoint, hitPoint } = BoundsHelper;
const inner = {}, worldRadiusPoint = {};
const leaf$1 = Leaf.prototype;
leaf$1.hit = function(worldPoint, hitRadius = 0) {
  this.updateLayout();
  copy$5(worldRadiusPoint, worldPoint);
  setRadius(worldRadiusPoint, hitRadius);
  const world = this.__world;
  if (hitRadius ? !hitRadiusPoint(world, worldRadiusPoint) : !hitPoint(world, worldRadiusPoint))
    return false;
  return this.isBranch ? Platform.getSelector(this).hitPoint(Object.assign({}, worldRadiusPoint), hitRadius, {
    target: this
  }) : this.__hitWorld(worldRadiusPoint);
};
leaf$1.__hitWorld = function(point2) {
  const data = this.__;
  if (!data.hitSelf)
    return false;
  const world = this.__world, layout2 = this.__layout;
  const isSmall = world.width < 10 && world.height < 10;
  if (data.hitRadius) {
    copy$5(inner, point2), point2 = inner;
    setRadius(point2, data.hitRadius);
  }
  toInnerRadiusPointOf(point2, world, inner);
  if (data.hitBox || isSmall) {
    if (BoundsHelper.hitRadiusPoint(layout2.boxBounds, inner))
      return true;
    if (isSmall)
      return false;
  }
  if (layout2.hitCanvasChanged || !this.__hitCanvas) {
    this.__updateHitCanvas();
    if (!layout2.boundsChanged)
      layout2.hitCanvasChanged = false;
  }
  return this.__hit(inner);
};
leaf$1.__hitFill = function(inner2) {
  const h2 = this.__hitCanvas;
  return h2 && h2.hitFill(inner2, this.__.windingRule);
};
leaf$1.__hitStroke = function(inner2, strokeWidth) {
  const h2 = this.__hitCanvas;
  return h2 && h2.hitStroke(inner2, strokeWidth);
};
leaf$1.__hitPixel = function(inner2) {
  const h2 = this.__hitCanvas;
  return h2 && h2.hitPixel(inner2, this.__layout.renderBounds, h2.hitScale);
};
leaf$1.__drawHitPath = function(canvas2) {
  canvas2 && this.__drawRenderPath(canvas2);
};
const matrix$2 = new Matrix();
const ui$2 = UI.prototype;
ui$2.__updateHitCanvas = function() {
  if (this.__box)
    this.__box.__updateHitCanvas();
  const leafer2 = this.leafer || this.parent && this.parent.leafer;
  if (!leafer2)
    return;
  const data = this.__, { hitCanvasManager } = leafer2;
  const isHitPixelFill = (data.__isAlphaPixelFill || data.__isCanvas) && data.hitFill === "pixel";
  const isHitPixelStroke = data.__isAlphaPixelStroke && data.hitStroke === "pixel";
  const isHitPixel = isHitPixelFill || isHitPixelStroke;
  if (!this.__hitCanvas)
    this.__hitCanvas = isHitPixel ? hitCanvasManager.getPixelType(this, {
      contextSettings: {
        willReadFrequently: true
      }
    }) : hitCanvasManager.getPathType(this);
  const h2 = this.__hitCanvas;
  if (isHitPixel) {
    const { renderBounds } = this.__layout;
    const size = Platform.image.hitCanvasSize;
    const scale2 = h2.hitScale = tempBounds$1.set(0, 0, size, size).getFitMatrix(renderBounds).a;
    const { x, y, width, height } = tempBounds$1.set(renderBounds).scale(scale2);
    h2.resize({
      width,
      height,
      pixelRatio: 1
    });
    h2.clear();
    ImageManager.patternLocked = true;
    this.__renderShape(h2, {
      matrix: matrix$2.setWith(this.__world).scaleWith(1 / scale2).invertWith().translate(-x, -y),
      ignoreFill: !isHitPixelFill,
      ignoreStroke: !isHitPixelStroke
    });
    ImageManager.patternLocked = false;
    h2.resetTransform();
    data.__isHitPixel = true;
  } else {
    data.__isHitPixel && (data.__isHitPixel = false);
  }
  this.__drawHitPath(h2);
  h2.setStrokeOptions(data);
};
ui$2.__hit = function(inner2) {
  if (this.__box && this.__box.__hit(inner2))
    return true;
  const data = this.__;
  if (data.__isHitPixel && this.__hitPixel(inner2))
    return true;
  const { hitFill } = data;
  const needHitFillPath = (data.fill || data.__isCanvas) && (hitFill === "path" || hitFill === "pixel" && !(data.__isAlphaPixelFill || data.__isCanvas)) || hitFill === "all";
  if (needHitFillPath && this.__hitFill(inner2))
    return true;
  const { hitStroke, __maxStrokeWidth: strokeWidth } = data;
  const needHitStrokePath = data.stroke && (hitStroke === "path" || hitStroke === "pixel" && !data.__isAlphaPixelStroke) || hitStroke === "all";
  if (!needHitFillPath && !needHitStrokePath)
    return false;
  const radiusWidth = inner2.radiusX * 2;
  let hitWidth = radiusWidth;
  if (needHitStrokePath) {
    switch (data.strokeAlign) {
      case "inside":
        hitWidth += strokeWidth * 2;
        if (!needHitFillPath && this.__hitFill(inner2) && this.__hitStroke(inner2, hitWidth))
          return true;
        hitWidth = radiusWidth;
        break;
      case "center":
        hitWidth += strokeWidth;
        break;
      case "outside":
        hitWidth += strokeWidth * 2;
        if (!needHitFillPath) {
          if (!this.__hitFill(inner2) && this.__hitStroke(inner2, hitWidth))
            return true;
          hitWidth = radiusWidth;
        }
        break;
    }
  }
  return hitWidth ? this.__hitStroke(inner2, hitWidth) : false;
};
const ui$1 = UI.prototype, rect = Rect.prototype, box$1 = Box.prototype;
rect.__updateHitCanvas = box$1.__updateHitCanvas = function() {
  if (this.stroke || this.cornerRadius || (this.fill || this.__.__isCanvas) && this.hitFill === "pixel" || this.hitStroke === "all")
    ui$1.__updateHitCanvas.call(this);
  else if (this.__hitCanvas)
    this.__hitCanvas = null;
};
rect.__hitFill = box$1.__hitFill = function(inner2) {
  return this.__hitCanvas ? ui$1.__hitFill.call(this, inner2) : BoundsHelper.hitRadiusPoint(this.__layout.boxBounds, inner2);
};
exports.Text.prototype.__drawHitPath = function(canvas2) {
  const { __lineHeight, fontSize, __baseLine, __letterSpacing, __textDrawData: data } = this.__;
  canvas2.beginPath();
  if (__letterSpacing < 0)
    this.__drawPathByBox(canvas2);
  else
    data.rows.forEach((row2) => canvas2.rect(row2.x, row2.y - __baseLine, row2.width, __lineHeight < fontSize ? fontSize : __lineHeight));
};
Group.prototype.pick = function(hitPoint2, options) {
  options || (options = emptyData);
  this.updateLayout();
  return Platform.getSelector(this).getByPoint(hitPoint2, options.hitRadius || 0, Object.assign(Object.assign({}, options), {
    target: this
  }));
};
const canvas$1 = LeaferCanvasBase.prototype;
canvas$1.hitFill = function(point2, fillRule) {
  return fillRule ? this.context.isPointInPath(point2.x, point2.y, fillRule) : this.context.isPointInPath(point2.x, point2.y);
};
canvas$1.hitStroke = function(point2, strokeWidth) {
  this.strokeWidth = strokeWidth;
  return this.context.isPointInStroke(point2.x, point2.y);
};
canvas$1.hitPixel = function(radiusPoint, offset, scale2 = 1) {
  let { x, y, radiusX: radiusX2, radiusY: radiusY2 } = radiusPoint;
  if (offset)
    x -= offset.x, y -= offset.y;
  tempBounds$1.set(x - radiusX2, y - radiusY2, radiusX2 * 2, radiusY2 * 2).scale(scale2).ceil();
  const { data } = this.context.getImageData(tempBounds$1.x, tempBounds$1.y, tempBounds$1.width || 1, tempBounds$1.height || 1);
  for (let i = 0, len = data.length; i < len; i += 4) {
    if (data[i + 3] > 0)
      return true;
  }
  return data[3] > 0;
};
const PointerEventHelper = {
  convertTouch(e, local) {
    const touch = PointerEventHelper.getTouch(e);
    const base = InteractionHelper.getBase(e);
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
class Interaction extends InteractionBase {
  __listenEvents() {
    super.__listenEvents();
    if (this.config.eventer)
      this.config.eventer.receiveEvent = this.receive.bind(this);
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
    return isUndefined(clientPoint.x) ? super.getLocal(clientPoint, updateClient) : {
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
    if (this.useMultiTouch)
      return;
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
    this.touches = this.useMultiTouch ? this.getTouches(e.touches) : void 0;
    if (this.useMultiTouch)
      this.pointerCancel();
  }
  multiTouchMove(e) {
    if (!this.useMultiTouch)
      return;
    if (e.touches.length > 1) {
      const touches = this.getTouches(e.touches);
      const list2 = this.getKeepTouchList(this.touches, touches);
      if (list2.length > 1) {
        this.multiTouch(InteractionHelper.getBase(e), list2);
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
    const list2 = [];
    old.forEach((from) => {
      to = touches.find((touch) => touch.identifier === from.identifier);
      if (to)
        list2.push({
          from: this.getLocal(from),
          to: this.getLocal(to)
        });
    });
    return list2;
  }
  getLocalTouchs(points) {
    return points.map((point2) => this.getLocal(point2));
  }
  destroy() {
    super.destroy();
    this.touches = null;
  }
}
function fillText(ui2, canvas2) {
  const data = ui2.__, { rows: rows2, decorationY } = data.__textDrawData;
  if (data.__isPlacehold && data.placeholderColor)
    canvas2.fillStyle = data.placeholderColor;
  let row2;
  for (let i = 0, len = rows2.length; i < len; i++) {
    row2 = rows2[i];
    if (row2.text)
      canvas2.fillText(row2.text, row2.x, row2.y);
    else if (row2.data)
      row2.data.forEach((charData) => {
        canvas2.fillText(charData.char, charData.x, row2.y);
      });
  }
  if (decorationY) {
    const { decorationColor, decorationHeight } = data.__textDrawData;
    if (decorationColor)
      canvas2.fillStyle = decorationColor;
    rows2.forEach((row3) => decorationY.forEach((value) => canvas2.fillRect(row3.x, row3.y + value, row3.width, decorationHeight)));
  }
}
function fill(fill2, ui2, canvas2) {
  canvas2.fillStyle = fill2;
  fillPathOrText(ui2, canvas2);
}
function fills(fills2, ui2, canvas2) {
  let item;
  for (let i = 0, len = fills2.length; i < len; i++) {
    item = fills2[i];
    if (item.image) {
      if (PaintImage.checkImage(ui2, canvas2, item, !ui2.__.__font))
        continue;
      if (!item.style) {
        if (!i && item.image.isPlacehold)
          ui2.drawImagePlaceholder(canvas2, item.image);
        continue;
      }
    }
    canvas2.fillStyle = item.style;
    if (item.transform || item.scaleFixed) {
      canvas2.save();
      if (item.transform)
        canvas2.transform(item.transform);
      if (item.scaleFixed) {
        const { scaleX, scaleY } = ui2.getRenderScaleData(true);
        if (item.scaleFixed === true || item.scaleFixed === "zoom-in" && scaleX > 1 && scaleY > 1)
          canvas2.scale(1 / scaleX, 1 / scaleY);
      }
      if (item.blendMode)
        canvas2.blendMode = item.blendMode;
      fillPathOrText(ui2, canvas2);
      canvas2.restore();
    } else {
      if (item.blendMode) {
        canvas2.saveBlendMode(item.blendMode);
        fillPathOrText(ui2, canvas2);
        canvas2.restoreBlendMode();
      } else
        fillPathOrText(ui2, canvas2);
    }
  }
}
function fillPathOrText(ui2, canvas2) {
  ui2.__.__font ? fillText(ui2, canvas2) : ui2.__.windingRule ? canvas2.fill(ui2.__.windingRule) : canvas2.fill();
}
function strokeText(stroke2, ui2, canvas2) {
  switch (ui2.__.strokeAlign) {
    case "center":
      drawCenter$1(stroke2, 1, ui2, canvas2);
      break;
    case "inside":
      drawAlign(stroke2, "inside", ui2, canvas2);
      break;
    case "outside":
      ui2.__.__fillAfterStroke ? drawCenter$1(stroke2, 2, ui2, canvas2) : drawAlign(stroke2, "outside", ui2, canvas2);
      break;
  }
}
function drawCenter$1(stroke2, strokeWidthScale, ui2, canvas2) {
  const data = ui2.__;
  if (isObject(stroke2)) {
    drawStrokesStyle(stroke2, strokeWidthScale, true, ui2, canvas2);
  } else {
    canvas2.setStroke(stroke2, data.__strokeWidth * strokeWidthScale, data);
    drawTextStroke(ui2, canvas2);
  }
}
function drawAlign(stroke2, align, ui2, canvas2) {
  const out = canvas2.getSameCanvas(true, true);
  out.font = ui2.__.__font;
  drawCenter$1(stroke2, 2, ui2, out);
  out.blendMode = align === "outside" ? "destination-out" : "destination-in";
  fillText(ui2, out);
  out.blendMode = "normal";
  LeafHelper.copyCanvasByWorld(ui2, canvas2, out);
  out.recycle(ui2.__nowWorld);
}
function drawTextStroke(ui2, canvas2) {
  let row2, data = ui2.__.__textDrawData;
  const { rows: rows2, decorationY } = data;
  for (let i = 0, len = rows2.length; i < len; i++) {
    row2 = rows2[i];
    if (row2.text)
      canvas2.strokeText(row2.text, row2.x, row2.y);
    else if (row2.data)
      row2.data.forEach((charData) => {
        canvas2.strokeText(charData.char, charData.x, row2.y);
      });
  }
  if (decorationY) {
    const { decorationHeight } = data;
    rows2.forEach((row3) => decorationY.forEach((value) => canvas2.strokeRect(row3.x, row3.y + value, row3.width, decorationHeight)));
  }
}
function drawStrokesStyle(strokes2, strokeWidthScale, isText, ui2, canvas2) {
  let item;
  const data = ui2.__, { __hasMultiStrokeStyle } = data;
  __hasMultiStrokeStyle || canvas2.setStroke(void 0, data.__strokeWidth * strokeWidthScale, data);
  for (let i = 0, len = strokes2.length; i < len; i++) {
    item = strokes2[i];
    if (item.image && PaintImage.checkImage(ui2, canvas2, item, false))
      continue;
    if (item.style) {
      if (__hasMultiStrokeStyle) {
        const { strokeStyle } = item;
        strokeStyle ? canvas2.setStroke(item.style, data.__getRealStrokeWidth(strokeStyle) * strokeWidthScale, data, strokeStyle) : canvas2.setStroke(item.style, data.__strokeWidth * strokeWidthScale, data);
      } else
        canvas2.strokeStyle = item.style;
      if (item.blendMode) {
        canvas2.saveBlendMode(item.blendMode);
        isText ? drawTextStroke(ui2, canvas2) : canvas2.stroke();
        canvas2.restoreBlendMode();
      } else {
        isText ? drawTextStroke(ui2, canvas2) : canvas2.stroke();
      }
    }
  }
}
function stroke(stroke2, ui2, canvas2) {
  const data = ui2.__;
  if (!data.__strokeWidth)
    return;
  if (data.__font) {
    strokeText(stroke2, ui2, canvas2);
  } else {
    switch (data.strokeAlign) {
      case "center":
        drawCenter(stroke2, 1, ui2, canvas2);
        break;
      case "inside":
        drawInside(stroke2, ui2, canvas2);
        break;
      case "outside":
        drawOutside(stroke2, ui2, canvas2);
        break;
    }
  }
}
function strokes(strokes2, ui2, canvas2) {
  stroke(strokes2, ui2, canvas2);
}
function drawCenter(stroke2, strokeWidthScale, ui2, canvas2) {
  const data = ui2.__;
  if (isObject(stroke2)) {
    drawStrokesStyle(stroke2, strokeWidthScale, false, ui2, canvas2);
  } else {
    canvas2.setStroke(stroke2, data.__strokeWidth * strokeWidthScale, data);
    canvas2.stroke();
  }
  if (data.__useArrow)
    Paint.strokeArrow(stroke2, ui2, canvas2);
}
function drawInside(stroke2, ui2, canvas2) {
  canvas2.save();
  canvas2.clipUI(ui2);
  drawCenter(stroke2, 2, ui2, canvas2);
  canvas2.restore();
}
function drawOutside(stroke2, ui2, canvas2) {
  const data = ui2.__;
  if (data.__fillAfterStroke) {
    drawCenter(stroke2, 2, ui2, canvas2);
  } else {
    const { renderBounds } = ui2.__layout;
    const out = canvas2.getSameCanvas(true, true);
    ui2.__drawRenderPath(out);
    drawCenter(stroke2, 2, ui2, out);
    out.clipUI(data);
    out.clearWorld(renderBounds);
    LeafHelper.copyCanvasByWorld(ui2, canvas2, out);
    out.recycle(ui2.__nowWorld);
  }
}
const { getSpread, getOuterOf, getByMove, getIntersectData } = BoundsHelper;
function shape(ui2, current2, options) {
  const canvas2 = current2.getSameCanvas();
  const nowWorld = ui2.__nowWorld, currentBounds = current2.bounds;
  let bounds2, matrix2, fitMatrix, shapeBounds, worldCanvas;
  let { scaleX, scaleY } = ui2.getRenderScaleData(true);
  if (currentBounds.includes(nowWorld)) {
    worldCanvas = canvas2;
    bounds2 = shapeBounds = nowWorld;
  } else {
    const { renderShapeSpread: spread2 } = ui2.__layout;
    let worldClipBounds;
    if (Platform.fullImageShadow) {
      worldClipBounds = nowWorld;
    } else {
      const spreadBounds = spread2 ? getSpread(currentBounds, scaleX === scaleY ? spread2 * scaleX : [spread2 * scaleY, spread2 * scaleX]) : currentBounds;
      worldClipBounds = getIntersectData(spreadBounds, nowWorld);
    }
    fitMatrix = currentBounds.getFitMatrix(worldClipBounds);
    let { a: fitScaleX, d: fitScaleY } = fitMatrix;
    if (fitMatrix.a < 1) {
      worldCanvas = current2.getSameCanvas();
      ui2.__renderShape(worldCanvas, options);
      scaleX *= fitScaleX;
      scaleY *= fitScaleY;
    }
    shapeBounds = getOuterOf(nowWorld, fitMatrix);
    bounds2 = getByMove(shapeBounds, -fitMatrix.e, -fitMatrix.f);
    const userMatrix = options.matrix;
    if (userMatrix) {
      matrix2 = new Matrix(fitMatrix);
      matrix2.multiply(userMatrix);
      fitScaleX *= userMatrix.scaleX;
      fitScaleY *= userMatrix.scaleY;
    } else
      matrix2 = fitMatrix;
    matrix2.withScale(fitScaleX, fitScaleY);
    options = Object.assign(Object.assign({}, options), {
      matrix: matrix2
    });
  }
  ui2.__renderShape(canvas2, options);
  return {
    canvas: canvas2,
    matrix: matrix2,
    fitMatrix,
    bounds: bounds2,
    worldCanvas,
    shapeBounds,
    scaleX,
    scaleY
  };
}
let recycleMap;
const { stintSet } = DataHelper, { hasTransparent: hasTransparent$1 } = ColorConvert;
function compute(attrName, ui2) {
  const data = ui2.__, leafPaints = [];
  let paints = data.__input[attrName], isAlphaPixel, isTransparent;
  if (!isArray(paints))
    paints = [paints];
  recycleMap = PaintImage.recycleImage(attrName, data);
  let maxChildStrokeWidth;
  for (let i = 0, len = paints.length, item; i < len; i++) {
    if (item = getLeafPaint(attrName, paints[i], ui2)) {
      leafPaints.push(item);
      if (item.strokeStyle) {
        maxChildStrokeWidth || (maxChildStrokeWidth = 1);
        if (item.strokeStyle.strokeWidth)
          maxChildStrokeWidth = Math.max(maxChildStrokeWidth, item.strokeStyle.strokeWidth);
      }
    }
  }
  data["_" + attrName] = leafPaints.length ? leafPaints : void 0;
  if (leafPaints.length) {
    if (leafPaints.every((item) => item.isTransparent)) {
      if (leafPaints.some((item) => item.image))
        isAlphaPixel = true;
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
function getLeafPaint(attrName, paint, ui2) {
  if (!isObject(paint) || paint.visible === false || paint.opacity === 0)
    return void 0;
  let data;
  const { boxBounds } = ui2.__layout;
  switch (paint.type) {
    case "image":
      data = PaintImage.image(ui2, attrName, paint, boxBounds, !recycleMap || !recycleMap[paint.url]);
      break;
    case "linear":
      data = PaintGradient.linearGradient(paint, boxBounds);
      break;
    case "radial":
      data = PaintGradient.radialGradient(paint, boxBounds);
      break;
    case "angular":
      data = PaintGradient.conicGradient(paint, boxBounds);
      break;
    case "solid":
      const { type, color, opacity } = paint;
      data = {
        type,
        style: ColorConvert.string(color, opacity)
      };
      break;
    default:
      if (!isUndefined(paint.r))
        data = {
          type: "solid",
          style: ColorConvert.string(paint)
        };
  }
  if (data) {
    if (isString(data.style) && hasTransparent$1(data.style))
      data.isTransparent = true;
    if (paint.style) {
      if (paint.style.strokeWidth === 0)
        return void 0;
      data.strokeStyle = paint.style;
    }
    if (paint.editing)
      data.editing = paint.editing;
    if (paint.blendMode)
      data.blendMode = paint.blendMode;
  }
  return data;
}
const PaintModule = {
  compute,
  fill,
  fills,
  fillPathOrText,
  fillText,
  stroke,
  strokes,
  strokeText,
  drawTextStroke,
  shape
};
let origin$1 = {}, tempMatrix = getMatrixData();
const { get: get$3, rotateOfOuter: rotateOfOuter$1, translate: translate$1, scaleOfOuter: scaleOfOuter$1, multiplyParent, scale: scaleHelper, rotate: rotate$2, skew: skewHelper } = MatrixHelper;
function fillOrFitMode(data, box2, x, y, scaleX, scaleY, rotation) {
  const transform2 = get$3();
  translate$1(transform2, box2.x + x, box2.y + y);
  scaleHelper(transform2, scaleX, scaleY);
  if (rotation)
    rotateOfOuter$1(transform2, {
      x: box2.x + box2.width / 2,
      y: box2.y + box2.height / 2
    }, rotation);
  data.transform = transform2;
}
function clipMode(data, box2, x, y, scaleX, scaleY, rotation, skew, clipSize) {
  const transform2 = get$3();
  layout$1(transform2, box2, x, y, scaleX, scaleY, rotation, skew);
  if (clipSize) {
    tempMatrix.a = box2.width / clipSize.width, tempMatrix.d = box2.height / clipSize.height;
    multiplyParent(transform2, tempMatrix);
  }
  data.transform = transform2;
}
function repeatMode(data, box2, width, height, x, y, scaleX, scaleY, rotation, skew, align, freeTransform) {
  const transform2 = get$3();
  if (freeTransform) {
    layout$1(transform2, box2, x, y, scaleX, scaleY, rotation, skew);
  } else {
    if (rotation) {
      if (align === "center") {
        rotateOfOuter$1(transform2, {
          x: width / 2,
          y: height / 2
        }, rotation);
      } else {
        rotate$2(transform2, rotation);
        switch (rotation) {
          case 90:
            translate$1(transform2, height, 0);
            break;
          case 180:
            translate$1(transform2, width, height);
            break;
          case 270:
            translate$1(transform2, 0, width);
            break;
        }
      }
    }
    origin$1.x = box2.x + x;
    origin$1.y = box2.y + y;
    translate$1(transform2, origin$1.x, origin$1.y);
    if (scaleX)
      scaleOfOuter$1(transform2, origin$1, scaleX, scaleY);
  }
  data.transform = transform2;
}
function layout$1(transform2, box2, x, y, scaleX, scaleY, rotation, skew) {
  if (rotation)
    rotate$2(transform2, rotation);
  if (skew)
    skewHelper(transform2, skew.x, skew.y);
  if (scaleX)
    scaleHelper(transform2, scaleX, scaleY);
  translate$1(transform2, box2.x + x, box2.y + y);
}
const { get: get$2, translate } = MatrixHelper;
const tempBox = new Bounds();
const tempScaleData = {};
const tempImage = {};
function createData(leafPaint, image2, paint, box2) {
  const { changeful, sync, scaleFixed } = paint;
  if (changeful)
    leafPaint.changeful = changeful;
  if (sync)
    leafPaint.sync = sync;
  if (scaleFixed)
    leafPaint.scaleFixed = scaleFixed;
  leafPaint.data = getPatternData(paint, box2, image2);
}
function getPatternData(paint, box2, image2) {
  if (paint.padding)
    box2 = tempBox.set(box2).shrink(paint.padding);
  if (paint.mode === "strench")
    paint.mode = "stretch";
  let { width, height } = image2;
  const { opacity, mode, align, offset, scale: scale2, size, rotation, skew, clipSize, repeat, gap, filters } = paint;
  const sameBox = box2.width === width && box2.height === height;
  const data = {
    mode
  };
  const swapSize = align !== "center" && (rotation || 0) % 180 === 90;
  BoundsHelper.set(tempImage, 0, 0, swapSize ? height : width, swapSize ? width : height);
  let scaleX, scaleY;
  if (!mode || mode === "cover" || mode === "fit") {
    if (!sameBox || rotation) {
      scaleX = scaleY = BoundsHelper.getFitScale(box2, tempImage, mode !== "fit");
      BoundsHelper.put(box2, image2, align, scaleX, false, tempImage);
      BoundsHelper.scale(tempImage, scaleX, scaleY, true);
    }
  } else {
    if (scale2 || size) {
      MathHelper.getScaleData(scale2, size, image2, tempScaleData);
      scaleX = tempScaleData.scaleX;
      scaleY = tempScaleData.scaleY;
    }
    if (align || gap || repeat) {
      if (scaleX)
        BoundsHelper.scale(tempImage, scaleX, scaleY, true);
      if (align)
        AlignHelper.toPoint(align, tempImage, box2, tempImage, true, true);
    }
  }
  if (offset)
    PointHelper.move(tempImage, offset);
  switch (mode) {
    case "stretch":
      if (!sameBox)
        width = box2.width, height = box2.height;
      break;
    case "normal":
    case "clip":
      if (tempImage.x || tempImage.y || scaleX || clipSize || rotation || skew)
        clipMode(data, box2, tempImage.x, tempImage.y, scaleX, scaleY, rotation, skew, paint.clipSize);
      break;
    case "repeat":
      if (!sameBox || scaleX || rotation || skew)
        repeatMode(data, box2, width, height, tempImage.x, tempImage.y, scaleX, scaleY, rotation, skew, align, paint.freeTransform);
      if (!repeat)
        data.repeat = "repeat";
      const count = isObject(repeat);
      if (gap || count)
        data.gap = getGapData(gap, count && repeat, tempImage.width, tempImage.height, box2);
      break;
    case "fit":
    case "cover":
    default:
      if (scaleX)
        fillOrFitMode(data, box2, tempImage.x, tempImage.y, scaleX, scaleY, rotation);
  }
  if (!data.transform) {
    if (box2.x || box2.y) {
      data.transform = get$2();
      translate(data.transform, box2.x, box2.y);
    }
  }
  if (scaleX && mode !== "stretch") {
    data.scaleX = scaleX;
    data.scaleY = scaleY;
  }
  data.width = width;
  data.height = height;
  if (opacity)
    data.opacity = opacity;
  if (filters)
    data.filters = filters;
  if (repeat)
    data.repeat = isString(repeat) ? repeat === "x" ? "repeat-x" : "repeat-y" : "repeat";
  return data;
}
function getGapData(gap, repeat, width, height, box2) {
  let xGap, yGap;
  if (isObject(gap))
    xGap = gap.x, yGap = gap.y;
  else
    xGap = yGap = gap;
  return {
    x: getGapValue(xGap, width, box2.width, repeat && repeat.x),
    y: getGapValue(yGap, height, box2.height, repeat && repeat.y)
  };
}
function getGapValue(gap, size, totalSize, rows2) {
  const auto = isString(gap) || rows2;
  const remain = rows2 ? totalSize - rows2 * size : totalSize % size;
  const value = auto ? remain / ((rows2 || Math.floor(totalSize / size)) - 1) : gap;
  return gap === "auto" ? value < 0 ? 0 : value : value;
}
let cache, box = new Bounds();
const { isSame } = BoundsHelper;
function image(ui2, attrName, paint, boxBounds, firstUse) {
  let leafPaint, event;
  const image2 = ImageManager.get(paint);
  if (cache && paint === cache.paint && isSame(boxBounds, cache.boxBounds)) {
    leafPaint = cache.leafPaint;
  } else {
    leafPaint = {
      type: paint.type,
      image: image2
    };
    if (image2.hasAlphaPixel)
      leafPaint.isTransparent = true;
    cache = image2.use > 1 ? {
      leafPaint,
      paint,
      boxBounds: box.set(boxBounds)
    } : null;
  }
  if (firstUse || image2.loading)
    event = {
      image: image2,
      attrName,
      attrValue: paint
    };
  if (image2.ready) {
    checkSizeAndCreateData(ui2, attrName, paint, image2, leafPaint, boxBounds);
    if (firstUse) {
      onLoad(ui2, event);
      onLoadSuccess(ui2, event);
    }
  } else if (image2.error) {
    if (firstUse)
      onLoadError(ui2, event, image2.error);
  } else {
    if (firstUse) {
      ignoreRender(ui2, true);
      onLoad(ui2, event);
    }
    leafPaint.loadId = image2.load(() => {
      ignoreRender(ui2, false);
      if (!ui2.destroyed) {
        if (checkSizeAndCreateData(ui2, attrName, paint, image2, leafPaint, boxBounds)) {
          if (image2.hasAlphaPixel)
            ui2.__layout.hitCanvasChanged = true;
          ui2.forceUpdate("surface");
        }
        onLoadSuccess(ui2, event);
      }
      leafPaint.loadId = void 0;
    }, (error) => {
      ignoreRender(ui2, false);
      onLoadError(ui2, event, error);
      leafPaint.loadId = void 0;
    });
    if (ui2.placeholderColor) {
      if (!ui2.placeholderDelay)
        image2.isPlacehold = true;
      else
        setTimeout(() => {
          if (!image2.ready) {
            image2.isPlacehold = true;
            ui2.forceUpdate("surface");
          }
        }, ui2.placeholderDelay);
    }
  }
  return leafPaint;
}
function checkSizeAndCreateData(ui2, attrName, paint, image2, leafPaint, boxBounds) {
  if (attrName === "fill" && !ui2.__.__naturalWidth) {
    const data = ui2.__;
    data.__naturalWidth = image2.width / data.pixelRatio;
    data.__naturalHeight = image2.height / data.pixelRatio;
    if (data.__autoSide) {
      ui2.forceUpdate("width");
      if (ui2.__proxyData) {
        ui2.setProxyAttr("width", data.width);
        ui2.setProxyAttr("height", data.height);
      }
      return false;
    }
  }
  if (!leafPaint.data)
    createData(leafPaint, image2, paint, boxBounds);
  return true;
}
function onLoad(ui2, event) {
  emit(ui2, ImageEvent.LOAD, event);
}
function onLoadSuccess(ui2, event) {
  emit(ui2, ImageEvent.LOADED, event);
}
function onLoadError(ui2, event, error) {
  event.error = error;
  ui2.forceUpdate("surface");
  emit(ui2, ImageEvent.ERROR, event);
}
function emit(ui2, type, data) {
  if (ui2.hasEvent(type))
    ui2.emitEvent(new ImageEvent(type, data));
}
function ignoreRender(ui2, value) {
  const { leafer: leafer2 } = ui2;
  if (leafer2 && leafer2.viewReady)
    leafer2.renderer.ignore = value;
}
const { get: get$1, scale: scale$2, copy: copy$4 } = MatrixHelper;
const { floor, max: max$1, abs: abs$3 } = Math;
function createPattern(ui2, paint, pixelRatio) {
  let { scaleX, scaleY } = ui2.getRenderScaleData(true, paint.scaleFixed);
  const id = scaleX + "-" + scaleY + "-" + pixelRatio;
  if (paint.patternId !== id && !ui2.destroyed) {
    const { image: image2, data } = paint;
    let imageScale, imageMatrix, { width, height, scaleX: sx, scaleY: sy, transform: transform2, repeat, gap } = data;
    scaleX *= pixelRatio;
    scaleY *= pixelRatio;
    const xGap = gap && gap.x * scaleX;
    const yGap = gap && gap.y * scaleY;
    if (sx) {
      sx = abs$3(sx);
      sy = abs$3(sy);
      imageMatrix = get$1();
      copy$4(imageMatrix, transform2);
      scale$2(imageMatrix, 1 / sx, 1 / sy);
      scaleX *= sx;
      scaleY *= sy;
    }
    width *= scaleX;
    height *= scaleY;
    const size = width * height;
    if (!repeat) {
      if (size > Platform.image.maxCacheSize)
        return false;
    }
    let maxSize = Platform.image.maxPatternSize;
    if (!image2.isSVG) {
      const imageSize = image2.width * image2.height;
      if (maxSize > imageSize)
        maxSize = imageSize;
    }
    if (size > maxSize)
      imageScale = Math.sqrt(size / maxSize);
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
    if (transform2 || scaleX !== 1 || scaleY !== 1) {
      if (!imageMatrix) {
        imageMatrix = get$1();
        if (transform2)
          copy$4(imageMatrix, transform2);
      }
      scale$2(imageMatrix, 1 / scaleX, 1 / scaleY);
    }
    if (imageMatrix) {
      const canvasWidth = width + (xGap || 0), canvasHeight = height + (yGap || 0);
      scale$2(imageMatrix, canvasWidth / max$1(floor(canvasWidth), 1), canvasHeight / max$1(floor(canvasHeight), 1));
    }
    const canvas2 = image2.getCanvas(width, height, data.opacity, data.filters, xGap, yGap);
    const pattern = image2.getPattern(canvas2, repeat || (Platform.origin.noRepeat || "no-repeat"), imageMatrix, paint);
    paint.style = pattern;
    paint.patternId = id;
    return true;
  } else {
    return false;
  }
}
function checkImage(ui2, canvas2, paint, allowDraw) {
  const { scaleX, scaleY } = ui2.getRenderScaleData(true, paint.scaleFixed);
  const { pixelRatio } = canvas2, { data } = paint;
  if (!data || paint.patternId === scaleX + "-" + scaleY + "-" + pixelRatio && !Export.running) {
    return false;
  } else {
    if (allowDraw) {
      if (data.repeat) {
        allowDraw = false;
      } else {
        if (!(paint.changeful || Platform.name === "miniapp" && ResizeEvent.isResizing(ui2) || Export.running)) {
          let { width, height } = data;
          width *= scaleX * pixelRatio;
          height *= scaleY * pixelRatio;
          if (data.scaleX) {
            width *= data.scaleX;
            height *= data.scaleY;
          }
          allowDraw = width * height > Platform.image.maxCacheSize;
        }
      }
    }
    if (allowDraw) {
      if (ui2.__.__isFastShadow) {
        canvas2.fillStyle = paint.style || "#000";
        canvas2.fill();
      }
      drawImage(ui2, canvas2, paint, data);
      return true;
    } else {
      if (!paint.style || paint.sync || Export.running) {
        createPattern(ui2, paint, pixelRatio);
      } else {
        if (!paint.patternTask) {
          paint.patternTask = ImageManager.patternTasker.add(() => __awaiter(this, void 0, void 0, function* () {
            paint.patternTask = null;
            if (canvas2.bounds.hit(ui2.__nowWorld))
              createPattern(ui2, paint, pixelRatio);
            ui2.forceUpdate("surface");
          }), 300);
        }
      }
      return false;
    }
  }
}
function drawImage(ui2, canvas2, paint, data) {
  canvas2.save();
  canvas2.clipUI(ui2);
  if (paint.blendMode)
    canvas2.blendMode = paint.blendMode;
  if (data.opacity)
    canvas2.opacity *= data.opacity;
  if (data.transform)
    canvas2.transform(data.transform);
  canvas2.drawImage(paint.image.getFull(data.filters), 0, 0, data.width, data.height);
  canvas2.restore();
}
function recycleImage(attrName, data) {
  const paints = data["_" + attrName];
  if (isArray(paints)) {
    let paint, image2, recycleMap2, input, url;
    for (let i = 0, len = paints.length; i < len; i++) {
      paint = paints[i];
      image2 = paint.image;
      url = image2 && image2.url;
      if (url) {
        if (!recycleMap2)
          recycleMap2 = {};
        recycleMap2[url] = true;
        ImageManager.recycle(image2);
        if (image2.loading) {
          if (!input) {
            input = data.__input && data.__input[attrName] || [];
            if (!isArray(input))
              input = [input];
          }
          image2.unload(paints[i].loadId, !input.some((item) => item.url === url));
        }
      }
    }
    return recycleMap2;
  }
  return null;
}
const PaintImageModule = {
  image,
  checkImage,
  createPattern,
  recycleImage,
  createData,
  getPatternData,
  fillOrFitMode,
  clipMode,
  repeatMode
};
const { toPoint: toPoint$3 } = AroundHelper, { hasTransparent } = ColorConvert;
const realFrom$2 = {};
const realTo$2 = {};
function linearGradient(paint, box2) {
  let { from, to, type, opacity } = paint;
  toPoint$3(from || "top", box2, realFrom$2);
  toPoint$3(to || "bottom", box2, realTo$2);
  const style = Platform.canvas.createLinearGradient(realFrom$2.x, realFrom$2.y, realTo$2.x, realTo$2.y);
  const data = {
    type,
    style
  };
  applyStops(data, style, paint.stops, opacity);
  return data;
}
function applyStops(data, gradient, stops, opacity) {
  if (stops) {
    let stop, color, offset, isTransparent;
    for (let i = 0, len = stops.length; i < len; i++) {
      stop = stops[i];
      if (isString(stop))
        offset = i / (len - 1), color = ColorConvert.string(stop, opacity);
      else
        offset = stop.offset, color = ColorConvert.string(stop.color, opacity);
      gradient.addColorStop(offset, color);
      if (!isTransparent && hasTransparent(color))
        isTransparent = true;
    }
    if (isTransparent)
      data.isTransparent = true;
  }
}
const { getAngle: getAngle$1, getDistance: getDistance$1 } = PointHelper;
const { get, rotateOfOuter, scaleOfOuter } = MatrixHelper;
const { toPoint: toPoint$2 } = AroundHelper;
const realFrom$1 = {};
const realTo$1 = {};
function radialGradient(paint, box2) {
  let { from, to, type, opacity, stretch } = paint;
  toPoint$2(from || "center", box2, realFrom$1);
  toPoint$2(to || "bottom", box2, realTo$1);
  const style = Platform.canvas.createRadialGradient(realFrom$1.x, realFrom$1.y, 0, realFrom$1.x, realFrom$1.y, getDistance$1(realFrom$1, realTo$1));
  const data = {
    type,
    style
  };
  applyStops(data, style, paint.stops, opacity);
  const transform2 = getTransform(box2, realFrom$1, realTo$1, stretch, true);
  if (transform2)
    data.transform = transform2;
  return data;
}
function getTransform(box2, from, to, stretch, rotate90) {
  let transform2;
  const { width, height } = box2;
  if (width !== height || stretch) {
    const angle2 = getAngle$1(from, to);
    transform2 = get();
    if (rotate90) {
      scaleOfOuter(transform2, from, width / height * (stretch || 1), 1);
      rotateOfOuter(transform2, from, angle2 + 90);
    } else {
      scaleOfOuter(transform2, from, 1, width / height * (stretch || 1));
      rotateOfOuter(transform2, from, angle2);
    }
  }
  return transform2;
}
const { getDistance } = PointHelper;
const { toPoint: toPoint$1 } = AroundHelper;
const realFrom = {};
const realTo = {};
function conicGradient(paint, box2) {
  let { from, to, type, opacity, stretch } = paint;
  toPoint$1(from || "center", box2, realFrom);
  toPoint$1(to || "bottom", box2, realTo);
  const style = Platform.conicGradientSupport ? Platform.canvas.createConicGradient(0, realFrom.x, realFrom.y) : Platform.canvas.createRadialGradient(realFrom.x, realFrom.y, 0, realFrom.x, realFrom.y, getDistance(realFrom, realTo));
  const data = {
    type,
    style
  };
  applyStops(data, style, paint.stops, opacity);
  const transform2 = getTransform(box2, realFrom, realTo, stretch || 1, Platform.conicGradientRotate90);
  if (transform2)
    data.transform = transform2;
  return data;
}
const PaintGradientModule = {
  linearGradient,
  radialGradient,
  conicGradient,
  getTransform
};
const { copy: copy$3, toOffsetOutBounds: toOffsetOutBounds$1 } = BoundsHelper;
const tempBounds = {};
const offsetOutBounds$1 = {};
function shadow(ui2, current2, shape2) {
  let copyBounds, spreadScale;
  const { __nowWorld: nowWorld, __layout } = ui2;
  const { shadow: shadow2 } = ui2.__;
  const { worldCanvas, bounds: bounds2, shapeBounds, scaleX, scaleY } = shape2;
  const other = current2.getSameCanvas();
  const end = shadow2.length - 1;
  toOffsetOutBounds$1(bounds2, offsetOutBounds$1);
  shadow2.forEach((item, index) => {
    let otherScale = 1;
    if (item.scaleFixed) {
      const sx = Math.abs(nowWorld.scaleX);
      if (sx > 1)
        otherScale = 1 / sx;
    }
    other.setWorldShadow(offsetOutBounds$1.offsetX + item.x * scaleX * otherScale, offsetOutBounds$1.offsetY + item.y * scaleY * otherScale, item.blur * scaleX * otherScale, ColorConvert.string(item.color));
    spreadScale = item.spread ? 1 + item.spread * 2 / (__layout.boxBounds.width + (__layout.strokeBoxSpread || 0) * 2) * otherScale : 0;
    drawWorldShadow(other, offsetOutBounds$1, spreadScale, shape2);
    copyBounds = bounds2;
    if (item.box) {
      other.restore();
      other.save();
      if (worldCanvas) {
        other.copyWorld(other, bounds2, nowWorld, "copy");
        copyBounds = nowWorld;
      }
      worldCanvas ? other.copyWorld(worldCanvas, nowWorld, nowWorld, "destination-out") : other.copyWorld(shape2.canvas, shapeBounds, bounds2, "destination-out");
    }
    LeafHelper.copyCanvasByWorld(ui2, current2, other, copyBounds, item.blendMode);
    if (end && index < end)
      other.clearWorld(copyBounds);
  });
  other.recycle(copyBounds);
}
function drawWorldShadow(canvas2, outBounds, spreadScale, shape2) {
  const { bounds: bounds2, shapeBounds } = shape2;
  if (Platform.fullImageShadow) {
    copy$3(tempBounds, canvas2.bounds);
    tempBounds.x += outBounds.x - shapeBounds.x;
    tempBounds.y += outBounds.y - shapeBounds.y;
    if (spreadScale) {
      const { fitMatrix } = shape2;
      tempBounds.x -= (bounds2.x + (fitMatrix ? fitMatrix.e : 0) + bounds2.width / 2) * (spreadScale - 1);
      tempBounds.y -= (bounds2.y + (fitMatrix ? fitMatrix.f : 0) + bounds2.height / 2) * (spreadScale - 1);
      tempBounds.width *= spreadScale;
      tempBounds.height *= spreadScale;
    }
    canvas2.copyWorld(shape2.canvas, canvas2.bounds, tempBounds);
  } else {
    if (spreadScale) {
      copy$3(tempBounds, outBounds);
      tempBounds.x -= outBounds.width / 2 * (spreadScale - 1);
      tempBounds.y -= outBounds.height / 2 * (spreadScale - 1);
      tempBounds.width *= spreadScale;
      tempBounds.height *= spreadScale;
    }
    canvas2.copyWorld(shape2.canvas, shapeBounds, spreadScale ? tempBounds : outBounds);
  }
}
const { toOffsetOutBounds } = BoundsHelper;
const offsetOutBounds = {};
function innerShadow(ui2, current2, shape2) {
  let copyBounds, spreadScale;
  const { __nowWorld: nowWorld, __layout } = ui2;
  const { innerShadow: innerShadow2 } = ui2.__;
  const { worldCanvas, bounds: bounds2, shapeBounds, scaleX, scaleY } = shape2;
  const other = current2.getSameCanvas();
  const end = innerShadow2.length - 1;
  toOffsetOutBounds(bounds2, offsetOutBounds);
  innerShadow2.forEach((item, index) => {
    let otherScale = 1;
    if (item.scaleFixed) {
      const sx = Math.abs(nowWorld.scaleX);
      if (sx > 1)
        otherScale = 1 / sx;
    }
    other.save();
    other.setWorldShadow(offsetOutBounds.offsetX + item.x * scaleX * otherScale, offsetOutBounds.offsetY + item.y * scaleY * otherScale, item.blur * scaleX * otherScale);
    spreadScale = item.spread ? 1 - item.spread * 2 / (__layout.boxBounds.width + (__layout.strokeBoxSpread || 0) * 2) * otherScale : 0;
    drawWorldShadow(other, offsetOutBounds, spreadScale, shape2);
    other.restore();
    if (worldCanvas) {
      other.copyWorld(other, bounds2, nowWorld, "copy");
      other.copyWorld(worldCanvas, nowWorld, nowWorld, "source-out");
      copyBounds = nowWorld;
    } else {
      other.copyWorld(shape2.canvas, shapeBounds, bounds2, "source-out");
      copyBounds = bounds2;
    }
    other.fillWorld(copyBounds, ColorConvert.string(item.color), "source-in");
    LeafHelper.copyCanvasByWorld(ui2, current2, other, copyBounds, item.blendMode);
    if (end && index < end)
      other.clearWorld(copyBounds);
  });
  other.recycle(copyBounds);
}
function blur(ui2, current2, origin2) {
  const { blur: blur2 } = ui2.__;
  origin2.setWorldBlur(blur2 * ui2.__nowWorld.a);
  origin2.copyWorldToInner(current2, ui2.__nowWorld, ui2.__layout.renderBounds);
  origin2.filter = "none";
}
function backgroundBlur(_ui, _current, _shape) {
}
const EffectModule = {
  shadow,
  innerShadow,
  blur,
  backgroundBlur
};
const { excludeRenderBounds } = LeafBoundsHelper;
let usedGrayscaleAlpha;
Group.prototype.__renderMask = function(canvas2, options) {
  let child, maskCanvas, contentCanvas, maskOpacity, currentMask, mask;
  const { children } = this;
  for (let i = 0, len = children.length; i < len; i++) {
    child = children[i], mask = child.__.mask;
    if (mask) {
      if (currentMask) {
        maskEnd(this, currentMask, canvas2, contentCanvas, maskCanvas, maskOpacity, void 0, true);
        maskCanvas = contentCanvas = null;
      }
      maskOpacity = child.__.opacity;
      usedGrayscaleAlpha = false;
      if (mask === "path" || mask === "clipping-path") {
        if (maskOpacity < 1) {
          currentMask = "opacity-path";
          if (!contentCanvas)
            contentCanvas = getCanvas(canvas2);
        } else {
          currentMask = "path";
          canvas2.save();
        }
        child.__clip(contentCanvas || canvas2, options);
      } else {
        currentMask = mask === "grayscale" ? "grayscale" : "alpha";
        if (!maskCanvas)
          maskCanvas = getCanvas(canvas2);
        if (!contentCanvas)
          contentCanvas = getCanvas(canvas2);
        child.__render(maskCanvas, options);
      }
      if (mask === "clipping" || mask === "clipping-path")
        excludeRenderBounds(child, options) || child.__render(canvas2, options);
      continue;
    }
    const childBlendMode = maskOpacity === 1 && child.__.__blendMode;
    if (childBlendMode)
      maskEnd(this, currentMask, canvas2, contentCanvas, maskCanvas, maskOpacity, void 0, false);
    excludeRenderBounds(child, options) || child.__render(contentCanvas || canvas2, options);
    if (childBlendMode)
      maskEnd(this, currentMask, canvas2, contentCanvas, maskCanvas, maskOpacity, childBlendMode, false);
  }
  maskEnd(this, currentMask, canvas2, contentCanvas, maskCanvas, maskOpacity, void 0, true);
};
function maskEnd(leaf2, maskMode, canvas2, contentCanvas, maskCanvas, maskOpacity, blendMode, recycle) {
  switch (maskMode) {
    case "grayscale":
      if (!usedGrayscaleAlpha)
        usedGrayscaleAlpha = true, maskCanvas.useGrayscaleAlpha(leaf2.__nowWorld);
    case "alpha":
      usePixelMask(leaf2, canvas2, contentCanvas, maskCanvas, blendMode, recycle);
      break;
    case "opacity-path":
      copyContent(leaf2, canvas2, contentCanvas, maskOpacity, blendMode, recycle);
      break;
    case "path":
      if (recycle)
        canvas2.restore();
  }
}
function getCanvas(canvas2) {
  return canvas2.getSameCanvas(false, true);
}
function usePixelMask(leaf2, canvas2, content, mask, blendMode, recycle) {
  const realBounds = leaf2.__nowWorld;
  content.resetTransform();
  content.opacity = 1;
  content.useMask(mask, realBounds);
  if (recycle)
    mask.recycle(realBounds);
  copyContent(leaf2, canvas2, content, 1, blendMode, recycle);
}
function copyContent(leaf2, canvas2, content, maskOpacity, blendMode, recycle) {
  const realBounds = leaf2.__nowWorld;
  canvas2.resetTransform();
  canvas2.opacity = maskOpacity;
  canvas2.copyWorld(content, realBounds, void 0, blendMode);
  recycle ? content.recycle(realBounds) : content.clearWorld(realBounds);
}
const money = "¥￥＄€£￡¢￠";
const letter = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghijklmnopqrstuvwxyz";
const langBefore = "《（「〈『〖【〔｛┌＜‘“＝" + money;
const langAfter = "》）」〉』〗】〕｝┐＞’”！？，、。：；‰";
const langSymbol = "≮≯≈≠＝…";
const langBreak$1 = "—／～｜┆·";
const beforeChar = `{[(<'"` + langBefore;
const afterChar = `>)]}%!?,.:;'"` + langAfter;
const symbolChar = afterChar + "_#~&*+\\=|" + langSymbol;
const breakChar = "- " + langBreak$1;
const cjkRangeList = [[19968, 40959], [13312, 19903], [131072, 173791], [173824, 177983], [177984, 178207], [178208, 183983], [183984, 191471], [196608, 201551], [201552, 205743], [11904, 12031], [12032, 12255], [12272, 12287], [12288, 12351], [12736, 12783], [12800, 13055], [13056, 13311], [63744, 64255], [65072, 65103], [127488, 127743], [194560, 195103]];
const cjkReg = new RegExp(cjkRangeList.map(([start, end]) => `[\\u${start.toString(16)}-\\u${end.toString(16)}]`).join("|"));
function mapChar(str) {
  const map = {};
  str.split("").forEach((char2) => map[char2] = true);
  return map;
}
const letterMap = mapChar(letter);
const beforeMap = mapChar(beforeChar);
const afterMap = mapChar(afterChar);
const symbolMap = mapChar(symbolChar);
const breakMap = mapChar(breakChar);
var CharType;
(function(CharType2) {
  CharType2[CharType2["Letter"] = 0] = "Letter";
  CharType2[CharType2["Single"] = 1] = "Single";
  CharType2[CharType2["Before"] = 2] = "Before";
  CharType2[CharType2["After"] = 3] = "After";
  CharType2[CharType2["Symbol"] = 4] = "Symbol";
  CharType2[CharType2["Break"] = 5] = "Break";
})(CharType || (CharType = {}));
const { Letter: Letter$1, Single: Single$1, Before: Before$1, After: After$1, Symbol: Symbol$1, Break: Break$1 } = CharType;
function getCharType(char2) {
  if (letterMap[char2]) {
    return Letter$1;
  } else if (breakMap[char2]) {
    return Break$1;
  } else if (beforeMap[char2]) {
    return Before$1;
  } else if (afterMap[char2]) {
    return After$1;
  } else if (symbolMap[char2]) {
    return Symbol$1;
  } else if (cjkReg.test(char2)) {
    return Single$1;
  } else {
    return Letter$1;
  }
}
const TextRowHelper = {
  trimRight(row2) {
    const { words } = row2;
    let trimRight2 = 0, len = words.length, char2;
    for (let i = len - 1; i > -1; i--) {
      char2 = words[i].data[0];
      if (char2.char === " ") {
        trimRight2++;
        row2.width -= char2.width;
      } else {
        break;
      }
    }
    if (trimRight2)
      words.splice(len - trimRight2, trimRight2);
  }
};
function getTextCase(char2, textCase, firstChar) {
  switch (textCase) {
    case "title":
      return firstChar ? char2.toUpperCase() : char2;
    case "upper":
      return char2.toUpperCase();
    case "lower":
      return char2.toLowerCase();
    default:
      return char2;
  }
}
const { trimRight } = TextRowHelper;
const { Letter, Single, Before, After, Symbol: Symbol$2, Break } = CharType;
let word, row, wordWidth, rowWidth, realWidth;
let char, charWidth, startCharSize, charSize, charType, lastCharType, langBreak, afterBreak, paraStart;
let textDrawData, rows = [], bounds$3, findMaxWidth;
function createRows(drawData, content, style) {
  textDrawData = drawData;
  rows = drawData.rows;
  bounds$3 = drawData.bounds;
  findMaxWidth = !bounds$3.width && !style.autoSizeAlign;
  const { __letterSpacing, paraIndent, textCase } = style;
  const { canvas: canvas2 } = Platform;
  const { width, height } = bounds$3;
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
    if (__letterSpacing)
      content = [...content];
    for (let i = 0, len = content.length; i < len; i++) {
      char = content[i];
      if (char === "\n") {
        if (wordWidth)
          addWord();
        row.paraEnd = true;
        addRow();
        paraStart = true;
      } else {
        charType = getCharType(char);
        if (charType === Letter && textCase !== "none")
          char = getTextCase(char, textCase, !wordWidth);
        charWidth = canvas2.measureText(char).width;
        if (__letterSpacing) {
          if (__letterSpacing < 0)
            charSize = charWidth;
          charWidth += __letterSpacing;
        }
        langBreak = charType === Single && (lastCharType === Single || lastCharType === Letter) || lastCharType === Single && charType !== After;
        afterBreak = (charType === Before || charType === Single) && (lastCharType === Symbol$2 || lastCharType === After);
        realWidth = paraStart && paraIndent ? width - paraIndent : width;
        if (wrap && (width && rowWidth + wordWidth + charWidth > realWidth)) {
          if (breakAll) {
            if (wordWidth)
              addWord();
            if (rowWidth)
              addRow();
          } else {
            if (!afterBreak)
              afterBreak = charType === Letter && lastCharType == After;
            if (langBreak || afterBreak || charType === Break || charType === Before || charType === Single || wordWidth + charWidth > realWidth) {
              if (wordWidth)
                addWord();
              if (rowWidth)
                addRow();
            } else {
              if (rowWidth)
                addRow();
            }
          }
        }
        if (char === " " && paraStart !== true && rowWidth + wordWidth === 0)
          ;
        else {
          if (charType === Break) {
            if (char === " " && wordWidth)
              addWord();
            addChar(char, charWidth);
            addWord();
          } else if (langBreak || afterBreak) {
            if (wordWidth)
              addWord();
            addChar(char, charWidth);
          } else {
            addChar(char, charWidth);
          }
        }
        lastCharType = charType;
      }
    }
    if (wordWidth)
      addWord();
    if (rowWidth)
      addRow();
    rows.length > 0 && (rows[rows.length - 1].paraEnd = true);
  } else {
    content.split("\n").forEach((content2) => {
      textDrawData.paraNumber++;
      rowWidth = canvas2.measureText(content2).width;
      rows.push({
        x: paraIndent || 0,
        text: content2,
        width: rowWidth,
        paraStart: true
      });
      if (findMaxWidth)
        setMaxWidth();
    });
  }
}
function addChar(char2, width) {
  if (charSize && !startCharSize)
    startCharSize = charSize;
  word.data.push({
    char: char2,
    width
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
  if (bounds$3.width)
    trimRight(row);
  else if (findMaxWidth)
    setMaxWidth();
  rows.push(row);
  row = {
    words: []
  };
  rowWidth = 0;
}
function setMaxWidth() {
  if (rowWidth > (textDrawData.maxWidth || 0))
    textDrawData.maxWidth = rowWidth;
}
const CharMode = 0;
const WordMode = 1;
const TextMode = 2;
function layoutChar(drawData, style, width, _height) {
  const { rows: rows2 } = drawData;
  const { textAlign, paraIndent, letterSpacing } = style;
  let charX, addWordWidth, indentWidth, mode, wordChar, wordsLength;
  rows2.forEach((row2) => {
    if (row2.words) {
      indentWidth = paraIndent && row2.paraStart ? paraIndent : 0, wordsLength = row2.words.length;
      addWordWidth = width && (textAlign === "justify" || textAlign === "both") && wordsLength > 1 ? (width - row2.width - indentWidth) / (wordsLength - 1) : 0;
      mode = letterSpacing || row2.isOverflow ? CharMode : addWordWidth > 0.01 ? WordMode : TextMode;
      if (row2.isOverflow && !letterSpacing)
        row2.textMode = true;
      if (mode === TextMode) {
        row2.x += indentWidth;
        toTextChar$1(row2);
      } else {
        row2.x += indentWidth;
        charX = row2.x;
        row2.data = [];
        row2.words.forEach((word2, index) => {
          if (mode === WordMode) {
            wordChar = {
              char: "",
              x: charX
            };
            charX = toWordChar(word2.data, charX, wordChar);
            if (row2.isOverflow || wordChar.char !== " ")
              row2.data.push(wordChar);
          } else {
            charX = toChar(word2.data, charX, row2.data, row2.isOverflow);
          }
          if (addWordWidth && (!row2.paraEnd || textAlign === "both") && index !== wordsLength - 1) {
            charX += addWordWidth;
            row2.width += addWordWidth;
          }
        });
      }
      row2.words = null;
    }
  });
}
function toTextChar$1(row2) {
  row2.text = "";
  row2.words.forEach((word2) => {
    word2.data.forEach((char2) => {
      row2.text += char2.char;
    });
  });
}
function toWordChar(data, charX, wordChar) {
  data.forEach((char2) => {
    wordChar.char += char2.char;
    charX += char2.width;
  });
  return charX;
}
function toChar(data, charX, rowData, isOverflow) {
  data.forEach((char2) => {
    if (isOverflow || char2.char !== " ") {
      char2.x = charX;
      rowData.push(char2);
    }
    charX += char2.width;
  });
  return charX;
}
function layoutText(drawData, style) {
  const { rows: rows2, bounds: bounds2 } = drawData, countRows = rows2.length;
  const { __lineHeight, __baseLine, __letterSpacing, __clipText, textAlign, verticalAlign, paraSpacing, autoSizeAlign } = style;
  let { x, y, width, height } = bounds2, realHeight = __lineHeight * countRows + (paraSpacing ? paraSpacing * (drawData.paraNumber - 1) : 0);
  let starY = __baseLine;
  if (__clipText && realHeight > height) {
    realHeight = Math.max(height, __lineHeight);
    if (countRows > 1)
      drawData.overflow = countRows;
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
  let row2, rowX, rowWidth2, layoutWidth = width || autoSizeAlign ? width : drawData.maxWidth;
  for (let i = 0, len = countRows; i < len; i++) {
    row2 = rows2[i];
    row2.x = x;
    if (row2.width < width || row2.width > width && !__clipText) {
      switch (textAlign) {
        case "center":
          row2.x += (layoutWidth - row2.width) / 2;
          break;
        case "right":
          row2.x += layoutWidth - row2.width;
      }
    }
    if (row2.paraStart && paraSpacing && i > 0)
      starY += paraSpacing;
    row2.y = starY;
    starY += __lineHeight;
    if (drawData.overflow > i && starY > realHeight) {
      row2.isOverflow = true;
      drawData.overflow = i + 1;
    }
    rowX = row2.x;
    rowWidth2 = row2.width;
    if (__letterSpacing < 0) {
      if (row2.width < 0) {
        rowWidth2 = -row2.width + style.fontSize + __letterSpacing;
        rowX -= rowWidth2;
        rowWidth2 += style.fontSize;
      } else {
        rowWidth2 -= __letterSpacing;
      }
    }
    if (rowX < bounds2.x)
      bounds2.x = rowX;
    if (rowWidth2 > bounds2.width)
      bounds2.width = rowWidth2;
    if (__clipText && width && width < rowWidth2) {
      row2.isOverflow = true;
      if (!drawData.overflow)
        drawData.overflow = rows2.length;
    }
  }
  bounds2.y = y;
  bounds2.height = realHeight;
}
function clipText(drawData, style, x, width) {
  if (!width)
    return;
  const { rows: rows2, overflow } = drawData;
  let { textOverflow } = style;
  rows2.splice(overflow);
  if (textOverflow && textOverflow !== "show") {
    if (textOverflow === "hide")
      textOverflow = "";
    else if (textOverflow === "ellipsis")
      textOverflow = "...";
    let char2, charRight;
    const ellipsisWidth = textOverflow ? Platform.canvas.measureText(textOverflow).width : 0;
    const right2 = x + width - ellipsisWidth;
    const list2 = style.textWrap === "none" ? rows2 : [rows2[overflow - 1]];
    list2.forEach((row2) => {
      if (row2.isOverflow && row2.data) {
        let end = row2.data.length - 1;
        for (let i = end; i > -1; i--) {
          char2 = row2.data[i];
          charRight = char2.x + char2.width;
          if (i === end && charRight < right2) {
            break;
          } else if (charRight < right2 && char2.char !== " " || !i) {
            row2.data.splice(i + 1);
            row2.width -= char2.width;
            break;
          }
          row2.width -= char2.width;
        }
        row2.width += ellipsisWidth;
        row2.data.push({
          char: textOverflow,
          x: charRight
        });
        if (row2.textMode)
          toTextChar(row2);
      }
    });
  }
}
function toTextChar(row2) {
  row2.text = "";
  row2.data.forEach((char2) => {
    row2.text += char2.char;
  });
  row2.data = null;
}
function decorationText(drawData, style) {
  let type;
  const { fontSize, textDecoration } = style;
  drawData.decorationHeight = fontSize / 11;
  if (isObject(textDecoration)) {
    type = textDecoration.type;
    if (textDecoration.color)
      drawData.decorationColor = ColorConvert.string(textDecoration.color);
  } else
    type = textDecoration;
  switch (type) {
    case "under":
      drawData.decorationY = [fontSize * 0.15];
      break;
    case "delete":
      drawData.decorationY = [-fontSize * 0.35];
      break;
    case "under-delete":
      drawData.decorationY = [fontSize * 0.15, -fontSize * 0.35];
  }
}
const { top: top$2, right: right$3, bottom: bottom$2, left: left$3 } = Direction4;
function getDrawData(content, style) {
  if (!isString(content))
    content = String(content);
  let x = 0, y = 0;
  let width = style.__getInput("width") || 0;
  let height = style.__getInput("height") || 0;
  const { textDecoration, __font, __padding: padding } = style;
  if (padding) {
    if (width)
      x = padding[left$3], width -= padding[right$3] + padding[left$3];
    else if (!style.autoSizeAlign)
      x = padding[left$3];
    if (height)
      y = padding[top$2], height -= padding[top$2] + padding[bottom$2];
    else if (!style.autoSizeAlign)
      y = padding[top$2];
  }
  const drawData = {
    bounds: {
      x,
      y,
      width,
      height
    },
    rows: [],
    paraNumber: 0,
    font: Platform.canvas.font = __font
  };
  createRows(drawData, content, style);
  if (padding)
    padAutoText(padding, drawData, style, width, height);
  layoutText(drawData, style);
  layoutChar(drawData, style, width);
  if (drawData.overflow)
    clipText(drawData, style, x, width);
  if (textDecoration !== "none")
    decorationText(drawData, style);
  return drawData;
}
function padAutoText(padding, drawData, style, width, height) {
  if (!width && style.autoSizeAlign) {
    switch (style.textAlign) {
      case "left":
        offsetText(drawData, "x", padding[left$3]);
        break;
      case "right":
        offsetText(drawData, "x", -padding[right$3]);
    }
  }
  if (!height && style.autoSizeAlign) {
    switch (style.verticalAlign) {
      case "top":
        offsetText(drawData, "y", padding[top$2]);
        break;
      case "bottom":
        offsetText(drawData, "y", -padding[bottom$2]);
    }
  }
}
function offsetText(drawData, attrName, value) {
  const { bounds: bounds2, rows: rows2 } = drawData;
  bounds2[attrName] += value;
  for (let i = 0; i < rows2.length; i++)
    rows2[i][attrName] += value;
}
const TextConvertModule = {
  getDrawData
};
function string(color, opacity) {
  const doOpacity = isNumber(opacity) && opacity < 1;
  if (isString(color)) {
    if (doOpacity && ColorConvert.object)
      color = ColorConvert.object(color);
    else
      return color;
  }
  let a2 = isUndefined(color.a) ? 1 : color.a;
  if (doOpacity)
    a2 *= opacity;
  const rgb = color.r + "," + color.g + "," + color.b;
  return a2 === 1 ? "rgb(" + rgb + ")" : "rgba(" + rgb + "," + a2 + ")";
}
const ColorConvertModule = {
  string
};
Object.assign(TextConvert, TextConvertModule);
Object.assign(ColorConvert, ColorConvertModule);
Object.assign(Paint, PaintModule);
Object.assign(PaintImage, PaintImageModule);
Object.assign(PaintGradient, PaintGradientModule);
Object.assign(Effect, EffectModule);
Object.assign(Creator, {
  interaction: (target, canvas2, selector, options) => new Interaction(target, canvas2, selector, options),
  hitCanvas: (options, manager) => new LeaferCanvas(options, manager),
  hitCanvasManager: () => new HitCanvasManager()
});
exports.Leafer.prototype.receiveEvent = function(event) {
  this.interaction && this.interaction.receive(event);
};
try {
  if (common_vendor.wx$1)
    useCanvas("miniapp", common_vendor.wx$1);
} catch (_a) {
}
function toList(value) {
  return value ? isArray(value) ? value : [value] : [];
}
class EditorEvent extends Event {
  get list() {
    return toList(this.value);
  }
  get oldList() {
    return toList(this.oldValue);
  }
  constructor(type, data) {
    super(type);
    if (data)
      Object.assign(this, data);
  }
}
EditorEvent.BEFORE_SELECT = "editor.before_select";
EditorEvent.SELECT = "editor.select";
EditorEvent.AFTER_SELECT = "editor.after_select";
EditorEvent.BEFORE_HOVER = "editor.before_hover";
EditorEvent.HOVER = "editor.hover";
function targetAttr(fn) {
  return (target, key) => {
    const privateKey = "_" + key;
    defineKey(target, key, {
      get() {
        return this[privateKey];
      },
      set(value) {
        const old = this[privateKey];
        if (old !== value) {
          if (this.config) {
            const isSelect = key === "target";
            if (isSelect) {
              if (isArray(value) && value.length > 1 && value[0].locked)
                value.splice(0, 1);
              if (this.single)
                this.element.syncEventer = null;
              const { beforeSelect } = this.config;
              if (beforeSelect) {
                const check2 = beforeSelect({
                  target: value
                });
                if (isObject(check2))
                  value = check2;
                else if (check2 === false)
                  return;
              }
            }
            const type = isSelect ? EditorEvent.BEFORE_SELECT : EditorEvent.BEFORE_HOVER;
            if (this.hasEvent(type))
              this.emitEvent(new EditorEvent(type, {
                editor: this,
                value,
                oldValue: old
              }));
          }
          this[privateKey] = value, fn(this, old);
        }
      }
    });
  };
}
function mergeConfigAttr() {
  return (target, key) => {
    defineKey(target, key, {
      get() {
        const { config: config2, element, dragPoint, editBox, app } = this, mergeConfig = Object.assign({}, config2);
        if (element && element.editConfig)
          Object.assign(mergeConfig, element.editConfig);
        if (editBox.config)
          Object.assign(mergeConfig, editBox.config);
        if (dragPoint) {
          if (dragPoint.editConfig)
            Object.assign(mergeConfig, dragPoint.editConfig);
          if (mergeConfig.editSize === "font-size")
            mergeConfig.lockRatio = true;
          if (dragPoint.pointType === "resize-rotate") {
            mergeConfig.around || (mergeConfig.around = "center");
            isNull(mergeConfig.lockRatio) && (mergeConfig.lockRatio = true);
          }
        }
        if (isUndefined(mergeConfig.dragLimitAnimate))
          mergeConfig.dragLimitAnimate = app && app.config.pointer.dragLimitAnimate;
        return this.mergedConfig = mergeConfig;
      }
    });
  };
}
const { abs: abs$2 } = Math;
const { copy: copy$2, scale: scale$1 } = MatrixHelper;
const { setListWithFn } = BoundsHelper;
const { worldBounds } = LeafBoundsHelper;
const matrix$1 = getMatrixData();
const bounds$2 = getBoundsData();
class Stroker extends UI {
  constructor() {
    super();
    this.list = [];
    this.visible = 0;
    this.hittable = false;
    this.strokeAlign = "center";
  }
  setTarget(target, style) {
    if (style)
      this.set(style);
    this.target = target;
    this.update();
  }
  update(style) {
    const { list: list2 } = this;
    if (list2.length) {
      setListWithFn(bounds$2, list2, worldBounds);
      if (style)
        this.set(style);
      this.set(bounds$2);
      this.visible = true;
    } else
      this.visible = 0;
  }
  __draw(canvas2, options) {
    const { list: list2 } = this;
    if (list2.length) {
      let leaf2;
      const data = this.__, { stroke: stroke2, strokeWidth, fill: fill2 } = data, { bounds: bounds2 } = options;
      for (let i = 0; i < list2.length; i++) {
        leaf2 = list2[i];
        const { worldTransform, worldRenderBounds } = leaf2;
        if (worldRenderBounds.width && worldRenderBounds.height && (!bounds2 || bounds2.hit(worldRenderBounds, options.matrix))) {
          const aScaleX = abs$2(worldTransform.scaleX), aScaleY = abs$2(worldTransform.scaleY);
          copy$2(matrix$1, worldTransform);
          matrix$1.half = strokeWidth % 2;
          if (aScaleX !== aScaleY) {
            scale$1(matrix$1, 1 / aScaleX, 1 / aScaleY);
            canvas2.setWorld(matrix$1, options.matrix);
            canvas2.beginPath();
            data.strokeWidth = strokeWidth;
            const { x, y, width, height } = leaf2.__layout.boxBounds;
            canvas2.rect(x * aScaleX, y * aScaleY, width * aScaleX, height * aScaleY);
          } else {
            canvas2.setWorld(matrix$1, options.matrix);
            canvas2.beginPath();
            if (leaf2.__.__useArrow)
              leaf2.__drawPath(canvas2);
            else
              leaf2.__.__pathForRender ? leaf2.__drawRenderPath(canvas2) : leaf2.__drawPathByBox(canvas2);
            data.strokeWidth = strokeWidth / abs$2(worldTransform.scaleX);
          }
          if (stroke2)
            isString(stroke2) ? Paint.stroke(stroke2, this, canvas2) : Paint.strokes(stroke2, this, canvas2);
          if (fill2)
            isString(fill2) ? Paint.fill(fill2, this, canvas2) : Paint.fills(fill2, this, canvas2);
        }
      }
      data.strokeWidth = strokeWidth;
    }
  }
  destroy() {
    this.target = null;
    super.destroy();
  }
}
__decorate([targetAttr(onTarget$1)], Stroker.prototype, "target", void 0);
function onTarget$1(stroker) {
  const value = stroker.target;
  stroker.list = value ? isArray(value) ? value : [value] : [];
}
class SelectArea extends Group {
  constructor(data) {
    super(data);
    this.strokeArea = new Rect({
      strokeAlign: "center"
    });
    this.fillArea = new Rect();
    this.visible = 0;
    this.hittable = false;
    this.addMany(this.fillArea, this.strokeArea);
  }
  setStyle(style, userStyle) {
    const { visible, stroke: stroke2, strokeWidth } = style;
    this.visible = visible;
    this.strokeArea.reset(Object.assign({
      stroke: stroke2,
      strokeWidth
    }, userStyle || {}));
    this.fillArea.reset({
      visible: userStyle ? false : true,
      fill: stroke2,
      opacity: 0.2
    });
  }
  setBounds(bounds2) {
    this.strokeArea.set(bounds2);
    this.fillArea.set(bounds2);
  }
}
const EditSelectHelper = {
  findOne(path) {
    return path.list.find((leaf2) => leaf2.editable);
  },
  findByBounds(branch, bounds2) {
    const list2 = [];
    eachFind([branch], list2, bounds2);
    return list2;
  }
};
function eachFind(children, list2, bounds2) {
  let child, data;
  for (let i = 0, len = children.length; i < len; i++) {
    child = children[i], data = child.__;
    if (data.hittable && data.visible && !data.locked && bounds2.hit(child.__world)) {
      if (data.editable) {
        if (child.isBranch && !data.hitChildren) {
          if (data.hitSelf)
            list2.push(child);
          continue;
        } else if (child.isFrame) {
          if (bounds2.includes(child.__layout.boxBounds, child.__world)) {
            list2.push(child);
            continue;
          }
        } else if (bounds2.hit(child.__layout.boxBounds, child.__world) && data.hitSelf)
          list2.push(child);
      }
      if (child.isBranch)
        eachFind(child.children, list2, bounds2);
    }
  }
}
const { findOne, findByBounds } = EditSelectHelper;
class EditSelect extends Group {
  get dragging() {
    return !!this.originList;
  }
  get running() {
    const { editor } = this;
    return this.hittable && editor.visible && editor.hittable && editor.mergeConfig.selector;
  }
  get isMoveMode() {
    return this.app && this.app.interaction.moveMode;
  }
  constructor(editor) {
    super();
    this.hoverStroker = new Stroker();
    this.targetStroker = new Stroker();
    this.bounds = new Bounds();
    this.selectArea = new SelectArea();
    this.__eventIds = [];
    this.editor = editor;
    this.addMany(this.targetStroker, this.hoverStroker, this.selectArea);
    this.__listenEvents();
  }
  onHover() {
    const { editor } = this;
    if (this.running && !this.dragging && !editor.dragging) {
      const { stroke: stroke2, strokeWidth, hover, hoverStyle } = editor.mergeConfig;
      this.hoverStroker.setTarget(hover ? this.editor.hoverTarget : null, Object.assign({
        stroke: stroke2,
        strokeWidth
      }, hoverStyle || {}));
    } else {
      this.hoverStroker.target = null;
    }
  }
  onSelect() {
    if (this.running) {
      this.targetStroker.setTarget(this.editor.list);
      this.hoverStroker.target = null;
    }
  }
  update() {
    this.hoverStroker.update();
    const { stroke: stroke2, strokeWidth, selectedStyle } = this.editor.mergedConfig;
    this.targetStroker.update(Object.assign({
      stroke: stroke2,
      strokeWidth: strokeWidth && Math.max(1, strokeWidth / 2)
    }, selectedStyle || {}));
  }
  onPointerMove(e) {
    const { app, editor } = this;
    if (this.running && !this.isMoveMode && app.interaction.canHover && !app.interaction.dragging) {
      const find = this.findUI(e);
      editor.hoverTarget = editor.hasItem(find) ? null : find;
    }
    if (this.isMoveMode) {
      editor.hoverTarget = null;
    }
  }
  onBeforeDown(e) {
    if (e.multiTouch)
      return;
    const { select } = this.editor.mergeConfig;
    if (select === "press") {
      if (this.app.config.mobile) {
        this.waitSelect = () => this.checkAndSelect(e);
      } else {
        this.checkAndSelect(e);
      }
    }
  }
  onTap(e) {
    if (e.multiTouch)
      return;
    const { editor } = this;
    const { select } = editor.mergeConfig;
    if (select === "tap")
      this.checkAndSelect(e);
    else if (this.waitSelect)
      this.waitSelect();
    if (this.needRemoveItem) {
      editor.removeItem(this.needRemoveItem);
    } else if (this.isMoveMode) {
      editor.target = null;
    }
  }
  checkAndSelect(e) {
    this.needRemoveItem = null;
    if (this.allowSelect(e)) {
      const { editor } = this;
      const find = this.findUI(e);
      if (find) {
        if (this.isMultipleSelect(e)) {
          if (editor.hasItem(find))
            this.needRemoveItem = find;
          else
            editor.addItem(find);
        } else {
          editor.target = find;
        }
      } else if (this.allow(e.target)) {
        if (!this.isHoldMultipleSelectKey(e))
          editor.target = null;
      }
    }
  }
  onDragStart(e) {
    if (e.multiTouch)
      return;
    if (this.waitSelect)
      this.waitSelect();
    if (this.allowDrag(e)) {
      const { editor } = this;
      const { stroke: stroke2, area } = editor.mergeConfig;
      const { x, y } = e.getInnerPoint(this);
      this.bounds.set(x, y);
      this.selectArea.setStyle({
        visible: true,
        stroke: stroke2,
        x,
        y
      }, area);
      this.selectArea.setBounds(this.bounds.get());
      this.originList = editor.leafList.clone();
    }
  }
  onDrag(e) {
    if (e.multiTouch)
      return;
    if (this.editor.dragging)
      return this.onDragEnd(e);
    if (this.dragging) {
      const { editor } = this;
      const total = e.getInnerTotal(this);
      const dragBounds = this.bounds.clone().unsign();
      const list2 = new LeafList(findByBounds(editor.app, dragBounds));
      this.bounds.width = total.x;
      this.bounds.height = total.y;
      this.selectArea.setBounds(dragBounds.get());
      if (list2.length) {
        const selectList = [];
        this.originList.forEach((item) => {
          if (!list2.has(item))
            selectList.push(item);
        });
        list2.forEach((item) => {
          if (!this.originList.has(item))
            selectList.push(item);
        });
        if (selectList.length !== editor.list.length || editor.list.some((child, index) => child !== selectList[index])) {
          editor.target = selectList;
        }
      } else {
        editor.target = this.originList.list;
      }
    }
  }
  onDragEnd(e) {
    if (e.multiTouch)
      return;
    if (this.dragging)
      this.originList = null, this.selectArea.visible = 0;
  }
  onAutoMove(e) {
    if (this.dragging) {
      const { x, y } = e.getLocalMove(this);
      this.bounds.x += x;
      this.bounds.y += y;
    }
  }
  allow(target) {
    return target.leafer !== this.editor.leafer;
  }
  allowDrag(e) {
    const { boxSelect, multipleSelect } = this.editor.mergeConfig;
    if (this.running && (multipleSelect && boxSelect) && !e.target.draggable) {
      return !this.editor.editing && this.allow(e.target) || this.isHoldMultipleSelectKey(e) && !findOne(e.path);
    } else {
      return false;
    }
  }
  allowSelect(e) {
    return this.running && !this.isMoveMode && !e.middle;
  }
  findDeepOne(e) {
    const options = {
      exclude: new LeafList(this.editor.editBox.rect)
    };
    return findOne(e.target.leafer.interaction.findPath(e, options));
  }
  findUI(e) {
    return this.isMultipleSelect(e) ? this.findDeepOne(e) : findOne(e.path);
  }
  isMultipleSelect(e) {
    const { multipleSelect, continuousSelect } = this.editor.mergeConfig;
    return multipleSelect && (this.isHoldMultipleSelectKey(e) || continuousSelect);
  }
  isHoldMultipleSelectKey(e) {
    const { multipleSelectKey } = this.editor.mergedConfig;
    if (multipleSelectKey)
      return e.isHoldKeys(multipleSelectKey);
    return e.shiftKey;
  }
  __listenEvents() {
    const { editor } = this;
    editor.waitLeafer(() => {
      const { app } = editor;
      app.selector.proxy = editor;
      this.__eventIds = [editor.on_([[EditorEvent.HOVER, this.onHover, this], [EditorEvent.SELECT, this.onSelect, this]]), app.on_([[exports.PointerEvent.MOVE, this.onPointerMove, this], [exports.PointerEvent.BEFORE_DOWN, this.onBeforeDown, this], [exports.PointerEvent.TAP, this.onTap, this], [DragEvent.START, this.onDragStart, this, true], [DragEvent.DRAG, this.onDrag, this], [DragEvent.END, this.onDragEnd, this], [MoveEvent.MOVE, this.onAutoMove, this], [[ZoomEvent.ZOOM, MoveEvent.MOVE], () => {
        this.editor.hoverTarget = null;
      }]])];
    });
  }
  __removeListenEvents() {
    this.off_(this.__eventIds);
  }
  destroy() {
    this.editor = this.originList = this.needRemoveItem = null;
    this.__removeListenEvents();
    super.destroy();
  }
}
const { topLeft: topLeft$1, top: top$1, topRight: topRight$1, right: right$2, bottomRight, bottom: bottom$1, bottomLeft, left: left$2 } = Direction9;
const { toPoint } = AroundHelper;
const { within: within$1, sign: sign$1 } = MathHelper;
const EditDataHelper = {
  getScaleData(target, startBounds, direction, totalMove, lockRatio, around, flipable, scaleMode) {
    let align, origin2 = {}, scaleX = 1, scaleY = 1;
    const { boxBounds, widthRange, heightRange, dragBounds, worldBoxBounds } = target;
    const { width, height } = startBounds;
    if (around) {
      totalMove.x *= 2;
      totalMove.y *= 2;
    }
    const originChangedScaleX = target.scaleX / startBounds.scaleX;
    const originChangedScaleY = target.scaleY / startBounds.scaleY;
    const signX = sign$1(originChangedScaleX);
    const signY = sign$1(originChangedScaleY);
    const changedScaleX = scaleMode ? originChangedScaleX : signX * boxBounds.width / width;
    const changedScaleY = scaleMode ? originChangedScaleY : signY * boxBounds.height / height;
    totalMove.x *= scaleMode ? originChangedScaleX : signX;
    totalMove.y *= scaleMode ? originChangedScaleY : signY;
    const topScale = (-totalMove.y + height) / height;
    const rightScale = (totalMove.x + width) / width;
    const bottomScale = (totalMove.y + height) / height;
    const leftScale = (-totalMove.x + width) / width;
    switch (direction) {
      case top$1:
        scaleY = topScale;
        align = "bottom";
        break;
      case right$2:
        scaleX = rightScale;
        align = "left";
        break;
      case bottom$1:
        scaleY = bottomScale;
        align = "top";
        break;
      case left$2:
        scaleX = leftScale;
        align = "right";
        break;
      case topLeft$1:
        scaleY = topScale;
        scaleX = leftScale;
        align = "bottom-right";
        break;
      case topRight$1:
        scaleY = topScale;
        scaleX = rightScale;
        align = "bottom-left";
        break;
      case bottomRight:
        scaleY = bottomScale;
        scaleX = rightScale;
        align = "top-left";
        break;
      case bottomLeft:
        scaleY = bottomScale;
        scaleX = leftScale;
        align = "top-right";
    }
    if (lockRatio) {
      if (lockRatio === "corner" && direction % 2) {
        lockRatio = false;
      } else {
        let scale2;
        switch (direction) {
          case top$1:
          case bottom$1:
            scale2 = scaleY;
            break;
          case left$2:
          case right$2:
            scale2 = scaleX;
            break;
          default:
            scale2 = Math.sqrt(Math.abs(scaleX * scaleY));
        }
        scaleX = scaleX < 0 ? -scale2 : scale2;
        scaleY = scaleY < 0 ? -scale2 : scale2;
      }
    }
    const useScaleX = scaleX !== 1, useScaleY = scaleY !== 1;
    if (useScaleX)
      scaleX /= changedScaleX;
    if (useScaleY)
      scaleY /= changedScaleY;
    if (!flipable) {
      const { worldTransform } = target;
      if (scaleX < 0)
        scaleX = 1 / boxBounds.width / worldTransform.scaleX;
      if (scaleY < 0)
        scaleY = 1 / boxBounds.height / worldTransform.scaleY;
    }
    toPoint(around || align, boxBounds, origin2, true);
    if (dragBounds) {
      const allowBounds = dragBounds === "parent" ? target.parent.boxBounds : dragBounds;
      const childBounds = new Bounds(target.__localBoxBounds);
      if (BoundsHelper.includes(new Bounds(allowBounds).spread(0.1), childBounds)) {
        childBounds.scaleOf(target.getLocalPointByInner(origin2), scaleX, scaleY);
        if (!BoundsHelper.includes(allowBounds, childBounds)) {
          const realBounds = childBounds.getIntersect(allowBounds);
          const fitScaleX = realBounds.width / childBounds.width, fitScaleY = realBounds.height / childBounds.height;
          if (useScaleX)
            scaleX *= fitScaleX;
          if (useScaleY)
            scaleY *= fitScaleY;
        }
      }
    }
    if (useScaleX && widthRange) {
      const nowWidth = boxBounds.width * target.scaleX;
      scaleX = within$1(nowWidth * scaleX, widthRange) / nowWidth;
    }
    if (useScaleY && heightRange) {
      const nowHeight = boxBounds.height * target.scaleY;
      scaleY = within$1(nowHeight * scaleY, heightRange) / nowHeight;
    }
    if (useScaleX && Math.abs(scaleX * worldBoxBounds.width) < 1)
      scaleX = sign$1(scaleX) / worldBoxBounds.width;
    if (useScaleY && Math.abs(scaleY * worldBoxBounds.height) < 1)
      scaleY = sign$1(scaleY) / worldBoxBounds.height;
    if (lockRatio && scaleX !== scaleY)
      scaleY = scaleX = Math.min(scaleX, scaleY);
    return {
      origin: origin2,
      scaleX,
      scaleY,
      direction,
      lockRatio,
      around
    };
  },
  getRotateData(target, direction, current2, last2, around) {
    let align, origin2 = {};
    switch (direction) {
      case topLeft$1:
        align = "bottom-right";
        break;
      case topRight$1:
        align = "bottom-left";
        break;
      case bottomRight:
        align = "top-left";
        break;
      case bottomLeft:
        align = "top-right";
        break;
      default:
        align = "center";
    }
    toPoint(around || align, target.boxBounds, origin2, true);
    return {
      origin: origin2,
      rotation: PointHelper.getRotation(last2, target.getWorldPointByBox(origin2), current2)
    };
  },
  getSkewData(bounds2, direction, move2, around) {
    let align, origin2 = {}, skewX = 0, skewY = 0;
    let last2;
    switch (direction) {
      case top$1:
      case topLeft$1:
        last2 = {
          x: 0.5,
          y: 0
        };
        align = "bottom";
        skewX = 1;
        break;
      case bottom$1:
      case bottomRight:
        last2 = {
          x: 0.5,
          y: 1
        };
        align = "top";
        skewX = 1;
        break;
      case left$2:
      case bottomLeft:
        last2 = {
          x: 0,
          y: 0.5
        };
        align = "right";
        skewY = 1;
        break;
      case right$2:
      case topRight$1:
        last2 = {
          x: 1,
          y: 0.5
        };
        align = "left";
        skewY = 1;
    }
    const { width, height } = bounds2;
    last2.x = last2.x * width;
    last2.y = last2.y * height;
    toPoint(around || align, bounds2, origin2, true);
    const rotation = PointHelper.getRotation(last2, origin2, {
      x: last2.x + (skewX ? move2.x : 0),
      y: last2.y + (skewY ? move2.y : 0)
    });
    skewX ? skewX = -rotation : skewY = rotation;
    return {
      origin: origin2,
      skewX,
      skewY
    };
  },
  getAround(around, altKey) {
    return altKey && !around ? "center" : around;
  },
  getRotateDirection(direction, rotation, totalDirection = 8) {
    direction = (direction + Math.round(rotation / (360 / totalDirection))) % totalDirection;
    if (direction < 0)
      direction += totalDirection;
    return direction;
  },
  getFlipDirection(direction, flipedX, flipedY) {
    if (flipedX) {
      switch (direction) {
        case left$2:
          direction = right$2;
          break;
        case topLeft$1:
          direction = topRight$1;
          break;
        case bottomLeft:
          direction = bottomRight;
          break;
        case right$2:
          direction = left$2;
          break;
        case topRight$1:
          direction = topLeft$1;
          break;
        case bottomRight:
          direction = bottomLeft;
          break;
      }
    }
    if (flipedY) {
      switch (direction) {
        case top$1:
          direction = bottom$1;
          break;
        case topLeft$1:
          direction = bottomLeft;
          break;
        case topRight$1:
          direction = bottomRight;
          break;
        case bottom$1:
          direction = top$1;
          break;
        case bottomLeft:
          direction = topLeft$1;
          break;
        case bottomRight:
          direction = topRight$1;
          break;
      }
    }
    return direction;
  }
};
const cacheCursors = {};
function updatePointCursor(editBox, e) {
  const { enterPoint: point2, dragging, skewing, resizing, flippedX, flippedY } = editBox;
  if (!point2 || !editBox.editor.editing || !editBox.canUse)
    return;
  if (point2.name === "circle")
    return;
  if (point2.pointType === "button") {
    if (!point2.cursor)
      point2.cursor = "pointer";
    return;
  }
  let { rotation } = editBox;
  const { pointType } = point2, { resizeCursor, rotateCursor, skewCursor, resizeable, rotateable, skewable } = editBox.mergeConfig;
  let showResize = pointType.includes("resize");
  if (showResize && rotateable && (editBox.isHoldRotateKey(e) || !resizeable))
    showResize = false;
  const showSkew = skewable && !showResize && (point2.name === "resize-line" || pointType === "skew");
  const cursor = dragging ? skewing ? skewCursor : resizing ? resizeCursor : rotateCursor : showSkew ? skewCursor : showResize ? resizeCursor : rotateCursor;
  rotation += (EditDataHelper.getFlipDirection(point2.direction, flippedX, flippedY) + 1) * 45;
  rotation = Math.round(MathHelper.formatRotation(rotation, true) / 2) * 2;
  const { url, x, y } = cursor;
  const key = url + rotation;
  if (cacheCursors[key]) {
    point2.cursor = cacheCursors[key];
  } else {
    cacheCursors[key] = point2.cursor = {
      url: toDataURL(url, rotation),
      x,
      y
    };
  }
}
function updateMoveCursor(editBox) {
  const { moveCursor, moveable } = editBox.mergeConfig;
  if (editBox.canUse)
    editBox.rect.cursor = moveable ? moveCursor : void 0;
}
function toDataURL(svg, rotation) {
  return '"data:image/svg+xml,' + encodeURIComponent(svg.replace("{{rotation}}", rotation.toString())) + '"';
}
class EditPoint extends Box {
  constructor(data) {
    super(data);
    this.useFastShadow = true;
  }
}
const fourDirection = ["top", "right", "bottom", "left"], editConfig = void 0;
class EditBox extends Group {
  get mergeConfig() {
    const { config: config2 } = this, { mergeConfig, editBox } = this.editor;
    return this.mergedConfig = config2 && editBox !== this ? Object.assign(Object.assign({}, mergeConfig), config2) : mergeConfig;
  }
  get target() {
    return this._target || this.editor.element;
  }
  set target(target) {
    this._target = target;
  }
  get single() {
    return !!this._target || this.editor.single;
  }
  get transformTool() {
    return this._transformTool || this.editor;
  }
  set transformTool(tool) {
    this._transformTool = tool;
  }
  get flipped() {
    return this.flippedX || this.flippedY;
  }
  get flippedX() {
    return this.scaleX < 0;
  }
  get flippedY() {
    return this.scaleY < 0;
  }
  get flippedOne() {
    return this.scaleX * this.scaleY < 0;
  }
  get canUse() {
    return this.visible && this.view.visible;
  }
  get canGesture() {
    if (!this.canUse)
      return false;
    const { moveable, resizeable, rotateable } = this.mergeConfig;
    return isString(moveable) || isString(resizeable) || isString(rotateable);
  }
  constructor(editor) {
    super();
    this.view = new Group();
    this.rect = new Box({
      name: "rect",
      hitFill: "all",
      hitStroke: "none",
      strokeAlign: "center",
      hitRadius: 5
    });
    this.circle = new EditPoint({
      name: "circle",
      strokeAlign: "center",
      around: "center",
      cursor: "crosshair",
      hitRadius: 5
    });
    this.buttons = new Group({
      around: "center",
      hitSelf: false,
      visible: 0
    });
    this.resizePoints = [];
    this.rotatePoints = [];
    this.resizeLines = [];
    this.dragStartData = {};
    this.__eventIds = [];
    this.editor = editor;
    this.visible = false;
    this.create();
    this.__listenEvents();
  }
  create() {
    let rotatePoint, resizeLine, resizePoint;
    const { view, resizePoints, rotatePoints, resizeLines, rect: rect2, circle: circle2, buttons } = this;
    const arounds = ["bottom-right", "bottom", "bottom-left", "left", "top-left", "top", "top-right", "right"];
    for (let i = 0; i < 8; i++) {
      rotatePoint = new EditPoint({
        name: "rotate-point",
        around: arounds[i],
        width: 15,
        height: 15,
        hitFill: "all"
      });
      rotatePoints.push(rotatePoint);
      this.listenPointEvents(rotatePoint, "rotate", i);
      if (i % 2) {
        resizeLine = new EditPoint({
          name: "resize-line",
          around: "center",
          width: 10,
          height: 10,
          hitFill: "all"
        });
        resizeLines.push(resizeLine);
        this.listenPointEvents(resizeLine, "resize", i);
      }
      resizePoint = new EditPoint({
        name: "resize-point",
        hitRadius: 5
      });
      resizePoints.push(resizePoint);
      this.listenPointEvents(resizePoint, "resize", i);
    }
    this.listenPointEvents(circle2, "rotate", 2);
    view.addMany(...rotatePoints, rect2, circle2, buttons, ...resizeLines, ...resizePoints);
    this.add(view);
  }
  load() {
    const { target, mergeConfig, single, rect: rect2, circle: circle2, resizePoints } = this;
    const { stroke: stroke2, strokeWidth } = mergeConfig;
    const pointsStyle = this.getPointsStyle();
    const middlePointsStyle = this.getMiddlePointsStyle();
    this.visible = !target.locked;
    let resizeP;
    for (let i = 0; i < 8; i++) {
      resizeP = resizePoints[i];
      resizeP.set(this.getPointStyle(i % 2 ? middlePointsStyle[(i - 1) / 2 % middlePointsStyle.length] : pointsStyle[i / 2 % pointsStyle.length]));
      resizeP.rotation = (i - (i % 2 ? 1 : 0)) / 2 * 90;
    }
    circle2.set(this.getPointStyle(mergeConfig.circle || mergeConfig.rotatePoint || pointsStyle[0]));
    rect2.set(Object.assign({
      stroke: stroke2,
      strokeWidth,
      editConfig
    }, mergeConfig.rect || {}));
    const syncEventer = single && this.transformTool.editTool;
    rect2.hittable = !syncEventer;
    rect2.syncEventer = syncEventer && this.editor;
    if (syncEventer) {
      target.syncEventer = rect2;
      this.app.interaction.bottomList = [{
        target: rect2,
        proxy: target
      }];
    }
    updateMoveCursor(this);
  }
  update() {
    const { editor } = this;
    const { x, y, scaleX, scaleY, rotation, skewX, skewY, width, height } = this.target.getLayoutBounds("box", editor, true);
    this.visible = !this.target.locked;
    this.set({
      x,
      y,
      scaleX,
      scaleY,
      rotation,
      skewX,
      skewY
    });
    this.updateBounds({
      x: 0,
      y: 0,
      width,
      height
    });
  }
  unload() {
    this.visible = false;
    if (this.app)
      this.rect.syncEventer = this.app.interaction.bottomList = null;
  }
  updateBounds(bounds2) {
    const { editMask } = this.editor;
    const { mergeConfig, single, rect: rect2, circle: circle2, buttons, resizePoints, rotatePoints, resizeLines } = this;
    const { middlePoint, resizeable, rotateable, hideOnSmall, editBox, mask, spread: spread2, hideRotatePoints, hideResizeLines } = mergeConfig;
    editMask.visible = mask ? true : 0;
    if (spread2)
      BoundsHelper.spread(bounds2, spread2);
    if (this.view.worldOpacity) {
      const { width, height } = bounds2;
      const smallSize = isNumber(hideOnSmall) ? hideOnSmall : 10;
      const showPoints = editBox && !(hideOnSmall && width < smallSize && height < smallSize);
      let point2 = {}, rotateP, resizeP, resizeL;
      for (let i = 0; i < 8; i++) {
        AroundHelper.toPoint(AroundHelper.directionData[i], bounds2, point2);
        resizeP = resizePoints[i];
        rotateP = rotatePoints[i];
        resizeP.set(point2);
        rotateP.set(point2);
        resizeP.visible = showPoints && !!(resizeable || rotateable);
        rotateP.visible = showPoints && rotateable && resizeable && !hideRotatePoints;
        if (i % 2) {
          resizeL = resizeLines[(i - 1) / 2];
          resizeL.set(point2);
          resizeL.visible = resizeP.visible && !hideResizeLines;
          resizeP.visible = rotateP.visible = showPoints && !!middlePoint;
          if ((i + 1) / 2 % 2) {
            resizeL.width = width;
            if (hideOnSmall && resizeP.width * 2 > width)
              resizeP.visible = false;
          } else {
            resizeL.height = height;
            if (hideOnSmall && resizeP.width * 2 > height)
              resizeP.visible = false;
          }
        }
      }
      circle2.visible = showPoints && rotateable && !!(mergeConfig.circle || mergeConfig.rotatePoint);
      if (circle2.visible)
        this.layoutCircle();
      if (rect2.path)
        rect2.path = null;
      rect2.set(Object.assign(Object.assign({}, bounds2), {
        visible: single ? editBox : true
      }));
      buttons.visible = showPoints && buttons.children.length > 0 || 0;
      if (buttons.visible)
        this.layoutButtons();
    } else
      rect2.set(bounds2);
  }
  layoutCircle() {
    const { circleDirection, circleMargin, buttonsMargin, buttonsDirection, middlePoint } = this.mergedConfig;
    const direction = fourDirection.indexOf(circleDirection || (this.buttons.children.length && buttonsDirection === "bottom" ? "top" : "bottom"));
    this.setButtonPosition(this.circle, direction, circleMargin || buttonsMargin, !!middlePoint);
  }
  layoutButtons() {
    const { buttons } = this;
    const { buttonsDirection, buttonsFixed, buttonsMargin, middlePoint } = this.mergedConfig;
    const { flippedX, flippedY } = this;
    let index = fourDirection.indexOf(buttonsDirection);
    if (index % 2 && flippedX || (index + 1) % 2 && flippedY) {
      if (buttonsFixed)
        index = (index + 2) % 4;
    }
    const direction = buttonsFixed ? EditDataHelper.getRotateDirection(index, this.flippedOne ? this.rotation : -this.rotation, 4) : index;
    this.setButtonPosition(buttons, direction, buttonsMargin, !!middlePoint);
    if (buttonsFixed)
      buttons.rotation = (direction - index) * 90;
    buttons.scaleX = flippedX ? -1 : 1;
    buttons.scaleY = flippedY ? -1 : 1;
  }
  setButtonPosition(buttons, direction, buttonsMargin, useMiddlePoint) {
    const point2 = this.resizePoints[direction * 2 + 1];
    const useX = direction % 2;
    const sign2 = !direction || direction === 3 ? -1 : 1;
    const useWidth = direction % 2;
    const margin = (buttonsMargin + (useWidth ? (useMiddlePoint ? point2.width : 0) + buttons.boxBounds.width : (useMiddlePoint ? point2.height : 0) + buttons.boxBounds.height) / 2) * sign2;
    if (useX) {
      buttons.x = point2.x + margin;
      buttons.y = point2.y;
    } else {
      buttons.x = point2.x;
      buttons.y = point2.y + margin;
    }
  }
  getPointStyle(userStyle) {
    const { stroke: stroke2, strokeWidth, pointFill, pointSize, pointRadius } = this.mergedConfig;
    const defaultStyle = {
      fill: pointFill,
      stroke: stroke2,
      strokeWidth,
      around: "center",
      strokeAlign: "center",
      width: pointSize,
      height: pointSize,
      cornerRadius: pointRadius,
      offsetX: 0,
      offsetY: 0,
      editConfig
    };
    return userStyle ? Object.assign(defaultStyle, userStyle) : defaultStyle;
  }
  getPointsStyle() {
    const { point: point2 } = this.mergedConfig;
    return isArray(point2) ? point2 : [point2];
  }
  getMiddlePointsStyle() {
    const { middlePoint } = this.mergedConfig;
    return isArray(middlePoint) ? middlePoint : middlePoint ? [middlePoint] : this.getPointsStyle();
  }
  onDragStart(e) {
    this.dragging = true;
    const point2 = this.dragPoint = e.current, { pointType } = point2;
    const { editor, dragStartData } = this, { target } = this, { moveable, resizeable, rotateable, skewable, hideOnMove } = this.mergeConfig;
    if (point2.name === "rect") {
      moveable && (this.moving = true);
      editor.opacity = hideOnMove ? 0 : 1;
    } else {
      if (pointType.includes("rotate") || this.isHoldRotateKey(e) || !resizeable) {
        rotateable && (this.rotating = true);
        if (pointType === "resize-rotate")
          resizeable && (this.resizing = true);
        else if (point2.name === "resize-line")
          skewable && (this.skewing = true), this.rotating = false;
      } else if (pointType === "resize")
        resizeable && (this.resizing = true);
      if (pointType === "skew")
        skewable && (this.skewing = true);
    }
    dragStartData.x = e.x;
    dragStartData.y = e.y;
    dragStartData.point = {
      x: target.x,
      y: target.y
    };
    dragStartData.bounds = Object.assign({}, target.getLayoutBounds("box", "local"));
    dragStartData.rotation = target.rotation;
    if (pointType && pointType.includes("resize"))
      ResizeEvent.resizingKeys = editor.leafList.keys;
  }
  onDragEnd(e) {
    if (this.moving && this.mergeConfig.dragLimitAnimate && this.target.dragBounds)
      this.transformTool.onMove(e);
    this.dragPoint = null;
    this.resetDoing();
    const { name, pointType } = e.current;
    if (name === "rect")
      this.editor.opacity = 1;
    if (pointType && pointType.includes("resize"))
      ResizeEvent.resizingKeys = null;
  }
  onDrag(e) {
    const { transformTool, moving, resizing, rotating, skewing } = this;
    if (moving) {
      transformTool.onMove(e);
      updateMoveCursor(this);
    } else if (resizing || rotating || skewing) {
      const point2 = e.current;
      if (point2.pointType)
        this.enterPoint = point2;
      if (rotating)
        transformTool.onRotate(e);
      if (resizing)
        transformTool.onScale(e);
      if (skewing)
        transformTool.onSkew(e);
      updatePointCursor(this, e);
    }
  }
  resetDoing() {
    if (this.canUse)
      this.dragging = this.gesturing = this.moving = this.resizing = this.rotating = this.skewing = false;
  }
  onMove(e) {
    if (this.canGesture && e.moveType !== "drag") {
      e.stop();
      if (isString(this.mergeConfig.moveable)) {
        this.gesturing = this.moving = true;
        this.transformTool.onMove(e);
      }
    }
  }
  onMoveEnd(e) {
    if (this.moving)
      this.transformTool.onMove(e);
    this.resetDoing();
  }
  onScale(e) {
    if (this.canGesture) {
      e.stop();
      if (isString(this.mergeConfig.resizeable)) {
        this.gesturing = this.resizing = true;
        this.transformTool.onScale(e);
      }
    }
  }
  onRotate(e) {
    if (this.canGesture) {
      e.stop();
      if (isString(this.mergeConfig.rotateable)) {
        this.gesturing = this.rotating = true;
        this.transformTool.onRotate(e);
      }
    }
  }
  isHoldRotateKey(e) {
    const { rotateKey } = this.mergedConfig;
    if (rotateKey)
      return e.isHoldKeys(rotateKey);
    return e.metaKey || e.ctrlKey;
  }
  onKey(e) {
    updatePointCursor(this, e);
  }
  onArrow(e) {
    const { editor, transformTool } = this;
    if (this.canUse && editor.editing && this.mergeConfig.keyEvent) {
      let x = 0, y = 0;
      const distance = e.shiftKey ? 10 : 1;
      switch (e.code) {
        case "ArrowDown":
          y = distance;
          break;
        case "ArrowUp":
          y = -distance;
          break;
        case "ArrowLeft":
          x = -distance;
          break;
        case "ArrowRight":
          x = distance;
      }
      if (x || y)
        transformTool.move(x, y);
    }
  }
  onDoubleTap(e) {
    const { openInner, preventEditInner } = this.mergeConfig;
    if (openInner === "double" && !preventEditInner)
      this.openInner(e);
  }
  onLongPress(e) {
    const { openInner, preventEditInner } = this.mergeConfig;
    if (openInner === "long" && preventEditInner)
      this.openInner(e);
  }
  openInner(e) {
    const { editor, target } = this;
    if (this.single) {
      if (target.locked)
        return;
      if (target.isBranch && !target.editInner) {
        if (target.textBox) {
          const { children } = target;
          const find = children.find((item) => item.editable && item instanceof exports.Text) || children.find((item) => item instanceof exports.Text);
          if (find)
            return editor.openInnerEditor(find);
        }
        editor.openGroup(target);
        editor.target = editor.selector.findDeepOne(e);
      } else {
        editor.openInnerEditor();
      }
    }
  }
  listenPointEvents(point2, type, direction) {
    point2.direction = direction;
    point2.pointType = type;
    const events = [[DragEvent.START, this.onDragStart, this], [DragEvent.DRAG, this.onDrag, this], [DragEvent.END, this.onDragEnd, this], [exports.PointerEvent.LEAVE, () => {
      this.enterPoint = null;
    }]];
    if (point2.name !== "circle")
      events.push([exports.PointerEvent.ENTER, (e) => {
        this.enterPoint = point2, updatePointCursor(this, e);
      }]);
    this.__eventIds.push(point2.on_(events));
  }
  __listenEvents() {
    const { rect: rect2, editor, __eventIds: events } = this;
    events.push(rect2.on_([[DragEvent.START, this.onDragStart, this], [DragEvent.DRAG, this.onDrag, this], [DragEvent.END, this.onDragEnd, this], [exports.PointerEvent.ENTER, () => updateMoveCursor(this)], [exports.PointerEvent.DOUBLE_TAP, this.onDoubleTap, this], [exports.PointerEvent.LONG_PRESS, this.onLongPress, this]]));
    this.waitLeafer(() => {
      events.push(editor.app.on_([[[KeyEvent.HOLD, KeyEvent.UP], this.onKey, this], [KeyEvent.DOWN, this.onArrow, this], [MoveEvent.BEFORE_MOVE, this.onMove, this, true], [ZoomEvent.BEFORE_ZOOM, this.onScale, this, true], [RotateEvent.BEFORE_ROTATE, this.onRotate, this, true], [MoveEvent.END, this.onMoveEnd, this], [ZoomEvent.END, this.resetDoing, this], [RotateEvent.END, this.resetDoing, this]]));
    });
  }
  __removeListenEvents() {
    this.off_(this.__eventIds);
  }
  destroy() {
    this.editor = null;
    this.__removeListenEvents();
    super.destroy();
  }
}
const bigBounds = {
  x: 0,
  y: 0,
  width: 1e5,
  height: 1e5
};
class EditMask extends UI {
  constructor(editor) {
    super();
    this.editor = editor;
    this.hittable = false;
    this.visible = 0;
  }
  __updateWorldBounds() {
    Object.assign(this.__local, bigBounds);
    Object.assign(this.__world, bigBounds);
  }
  __draw(canvas2, options) {
    const { editor } = this, { mask } = editor.mergedConfig;
    if (mask && editor.editing) {
      canvas2.fillWorld(canvas2.bounds, mask === true ? "rgba(0,0,0,0.8)" : mask);
      if (options.bounds && !options.bounds.hit(editor.editBox.rect.__world, options.matrix))
        return;
      canvas2.saveBlendMode("destination-out");
      options = Object.assign(Object.assign({}, options), {
        shape: true
      });
      editor.list.forEach((item) => {
        item.__render(canvas2, options);
        const { parent } = item;
        if (parent && parent.textBox)
          parent.__renderShape(canvas2, options);
      });
      canvas2.restoreBlendMode();
    }
  }
  destroy() {
    this.editor = null;
    super.destroy();
  }
}
const filterStyle = `
<feOffset dy="1"/>
<feGaussianBlur stdDeviation="1.5"/>
<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.2 0"/>
<feBlend mode="normal" in="SourceGraphic" result="shape"/>`;
const resizeSVG = `
<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg">
<g filter="url(#f)">
<g transform="rotate({{rotation}},12,12)">
<path d="M7.5 8.0H8.5V5.9L6.8 7.2L7.5 8.0ZM3 11.4L2.3 10.6L1.3 11.4L2.3 12.2L3 11.4ZM7.5 10.4H6.5V11.4H7.5V10.4ZM16.5 10.4V11.4H17.5V10.4H16.5ZM16.5 8.0L17.1 7.2L15.5 5.9V8.0H16.5ZM21 11.4L21.6 12.2L22.6 11.4L21.6 10.6L21 11.4ZM16.5 14.9H15.5V16.9L17.1 15.7L16.5 14.9ZM16.5 12.4H17.5V11.4H16.5V12.4ZM7.5 12.4V11.4H6.5V12.4H7.5ZM7.5 14.9L6.8 15.7L8.5 16.9V14.9H7.5ZM6.8 7.2L2.3 10.6L3.6 12.2L8.1 8.7L6.8 7.2ZM8.5 10.4V8.0H6.5V10.4H8.5ZM16.5 9.4H7.5V11.4H16.5V9.4ZM17.5 10.4V8.0H15.5V10.4H17.5ZM15.8 8.7L20.3 12.2L21.6 10.6L17.1 7.2L15.8 8.7ZM20.3 10.6L15.8 14.1L17.1 15.7L21.6 12.2L20.3 10.6ZM17.5 14.9V12.4H15.5V14.9H17.5ZM7.5 13.4H16.5V11.4H7.5V13.4ZM8.5 14.9V12.4H6.5V14.9H8.5ZM2.3 12.2L6.8 15.7L8.1 14.1L3.6 10.6L2.3 12.2Z" fill="white"/>
<path fill-rule="evenodd" d="M3 11.4L7.5 8.0V10.4H16.5V8.0L21 11.4L16.5 14.9V12.4H7.5V14.9L3 11.4Z" fill="black"/>
</g>
</g>
<defs>
<filter id="f" x="-1.6" y="3.9" width="27.2" height="16.9" filterUnits="userSpaceOnUse">
${filterStyle}
</filter>
</defs>
</svg>
`;
const rotateSVG = `
<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg">
<g filter="url(#f)">
<g transform="rotate(135,12,12),rotate({{rotation}},12,12)">
<path d="M20.4 8H21.4L20.8 7.1L17.3 2.6L17 2.1L16.6 2.6L13.1 7.1L12.5 8H13.5H15.4C14.9 11.8 11.8 14.9 8 15.4V13.5V12.5L7.1 13.1L2.6 16.6L2.1 17L2.6 17.3L7.1 20.8L8 21.4V20.4V18.4C13.5 17.9 17.9 13.5 18.4 8H20.4Z" stroke="white"/>
<path fill-rule="evenodd" d="M17 3L20.4 7.5H17.9C17.7 13.1 13.1 17.7 7.5 17.9V20.4L3 17L7.5 13.5V15.9C12.0 15.7 15.7 12.0 15.9 7.5H13.5L17 3Z" fill="black"/>
</g>
</g>
<defs>
<filter id="f" x="-1.6" y="-0.6" width="27.1" height="27.1" filterUnits="userSpaceOnUse">
${filterStyle}
</filter>
</defs>
</svg>
`;
const skewSVG = `
<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg">
<g filter="url(#f)">
<g transform="rotate(90,12,12),rotate({{rotation}},12,12)">
<path d="M21 10.4L21 11.4L23.8 11.4L21.6 9.6L21 10.4ZM17 10.4V11.4L17 11.4L17 10.4ZM15.5 6L16.1 5.2L14.5 3.9V6H15.5ZM15.5 8.4V9.4H16.5V8.4H15.5ZM6 8.4V7.4H5V8.4H6ZM6 10.4H5V11.4H6V10.4ZM7 14.4V13.4L7 13.4L7 14.4ZM3 14.4L3 13.4L0.1 13.4L2.3 15.2L3 14.4ZM8.5 18.9L7.8 19.7L9.5 21.0V18.9H8.5ZM8.5 16.4V15.4H7.5V16.4H8.5ZM19 16.4V17.4H20V16.4H19ZM19 14.4H20V13.4H19V14.4ZM21 9.4L17 9.4L17 11.4L21 11.4L21 9.4ZM14.8 6.7L20.3 11.2L21.6 9.6L16.1 5.2L14.8 6.7ZM16.5 8.4V6H14.5V8.4H16.5ZM6 9.4H15.5V7.4H6V9.4ZM7 10.4V8.4H5V10.4H7ZM15.5 9.4H6V11.4H15.5V9.4ZM17 9.4H15.5V11.4H17V9.4ZM7 15.4H8.5V13.4H7V15.4ZM3 15.4L7 15.4L7 13.4L3 13.4L3 15.4ZM9.1 18.1L3.6 13.6L2.3 15.2L7.8 19.7L9.1 18.1ZM7.5 16.4V18.9H9.5V16.4H7.5ZM19 15.4H8.5V17.4H19V15.4ZM18 14.4V16.4H20V14.4H18ZM8.5 15.4H19V13.4H8.5V15.4Z" fill="white"/>
<path fill-rule="evenodd" d="M17 10.4L21 10.4L15.5 6V8.4H6V10.4H15.5H17ZM8.5 14.4H7L3 14.4L8.5 18.9V16.4H19V14.4H8.5Z" fill="black"/>
</g>
</g>
<defs>
<filter x="-2.8" y="1.9" width="29.6" height="23.1" filterUnits="userSpaceOnUse" >
${filterStyle}
</filter>
</defs>
</svg>
`;
const config = {
  editSize: "size",
  keyEvent: true,
  stroke: "#836DFF",
  strokeWidth: 2,
  pointFill: "#FFFFFF",
  pointSize: 10,
  pointRadius: 16,
  rotateGap: 45,
  buttonsDirection: "bottom",
  buttonsMargin: 12,
  hideOnSmall: true,
  moveCursor: "move",
  resizeCursor: {
    url: resizeSVG,
    x: 12,
    y: 12
  },
  rotateCursor: {
    url: rotateSVG,
    x: 12,
    y: 12
  },
  skewCursor: {
    url: skewSVG,
    x: 12,
    y: 12
  },
  selector: true,
  editBox: true,
  hover: true,
  select: "press",
  openInner: "double",
  multipleSelect: true,
  boxSelect: true,
  moveable: true,
  resizeable: true,
  flipable: true,
  rotateable: true,
  skewable: true
};
const bounds$1 = new Bounds();
function simulate(editor) {
  const { simulateTarget, list: list2 } = editor;
  const { zoomLayer } = list2[0].leafer;
  simulateTarget.safeChange(() => {
    bounds$1.setListWithFn(list2, (leaf2) => leaf2.getBounds("box", "page"));
    if (bounds$1.width === 0)
      bounds$1.width = 0.1;
    if (bounds$1.height === 0)
      bounds$1.height = 0.1;
    simulateTarget.reset(bounds$1.get());
  });
  zoomLayer.add(simulateTarget);
}
function onTarget(editor, oldValue) {
  const { target } = editor;
  if (target) {
    editor.leafList = target instanceof LeafList ? target : new LeafList(target);
    if (editor.multiple)
      simulate(editor);
  } else {
    editor.simulateTarget.remove();
    editor.leafList.reset();
  }
  editor.closeInnerEditor(true);
  editor.unloadEditTool();
  const data = {
    editor,
    value: target,
    oldValue
  };
  editor.emitEvent(new EditorEvent(EditorEvent.SELECT, data));
  editor.checkOpenedGroups();
  if (editor.editing) {
    editor.waitLeafer(() => {
      editor.updateEditTool();
      editor.listenTargetEvents();
    });
  } else {
    editor.updateEditTool();
    editor.removeTargetEvents();
  }
  editor.emitEvent(new EditorEvent(EditorEvent.AFTER_SELECT, data));
}
function onHover(editor, oldValue) {
  editor.emitEvent(new EditorEvent(EditorEvent.HOVER, {
    editor,
    value: editor.hoverTarget,
    oldValue
  }));
}
const order = (a2, b) => a2.parent.children.indexOf(a2) - b.parent.children.indexOf(b);
const reverseOrder = (a2, b) => b.parent.children.indexOf(b) - a2.parent.children.indexOf(a2);
const EditorHelper = {
  group(list2, element, userGroup) {
    list2.sort(reverseOrder);
    const { app, parent } = list2[0];
    let group2;
    if (userGroup && userGroup.add) {
      group2 = userGroup;
    } else {
      group2 = new Group(userGroup);
    }
    parent.addAt(group2, parent.children.indexOf(list2[0]));
    list2.sort(order);
    const matrx = new Matrix(element.worldTransform);
    matrx.divideParent(parent.scrollWorldTransform);
    group2.setTransform(matrx);
    group2.editable = true;
    group2.hitChildren = false;
    app.lockLayout();
    list2.forEach((child) => child.dropTo(group2));
    app.unlockLayout();
    return group2;
  },
  ungroup(list2) {
    const { app } = list2[0];
    const ungroupList = [];
    app.lockLayout();
    list2.forEach((leaf2) => {
      if (leaf2.isBranch) {
        const { parent, children } = leaf2;
        while (children.length) {
          ungroupList.push(children[0]);
          children[0].dropTo(parent, parent.children.indexOf(leaf2));
        }
        if (leaf2.isBranchLeaf)
          ungroupList.push(leaf2);
        else
          leaf2.remove();
      } else {
        ungroupList.push(leaf2);
      }
    });
    app.unlockLayout();
    return ungroupList;
  },
  toTop(list2) {
    list2.sort(order);
    list2.forEach((leaf2) => {
      if (leaf2.parent)
        leaf2.parent.add(leaf2);
    });
  },
  toBottom(list2) {
    list2.sort(reverseOrder);
    list2.forEach((leaf2) => {
      if (leaf2.parent)
        leaf2.parent.addAt(leaf2, 0);
    });
  }
};
const debug$2 = Debug.get("EditToolCreator");
function registerEditTool() {
  return (target) => {
    EditToolCreator.register(target);
  };
}
const EditToolCreator = {
  list: {},
  register(EditTool3) {
    const { tag } = EditTool3.prototype;
    list$1[tag] && debug$2.repeat(tag);
    list$1[tag] = EditTool3;
  },
  get(tag, editor) {
    return new list$1[tag](editor);
  }
};
const { list: list$1 } = EditToolCreator;
class InnerEditorEvent extends EditorEvent {
  constructor(type, data) {
    super(type, data);
  }
}
InnerEditorEvent.BEFORE_OPEN = "innerEditor.before_open";
InnerEditorEvent.OPEN = "innerEditor.open";
InnerEditorEvent.BEFORE_CLOSE = "innerEditor.before_close";
InnerEditorEvent.CLOSE = "innerEditor.close";
class EditorGroupEvent extends EditorEvent {
  constructor(type, data) {
    super(type, data);
  }
}
EditorGroupEvent.BEFORE_GROUP = "editor.before_group";
EditorGroupEvent.GROUP = "editor.group";
EditorGroupEvent.BEFORE_UNGROUP = "editor.before_ungroup";
EditorGroupEvent.UNGROUP = "editor.ungroup";
EditorGroupEvent.BEFORE_OPEN = "editor.before_open_group";
EditorGroupEvent.OPEN = "editor.open_group";
EditorGroupEvent.BEFORE_CLOSE = "editor.before_close_group";
EditorGroupEvent.CLOSE = "editor.close_group";
const { updateMatrix } = LeafHelper;
const checkMap = {
  x: 1,
  y: 1,
  scaleX: 1,
  scaleY: 1,
  rotation: 1,
  skewX: 1,
  skewY: 1
}, origin = "top-left";
class SimulateElement extends Rect {
  get __tag() {
    return "SimulateElement";
  }
  constructor(editor) {
    super();
    this.checkChange = true;
    this.canChange = true;
    this.visible = this.hittable = false;
    this.on(PropertyEvent.CHANGE, (event) => {
      if (this.checkChange && checkMap[event.attrName]) {
        const { attrName, newValue, oldValue } = event;
        const addValue = attrName[0] === "s" ? (newValue || 1) / (oldValue || 1) : (newValue || 0) - (oldValue || 0);
        this.canChange = false;
        const data = this.__;
        data[attrName] = oldValue;
        updateMatrix(this.parent);
        updateMatrix(this);
        const oldMatrix = new Matrix(this.__world);
        data[attrName] = newValue;
        this.__layout.rotationChange();
        updateMatrix(this);
        this.changedTransform = new Matrix(this.__world).divide(oldMatrix);
        switch (attrName) {
          case "x":
            editor.move(addValue, 0);
            break;
          case "y":
            editor.move(0, addValue);
            break;
          case "rotation":
            editor.rotateOf(origin, addValue);
            break;
          case "scaleX":
            editor.scaleOf(origin, addValue, 1);
            break;
          case "scaleY":
            editor.scaleOf(origin, 1, addValue);
            break;
          case "skewX":
            editor.skewOf(origin, addValue, 0);
            break;
          case "skewY":
            editor.skewOf(origin, 0, addValue);
        }
        this.canChange = true;
      }
    });
  }
  safeChange(changeFn) {
    if (this.canChange) {
      this.checkChange = false;
      changeFn();
      this.checkChange = true;
    }
  }
}
class EditorMoveEvent extends EditorEvent {
  constructor(type, data) {
    super(type, data);
  }
}
EditorMoveEvent.BEFORE_MOVE = "editor.before_move";
EditorMoveEvent.MOVE = "editor.move";
class EditorScaleEvent extends EditorEvent {
  constructor(type, data) {
    super(type, data);
  }
}
EditorScaleEvent.BEFORE_SCALE = "editor.before_scale";
EditorScaleEvent.SCALE = "editor.scale";
class EditorRotateEvent extends EditorEvent {
  constructor(type, data) {
    super(type, data);
  }
}
EditorRotateEvent.BEFORE_ROTATE = "editor.before_rotate";
EditorRotateEvent.ROTATE = "editor.rotate";
class EditorSkewEvent extends EditorEvent {
  constructor(type, data) {
    super(type, data);
  }
}
EditorSkewEvent.BEFORE_SKEW = "editor.before_skew";
EditorSkewEvent.SKEW = "editor.skew";
class TransformTool {
  onMove(e) {
    const { target, mergeConfig, dragStartData } = this.editBox;
    let move2, { dragLimitAnimate } = mergeConfig;
    const isMoveEnd = e.type === MoveEvent.END || e.type === DragEvent.END;
    const axisDrag = isString(target.draggable);
    const checkLimitMove = !dragLimitAnimate || isMoveEnd || axisDrag;
    if (e instanceof MoveEvent) {
      move2 = e.getLocalMove(target);
      if (checkLimitMove)
        DragEvent.limitMove(target, move2);
    } else {
      const total = {
        x: e.totalX,
        y: e.totalY
      };
      if (e.shiftKey) {
        if (Math.abs(total.x) > Math.abs(total.y))
          total.y = 0;
        else
          total.x = 0;
      }
      move2 = DragEvent.getValidMove(target, dragStartData.point, total, checkLimitMove);
    }
    if (move2.x || move2.y) {
      if (dragLimitAnimate && !axisDrag && isMoveEnd)
        LeafHelper.animateMove(this, move2, isNumber(dragLimitAnimate) ? dragLimitAnimate : 0.3);
      else
        this.move(move2);
    }
  }
  onScale(e) {
    const { target, mergeConfig, single, dragStartData } = this.editBox;
    let { around, lockRatio, flipable, editSize } = mergeConfig;
    if (e instanceof ZoomEvent) {
      this.scaleOf(target.getBoxPoint(e), e.scale, e.scale);
    } else {
      const { direction } = e.current;
      if (e.shiftKey || target.lockRatio)
        lockRatio = true;
      const data = EditDataHelper.getScaleData(target, dragStartData.bounds, direction, e.getInnerTotal(target), lockRatio, EditDataHelper.getAround(around, e.altKey), flipable, !single || editSize === "scale");
      if (this.editTool && this.editTool.onScaleWithDrag) {
        data.drag = e;
        this.scaleWithDrag(data);
      } else {
        this.scaleOf(data.origin, data.scaleX, data.scaleY);
      }
    }
  }
  onRotate(e) {
    const { target, mergeConfig, dragStartData } = this.editBox;
    const { around, rotateAround, rotateGap } = mergeConfig;
    const { direction } = e.current;
    let origin2, rotation;
    if (e instanceof RotateEvent) {
      rotation = e.rotation;
      origin2 = rotateAround ? AroundHelper.getPoint(rotateAround, target.boxBounds) : target.getBoxPoint(e);
    } else {
      const data = EditDataHelper.getRotateData(target, direction, e, dragStartData, e.shiftKey ? null : rotateAround || target.around || target.origin || around || "center");
      rotation = dragStartData.rotation + data.rotation - target.rotation;
      origin2 = data.origin;
    }
    rotation = MathHelper.float(MathHelper.getGapRotation(rotation, rotateGap, target.rotation), 2);
    if (!rotation)
      return;
    this.rotateOf(origin2, rotation);
  }
  onSkew(e) {
    const { target, mergeConfig } = this.editBox;
    const { around } = mergeConfig;
    const { origin: origin2, skewX, skewY } = EditDataHelper.getSkewData(target.boxBounds, e.current.direction, e.getInnerMove(target), EditDataHelper.getAround(around, e.altKey));
    if (!skewX && !skewY)
      return;
    this.skewOf(origin2, skewX, skewY);
  }
  move(x, y = 0) {
    if (!this.checkTransform("moveable"))
      return;
    if (isObject(x))
      y = x.y, x = x.x;
    const { target, mergeConfig, single, editor } = this.editBox;
    const { beforeMove } = mergeConfig;
    if (beforeMove) {
      const check2 = beforeMove({
        target,
        x,
        y
      });
      if (isObject(check2))
        x = check2.x, y = check2.y;
      else if (check2 === false)
        return;
    }
    const world = target.getWorldPointByLocal({
      x,
      y
    }, null, true);
    if (!single)
      target.safeChange(() => target.move(x, y));
    const data = {
      target,
      editor,
      moveX: world.x,
      moveY: world.y
    };
    this.emitEvent(new EditorMoveEvent(EditorMoveEvent.BEFORE_MOVE, data));
    const event = new EditorMoveEvent(EditorMoveEvent.MOVE, data);
    this.doMove(event);
    this.emitEvent(event);
  }
  scaleWithDrag(data) {
    if (!this.checkTransform("resizeable"))
      return;
    const { target, mergeConfig, editor } = this.editBox;
    const { beforeScale } = mergeConfig;
    if (beforeScale) {
      const { origin: origin2, scaleX, scaleY, drag } = data;
      const check2 = beforeScale({
        target,
        drag,
        origin: origin2,
        scaleX,
        scaleY
      });
      if (check2 === false)
        return;
    }
    data = Object.assign(Object.assign({}, data), {
      target,
      editor,
      worldOrigin: target.getWorldPoint(data.origin)
    });
    this.emitEvent(new EditorScaleEvent(EditorScaleEvent.BEFORE_SCALE, data));
    const event = new EditorScaleEvent(EditorScaleEvent.SCALE, data);
    this.editTool.onScaleWithDrag(event);
    this.emitEvent(event);
  }
  scaleOf(origin2, scaleX, scaleY = scaleX, _resize) {
    if (!this.checkTransform("resizeable"))
      return;
    const { target, mergeConfig, single, editor } = this.editBox;
    const { beforeScale } = mergeConfig;
    if (beforeScale) {
      const check2 = beforeScale({
        target,
        origin: origin2,
        scaleX,
        scaleY
      });
      if (isObject(check2))
        scaleX = check2.scaleX, scaleY = check2.scaleY;
      else if (check2 === false)
        return;
    }
    const worldOrigin = this.getWorldOrigin(origin2);
    const transform2 = !single && this.getChangedTransform(() => target.safeChange(() => target.scaleOf(origin2, scaleX, scaleY)));
    const data = {
      target,
      editor,
      worldOrigin,
      scaleX,
      scaleY,
      transform: transform2
    };
    this.emitEvent(new EditorScaleEvent(EditorScaleEvent.BEFORE_SCALE, data));
    const event = new EditorScaleEvent(EditorScaleEvent.SCALE, data);
    this.doScale(event);
    this.emitEvent(event);
  }
  flip(axis) {
    if (!this.checkTransform("resizeable"))
      return;
    const { target, single, editor } = this.editBox;
    const worldOrigin = this.getWorldOrigin("center");
    const transform2 = !single ? this.getChangedTransform(() => target.safeChange(() => target.flip(axis))) : new Matrix(LeafHelper.getFlipTransform(target, axis));
    const data = {
      target,
      editor,
      worldOrigin,
      scaleX: axis === "x" ? -1 : 1,
      scaleY: axis === "y" ? -1 : 1,
      transform: transform2
    };
    this.emitEvent(new EditorScaleEvent(EditorScaleEvent.BEFORE_SCALE, data));
    const event = new EditorScaleEvent(EditorScaleEvent.SCALE, data);
    this.doScale(event);
    this.emitEvent(event);
  }
  rotateOf(origin2, rotation) {
    if (!this.checkTransform("rotateable"))
      return;
    const { target, mergeConfig, single, editor } = this.editBox;
    const { beforeRotate } = mergeConfig;
    if (beforeRotate) {
      const check2 = beforeRotate({
        target,
        origin: origin2,
        rotation
      });
      if (isNumber(check2))
        rotation = check2;
      else if (check2 === false)
        return;
    }
    const worldOrigin = this.getWorldOrigin(origin2);
    const transform2 = !single && this.getChangedTransform(() => target.safeChange(() => target.rotateOf(origin2, rotation)));
    const data = {
      target,
      editor,
      worldOrigin,
      rotation,
      transform: transform2
    };
    this.emitEvent(new EditorRotateEvent(EditorRotateEvent.BEFORE_ROTATE, data));
    const event = new EditorRotateEvent(EditorRotateEvent.ROTATE, data);
    this.doRotate(event);
    this.emitEvent(event);
  }
  skewOf(origin2, skewX, skewY = 0, _resize) {
    if (!this.checkTransform("skewable"))
      return;
    const { target, mergeConfig, single, editor } = this.editBox;
    const { beforeSkew } = mergeConfig;
    if (beforeSkew) {
      const check2 = beforeSkew({
        target,
        origin: origin2,
        skewX,
        skewY
      });
      if (isObject(check2))
        skewX = check2.skewX, skewY = check2.skewY;
      else if (check2 === false)
        return;
    }
    const worldOrigin = this.getWorldOrigin(origin2);
    const transform2 = !single && this.getChangedTransform(() => target.safeChange(() => target.skewOf(origin2, skewX, skewY)));
    const data = {
      target,
      editor,
      worldOrigin,
      skewX,
      skewY,
      transform: transform2
    };
    this.emitEvent(new EditorSkewEvent(EditorSkewEvent.BEFORE_SKEW, data));
    const event = new EditorSkewEvent(EditorSkewEvent.SKEW, data);
    this.doSkew(event);
    this.emitEvent(event);
  }
  doMove(event) {
    this.editTool.onMove(event);
  }
  doScale(event) {
    this.editTool.onScale(event);
  }
  doRotate(event) {
    this.editTool.onRotate(event);
  }
  doSkew(event) {
    this.editTool.onSkew(event);
  }
  checkTransform(type) {
    const { target, mergeConfig } = this.editBox;
    return target && !target.locked && mergeConfig[type];
  }
  getWorldOrigin(origin2) {
    const { target } = this.editBox;
    return target.getWorldPoint(LeafHelper.getInnerOrigin(target, origin2));
  }
  getChangedTransform(func) {
    const { target, single } = this.editBox;
    if (!single && !target.canChange)
      return target.changedTransform;
    const oldMatrix = new Matrix(target.worldTransform);
    func();
    return new Matrix(target.worldTransform).divide(oldMatrix);
  }
  emitEvent(event, capture) {
    this.editBox.editor.emitEvent(event, capture);
  }
}
let Editor = class Editor2 extends Group {
  get list() {
    return this.leafList.list;
  }
  get dragHoverExclude() {
    return [this.editBox.rect];
  }
  get editing() {
    return !!this.list.length;
  }
  get groupOpening() {
    return !!this.openedGroupList.length;
  }
  get multiple() {
    return this.list.length > 1;
  }
  get single() {
    return this.list.length === 1;
  }
  get dragPoint() {
    return this.editBox.dragPoint;
  }
  get dragging() {
    return this.editBox.dragging;
  }
  get gesturing() {
    return this.editBox.gesturing;
  }
  get moving() {
    return this.editBox.moving;
  }
  get resizing() {
    return this.editBox.resizing;
  }
  get rotating() {
    return this.editBox.rotating;
  }
  get skewing() {
    return this.editBox.skewing;
  }
  get element() {
    return this.multiple ? this.simulateTarget : this.list[0];
  }
  get buttons() {
    return this.editBox.buttons;
  }
  get targetLeafer() {
    const first2 = this.list[0];
    return first2 && first2.leafer;
  }
  constructor(userConfig, data) {
    super(data);
    this.leafList = new LeafList();
    this.openedGroupList = new LeafList();
    this.simulateTarget = new SimulateElement(this);
    this.editBox = new EditBox(this);
    this.editToolList = {};
    this.selector = new EditSelect(this);
    this.editMask = new EditMask(this);
    this.targetEventIds = [];
    let mergedConfig = DataHelper.clone(config);
    if (userConfig)
      mergedConfig = DataHelper.default(userConfig, mergedConfig);
    this.mergedConfig = this.config = mergedConfig;
    this.addMany(this.editMask, this.selector, this.editBox);
    if (!Plugin.has("resize"))
      this.config.editSize = "scale";
  }
  select(target) {
    this.target = target;
  }
  cancel() {
    this.target = null;
  }
  hasItem(item) {
    return this.leafList.has(item);
  }
  addItem(item) {
    if (!this.hasItem(item) && !item.locked)
      this.leafList.add(item), this.target = this.leafList.list;
  }
  removeItem(item) {
    if (this.hasItem(item))
      this.leafList.remove(item), this.target = this.leafList.list;
  }
  shiftItem(item) {
    this.hasItem(item) ? this.removeItem(item) : this.addItem(item);
  }
  update() {
    if (this.editing) {
      if (!this.element.parent)
        return this.cancel();
      if (this.innerEditing)
        this.innerEditor.update();
      this.editTool.update();
      this.selector.update();
    }
  }
  updateEditBox() {
    if (this.multiple)
      simulate(this);
    this.update();
  }
  updateEditTool() {
    this.unloadEditTool();
    if (this.editing) {
      const target = this.element;
      let name = target.editOuter || "EditTool";
      const { beforeEditOuter } = this.mergeConfig;
      if (beforeEditOuter) {
        const check2 = beforeEditOuter({
          target,
          name
        });
        if (isString(check2))
          name = check2;
        else if (check2 === false)
          return;
      }
      if (EditToolCreator.list[name]) {
        const tool = this.editTool = this.editToolList[name] = this.editToolList[name] || EditToolCreator.get(name, this);
        this.editBox.load();
        tool.load();
        this.update();
      }
    }
  }
  unloadEditTool() {
    let tool = this.editTool;
    if (tool) {
      this.editBox.unload();
      tool.unload();
      this.editTool = null;
    }
  }
  getEditSize(_ui) {
    return this.mergeConfig.editSize;
  }
  onMove(_e) {
  }
  onScale(_e) {
  }
  onRotate(_e) {
  }
  onSkew(_e) {
  }
  move(_x, _y = 0) {
  }
  scaleWithDrag(_data) {
  }
  scaleOf(_origin, scaleX, _scaleY = scaleX, _resize) {
  }
  flip(_axis) {
  }
  rotateOf(_origin, _rotation) {
  }
  skewOf(_origin, _skewX, _skewY = 0, _resize) {
  }
  checkTransform(_type) {
    return void 0;
  }
  getWorldOrigin(_origin) {
    return void 0;
  }
  getChangedTransform(_func) {
    return void 0;
  }
  group(userGroup) {
    if (this.multiple) {
      this.emitGroupEvent(EditorGroupEvent.BEFORE_GROUP);
      this.target = EditorHelper.group(this.list, this.element, userGroup);
      this.emitGroupEvent(EditorGroupEvent.GROUP, this.target);
    }
    return this.target;
  }
  ungroup() {
    const { list: list2 } = this;
    if (list2.length) {
      list2.forEach((item) => item.isBranch && this.emitGroupEvent(EditorGroupEvent.BEFORE_UNGROUP, item));
      this.target = EditorHelper.ungroup(list2);
      list2.forEach((item) => item.isBranch && this.emitGroupEvent(EditorGroupEvent.UNGROUP, item));
    }
    return this.list;
  }
  openGroup(group2) {
    this.emitGroupEvent(EditorGroupEvent.BEFORE_OPEN, group2);
    this.openedGroupList.add(group2);
    group2.hitChildren = true;
    this.emitGroupEvent(EditorGroupEvent.OPEN, group2);
  }
  closeGroup(group2) {
    this.emitGroupEvent(EditorGroupEvent.BEFORE_CLOSE, group2);
    this.openedGroupList.remove(group2);
    group2.hitChildren = false;
    this.emitGroupEvent(EditorGroupEvent.CLOSE, group2);
  }
  checkOpenedGroups() {
    const opened = this.openedGroupList;
    if (opened.length) {
      let { list: list2 } = opened;
      if (this.editing)
        list2 = [], opened.forEach((item) => this.list.every((leaf2) => !LeafHelper.hasParent(leaf2, item)) && list2.push(item));
      list2.forEach((item) => this.closeGroup(item));
    }
    if (this.editing && !this.selector.dragging)
      this.checkDeepSelect();
  }
  checkDeepSelect() {
    let parent, { list: list2 } = this;
    for (let i = 0; i < list2.length; i++) {
      parent = list2[i].parent;
      while (parent && !parent.hitChildren) {
        this.openGroup(parent);
        parent = parent.parent;
      }
    }
  }
  emitGroupEvent(type, group2) {
    const event = new EditorGroupEvent(type, {
      editTarget: group2
    });
    if (!group2 || !group2.syncEventer)
      this.emitEvent(event);
    if (group2)
      group2.emitEvent(event);
  }
  openInnerEditor(target, nameOrSelect, select) {
    let name;
    if (isString(nameOrSelect))
      name = nameOrSelect;
    else if (!select)
      select = nameOrSelect;
    if (target && select)
      this.target = target;
    if (this.single) {
      if (!target)
        target = this.element;
      if (!name)
        name = target.editInner;
      const { beforeEditInner } = this.mergeConfig;
      if (beforeEditInner) {
        const check2 = beforeEditInner({
          target,
          name
        });
        if (isString(check2))
          name = check2;
        else if (check2 === false)
          return;
      }
      if (EditToolCreator.list[name]) {
        this.editTool.unload();
        this.innerEditing = true;
        this.innerEditor = this.editToolList[name] = this.editToolList[name] || EditToolCreator.get(name, this);
        this.innerEditor.editTarget = target;
        this.emitInnerEvent(InnerEditorEvent.BEFORE_OPEN);
        this.innerEditor.load();
        this.emitInnerEvent(InnerEditorEvent.OPEN);
      }
    }
  }
  closeInnerEditor(onlyInnerEditor) {
    if (this.innerEditing) {
      this.innerEditing = false;
      this.emitInnerEvent(InnerEditorEvent.BEFORE_CLOSE);
      this.innerEditor.unload();
      this.emitInnerEvent(InnerEditorEvent.CLOSE);
      if (!onlyInnerEditor)
        this.updateEditTool();
      this.innerEditor = null;
    }
  }
  emitInnerEvent(type) {
    const { innerEditor } = this, { editTarget } = innerEditor;
    const event = new InnerEditorEvent(type, {
      editTarget,
      innerEditor
    });
    if (!editTarget.syncEventer)
      this.emitEvent(event);
    editTarget.emitEvent(event);
  }
  lock() {
    this.list.forEach((leaf2) => leaf2.locked = true);
    this.update();
  }
  unlock() {
    this.list.forEach((leaf2) => leaf2.locked = false);
    this.update();
  }
  toTop() {
    if (this.list.length) {
      EditorHelper.toTop(this.list);
      this.leafList.update();
    }
  }
  toBottom() {
    if (this.list.length) {
      EditorHelper.toBottom(this.list);
      this.leafList.update();
    }
  }
  onAppRenderStart(app) {
    if (this.targetChanged = app.children.some((leafer2) => leafer2 !== this.leafer && leafer2.renderer.changed))
      this.editBox.forceRender();
  }
  onRenderStart() {
    if (this.targetChanged)
      this.update();
  }
  onChildScroll() {
    if (this.multiple)
      this.updateEditBox();
  }
  listenTargetEvents() {
    if (!this.targetEventIds.length) {
      const { app, leafer: leafer2, targetLeafer, editMask } = this;
      this.targetEventIds = [leafer2.on_(RenderEvent.START, this.onRenderStart, this), targetLeafer && targetLeafer.on_(PropertyEvent.SCROLL, this.onChildScroll, this), app.on_(RenderEvent.CHILD_START, this.onAppRenderStart, this)];
      if (editMask.visible)
        editMask.forceRender();
    }
  }
  removeTargetEvents() {
    const { targetEventIds, editMask } = this;
    if (targetEventIds.length) {
      this.off_(targetEventIds);
      if (editMask.visible)
        editMask.forceRender();
    }
  }
  destroy() {
    if (!this.destroyed) {
      this.target = this.hoverTarget = null;
      Object.values(this.editToolList).forEach((item) => item.destroy());
      this.simulateTarget.destroy();
      this.editToolList = {};
      this.simulateTarget = this.editTool = this.innerEditor = null;
      super.destroy();
    }
  }
};
__decorate([mergeConfigAttr()], Editor.prototype, "mergeConfig", void 0);
__decorate([targetAttr(onHover)], Editor.prototype, "hoverTarget", void 0);
__decorate([targetAttr(onTarget)], Editor.prototype, "target", void 0);
Editor = __decorate([useModule(TransformTool, ["editBox", "editTool", "emitEvent"])], Editor);
class InnerEditor {
  static registerInnerEditor() {
    EditToolCreator.register(this);
  }
  get tag() {
    return "InnerEditor";
  }
  get mode() {
    return "focus";
  }
  get editBox() {
    return this.editor.editBox;
  }
  constructor(editor) {
    this.eventIds = [];
    this.editor = editor;
    this.create();
  }
  onCreate() {
  }
  create() {
    this.view = new Group();
    this.onCreate();
  }
  onLoad() {
  }
  load() {
    const { editor } = this;
    if (editor) {
      if (editor.app && this.mode === "focus")
        editor.selector.hittable = editor.app.tree.hitChildren = false;
      this.onLoad();
    }
  }
  onUpdate() {
  }
  update() {
    this.onUpdate();
  }
  onUnload() {
  }
  unload() {
    const { editor } = this;
    if (editor) {
      if (editor.app && this.mode === "focus")
        editor.selector.hittable = editor.app.tree.hitChildren = true;
      this.onUnload();
    }
  }
  onDestroy() {
  }
  destroy() {
    this.onDestroy();
    if (this.editor) {
      if (this.view)
        this.view.destroy();
      if (this.eventIds)
        this.editor.off_(this.eventIds);
      this.editor = this.view = this.eventIds = null;
    }
  }
}
let EditTool = class EditTool2 extends InnerEditor {
  static registerEditTool() {
    EditToolCreator.register(this);
  }
  get tag() {
    return "EditTool";
  }
  onMove(e) {
    const { moveX, moveY, editor } = e;
    const { app, list: list2 } = editor;
    app.lockLayout();
    list2.forEach((target) => {
      target.moveWorld(moveX, moveY);
    });
    app.unlockLayout();
  }
  onScale(e) {
    const { scaleX, scaleY, transform: transform2, worldOrigin, editor } = e;
    const { app, list: list2 } = editor;
    app.lockLayout();
    list2.forEach((target) => {
      const resize = editor.getEditSize(target) !== "scale";
      if (transform2)
        target.transformWorld(transform2, resize);
      else
        target.scaleOfWorld(worldOrigin, scaleX, scaleY, resize);
    });
    app.unlockLayout();
  }
  onRotate(e) {
    const { rotation, transform: transform2, worldOrigin, editor } = e;
    const { app, list: list2 } = editor;
    app.lockLayout();
    list2.forEach((target) => {
      const resize = editor.getEditSize(target) !== "scale";
      if (transform2)
        target.transformWorld(transform2, resize);
      else
        target.rotateOfWorld(worldOrigin, rotation);
    });
    app.unlockLayout();
  }
  onSkew(e) {
    const { skewX, skewY, transform: transform2, worldOrigin, editor } = e;
    const { app, list: list2 } = editor;
    app.lockLayout();
    list2.forEach((target) => {
      const resize = editor.getEditSize(target) !== "scale";
      if (transform2)
        target.transformWorld(transform2, resize);
      else
        target.skewOfWorld(worldOrigin, skewX, skewY, resize);
    });
    app.unlockLayout();
  }
  load() {
    this.editBox.view.visible = true;
    this.onLoad();
  }
  update() {
    this.editBox.update();
    this.onUpdate();
  }
  unload() {
    this.editBox.view.visible = false;
    this.onUnload();
  }
};
EditTool = __decorate([registerEditTool()], EditTool);
const { left: left$1, right: right$1 } = Direction9;
const { move: move$1, copy: copy$1, toNumberPoints } = PointHelper;
let LineEditTool = class LineEditTool2 extends EditTool {
  constructor() {
    super(...arguments);
    this.scaleOfEvent = true;
  }
  get tag() {
    return "LineEditTool";
  }
  onScaleWithDrag(e) {
    const { drag, direction, lockRatio, around } = e;
    const line2 = e.target;
    const isDragFrom = direction === left$1;
    if (line2.pathInputed) {
      const { path } = line2.__;
      const { from, to } = this.getFromToByPath(path);
      this.dragPoint(from, to, isDragFrom, around, this.getInnerMove(line2, drag, lockRatio));
      path[1] = from.x, path[2] = from.y;
      path[4] = to.x, path[5] = to.y;
      line2.path = path;
    } else if (line2.points) {
      const { points } = line2;
      const { from, to } = this.getFromToByPoints(points);
      this.dragPoint(from, to, isDragFrom, around, this.getInnerMove(line2, drag, lockRatio));
      points[0] = from.x, points[1] = from.y;
      points[2] = to.x, points[3] = to.y;
      line2.points = points;
    } else {
      const from = getPointData();
      const { toPoint: toPoint2 } = line2;
      line2.rotation = 0;
      this.dragPoint(from, toPoint2, isDragFrom, around, this.getInnerMove(line2, drag, lockRatio));
      line2.getLocalPointByInner(from, null, null, true);
      line2.getLocalPointByInner(toPoint2, null, null, true);
      line2.x = from.x;
      line2.y = from.y;
      line2.getInnerPointByLocal(toPoint2, null, null, true);
      line2.toPoint = toPoint2;
    }
  }
  getInnerMove(ui2, event, lockRatio) {
    const movePoint = event.getInnerMove(ui2);
    if (lockRatio)
      Math.abs(movePoint.x) > Math.abs(movePoint.y) ? movePoint.y = 0 : movePoint.x = 0;
    return movePoint;
  }
  getFromToByPath(path) {
    return {
      from: {
        x: path[1],
        y: path[2]
      },
      to: {
        x: path[4],
        y: path[5]
      }
    };
  }
  getFromToByPoints(originPoints) {
    const points = toNumberPoints(originPoints);
    return {
      from: {
        x: points[0],
        y: points[1]
      },
      to: {
        x: points[2],
        y: points[3]
      }
    };
  }
  dragPoint(fromPoint, toPoint2, isDragFrom, around, movePoint) {
    const { x, y } = movePoint;
    if (isDragFrom) {
      move$1(fromPoint, x, y);
      if (around)
        move$1(toPoint2, -x, -y);
    } else {
      if (around)
        move$1(fromPoint, -x, -y);
      move$1(toPoint2, x, y);
    }
  }
  onSkew(_e) {
  }
  onUpdate() {
    const { editBox } = this, { rotatePoints, resizeLines, resizePoints, rect: rect2 } = editBox;
    const line2 = this.editor.element;
    let fromTo, leftOrRight;
    if (line2.pathInputed)
      fromTo = this.getFromToByPath(line2.__.path);
    else if (line2.points)
      fromTo = this.getFromToByPoints(line2.__.points);
    if (fromTo) {
      const { from, to } = fromTo;
      line2.innerToWorld(from, from, false, editBox);
      line2.innerToWorld(to, to, false, editBox);
      rect2.pen.clearPath().moveTo(from.x, from.y).lineTo(to.x, to.y);
      copy$1(resizePoints[7], from);
      copy$1(rotatePoints[7], from);
      copy$1(resizePoints[3], to);
      copy$1(rotatePoints[3], to);
    }
    for (let i = 0; i < 8; i++) {
      if (i < 4)
        resizeLines[i].visible = false;
      leftOrRight = i === left$1 || i === right$1;
      resizePoints[i].visible = leftOrRight;
      rotatePoints[i].visible = fromTo ? false : leftOrRight;
    }
  }
};
LineEditTool = __decorate([registerEditTool()], LineEditTool);
const { M: M$2, L: L$2, C: C$2, Q: Q$2, Z: Z$1, N: N$1, D: D$1, X: X$1, G: G$1, F: F$1, O: O$2, P: P$1, U: U$1 } = PathCommandMap;
const PathScaler = {
  scale(data, scaleX, scaleY) {
    if (!data)
      return;
    let command;
    let i = 0, len = data.length;
    while (i < len) {
      command = data[i];
      switch (command) {
        case M$2:
        case L$2:
          scalePoints(data, scaleX, scaleY, i, 1);
          i += 3;
          break;
        case C$2:
          scalePoints(data, scaleX, scaleY, i, 3);
          i += 7;
          break;
        case Q$2:
          scalePoints(data, scaleX, scaleY, i, 2);
          i += 5;
          break;
        case Z$1:
          i += 1;
          break;
        case N$1:
          scalePoints(data, scaleX, scaleY, i, 2);
          i += 5;
          break;
        case D$1:
          scalePoints(data, scaleX, scaleY, i, 2);
          i += 9;
          break;
        case X$1:
          scalePoints(data, scaleX, scaleY, i, 2);
          i += 6;
          break;
        case G$1:
          scalePoints(data, scaleX, scaleY, i, 2);
          i += 9;
          break;
        case F$1:
          scalePoints(data, scaleX, scaleY, i, 2);
          i += 5;
          break;
        case O$2:
          data[i] = G$1;
          data.splice(i + 4, 0, data[i + 3], 0);
          scalePoints(data, scaleX, scaleY, i, 2);
          i += 7 + 2;
          len += 2;
          break;
        case P$1:
          data[i] = F$1;
          data.splice(i + 4, 0, data[i + 3]);
          scalePoints(data, scaleX, scaleY, i, 2);
          i += 4 + 1;
          len += 1;
          break;
        case U$1:
          scalePoints(data, scaleX, scaleY, i, 2);
          i += 6;
          break;
      }
    }
  },
  scalePoints(data, scaleX, scaleY, start, pointCount) {
    for (let i = pointCount ? start + 1 : 0, end = pointCount ? i + pointCount * 2 : data.length; i < end; i += 2) {
      data[i] *= scaleX;
      data[i + 1] *= scaleY;
    }
  }
};
const { scalePoints } = PathScaler;
const matrix = MatrixHelper.get();
const { topLeft, top, topRight, right, bottom, left } = Direction9;
function scaleResize(leaf2, scaleX, scaleY) {
  if (leaf2.pathInputed) {
    scaleResizePath(leaf2, scaleX, scaleY);
  } else {
    if (scaleX !== 1)
      leaf2.width *= scaleX;
    if (scaleY !== 1)
      leaf2.height *= scaleY;
  }
}
function scaleResizeFontSize(leaf2, scaleX, scaleY, direction) {
  let fontScale = scaleX;
  if (!isUndefined(direction)) {
    const layout2 = leaf2.__layout;
    let { width, height } = layout2.boxBounds;
    width *= scaleY - scaleX;
    height *= scaleX - scaleY;
    switch (direction) {
      case top:
      case bottom:
        fontScale = scaleY;
        layout2.affectScaleOrRotation ? leaf2.moveInner(-width / 2, 0) : leaf2.x -= width / 2;
        break;
      case left:
      case right:
        layout2.affectScaleOrRotation ? leaf2.moveInner(0, -height / 2) : leaf2.y -= height / 2;
        break;
      case topLeft:
      case topRight:
        layout2.affectScaleOrRotation ? leaf2.moveInner(0, -height) : leaf2.y -= height;
        break;
    }
  }
  leaf2.fontSize *= fontScale;
  const data = leaf2.__, { padding } = data;
  if (padding)
    leaf2.padding = isArray(padding) ? padding.map((item) => item * fontScale) : padding * fontScale;
  if (!data.__autoWidth)
    leaf2.width *= fontScale;
  if (!data.__autoHeight)
    leaf2.height *= fontScale;
}
function scaleResizePath(leaf2, scaleX, scaleY) {
  PathScaler.scale(leaf2.__.path, scaleX, scaleY);
  leaf2.path = leaf2.__.path;
}
function scaleResizePoints(leaf2, scaleX, scaleY) {
  const { points } = leaf2;
  isObject(points[0]) ? points.forEach((p) => {
    p.x *= scaleX, p.y *= scaleY;
  }) : PathScaler.scalePoints(points, scaleX, scaleY);
  leaf2.points = points;
}
function scaleResizeGroup(group2, scaleX, scaleY) {
  const { children } = group2;
  for (let i = 0; i < children.length; i++) {
    matrix.a = scaleX;
    matrix.d = scaleY;
    children[i].transform(matrix, true);
  }
}
const leaf = Leaf.prototype;
leaf.scaleResize = function(scaleX, scaleY = scaleX, noResize) {
  const data = this;
  if (noResize || data.editConfig && data.editConfig.editSize === "scale") {
    data.scaleX *= scaleX;
    data.scaleY *= scaleY;
  } else {
    if (scaleX < 0)
      data.scaleX *= -1, scaleX = -scaleX;
    if (scaleY < 0)
      data.scaleY *= -1, scaleY = -scaleY;
    this.__scaleResize(scaleX, scaleY);
  }
};
leaf.__scaleResize = function(scaleX, scaleY) {
  scaleResize(this, scaleX, scaleY);
};
leaf.resizeWidth = function(width) {
  const scale2 = width / this.getBounds("box", "local").width || 1;
  this.scaleOf(this.__layout.boxBounds, scale2, this.__.lockRatio ? scale2 : 1, true);
};
leaf.resizeHeight = function(height) {
  const scale2 = height / this.getBounds("box", "local").height || 1;
  this.scaleOf(this.__layout.boxBounds, this.__.lockRatio ? scale2 : 1, scale2, true);
};
exports.Text.prototype.__scaleResize = function(scaleX, scaleY) {
  const { app, editConfig: editConfig2 } = this, editor = app && app.editor, dragPoint = editor && editor.dragPoint;
  if (this.__.resizeFontSize || editConfig2 && editConfig2.editSize === "font-size" || dragPoint && editor.mergedConfig.editSize === "font-size") {
    scaleResizeFontSize(this, scaleX, scaleY, dragPoint && dragPoint.direction);
  } else {
    const { __autoWidth, __autoHeight, textAlign, verticalAlign } = this.__, { boxBounds } = this.__layout;
    if (__autoWidth && textAlign !== "left" && scaleX !== 1)
      this.x += boxBounds.x;
    if (__autoHeight && verticalAlign !== "top" && scaleY !== 1)
      this.y += boxBounds.y;
    scaleResize(this, scaleX, scaleY);
  }
};
exports.Path.prototype.__scaleResize = function(scaleX, scaleY) {
  scaleResizePath(this, scaleX, scaleY);
};
Line.prototype.__scaleResize = function(scaleX, scaleY) {
  if (this.pathInputed) {
    scaleResizePath(this, scaleX, scaleY);
  } else if (this.points) {
    scaleResizePoints(this, scaleX, scaleY);
  } else {
    this.width *= scaleX;
  }
};
Polygon.prototype.__scaleResize = function(scaleX, scaleY) {
  if (this.pathInputed) {
    scaleResizePath(this, scaleX, scaleY);
  } else if (this.points) {
    scaleResizePoints(this, scaleX, scaleY);
  } else {
    scaleResize(this, scaleX, scaleY);
  }
};
Group.prototype.__scaleResize = function(scaleX, scaleY) {
  scaleResizeGroup(this, scaleX, scaleY);
};
Box.prototype.__scaleResize = function(scaleX, scaleY) {
  const { resizeChildren, __autoSize } = this.__;
  if (!(__autoSize && resizeChildren))
    scaleResize(this, scaleX, scaleY);
  if (resizeChildren)
    scaleResizeGroup(this, scaleX, scaleY);
};
Plugin.add("resize");
Plugin.add("editor", "resize");
Creator.editor = function(options, app) {
  const editor = new Editor(options);
  if (app)
    app.sky.add(app.editor = editor);
  return editor;
};
Box.addAttr("textBox", false, dataType);
UI.addAttr("editConfig", void 0, dataType);
UI.addAttr("editOuter", (ui2) => {
  ui2.updateLayout();
  return ui2.__.__isLinePath ? "LineEditTool" : "EditTool";
}, dataType);
UI.addAttr("editInner", "PathEditor", dataType);
Group.addAttr("editInner", "", dataType);
exports.Text.addAttr("editInner", "TextEditor", dataType);
UI.setEditConfig = function(config2) {
  this.changeAttr("editConfig", config2);
};
UI.setEditOuter = function(toolName) {
  this.changeAttr("editOuter", toolName);
};
UI.setEditInner = function(editorName) {
  this.changeAttr("editInner", editorName);
};
function addViewport(leafer2, mergeConfig, custom2) {
  addViewportConfig(leafer2.parentApp ? leafer2.parentApp : leafer2, mergeConfig);
  if (leafer2.isApp || custom2)
    return;
  leafer2.__eventIds.push(leafer2.on_(MoveEvent.BEFORE_MOVE, (e) => {
    leafer2.zoomLayer.move(leafer2.getValidMove(e.moveX, e.moveY, false));
  }), leafer2.on_(MoveEvent.END, (e) => {
    LeafHelper.animateMove(leafer2.zoomLayer, leafer2.getValidMove(e.moveX, e.moveY));
  }), leafer2.on_(ZoomEvent.BEFORE_ZOOM, (e) => {
    const { zoomLayer } = leafer2;
    const changeScale = leafer2.getValidScale(e.scale);
    if (changeScale !== 1)
      zoomLayer.scaleOfWorld(e, changeScale);
  }));
}
function addViewportConfig(leafer2, mergeConfig) {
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
  if (mergeConfig)
    DataHelper.assign(viewportConfig, mergeConfig);
  DataHelper.assign(leafer2.config, viewportConfig, leafer2.userConfig);
}
function custom(leafer2) {
  addViewport(leafer2, null, true);
}
function design(leafer2) {
  addViewport(leafer2, {
    zoom: {
      min: 0.01,
      max: 256
    },
    move: {
      holdSpaceKey: true,
      holdMiddleKey: true
    }
  });
}
function document(leafer2) {
  addViewport(leafer2, {
    zoom: {
      min: 1
    },
    move: {
      scroll: "limit"
    }
  });
}
const debug$1 = Debug.get("LeaferTypeCreator");
const LeaferTypeCreator = {
  list: {},
  register(name, fn) {
    list[name] && debug$1.repeat(name);
    list[name] = fn;
  },
  run(name, leafer2) {
    const fn = list[name];
    fn && fn(leafer2);
  }
};
const { list, register } = LeaferTypeCreator;
register("viewport", addViewport);
register("custom", custom);
register("design", design);
register("document", document);
const MultiTouchHelper = {
  getData(list2) {
    const a2 = list2[0], b = list2[1];
    const lastCenter = PointHelper.getCenter(a2.from, b.from);
    const center = PointHelper.getCenter(a2.to, b.to);
    const move2 = {
      x: center.x - lastCenter.x,
      y: center.y - lastCenter.y
    };
    const lastDistance = PointHelper.getDistance(a2.from, b.from);
    const distance = PointHelper.getDistance(a2.to, b.to);
    const scale2 = distance / lastDistance;
    const rotation = PointHelper.getRotation(a2.from, b.from, a2.to, b.to);
    return {
      move: move2,
      scale: scale2,
      rotation,
      center
    };
  }
};
const { abs: abs$1, max } = Math, { sign, within } = MathHelper;
const WheelEventHelper = {
  getMove(event, config2) {
    let { moveSpeed } = config2;
    let { deltaX, deltaY } = event;
    if (event.shiftKey && !deltaX) {
      deltaX = deltaY;
      deltaY = 0;
    }
    const absX = abs$1(deltaX), absY = abs$1(deltaY);
    if (absX > 50)
      deltaX = max(50, absX / 3) * sign(deltaX);
    if (absY > 50)
      deltaY = max(50, absY / 3) * sign(deltaY);
    return {
      x: -deltaX * moveSpeed * 2,
      y: -deltaY * moveSpeed * 2
    };
  },
  getScale(event, config2) {
    let zoom;
    let scale2 = 1;
    let { zoomMode, zoomSpeed } = config2;
    const delta = event.deltaY || event.deltaX;
    if (zoomMode) {
      zoom = zoomMode === "mouse" ? true : !event.deltaX && (Platform.intWheelDeltaY ? Math.abs(delta) > 17 : Math.ceil(delta) !== delta);
      if (event.shiftKey || event.metaKey || event.ctrlKey)
        zoom = true;
    } else {
      zoom = !event.shiftKey && (event.metaKey || event.ctrlKey);
    }
    if (zoom) {
      zoomSpeed = within(zoomSpeed, 0, 1);
      const min2 = event.deltaY ? config2.delta.y : config2.delta.x;
      scale2 = within(1 - delta / (min2 * 4) * zoomSpeed, 0.5, 1.5);
    }
    return scale2;
  }
};
class Transformer {
  get transforming() {
    return !!(this.moveData || this.zoomData || this.rotateData);
  }
  constructor(interaction2) {
    this.interaction = interaction2;
  }
  move(data) {
    const { interaction: interaction2 } = this;
    if (!data.moveType)
      data.moveType = "move";
    if (!this.moveData) {
      this.setPath(data);
      this.moveData = Object.assign(Object.assign({}, data), {
        moveX: 0,
        moveY: 0
      });
      interaction2.emit(MoveEvent.START, this.moveData);
    }
    data.path = this.moveData.path;
    interaction2.emit(MoveEvent.BEFORE_MOVE, data);
    interaction2.emit(MoveEvent.MOVE, data);
    this.transformEndWait();
  }
  zoom(data) {
    const { interaction: interaction2 } = this;
    if (!this.zoomData) {
      this.setPath(data);
      this.zoomData = Object.assign(Object.assign({}, data), {
        scale: 1
      });
      interaction2.emit(ZoomEvent.START, this.zoomData);
    }
    data.path = this.zoomData.path;
    interaction2.emit(ZoomEvent.BEFORE_ZOOM, data);
    interaction2.emit(ZoomEvent.ZOOM, data);
    this.transformEndWait();
  }
  rotate(data) {
    const { interaction: interaction2 } = this;
    if (!this.rotateData) {
      this.setPath(data);
      this.rotateData = Object.assign(Object.assign({}, data), {
        rotation: 0
      });
      interaction2.emit(RotateEvent.START, this.rotateData);
    }
    data.path = this.rotateData.path;
    interaction2.emit(RotateEvent.BEFORE_ROTATE, data);
    interaction2.emit(RotateEvent.ROTATE, data);
    this.transformEndWait();
  }
  setPath(data) {
    const { interaction: interaction2 } = this;
    const { path } = interaction2.selector.getByPoint(data, interaction2.hitRadius);
    data.path = path;
    interaction2.cancelHover();
  }
  transformEndWait() {
    clearTimeout(this.transformTimer);
    this.transformTimer = setTimeout(() => {
      this.transformEnd();
    }, this.interaction.p.transformTime);
  }
  transformEnd() {
    const { interaction: interaction2, moveData, zoomData, rotateData } = this;
    if (moveData)
      interaction2.emit(MoveEvent.END, moveData);
    if (zoomData)
      interaction2.emit(ZoomEvent.END, zoomData);
    if (rotateData)
      interaction2.emit(RotateEvent.END, rotateData);
    this.reset();
  }
  reset() {
    this.zoomData = this.moveData = this.rotateData = null;
  }
  destroy() {
    this.reset();
  }
}
const leafer = exports.Leafer.prototype;
const bounds = new Bounds(), move = new Point();
leafer.initType = function(type) {
  LeaferTypeCreator.run(type, this);
};
leafer.getValidMove = function(moveX, moveY, checkLimit = true) {
  const { scroll: scroll2, disabled } = this.app.config.move;
  move.set(moveX, moveY);
  if (scroll2) {
    const type = scroll2 === true ? "" : scroll2;
    if (type.includes("x"))
      move.y = 0;
    else if (type.includes("y"))
      move.x = 0;
    else
      Math.abs(move.x) > Math.abs(move.y) ? move.y = 0 : move.x = 0;
    if (checkLimit && type.includes("limit")) {
      bounds.set(this.__world).addPoint(this.zoomLayer);
      DragBoundsHelper.getValidMove(bounds, this.canvas.bounds, "inner", move, true);
      if (type.includes("x"))
        move.y = 0;
      else if (type.includes("y"))
        move.x = 0;
    }
  }
  return {
    x: disabled ? 0 : move.x,
    y: disabled ? 0 : move.y
  };
};
leafer.getValidScale = function(changeScale) {
  const { scaleX } = this.zoomLayer.__, { min: min2, max: max2, disabled } = this.app.config.zoom, absScale = Math.abs(scaleX * changeScale);
  if (min2 && absScale < min2)
    changeScale = min2 / scaleX;
  else if (max2 && absScale > max2)
    changeScale = max2 / scaleX;
  return disabled ? 1 : changeScale;
};
function getMoveEventData(move2, event) {
  return Object.assign(Object.assign({}, event), {
    moveX: move2.x,
    moveY: move2.y
  });
}
function getRotateEventData(rotation, event) {
  return Object.assign(Object.assign({}, event), {
    rotation
  });
}
function getZoomEventData(scale2, event) {
  return Object.assign(Object.assign({}, event), {
    scale: scale2
  });
}
const interaction = InteractionBase.prototype;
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
  const { wheel, pointer } = this.config, { posDeltaSpeed, negDeltaSpeed } = wheel;
  if (wheel.disabled)
    return;
  if (data.deltaX > 0)
    posDeltaSpeed && (data.deltaX *= posDeltaSpeed);
  else
    negDeltaSpeed && (data.deltaX *= negDeltaSpeed);
  if (data.deltaY > 0)
    posDeltaSpeed && (data.deltaY *= posDeltaSpeed);
  else
    negDeltaSpeed && (data.deltaY *= negDeltaSpeed);
  const scale2 = wheel.getScale ? wheel.getScale(data, wheel) : WheelEventHelper.getScale(data, wheel);
  if (scale2 !== 1)
    this.zoom(getZoomEventData(scale2, data));
  else {
    const move2 = wheel.getMove ? wheel.getMove(data, wheel) : WheelEventHelper.getMove(data, wheel);
    if (pointer.snap)
      PointHelper.round(move2);
    this.move(getMoveEventData(move2, data));
  }
};
interaction.multiTouch = function(data, list2) {
  if (this.config.multiTouch.disabled)
    return;
  const { move: move2, rotation, scale: scale2, center } = MultiTouchHelper.getData(list2);
  Object.assign(data, center);
  data.multiTouch = true;
  this.pointerWaitCancel();
  this.rotate(getRotateEventData(rotation, data));
  this.zoom(getZoomEventData(scale2, data));
  this.move(getMoveEventData(move2, data));
};
const dragger = Dragger.prototype;
const { abs } = Math;
dragger.checkDragEndAnimate = function(data, speed) {
  const { moveX, moveY } = this.dragData;
  const absMoveX = abs(moveX), absMoveY = abs(moveY), minMove = speed ? 1 : 0.1;
  const dragAnimate = this.canAnimate && this.moving && (absMoveX > minMove || absMoveY > minMove) && this.interaction.m.dragAnimate;
  if (dragAnimate) {
    const inertia = data.pointerType === "touch" ? 3 : 1, maxMove = 70;
    speed = speed ? isNumber(dragAnimate) ? dragAnimate : 0.95 : inertia;
    if (absMoveX * speed > maxMove)
      speed = maxMove / absMoveX;
    else if (absMoveY * speed > maxMove)
      speed = maxMove / absMoveY;
    data = Object.assign({}, data);
    PointHelper.move(data, moveX * speed, moveY * speed);
    this.drag(data);
    this.animate(() => {
      this.dragEnd(data, 1);
    });
  }
  return dragAnimate;
};
dragger.animate = function(func, off2) {
  const animateWait = func || this.animateWait;
  if (animateWait)
    this.interaction.target.nextRender(animateWait, null, off2);
  this.animateWait = func;
};
dragger.checkDragOut = function(data) {
  const { interaction: interaction2 } = this;
  this.autoMoveCancel();
  if (this.dragging && !interaction2.shrinkCanvasBounds.hitPoint(data))
    this.autoMoveOnDragOut(data);
};
dragger.autoMoveOnDragOut = function(data) {
  const { interaction: interaction2, downData, canDragOut } = this;
  const { autoDistance, dragOut } = interaction2.m;
  if (!dragOut || !canDragOut || !autoDistance)
    return;
  const bounds2 = interaction2.shrinkCanvasBounds;
  const { x, y } = bounds2;
  const right2 = BoundsHelper.maxX(bounds2);
  const bottom2 = BoundsHelper.maxY(bounds2);
  const moveX = data.x < x ? autoDistance : right2 < data.x ? -autoDistance : 0;
  const moveY = data.y < y ? autoDistance : bottom2 < data.y ? -autoDistance : 0;
  let totalX = 0, totalY = 0;
  this.autoMoveTimer = setInterval(() => {
    totalX += moveX;
    totalY += moveY;
    PointHelper.move(downData, moveX, moveY);
    PointHelper.move(this.dragData, moveX, moveY);
    interaction2.move(Object.assign(Object.assign({}, data), {
      moveX,
      moveY,
      totalX,
      totalY,
      moveType: "drag"
    }));
    interaction2.pointerMoveReal(data);
  }, 10);
};
dragger.autoMoveCancel = function() {
  if (this.autoMoveTimer) {
    clearInterval(this.autoMoveTimer);
    this.autoMoveTimer = 0;
  }
};
Plugin.add("viewport");
function getZoomScale(scaleX, type) {
  let scale2 = 1;
  const out = type === "out", absScale = Math.abs(scaleX);
  if (absScale > 1) {
    while (out ? scale2 < absScale : scale2 <= absScale)
      scale2 *= 2;
    if (out)
      scale2 /= 2;
  } else {
    while (out ? scale2 >= absScale : scale2 > absScale)
      scale2 /= 2;
    if (!out)
      scale2 *= 2;
  }
  return scale2 / scaleX;
}
function getFixBounds(bounds2, scaleBounds) {
  let { x, y, width, height } = bounds2;
  let fix;
  if (!height)
    height = width * (scaleBounds.height / scaleBounds.width), fix = true;
  if (!width)
    width = height * (scaleBounds.width / scaleBounds.height), fix = true;
  return fix ? {
    x,
    y,
    width,
    height
  } : bounds2;
}
Plugin.add("view");
exports.Leafer.prototype.zoom = function(zoomType, optionsOrPadding, scroll2, transition) {
  this.killAnimate();
  let padding;
  if (isData(optionsOrPadding)) {
    padding = optionsOrPadding.padding;
    scroll2 = optionsOrPadding.scroll;
    transition = optionsOrPadding.transition;
  } else
    padding = optionsOrPadding;
  const { zoomLayer } = this;
  const limitBounds = this.canvas.bounds.clone().shrink(isNull(padding) ? 30 : padding), bounds2 = new Bounds();
  const center = {
    x: limitBounds.x + limitBounds.width / 2,
    y: limitBounds.y + limitBounds.height / 2
  };
  let changeScale;
  const { x, y, scaleX, scaleY } = zoomLayer.__;
  if (isString(zoomType)) {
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
        zoomType = new Bounds(this.boxBounds);
        zoomType.height = 0;
        break;
      case "fit-height":
        zoomType = new Bounds(this.boxBounds);
        zoomType.width = 0;
        break;
    }
  } else if (isNumber(zoomType)) {
    changeScale = zoomType / scaleX;
  }
  if (changeScale) {
    changeScale = this.getValidScale(changeScale);
    zoomLayer.scaleOfWorld(center, changeScale, changeScale, false, transition);
  } else if (isObject(zoomType)) {
    const data = {
      x,
      y,
      scaleX,
      scaleY
    };
    const isArr = isArray(zoomType);
    if (isArr || zoomType.tag) {
      const list2 = isArr ? zoomType : [zoomType];
      bounds2.setListWithFn(list2, LeafBoundsHelper.worldBounds);
    } else {
      const innerBounds = getFixBounds(zoomType, limitBounds);
      bounds2.set(zoomLayer.getWorldBounds(innerBounds));
    }
    const { width, height } = bounds2;
    let moveX = limitBounds.x - bounds2.x, moveY = limitBounds.y - bounds2.y;
    if (scroll2) {
      moveX += Math.max((limitBounds.width - width) / 2, 0);
      moveY += Math.max((limitBounds.height - height) / 2, 0);
    } else {
      changeScale = this.getValidScale(Math.min(limitBounds.width / width, limitBounds.height / height));
      moveX += (limitBounds.width - width * changeScale) / 2;
      moveY += (limitBounds.height - height * changeScale) / 2;
      PointHelper.scaleOf(data, bounds2, changeScale);
      bounds2.scaleOf(bounds2, changeScale);
      data.scaleX *= changeScale;
      data.scaleY *= changeScale;
    }
    if (scroll2 === "x")
      moveY = 0;
    else if (scroll2 === "y")
      moveX = 0;
    PointHelper.move(data, moveX, moveY);
    bounds2.move(moveX, moveY);
    zoomLayer.set(data, transition);
    return bounds2;
  }
  return zoomLayer.worldBoxBounds;
};
Plugin.add("scroll");
class ArrowData extends LineData {
}
function arrowType(defaultValue) {
  return decorateLeafAttr(defaultValue, (key) => attr({
    set(value) {
      if (this.__setAttr(key, value)) {
        const data = this.__;
        data.__useArrow = data.startArrow !== "none" || data.endArrow !== "none";
        doStrokeType(this);
      }
    }
  }));
}
let Arrow = class Arrow2 extends Line {
  get __tag() {
    return "Arrow";
  }
  constructor(data) {
    super(data);
    this.__.__useArrow = true;
  }
};
__decorate([dataProcessor(ArrowData)], Arrow.prototype, "__", void 0);
__decorate([arrowType("angle")], Arrow.prototype, "endArrow", void 0);
Arrow = __decorate([registerUI()], Arrow);
const { M: M$1, L: L$1, C: C$1, Q: Q$1, O: O$1 } = PathCommandMap;
const { rotate: rotate$1, copyFrom: copyFrom$1, scale } = PointHelper;
const point = {};
const PathMatrixHelper = {
  layout(data, x, y, scaleX, scaleY, rotation, origin2) {
    let command, i = 0, j, len = data.length;
    while (i < len) {
      command = data[i];
      switch (command) {
        case M$1:
        case L$1:
          setPoint$2(data, i + 1, x, y, scaleX, scaleY, rotation, origin2);
          i += 3;
          break;
        case C$1:
          for (j = 1; j < 6; j += 2)
            setPoint$2(data, i + j, x, y, scaleX, scaleY, rotation, origin2);
          i += 7;
          break;
        case Q$1:
          for (j = 1; j < 4; j += 2)
            setPoint$2(data, i + j, x, y, scaleX, scaleY, rotation, origin2);
          i += 5;
          break;
        case O$1:
          data[i + 1] += x;
          data[i + 2] += y;
          if (scaleX)
            data[i + 3] *= scaleX;
          if (rotation) {
            data[i + 4] += rotation;
            data[i + 5] += rotation;
          }
          i += 7;
          break;
      }
    }
  },
  rotate(data, rotation, center) {
    PathMatrixHelper.layout(data, 0, 0, 1, 1, rotation, center);
  }
};
function setPoint$2(data, startIndex, x, y, scaleX, scaleY, rotation, origin2) {
  copyFrom$1(point, data[startIndex], data[startIndex + 1]);
  if (rotation)
    rotate$1(point, rotation, origin2);
  if (scaleX)
    scale(point, scaleX, scaleY);
  data[startIndex] = x + point.x;
  data[startIndex + 1] = y + point.y;
}
const { layout, rotate } = PathMatrixHelper;
const { getAngle } = PointHelper;
const half = {
  x: -0.5
};
const angle = {
  connect: half,
  offset: {
    x: -0.71,
    bevelJoin: 0.36,
    roundJoin: 0.22
  },
  path: [1, -3, -3, 2, 0, 0, 2, -3, 3]
};
const angleSide = {
  connect: half,
  offset: {
    x: -1.207,
    bevelJoin: 0.854,
    roundJoin: 0.707
  },
  path: [1, -3, -3, 2, 0, 0, 2, -1, 0]
};
const triangleLinePath = [1, -3, 0, 2, -3, -2, 2, 0, 0, 2, -3, 2, 2, -3, 0];
const triangle = {
  connect: half,
  offset: {
    x: -0.9,
    bevelJoin: 0.624,
    roundJoin: 0.4
  },
  path: [...triangleLinePath, 1, -2.05, 1.1, 2, -2.05, -1.1],
  dashPath: [1, -2, 0, 2, -0.5, 0]
};
const arrowLinePath = [1, -3, 0, 2, -3.5, -1.8, 2, 0, 0, 2, -3.5, 1.8, 2, -3, 0];
const arrow = {
  connect: half,
  offset: {
    x: -1.1,
    bevelJoin: 0.872,
    roundJoin: 0.6
  },
  path: [...arrowLinePath, 1, -2.25, 0.95, 2, -2.25, -0.95],
  dashPath: [1, -3, 0, 2, -0.5, 0]
};
const triangleFlip = {
  offset: half,
  path: [...triangle.path],
  dashPath: [1, -2.5, 0, 2, -1, 0]
};
rotate(triangleFlip.path, 180, {
  x: -1.5,
  y: 0
});
const circleLine = {
  connect: {
    x: -1.3
  },
  path: [1, 1.8, -0.1, 2, 1.8, 0, 26, 0, 0, 1.8, 0, 359, 0]
};
const circle = {
  connect: {
    x: 0.5
  },
  path: [...circleLine.path, 1, 0, 0, 26, 0, 0, 1, 0, 360, 0],
  dashPath: [1, -0.5, 0, 2, 0.5, 0]
};
const squareLine = {
  connect: {
    x: -1.3
  },
  path: [1, -1.4, 0, 2, -1.4, -1.4, 2, 1.4, -1.4, 2, 1.4, 1.4, 2, -1.4, 1.4, 2, -1.4, 0]
};
const square = {
  path: [...squareLine.path, 2, -1.4, -0.49, 2, 1, -0.49, 1, -1.4, 0.49, 2, 1, 0.49]
};
const diamondLine = DataHelper.clone(squareLine);
const diamond = DataHelper.clone(square);
rotate(diamondLine.path, 45);
rotate(diamond.path, 45);
const mark = {
  offset: half,
  path: [1, 0, -2, 2, 0, 2]
};
const arrows = {
  angle,
  "angle-side": angleSide,
  arrow,
  triangle,
  "triangle-flip": triangleFlip,
  circle,
  "circle-line": circleLine,
  square,
  "square-line": squareLine,
  diamond,
  "diamond-line": diamondLine,
  mark
};
function getArrowPath(ui2, arrow2, from, to, scale2, connectOffset, hasDashPattern) {
  const { strokeCap, strokeJoin } = ui2.__;
  const { offset, connect, path, dashPath } = isObject(arrow2) ? arrow2 : arrows[arrow2];
  let connectX = connect ? connect.x : 0;
  let offsetX = offset ? offset.x : 0;
  const data = [...path];
  if (hasDashPattern && dashPath)
    data.push(...dashPath);
  if (strokeCap !== "none")
    connectX -= 0.5;
  if (offset) {
    if (strokeJoin === "round" && offset.roundJoin)
      offsetX += offset.roundJoin;
    else if (strokeJoin === "bevel" && offset.bevelJoin)
      offsetX += offset.bevelJoin;
  }
  if (offsetX)
    layout(data, offsetX, 0);
  layout(data, to.x, to.y, scale2, scale2, getAngle(from, to));
  connectOffset.x = (connectX + offsetX) * scale2;
  return data;
}
const { M, L, C, Q, Z, N, D, X, G, F, O, P, U } = PathCommandMap;
const { copy, copyFrom, getDistancePoint } = PointHelper;
const connectPoint = {};
const first = {}, second = {};
const last = {}, now = {};
const PathArrowModule = {
  list: arrows,
  addArrows(ui2, changeRenderPath) {
    const { startArrow, endArrow, strokeWidth, dashPattern, __pathForRender: data } = ui2.__;
    let command, i = 0, len = data.length, count = 0, useStartArrow = startArrow && startArrow !== "none";
    while (i < len) {
      command = data[i];
      switch (command) {
        case M:
        case L:
          if (count < 2 || i + 6 >= len) {
            copyFrom(now, data[i + 1], data[i + 2]);
            if (!count && useStartArrow)
              copy(first, now);
          }
          i += 3;
          break;
        case C:
          if (count === 1 || i + 7 === len)
            copyPoints(data, last, now, i + 3);
          i += 7;
          break;
        case Q:
          if (count === 1 || i + 5 === len)
            copyPoints(data, last, now, i + 1);
          i += 5;
          break;
        case Z:
          return;
        case N:
          i += 5;
          break;
        case D:
          i += 9;
          break;
        case X:
          i += 6;
          break;
        case G:
          i += 9;
          break;
        case F:
          i += 5;
          break;
        case O:
          i += 7;
          break;
        case P:
          i += 4;
          break;
        case U:
          if (count === 1 || i + 6 === len)
            copyPoints(data, last, now, i + 1);
          i += 6;
          break;
      }
      count++;
      if (count === 1 && command !== M)
        return;
      if (count === 2 && useStartArrow)
        copy(second, command === L ? now : last);
      if (i === len) {
        const path = ui2.__.__pathForRender = changeRenderPath ? [...data] : data;
        const pathForArrow = ui2.__.__pathForArrow = [];
        if (useStartArrow) {
          const startArrowPath = getArrowPath(ui2, startArrow, second, first, strokeWidth, connectPoint, !!dashPattern);
          dashPattern ? pathForArrow.push(...startArrowPath) : path.push(...startArrowPath);
          if (connectPoint.x) {
            getDistancePoint(first, second, -connectPoint.x, true);
            path[1] = second.x;
            path[2] = second.y;
          }
        }
        if (endArrow && endArrow !== "none") {
          const endArrowPath = getArrowPath(ui2, endArrow, last, now, strokeWidth, connectPoint, !!dashPattern);
          dashPattern ? pathForArrow.push(...endArrowPath) : path.push(...endArrowPath);
          if (connectPoint.x) {
            getDistancePoint(now, last, -connectPoint.x, true);
            let index;
            switch (command) {
              case L:
                index = i - 3 + 1;
                break;
              case C:
                index = i - 7 + 5;
                break;
              case Q:
                index = i - 5 + 3;
                break;
              case U:
                index = i - 6 + 3;
                break;
            }
            if (index)
              setPoint$1(path, last, index);
          }
        }
      } else {
        copy(last, now);
      }
    }
  }
};
function copyPoints(data, from, to, startIndex) {
  copyFrom(from, data[startIndex], data[startIndex + 1]);
  copyFrom(to, data[startIndex + 2], data[startIndex + 3]);
}
function setPoint$1(data, point2, startIndex) {
  data[startIndex] = point2.x;
  data[startIndex + 1] = point2.y;
}
Plugin.add("arrow");
UI.addAttr("startArrow", "none", arrowType);
UI.addAttr("endArrow", "none", arrowType);
Object.assign(PathArrow, PathArrowModule);
Object.assign(Paint, {
  strokeArrow(_stroke, ui2, canvas2) {
    if (ui2.__.dashPattern) {
      canvas2.beginPath();
      ui2.__drawPathByData(canvas2, ui2.__.__pathForArrow);
      canvas2.dashPattern = null;
      canvas2.stroke();
    }
  }
});
const { Yes, NoAndSkip, YesAndSkip } = Answer;
const idCondition = {}, classNameCondition = {}, tagCondition = {};
class Finder {
  constructor(target) {
    this.innerIdMap = {};
    this.idMap = {};
    this.methods = {
      id: (leaf2, name) => leaf2.id === name ? (this.target && (this.idMap[name] = leaf2), 1) : 0,
      innerId: (leaf2, innerId) => leaf2.innerId === innerId ? (this.target && (this.innerIdMap[innerId] = leaf2), 1) : 0,
      className: (leaf2, name) => leaf2.className === name ? 1 : 0,
      tag: (leaf2, name) => leaf2.__tag === name ? 1 : 0,
      tags: (leaf2, nameMap) => nameMap[leaf2.__tag] ? 1 : 0
    };
    if (this.target = target)
      this.__listenEvents();
  }
  getBy(condition, branch, one, options) {
    switch (typeof condition) {
      case "number":
        const leaf2 = this.getByInnerId(condition, branch);
        return one ? leaf2 : leaf2 ? [leaf2] : [];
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
        if (!isUndefined(condition.id)) {
          const leaf3 = this.getById(condition.id, branch);
          return one ? leaf3 : leaf3 ? [leaf3] : [];
        } else if (condition.tag) {
          const { tag } = condition, isArr = isArray(tag);
          return this.getByMethod(isArr ? this.methods.tags : this.methods.tag, branch, one, isArr ? DataHelper.toMap(tag) : tag);
        } else {
          return this.getByMethod(this.methods.className, branch, one, condition.className);
        }
      case "function":
        return this.getByMethod(condition, branch, one, options);
    }
  }
  getByInnerId(innerId, branch) {
    const cache2 = this.innerIdMap[innerId];
    if (cache2)
      return cache2;
    this.eachFind(this.toChildren(branch), this.methods.innerId, null, innerId);
    return this.findLeaf;
  }
  getById(id, branch) {
    const cache2 = this.idMap[id];
    if (cache2 && LeafHelper.hasParent(cache2, branch || this.target))
      return cache2;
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
    const list2 = one ? null : [];
    this.eachFind(this.toChildren(branch), method, list2, options);
    return list2 || this.findLeaf;
  }
  eachFind(children, method, list2, options) {
    let child, result;
    for (let i = 0, len = children.length; i < len; i++) {
      child = children[i];
      result = method(child, options);
      if (result === Yes || result === YesAndSkip) {
        if (list2) {
          list2.push(child);
        } else {
          this.findLeaf = child;
          return;
        }
      }
      if (child.isBranch && result < NoAndSkip)
        this.eachFind(child.children, method, list2, options);
    }
  }
  toChildren(branch) {
    this.findLeaf = null;
    return [branch || this.target];
  }
  __onRemoveChild(event) {
    const { id, innerId } = event.child;
    if (this.idMap[id])
      delete this.idMap[id];
    if (this.innerIdMap[innerId])
      delete this.innerIdMap[innerId];
  }
  __checkIdChange(event) {
    if (event.attrName === "id") {
      const id = event.oldValue;
      if (this.idMap[id])
        delete this.idMap[id];
    }
  }
  __listenEvents() {
    this.__eventIds = [this.target.on_(ChildEvent.REMOVE, this.__onRemoveChild, this), this.target.on_(PropertyEvent.CHANGE, this.__checkIdChange, this)];
  }
  __removeListenEvents() {
    this.target.off_(this.__eventIds);
    this.__eventIds.length = 0;
  }
  destroy() {
    const { __eventIds } = this;
    if (__eventIds && __eventIds.length) {
      this.__removeListenEvents();
      this.innerIdMap = {};
      this.idMap = {};
    }
    this.findLeaf = null;
  }
}
const ui = UI.prototype;
function getSelector(ui2) {
  return ui2.leafer ? ui2.leafer.selector : Platform.selector || (Platform.selector = Creator.selector());
}
ui.find = function(condition, options) {
  return getSelector(this).getBy(condition, this, false, options);
};
ui.findOne = function(condition, options) {
  return getSelector(this).getBy(condition, this, true, options);
};
Plugin.add("find");
Creator.finder = function(target) {
  return new Finder(target);
};
const { setPoint, addPoint, toBounds } = TwoPointBoundsHelper;
function getTrimBounds(canvas2) {
  const { width, height } = canvas2.view;
  const { data } = canvas2.context.getImageData(0, 0, width, height);
  let x, y, pointBounds, index = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] !== 0) {
      x = index % width;
      y = (index - x) / width;
      pointBounds ? addPoint(pointBounds, x, y) : setPoint(pointBounds = {}, x, y);
    }
    index++;
  }
  const bounds2 = new Bounds();
  if (pointBounds) {
    toBounds(pointBounds, bounds2);
    bounds2.scale(1 / canvas2.pixelRatio).ceil();
  }
  return bounds2;
}
const ExportModule = {
  syncExport(leaf2, filename, options) {
    Export.running = true;
    let result;
    try {
      const fileType2 = FileHelper.fileType(filename);
      const isDownload = filename.includes(".");
      options = FileHelper.getExportOptions(options);
      const { toURL } = Platform;
      const { download } = Platform.origin;
      if (fileType2 === "json") {
        isDownload && download(toURL(JSON.stringify(leaf2.toJSON(options.json)), "text"), filename);
        result = {
          data: isDownload ? true : leaf2.toJSON(options.json)
        };
      } else if (fileType2 === "svg") {
        isDownload && download(toURL(leaf2.toSVG(), "svg"), filename);
        result = {
          data: isDownload ? true : leaf2.toSVG()
        };
      } else {
        let renderBounds, trimBounds, scaleX = 1, scaleY = 1;
        const { worldTransform, isLeafer, leafer: leafer2, isFrame } = leaf2;
        const { slice, clip, trim, screenshot, padding, onCanvas } = options;
        const smooth = isUndefined(options.smooth) ? leafer2 ? leafer2.config.smooth : true : options.smooth;
        const contextSettings = options.contextSettings || (leafer2 ? leafer2.config.contextSettings : void 0);
        const fill2 = isLeafer && screenshot ? isUndefined(options.fill) ? leaf2.fill : options.fill : options.fill;
        const needFill = FileHelper.isOpaqueImage(filename) || fill2, matrix2 = new Matrix();
        if (screenshot) {
          renderBounds = screenshot === true ? isLeafer ? leafer2.canvas.bounds : leaf2.worldRenderBounds : screenshot;
        } else {
          let relative = options.relative || (isLeafer ? "inner" : "local");
          scaleX = worldTransform.scaleX;
          scaleY = worldTransform.scaleY;
          switch (relative) {
            case "inner":
              matrix2.set(worldTransform);
              break;
            case "local":
              matrix2.set(worldTransform).divide(leaf2.localTransform);
              scaleX /= leaf2.scaleX;
              scaleY /= leaf2.scaleY;
              break;
            case "world":
              scaleX = 1;
              scaleY = 1;
              break;
            case "page":
              relative = leafer2 || leaf2;
            default:
              matrix2.set(worldTransform).divide(leaf2.getTransform(relative));
              const l2 = relative.worldTransform;
              scaleX /= scaleX / l2.scaleX;
              scaleY /= scaleY / l2.scaleY;
          }
          renderBounds = leaf2.getBounds("render", relative);
        }
        const scaleData = {
          scaleX: 1,
          scaleY: 1
        };
        MathHelper.getScaleData(options.scale, options.size, renderBounds, scaleData);
        let pixelRatio = options.pixelRatio || 1;
        let { x, y, width, height } = new Bounds(renderBounds).scale(scaleData.scaleX, scaleData.scaleY);
        if (clip)
          x += clip.x, y += clip.y, width = clip.width, height = clip.height;
        const renderOptions = {
          exporting: true,
          matrix: matrix2.scale(1 / scaleData.scaleX, 1 / scaleData.scaleY).invert().translate(-x, -y).withScale(1 / scaleX * scaleData.scaleX, 1 / scaleY * scaleData.scaleY)
        };
        let canvas2 = Creator.canvas({
          width: Math.floor(width),
          height: Math.floor(height),
          pixelRatio,
          smooth,
          contextSettings
        });
        let sliceLeaf;
        if (slice) {
          sliceLeaf = leaf2;
          sliceLeaf.__worldOpacity = 0;
          leaf2 = leafer2 || leaf2;
          renderOptions.bounds = canvas2.bounds;
        }
        canvas2.save();
        if (isFrame && !isUndefined(fill2)) {
          const oldFill = leaf2.get("fill");
          leaf2.fill = "";
          leaf2.__render(canvas2, renderOptions);
          leaf2.fill = oldFill;
        } else {
          leaf2.__render(canvas2, renderOptions);
        }
        canvas2.restore();
        if (sliceLeaf)
          sliceLeaf.__updateWorldOpacity();
        if (trim) {
          trimBounds = getTrimBounds(canvas2);
          const old = canvas2, { width: width2, height: height2 } = trimBounds;
          const config2 = {
            x: 0,
            y: 0,
            width: width2,
            height: height2,
            pixelRatio
          };
          canvas2 = Creator.canvas(config2);
          canvas2.copyWorld(old, trimBounds, config2);
          old.destroy();
        }
        if (padding) {
          const [top2, right2, bottom2, left2] = MathHelper.fourNumber(padding);
          const old = canvas2, { width: width2, height: height2 } = old;
          canvas2 = Creator.canvas({
            width: width2 + left2 + right2,
            height: height2 + top2 + bottom2,
            pixelRatio
          });
          canvas2.copyWorld(old, old.bounds, {
            x: left2,
            y: top2,
            width: width2,
            height: height2
          });
          old.destroy();
        }
        if (needFill)
          canvas2.fillWorld(canvas2.bounds, fill2 || "#FFFFFF", "destination-over");
        if (onCanvas)
          onCanvas(canvas2);
        const data = filename === "canvas" ? canvas2 : canvas2.export(filename, options);
        result = {
          data,
          width: canvas2.pixelWidth,
          height: canvas2.pixelHeight,
          renderBounds,
          trimBounds
        };
      }
    } catch (error) {
      result = {
        data: "",
        error
      };
    }
    Export.running = false;
    return result;
  },
  export(leaf2, filename, options) {
    Export.running = true;
    return addTask((success) => new Promise((resolve) => {
      const getResult = () => __awaiter(this, void 0, void 0, function* () {
        if (!Resource.isComplete)
          return Platform.requestRender(getResult);
        const result = Export.syncExport(leaf2, filename, options);
        if (result.data instanceof Promise)
          result.data = yield result.data;
        success(result);
        resolve();
      });
      leaf2.updateLayout();
      checkLazy(leaf2);
      const { leafer: leafer2 } = leaf2;
      if (leafer2)
        leafer2.waitViewCompleted(getResult);
      else
        getResult();
    }));
  }
};
let tasker;
function addTask(task) {
  if (!tasker)
    tasker = new TaskProcessor();
  return new Promise((resolve) => {
    tasker.add(() => __awaiter(this, void 0, void 0, function* () {
      return yield task(resolve);
    }), {
      parallel: false
    });
  });
}
function checkLazy(leaf2) {
  if (leaf2.__.__needComputePaint)
    leaf2.__.__computePaint();
  if (leaf2.isBranch)
    leaf2.children.forEach((child) => checkLazy(child));
}
const canvas = LeaferCanvasBase.prototype;
const debug = Debug.get("@leafer-in/export");
canvas.export = function(filename, options) {
  const { quality, blob } = FileHelper.getExportOptions(options);
  if (filename.includes("."))
    return this.saveAs(filename, quality);
  else if (blob)
    return this.toBlob(filename, quality);
  else
    return this.toDataURL(filename, quality);
};
canvas.toBlob = function(type, quality) {
  return new Promise((resolve) => {
    Platform.origin.canvasToBolb(this.view, type, quality).then((blob) => {
      resolve(blob);
    }).catch((e) => {
      debug.error(e);
      resolve(null);
    });
  });
};
canvas.toDataURL = function(type, quality) {
  return Platform.origin.canvasToDataURL(this.view, type, quality);
};
canvas.saveAs = function(filename, quality) {
  return new Promise((resolve) => {
    Platform.origin.canvasSaveAs(this.view, filename, quality).then(() => {
      resolve(true);
    }).catch((e) => {
      debug.error(e);
      resolve(false);
    });
  });
};
Plugin.add("export");
Object.assign(Export, ExportModule);
UI.prototype.export = function(filename, options) {
  return Export.export(this, filename, options);
};
UI.prototype.syncExport = function(filename, options) {
  return Export.syncExport(this, filename, options);
};
exports.useCanvas = useCanvas;
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/@leafer-editor/miniapp/dist/miniapp.module.js.map
