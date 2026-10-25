<template>
  <div>
    <h2 class="page-title">我的订单</h2>

    <el-tabs v-model="tab" @tab-change="onTabChange">
      <el-tab-pane label="我买到的" name="buy" />
      <el-tab-pane name="sell">
        <template #label>
          <span class="tab-label">
            我卖出的
            <span v-if="sellUnread > 0" class="sell-dot" :title="`${sellUnread} 条未读来单消息`"></span>
          </span>
        </template>
      </el-tab-pane>
    </el-tabs>

    <el-table v-loading="loading" :data="list">
      <el-table-column prop="orderNo" label="订单号" width="180" />
      <el-table-column label="商品" min-width="240">
        <template #default="{ row }">
          <!-- 商品还在才能点：逻辑删的货点进去只能收获一句 404，不如不给手势（无 clickable 无 hover 态） -->
          <div
            class="cell-goods"
            :class="{ clickable: row.goodsTitle }"
            :title="row.goodsTitle ? '点击查看商品详情' : ''"
            @click="row.goodsTitle && openDetail(row.goodsId)"
          >
            <img :src="imgSrc(row.goodsImage)" alt="" />
            <span>{{ row.goodsTitle || '商品已删除' }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="价格" width="110">
        <template #default="{ row }">￥{{ money(row.price) }}</template>
      </el-table-column>
      <el-table-column label="状态" width="130" class-name="status-col">
        <template #default="{ row }">
          <!-- 悬停出完整状态：省略的代价是必须能找回全文，光藏不补等于丢信息 -->
          <el-tooltip :content="orderStatus(row.status)" placement="top">
            <el-tag :type="orderTag(row.status)">{{ orderStatus(row.status) }}</el-tag>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column label="对方" width="140">
        <template #default="{ row }">
          {{ tab === 'buy' ? row.sellerNickname || '卖家' + row.sellerId : row.buyerNickname || '买家' + row.buyerId }}
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="下单时间" width="180" />
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <template v-if="rowActions(row).length">
            <el-button
              v-for="a in rowActions(row)"
              :key="a.action"
              size="small"
              :type="a.type || 'default'"
              @click="act(row, a.action)"
            >
              {{ a.label }}
            </el-button>
          </template>
          <span v-else style="color: #909399; font-size: 13px">无操作</span>
        </template>
      </el-table-column>
    </el-table>

    <div v-if="total > 0" class="pager">
      <el-pagination
        background
        layout="prev, pager, next, total"
        :total="total"
        :page-size="pageSize"
        :current-page="pageNum"
        @current-change="onPageChange"
      />
    </div>

    <!-- 与 MyGoods 同一个详情弹窗组件：楼中楼/收藏/购买按钮的既有行为直接继承 -->
    <GoodsDetail v-model:visible="detailVisible" :goods-id="detailId" />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'
import { getBuyOrders, getSellOrders, confirmOrder, completeOrder, cancelOrder, deleteCancelledOrder,
  getUnreadCount, readAllNotices } from '../api'
import { money, imgSrc } from '../utils'
import { orderStatus, orderStatusType } from '../utils/constants'
import GoodsDetail from '../components/GoodsDetail.vue'

const route = useRoute()
const tab = ref(route.query.tab === 'sell' ? 'sell' : 'buy')
const loading = ref(false)
const list = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = 10

// 商品详情弹窗：复用 MyGoods/Market 同一个 GoodsDetail 组件，
// 购买/收藏/私信/楼中楼那套既有行为零成本继承，不在这页重写一遍商品详情
const detailVisible = ref(false)
const detailId = ref(null)

function openDetail(goodsId) {
  if (!goodsId) return
  detailId.value = goodsId
  detailVisible.value = true
}

function orderTag(s) {
  return orderStatusType(s)
}

// ===== 来单红点与来单提示 =====
// 数据源是站内信的未读计数：买家 createOrder 时后端已给卖家发 TYPE_ORDER 通知，
// 这层只做"读计数 + 增量弹提示 + 进卖出即清"，不再新造通知轮子。
const sellUnread = ref(0)
let unreadTimer = null
let unreadPrimed = false   // 首次拿到的是历史积压，不是"刚有人下单"，那一次不弹提示

async function refreshSellUnread() {
  let n
  try {
    n = Number(await getUnreadCount({ type: 'order' })) || 0
  } catch (e) {
    return  // 拉取失败保持当前值，下一轮再试，不把网络抖动当成"0 条"抹掉红点
  }
  // 只在计数上涨时提示：红点从 2→3 说明来新单了，3→3 什么都没发生
  if (unreadPrimed && n > sellUnread.value) {
    if (tab.value === 'sell') {
      // 人已经在"我卖出的"页面 = 这一屏就是来单现场，刷新列表即可，红点也不该再挂
      load()
      clearSellUnread()
    } else {
      ElNotification({
        title: '新到订单',
        message: '有人下单了你的商品',
        type: 'success',
        duration: 6000,
        onClick: () => { tab.value = 'sell'; onTabChange() }
      })
      sellUnread.value = n
    }
  } else {
    sellUnread.value = n
  }
  unreadPrimed = true
}

async function clearSellUnread() {
  try {
    //只清 order 类：进"我卖出"不等于把评论/收藏的消息也读完了
    await readAllNotices({ type: 'order' })
  } catch (e) {
    // 清失败就保留红点，下次进入再清，别让按钮级的小失败吞掉用户的"未读"信息
  }
  sellUnread.value = 0
}

function rowActions(row) {
  const acts = []
  if (tab.value === 'buy') {
    if (row.status === 0) acts.push({ action: 'cancel', label: '取消订单' })
    if (row.status === 1) {
      acts.push({ action: 'complete', label: '确认收货', type: 'primary' })
      acts.push({ action: 'cancel', label: '取消订单' })
    }
  } else {
    // 后端：confirm=卖家确认；complete=买家确认收货；cancel=买卖双方
    if (row.status === 0) acts.push({ action: 'confirm', label: '确认订单', type: 'primary' })
    if (row.status === 0 || row.status === 1) acts.push({ action: 'cancel', label: '取消订单' })
  }
  //已取消=终态垃圾：给两侧各一个清扫入口（后端只认"status=3 且是当事人"，按钮不是防线只是路标）
  if (row.status === 3) acts.push({ action: 'delete', label: '删除订单', type: 'danger' })
  return acts
}

async function load() {
  loading.value = true
  try {
    const params = { pageNum: pageNum.value, pageSize }
    const page = tab.value === 'buy' ? await getBuyOrders(params) : await getSellOrders(params)
    list.value = page.records || []
    total.value = Number(page.total) || 0
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    loading.value = false
  }
}

function onTabChange() {
  pageNum.value = 1
  load()
  //切到"我卖出的"= 来单消息的查看现场：读它、清红点
  if (tab.value === 'sell') clearSellUnread()
}

function onPageChange(p) {
  pageNum.value = p
  load()
}

const ACT_TEXT = { confirm: '确认订单', complete: '确认完成交易', cancel: '取消订单' }

async function act(row, action) {
  //删除是唯一"不可逆且双方共担"的动作：文案必须把"删了就找不回、对方也看不见"说满，
  //不能套"确认XX吗？"的通用句式轻描淡写
  const tip = action === 'delete'
    ? '删除后，这笔已取消的订单将从双方的订单列表中消失，且无法恢复。确认删除吗？'
    : '确认' + ACT_TEXT[action] + '吗？'
  try {
    await ElMessageBox.confirm(tip, '提示', { type: action === 'delete' ? 'error' : 'warning' })
  } catch (e) {
    return
  }
  try {
    if (action === 'confirm') await confirmOrder(row.id)
    else if (action === 'complete') await completeOrder(row.id)
    else if (action === 'delete') await deleteCancelledOrder(row.id)
    else await cancelOrder(row.id)
    ElMessage.success(action === 'delete' ? '已删除' : '操作成功')
    load()
  } catch (e) {
    // ignore
  }
}

onMounted(() => {
  load()
  refreshSellUnread()
  // 20s 一轮：站内信本身是 60s 轮（NavBar 铃铛），这页是"处理订单"的现场，节奏快一档值得
  unreadTimer = setInterval(refreshSellUnread, 20000)
  // 直接带 ?tab=sell 进来的（比如从通知跳来）：等同于"已经在看了"，拉完数就清
  if (tab.value === 'sell') clearSellUnread()
})

onBeforeUnmount(() => clearInterval(unreadTimer))
</script>

<style scoped>
/* 标题荧光条与导航键同色：订单=天蓝 */
.page-title { --title-hl: #c2e2f5; }

/* 来单红点：粉底墨框的小方块，和导航键/管理员牌同一套像素徽章语言。
   用 square 不用圆点 —— 圆点在像素风里是"没做完"，方块才像刻出来的 */
.tab-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.sell-dot {
  width: 9px;
  height: 9px;
  border-radius: 2px;
  background: var(--pink);
  box-shadow: 0 0 0 2px var(--ink);
  animation: dot-pulse 1.4s steps(2, end) infinite;
}

@keyframes dot-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
}

/* 省略号出现在 tag 框外面的根因：cell 的 overflow 把标签当普通文字裁，右边框被切、"…"缀在框外。
   兜底：让 tag 最宽到 cell 内容区，溢出藏进标签自己的 content 里 —— 将来再加更长的状态词，
   省略号也只会出现在框内，且 hover 的 tooltip 永远给得出全文 */
.status-col :deep(.el-tag) {
  max-width: 100%;
  display: inline-flex;
}

.status-col :deep(.el-tag__content) {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
