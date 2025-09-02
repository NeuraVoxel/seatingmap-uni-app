"use strict";
const common_vendor = require("../../common/vendor.js");
const _leaferEditor_miniapp_dist_miniapp_module = require("../../@leafer-editor/miniapp/dist/miniapp.module.js");
if (!Array) {
  const _component_van_tag = common_vendor.resolveComponent("van-tag");
  const _component_van_button = common_vendor.resolveComponent("van-button");
  (_component_van_tag + _component_van_button)();
}
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "index",
  setup(__props) {
    _leaferEditor_miniapp_dist_miniapp_module.useCanvas("canvas", common_vendor.index);
    const categoriesMap = {};
    const categories = common_vendor.ref([]);
    const totalPrice = common_vendor.ref(0);
    let leafer;
    common_vendor.onReady(() => {
      leafer = new _leaferEditor_miniapp_dist_miniapp_module.Leafer({ view: "leafer", eventer: this, type: "viewport" });
      leafer.config.move.drag = "auto";
      leafer.config.mobile = true;
      leafer.config.pointer.type = "touch";
      getData("http://10.2.101.109:8080/seating-map-design.json", (data) => {
        common_vendor.index.__f__("log", "at pages/index/index.vue:51", data);
        drawStage(data);
        setTimeout(() => {
          leafer.zoom("fit");
        }, 50);
      });
      common_vendor.wx$1.onError((error) => {
        common_vendor.index.__f__("log", "at pages/index/index.vue:59", error);
      });
    });
    function receiveEvent(event) {
      leafer.receiveEvent(event);
    }
    function drawStage(data) {
      if (data.categories && data.categories.list) {
        data.categories.list.forEach((c, index) => {
          c.price = 200 + index * 100;
          categoriesMap[c.label] = c;
        });
        categories.value = data.categories.list;
      }
      if (data.subChart && data.subChart.rows) {
        data.subChart.rows.forEach((row) => {
          row.seats.forEach((seat) => {
            const category = categoriesMap[seat.categoryLabel];
            const seatColor = category ? category.color : "#e6e6e6";
            const seatObj = new _leaferEditor_miniapp_dist_miniapp_module.Path({
              scale: 0.015,
              fill: seatColor,
              x: seat.x,
              y: seat.y
            });
            selectSeat(seatObj, false);
            seatObj.on(_leaferEditor_miniapp_dist_miniapp_module.PointerEvent.TAP, (e) => {
              selectSeat(seatObj, !seatObj.selected);
              if (seatObj.selected) {
                totalPrice.value += category.price;
              } else {
                totalPrice.value -= category.price;
              }
            });
            leafer.add(seatObj);
          });
        });
      }
      if (data.subChart && data.subChart.texts) {
        data.subChart.texts.forEach((textData) => {
          const text = new _leaferEditor_miniapp_dist_miniapp_module.Text({
            fill: textData.textColor,
            text: textData.text,
            x: textData.centerX,
            y: textData.centerY,
            fontSize: textData.fontSize,
            textAlign: "center"
          });
          leafer.add(text);
        });
      }
    }
    function selectSeat(seatObj, isSelected) {
      seatObj.selected = isSelected;
      if (isSelected) {
        seatObj.path = "M1109.188 874.85c0 33.587-8.538 50.612-25.363 50.612h-101.25v48.213c-0.138 6.338-2.638 20.825-23.012 20.825H177.2c-20.375 0-22.9-14.55-23.025-20.688v-48.35H52.925c-16.8 0-25.362-17.025-25.362-50.612V248.9c0-25.75 8.75-29.913 29.937-29.913h79.225v640.675h863.4V218.987h79.237c21.088 0 29.888 4.163 29.888 29.913z m0 0 M808.425 57.05H328.75c-93.438 0-135.287 50.075-135.287 99.775V803.25H943.7V156.875c0-49.663-41.888-99.825-135.275-99.825z M491.463 658.638L273.186 438.3l82.063-82.075 136.25 136.25 290.813-290.7 81.625 84.388z";
      } else {
        seatObj.path = "M1109.188 874.85c0 33.587-8.538 50.612-25.363 50.612h-101.25v48.213c-0.138 6.338-2.638 20.825-23.012 20.825H177.2c-20.375 0-22.9-14.55-23.025-20.688v-48.35H52.925c-16.8 0-25.362-17.025-25.362-50.612V248.9c0-25.75 8.75-29.913 29.937-29.913h79.225v640.675h863.4V218.987h79.237c21.088 0 29.888 4.163 29.888 29.913z m0 0 M808.425 57.05H328.75c-93.438 0-135.287 50.075-135.287 99.775V803.25H943.7V156.875c0-49.663-41.888-99.825-135.275-99.825z";
      }
    }
    function getData(url, callback) {
      common_vendor.wx$1.request({
        url,
        // 服务器接口地址
        method: "GET",
        // 请求方法，默认为GET
        header: {
          "content-type": "application/json"
          // 默认值
        },
        success: function(res) {
          callback(res.data);
        },
        fail: function(err) {
          common_vendor.index.__f__("error", "at pages/index/index.vue:150", err);
        }
      });
    }
    return (_ctx, _cache) => {
      return {
        a: common_vendor.f(categories.value, (item, k0, i0) => {
          return {
            a: item.color,
            b: common_vendor.t(item.price),
            c: item.label,
            d: "bd4c1f86-0-" + i0
          };
        }),
        b: common_vendor.p({
          plain: true,
          round: true,
          color: "#e6e6e6",
          textColor: "#ad0000",
          size: "medium"
        }),
        c: common_vendor.o(receiveEvent),
        d: common_vendor.o(receiveEvent),
        e: common_vendor.o(receiveEvent),
        f: common_vendor.o(receiveEvent),
        g: common_vendor.t(totalPrice.value),
        h: common_vendor.p({
          type: "danger"
        })
      };
    };
  }
});
wx.createPage(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/index/index.js.map
