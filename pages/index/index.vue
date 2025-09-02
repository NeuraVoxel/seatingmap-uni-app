<template>
	<view class="content">
		<view class="header">
			<view class="header-time">2025-09-04 周四 10:00</view>
			<view class="header-price-legend">
				<view class="header-price-wrapper">
					<van-tag plain round color="#e6e6e6" text-color="#ad0000" size="medium" v-for="item in categories"
						:key="item.label">
						<view class="iconfont icon-a-danrenzuoweixuanzuowei"
							:style="{color: item.color, margin: '0 3px'}"></view>{{item.price}}
					</van-tag>
				</view>
			</view>
		</view>
		<view class="main-container">
			<canvas style="width: 100%; height: 100%;" id="leafer" type="2d" @touchstart="receiveEvent"
				@touchmove="receiveEvent" @touchend="receiveEvent" @touchcancel="receiveEvent"></canvas>
		</view>
		<view class="footer">
			<view class="footer-wrapper">
				<view class="footer-submit-text">￥{{totalPrice}}</view>
				<van-button class="footer-submit-btn" type="danger">立即购买</van-button>
			</view>
		</view>
	</view>
</template>

<script setup lang="ts">
	import { onReady } from '@dcloudio/uni-app'
	import { ref } from 'vue'

	import { Leafer, Rect, Text, Ellipse, PointerEvent, useCanvas, Path, RenderEvent } from '@/@leafer-editor/miniapp/dist/miniapp.module.js'
	// import { Leafer, Rect, Text, Ellipse, PointerEvent, useCanvas } from '@/@leafer-ui/miniapp/dist/miniapp.module.js'

	useCanvas('canvas', uni) // 绑定平台全局变量

	const categoriesMap = {};
	const categories = ref([]);
	const totalPrice = ref(0);

	let leafer : Leafer

	onReady(() => {
		leafer = new Leafer({ view: 'leafer', eventer: this, type: 'viewport' })
		leafer.config.move.drag = 'auto';
		leafer.config.mobile = true;
		leafer.config.pointer.type = "touch";

		// 测试数据
		getData('http://10.2.101.109:8080/seating-map-design.json', (data) => {
			console.log(data);
			drawStage(data);
			setTimeout(() => {
				leafer.zoom('fit')
			}, 50)
		})

		wx.onError((error) => {
			console.log(error);
		})
	})

	function receiveEvent(event : TouchEvent) {
		leafer.receiveEvent(event) // 需手动接收、传递画布交互事件给leafer
	}

	function drawStage(data : any) {
		if (data.categories && data.categories.list) {
			data.categories.list.forEach((c, index) => {
				c.price = 200 + index * 100; // test
				categoriesMap[c.label] = c;
			})
			categories.value = data.categories.list;
		}
		// 绘制座位
		if (data.subChart && data.subChart.rows) {
			data.subChart.rows.forEach(row => {
				row.seats.forEach(seat => {
					const category = categoriesMap[seat.categoryLabel];
					const seatColor = category ? category.color : "#e6e6e6";
					const seatObj = new Path({
						scale: 0.015,
						fill: seatColor,
						x: seat.x,
						y: seat.y
					})
					selectSeat(seatObj, false);
					seatObj.on(PointerEvent.TAP, (e) => {
						// 选中座位
						selectSeat(seatObj, !seatObj.selected);
						if (seatObj.selected) {
							totalPrice.value += category.price;
						} else {
							totalPrice.value -= category.price;
						}
					})

					leafer.add(seatObj)
				})
			})
		}
		// 绘制文字
		if (data.subChart && data.subChart.texts) {
			data.subChart.texts.forEach((textData : any) => {
				const text = new Text({
					fill: textData.textColor,
					text: textData.text,
					x: textData.centerX,
					y: textData.centerY,
					fontSize: textData.fontSize,
					textAlign: "center"
				})

				leafer.add(text)
			})
		}
	}

	function selectSeat(seatObj : any, isSelected : boolean) {
		seatObj.selected = isSelected;
		if (isSelected) {
			// seatObj.fill = '#ff0000';
			seatObj.path = 'M1109.188 874.85c0 33.587-8.538 50.612-25.363 50.612h-101.25v48.213c-0.138 6.338-2.638 20.825-23.012 20.825H177.2c-20.375 0-22.9-14.55-23.025-20.688v-48.35H52.925c-16.8 0-25.362-17.025-25.362-50.612V248.9c0-25.75 8.75-29.913 29.937-29.913h79.225v640.675h863.4V218.987h79.237c21.088 0 29.888 4.163 29.888 29.913z m0 0 M808.425 57.05H328.75c-93.438 0-135.287 50.075-135.287 99.775V803.25H943.7V156.875c0-49.663-41.888-99.825-135.275-99.825z M491.463 658.638L273.186 438.3l82.063-82.075 136.25 136.25 290.813-290.7 81.625 84.388z'
		} else {
			// seatObj.fill = '#e6e6e6';
			seatObj.path = 'M1109.188 874.85c0 33.587-8.538 50.612-25.363 50.612h-101.25v48.213c-0.138 6.338-2.638 20.825-23.012 20.825H177.2c-20.375 0-22.9-14.55-23.025-20.688v-48.35H52.925c-16.8 0-25.362-17.025-25.362-50.612V248.9c0-25.75 8.75-29.913 29.937-29.913h79.225v640.675h863.4V218.987h79.237c21.088 0 29.888 4.163 29.888 29.913z m0 0 M808.425 57.05H328.75c-93.438 0-135.287 50.075-135.287 99.775V803.25H943.7V156.875c0-49.663-41.888-99.825-135.275-99.825z'
		}
	}

	function zoomFit() {
		// leafer插件用不了
		const { zoomLayer, boxBounds } = leafer;
		// const data = zoomLayer.__;

		// console.log(leafer);
		// zoomLayer.set(boxBounds, false);
	}

	function getData(url : string, callback : any) {
		wx.request({
			url: url, // 服务器接口地址
			method: 'GET', // 请求方法，默认为GET
			header: {
				'content-type': 'application/json' // 默认值
			},
			success: function (res) {
				callback(res.data);
			},
			fail: function (err) {
				console.error(err);
			}
		});
	}
</script>


<style>
	.content {
		display: flex;
		flex-direction: column;
		height: 100vh;
	}

	.header {
		flex-shrink: 0;
		/* 防止被压缩 */
		height: 46px;
	}

	.header-time {
		margin-bottom: 5px;
		padding: 2px 16px;
	}

	.header-price-legend {
		padding: 0 16px;
		display: flex;
		flex-wrap: nowrap;
		gap: 5px
	}

	.header-price-wrapper {
		overflow-x: scroll;
	}

	.main-container {
		flex: 1;
		/* 关键：占据剩余所有空间 */
		overflow: hidden;
		/* 防止内容溢出 */
	}

	#leafer {
		width: 100%;
		height: 100%;
		position: relative;
	}

	#leafer-tree {
		position: absolute;
		width: 100%;
		height: 100%;
	}

	#leafer-sky {
		position: absolute;
		width: 100%;
		height: 100%;
	}

	.footer {
		padding-bottom: constant(safe-area-inset-bottom);
		/*兼容 IOS<11.2*/
		padding-bottom: env(safe-area-inset-bottom);
		/*兼容 IOS>11.2*/
		width: 100%;
		height: 56px;
	}

	.footer-wrapper {
		display: flex;
		align-items: center;
		align-content: space-between;
		padding: 0 16px;
	}

	.footer-submit-text {
		flex: 1;
	}

	.footer-submit-btn {}
</style>